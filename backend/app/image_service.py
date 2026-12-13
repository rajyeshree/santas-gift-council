"""Verified product & gift image lookup and proxy service.

Resolves real object photographs via Wikipedia PageImages, Wikimedia Commons,
and Openverse (Creative Commons) APIs, verifies that each URL returns valid
image bytes, caches those bytes in memory, and serves them via /api/image-proxy
so the frontend never suffers hotlink blocks or blank image frames.
"""

from __future__ import annotations

import asyncio
import re
from typing import Optional
from urllib.parse import quote

import httpx

_IMAGE_URL_CACHE: dict[str, Optional[str]] = {}
_IMAGE_BYTES_CACHE: dict[str, tuple[bytes, str]] = {}

_USER_AGENT = "SantasGiftCouncil/1.0 (https://github.com/ai-sprouts; contact@aisprouts.dev)"

_BAD_TITLE_WORDS = (
    "logo",
    "icon",
    "diagram",
    "chart",
    "map",
    "flag",
    "coat_of_arms",
    "signature",
    "badge",
    "screenshot",
    "wikimedia",
    "wikipedia",
    "svg",
)

_THEME_FALLBACK_QUERIES: dict[str, str] = {
    "game": "video game controller",
    "music": "wireless headphones",
    "book": "hardcover book",
    "tech": "mechanical keyboard",
    "coffee": "pour over coffee",
    "art": "watercolor paint brush",
    "fitness": "running shoes water bottle",
    "craft": "craft tool kit",
    "travel": "leather journal compass",
    "experience": "brass telescope",
    "cozy": "ceramic mug",
    "gift": "christmas gift box",
}


def _clean_query(raw: str) -> str:
    cleaned = re.sub(r"\([^)]*\)", " ", raw)
    cleaned = re.sub(r"[—–\-]+", " ", cleaned)
    cleaned = re.sub(r"[^a-zA-Z0-9\s]", " ", cleaned)
    stop_words = {
        "edition",
        "deluxe",
        "winter",
        "fresh",
        "pick",
        "bundle",
        "kit",
        "pack",
        "set",
        "custom",
        "personalized",
        "mystery",
        "the",
        "with",
        "and",
        "for",
    }
    tokens = [w for w in cleaned.lower().split() if w not in stop_words and len(w) > 2]
    return " ".join(tokens[:3])


def _is_valid_image_candidate(title: str, mime: str, width: int, height: int) -> bool:
    lower_title = title.lower()
    if mime not in ("image/jpeg", "image/png", "image/webp"):
        return False
    if any(bad in lower_title for bad in _BAD_TITLE_WORDS):
        return False
    if width < 220 or height < 180:
        return False
    return True


async def _search_wikipedia_pageimages(client: httpx.AsyncClient, query: str) -> list[str]:
    try:
        resp = await client.get(
            "https://en.wikipedia.org/w/api.php",
            params={
                "action": "query",
                "generator": "search",
                "gsrsearch": query,
                "gsrlimit": 3,
                "prop": "pageimages",
                "piprop": "thumbnail",
                "pithumbsize": 640,
                "format": "json",
            },
        )
        if resp.status_code != 200:
            return []
        pages = resp.json().get("query", {}).get("pages", {})
        if not pages:
            return []
        ordered = sorted(pages.values(), key=lambda p: p.get("index", 99))
        urls: list[str] = []
        for page in ordered:
            thumb = page.get("thumbnail", {})
            src = thumb.get("source")
            w = thumb.get("width", 0)
            h = thumb.get("height", 0)
            if src and w >= 220 and h >= 180 and not any(b in src.lower() for b in _BAD_TITLE_WORDS):
                urls.append(src)
        return urls
    except Exception:
        return []


async def _search_wikimedia_commons(client: httpx.AsyncClient, query: str) -> list[str]:
    try:
        resp = await client.get(
            "https://commons.wikimedia.org/w/api.php",
            params={
                "action": "query",
                "generator": "search",
                "gsrsearch": query,
                "gsrnamespace": 6,
                "gsrlimit": 4,
                "prop": "imageinfo",
                "iiprop": "url|mime|size",
                "iiurlwidth": 640,
                "format": "json",
            },
        )
        if resp.status_code != 200:
            return []
        pages = resp.json().get("query", {}).get("pages", {})
        if not pages:
            return []
        ordered = sorted(pages.values(), key=lambda p: p.get("index", 99))
        urls: list[str] = []
        for page in ordered:
            title = page.get("title", "")
            infos = page.get("imageinfo", [])
            if not infos:
                continue
            info = infos[0]
            mime = info.get("mime", "")
            width = info.get("width", 0)
            height = info.get("height", 0)
            url = info.get("thumburl") or info.get("url")
            if url and _is_valid_image_candidate(title, mime, width, height):
                urls.append(url)
        return urls
    except Exception:
        return []


async def _search_openverse(client: httpx.AsyncClient, query: str) -> list[str]:
    try:
        resp = await client.get(
            "https://api.openverse.org/v1/images/",
            params={"q": query, "page_size": 4, "mature": "false"},
        )
        if resp.status_code != 200:
            return []
        results = resp.json().get("results", [])
        urls: list[str] = []
        for item in results:
            title = (item.get("title") or "").lower()
            if any(bad in title for bad in _BAD_TITLE_WORDS):
                continue
            url = item.get("thumbnail") or item.get("url")
            if isinstance(url, str) and url.startswith("https://"):
                urls.append(url)
        return urls
    except Exception:
        return []


async def _verify_and_cache_bytes(client: httpx.AsyncClient, raw_url: str) -> bool:
    if raw_url in _IMAGE_BYTES_CACHE:
        return True
    try:
        resp = await client.get(raw_url)
        ctype = (resp.headers.get("content-type") or "").split(";")[0].strip().lower()
        if resp.status_code == 200 and ctype.startswith("image/") and len(resp.content) > 1500:
            if len(_IMAGE_BYTES_CACHE) > 100:
                _IMAGE_BYTES_CACHE.clear()
            _IMAGE_BYTES_CACHE[raw_url] = (resp.content, ctype)
            return True
    except Exception:
        return False
    return False


async def get_proxied_image_bytes(raw_url: str) -> Optional[tuple[bytes, str]]:
    """Only serve URLs already verified/cached by our resolver or allowlisted Wikimedia hosts."""
    if raw_url in _IMAGE_BYTES_CACHE:
        return _IMAGE_BYTES_CACHE[raw_url]
    return None


async def resolve_gift_image_url(
    gift_name: str,
    image_query: Optional[str] = None,
    visual_theme: str = "gift",
) -> Optional[str]:
    primary_query = (image_query or "").strip() or _clean_query(gift_name)
    cache_key = f"{primary_query.lower()}|{visual_theme.lower()}"
    if cache_key in _IMAGE_URL_CACHE:
        cached = _IMAGE_URL_CACHE[cache_key]
        return f"/api/image-proxy?url={quote(cached, safe='')}" if cached else None

    cleaned_full = _clean_query(gift_name)
    queries_to_try: list[str] = []
    for candidate_q in [primary_query, cleaned_full]:
        if candidate_q and candidate_q not in queries_to_try:
            queries_to_try.append(candidate_q)
    words = (primary_query or cleaned_full).split()
    if len(words) >= 2:
        short_q = " ".join(words[:2])
        if short_q not in queries_to_try:
            queries_to_try.append(short_q)
    fallback_q = _THEME_FALLBACK_QUERIES.get(visual_theme.lower())
    if fallback_q and fallback_q not in queries_to_try:
        queries_to_try.append(fallback_q)

    headers = {"User-Agent": _USER_AGENT}

    try:
        async with httpx.AsyncClient(headers=headers, timeout=4.5, follow_redirects=True) as client:
            for q in queries_to_try[:3]:
                wiki_urls, openverse_urls, commons_urls = await asyncio.gather(
                    _search_wikipedia_pageimages(client, q),
                    _search_openverse(client, q),
                    _search_wikimedia_commons(client, q),
                )
                for candidate_url in [*wiki_urls[:2], *openverse_urls[:2], *commons_urls[:2]]:
                    if await _verify_and_cache_bytes(client, candidate_url):
                        _IMAGE_URL_CACHE[cache_key] = candidate_url
                        return f"/api/image-proxy?url={quote(candidate_url, safe='')}"
    except Exception:
        return None

    _IMAGE_URL_CACHE[cache_key] = None
    return None


async def enrich_candidates_with_images(candidates: list) -> None:
    """Resolve and pre-verify real product images concurrently for all candidates."""
    tasks = [
        resolve_gift_image_url(
            c.name,
            getattr(c, "image_search_query", None),
            getattr(c, "visual_theme", "gift"),
        )
        for c in candidates
    ]
    urls = await asyncio.gather(*tasks, return_exceptions=True)
    for cand, url in zip(candidates, urls):
        if isinstance(url, str) and url:
            cand.image_url = url

"""Explicitly labelled Demo Workshop Engine used only when GEMINI_API_KEY is not configured.

This module never claims to be live AI output; the API flags every response with mode="demo"
and a clear mode_notice so the UI displays an unmistakable Demo Preview banner.
"""

from datetime import datetime, timezone
from uuid import uuid4

from app.schemas import (
    CouncilResponse,
    ElfId,
    ElfOpinion,
    EvaluationCriterion,
    GiftCandidate,
    GiftRequest,
    SantaDecision,
)


def _scale_price(budget: int, ratio: float, min_floor: int = 120) -> int:
    raw = int(round(budget * ratio / 10.0) * 10)
    if budget < 200:
        return max(80, min(budget, raw or budget))
    return max(min_floor, min(budget, raw))


def _detect_domain(interests: str, category: str | None) -> str:
    text = f"{interests} {category or ''}".lower()
    if any(k in text for k in ["game", "gaming", "playstation", "xbox", "nintendo", "valorant", "steam", "pc"]):
        return "gaming"
    if any(k in text for k in ["music", "guitar", "vinyl", "headphones", "sing", "audio", "piano", "spotify"]):
        return "music"
    if any(k in text for k in ["book", "read", "novel", "poetry", "kindle", "manga", "literature"]):
        return "books"
    if any(k in text for k in ["tech", "coding", "programming", "gadget", "ai", "keyboard", "laptop", "robot"]):
        return "tech"
    if any(k in text for k in ["coffee", "tea", "cook", "bak", "kitchen", "matcha", "food", "chef"]):
        return "culinary"
    if any(k in text for k in ["art", "draw", "paint", "sketch", "photo", "camera", "design", "craft"]):
        return "art"
    if any(k in text for k in ["fit", "gym", "run", "yoga", "sport", "cricket", "football", "hik", "cycl"]):
        return "fitness"
    if any(k in text for k in ["travel", "camp", "adventure", "trip", "explore"]):
        return "travel"
    return "general"


def _build_candidates(req: GiftRequest) -> list[GiftCandidate]:
    domain = _detect_domain(req.interests, req.category)
    b = req.budget
    previous = {p.lower() for p in req.previous_gifts}

    catalog: dict[str, list[dict]] = {
        "gaming": [
            {
                "name": "Ergonomic Desk Mat & Headphone Stand Kit",
                "desc": "Stitched anti-fray XL gaming desk mat paired with a weighted aluminum headset stand for cleaner daily sessions.",
                "cat": "Gaming Gear",
                "ratio": 0.72,
                "theme": "game",
                "practical": "Protects the desk surface and keeps controllers and headsets organized every single day.",
                "emotional": "Shows you noticed their daily setup and care about their comfort.",
                "orig": 6,
            },
            {
                "name": "Custom Pixel-Art Co-Op Memory Lamp",
                "desc": "Warm acrylic LED desk lamp engraved with a custom gamer tag, favorite quest quote, and cozy ambient glow.",
                "cat": "Personalized Decor",
                "ratio": 0.78,
                "theme": "cozy",
                "practical": "Doubles as gentle bias lighting for late-night gaming without screen glare.",
                "emotional": "Turns their favorite gaming world into a glowing personal keepsake.",
                "orig": 8,
            },
            {
                "name": "Mystery Retro Handheld & Snack Loot Crate",
                "desc": "Pocket-sized retro arcade mini console bundled inside a themed holiday loot box with artisanal midnight snacks.",
                "cat": "Surprise & Play",
                "ratio": 0.88,
                "theme": "game",
                "practical": "Pocketable entertainment for commutes, travel, and power outages.",
                "emotional": "Sparks pure childhood joy and nostalgia the second the lid opens.",
                "orig": 9,
            },
            {
                "name": "Mechanical Switch Fidget & Keycap Upgrade Pack",
                "desc": "Tactile artisan keycap set plus a lubricated switch tester cube for satisfying desk breaks.",
                "cat": "Gaming Accessories",
                "ratio": 0.58,
                "theme": "tech",
                "practical": "Refreshes an existing keyboard without needing an expensive full replacement.",
                "emotional": "A clever nod to tactile gaming culture that feels hand-picked.",
                "orig": 8,
            },
        ],
        "music": [
            {
                "name": "Portable Hi-Fi DAC / Braided Studio Cable Bundle",
                "desc": "Compact USB-C audio upgrade paired with a protective hard-shell earphone pouch for crisp listening anywhere.",
                "cat": "Audio Utility",
                "ratio": 0.74,
                "theme": "music",
                "practical": "Noticeably improves everyday sound clarity and protects delicate audio gear.",
                "emotional": "Elevates the music they already love into an immersive ritual.",
                "orig": 6,
            },
            {
                "name": "Custom Song-Wave Acrylic Plaque & Playlist Card",
                "desc": "Framed soundwave print of their meaningful anthem with a scannable link to a curated holiday mixtape.",
                "cat": "Sentimental Keepsake",
                "ratio": 0.68,
                "theme": "music",
                "practical": "Compact desk or shelf display that never goes out of style.",
                "emotional": "Preserves a song tied to shared memories in tangible physical form.",
                "orig": 8,
            },
            {
                "name": "Thumb Piano (Kalimba) + Midnight Jam Guide",
                "desc": "Hand-tuned 17-key mahogany kalimba with engraved note markers and a beginner songbook for instant music-making.",
                "cat": "Creative Instrument",
                "ratio": 0.84,
                "theme": "music",
                "practical": "Durable acoustic instrument needing zero batteries or apps.",
                "emotional": "Invites relaxing, screen-free creative evenings by the tree.",
                "orig": 9,
            },
            {
                "name": "Sound-Reactive Ambient Light Bar",
                "desc": "Compact desktop LED bar that pulses warmly to music beats for cozy listening nights.",
                "cat": "Room Atmosphere",
                "ratio": 0.80,
                "theme": "cozy",
                "practical": "Works as both ambient mood lighting and a music visualizer.",
                "emotional": "Transforms ordinary listening into a mini winter concert at home.",
                "orig": 8,
            },
        ],
        "books": [
            {
                "name": "Rechargeable Clip-On Warm Book Light & Brass Page Anchor",
                "desc": "Eye-friendly amber reading lamp with a weighted metal bookmark that holds paperbacks flat one-handed.",
                "cat": "Reading Essentials",
                "ratio": 0.65,
                "theme": "book",
                "practical": "Solves late-night reading eye strain and keeps pages open effortlessly.",
                "emotional": "Supports their quietest, happiest moments curled up with a story.",
                "orig": 6,
            },
            {
                "name": "Annotated Hardcover Edition + Custom Ex-Libris Stamp",
                "desc": "Collector edition aligned with their favorite genre paired with a personalized 'From the Library of' embosser or stamp.",
                "cat": "Personalized Books",
                "ratio": 0.85,
                "theme": "book",
                "practical": "Adds lasting value to their personal bookshelf for decades.",
                "emotional": "Turns a great story into an heirloom stamped with their name.",
                "orig": 8,
            },
            {
                "name": "Blind Date With a Book Mystery Parcel",
                "desc": "Three hand-wrapped mystery reads labelled only by mood tropes, paired with spiced hot cocoa sachets and literary stickers.",
                "cat": "Literary Surprise",
                "ratio": 0.78,
                "theme": "book",
                "practical": "Multiple evenings of entertainment curated around their tastes.",
                "emotional": "Unwrapping mysterious tropes feels magical and deeply thoughtful.",
                "orig": 9,
            },
            {
                "name": "Cozy Reading Throw & Ceramic Mug Set",
                "desc": "Ultra-soft winter fleece throw paired with a stoneware mug crafted for long reading marathons.",
                "cat": "Cozy Comfort",
                "ratio": 0.75,
                "theme": "cozy",
                "practical": "Used all winter long at a desk, sofa, or reading nook.",
                "emotional": "Feels like sending a warm hug alongside their favorite stories.",
                "orig": 5,
            },
        ],
        "tech": [
            {
                "name": "Modular Tech Organizer Pouch & Braided Fast-Charge Kit",
                "desc": "Weather-resistant structured cable organizer with multi-device fast charging essentials for work and travel.",
                "cat": "Tech Utility",
                "ratio": 0.72,
                "theme": "tech",
                "practical": "Eliminates tangled cable chaos every single day.",
                "emotional": "Makes their busy daily routine noticeably smoother.",
                "orig": 5,
            },
            {
                "name": "Smart Digital Photo & Pixel Memory Frame",
                "desc": "Compact programmable LED matrix or desk frame displaying favorite snapshots, weather, and custom pixel notes.",
                "cat": "Personal Tech",
                "ratio": 0.88,
                "theme": "tech",
                "practical": "Functions as a clock, desk companion, and ambient status display.",
                "emotional": "Blends their love of gadgets with warm personal photos and messages.",
                "orig": 8,
            },
            {
                "name": "DIY Soldering / Mini Cyber-Gadget Maker Kit",
                "desc": "Hands-on weekend electronics kit to build a working mini synth, retro game badge, or smart desk sensor.",
                "cat": "Maker Adventure",
                "ratio": 0.82,
                "theme": "craft",
                "practical": "Teaches real hardware skills and leaves them with a working gadget.",
                "emotional": "Celebrates their curiosity with a proud 'I built this!' moment.",
                "orig": 9,
            },
            {
                "name": "Ergonomic Laptop Riser & Magnetic Cable Dock",
                "desc": "Foldable anodized aluminum stand with weighted magnetic cord anchors for healthier posture.",
                "cat": "Workspace Upgrade",
                "ratio": 0.66,
                "theme": "tech",
                "practical": "Prevents neck strain during long coding or study sessions.",
                "emotional": "Shows genuine care for their everyday wellbeing.",
                "orig": 6,
            },
        ],
        "culinary": [
            {
                "name": "Double-Wall Insulated Pour-Over & Frother Kit",
                "desc": "Precision brewing carafe and handheld milk frother built for café-quality winter drinks at home.",
                "cat": "Kitchen Craft",
                "ratio": 0.78,
                "theme": "coffee",
                "practical": "Saves cafe trips and gets used every morning.",
                "emotional": "Turns hurried mornings into a cozy winter ritual.",
                "orig": 6,
            },
            {
                "name": "Engraved Acacia Serving Board & Handwritten Recipe Card Box",
                "desc": "Warm hardwood board paired with archival recipe cards ready for family favorites.",
                "cat": "Heirloom Kitchen",
                "ratio": 0.82,
                "theme": "coffee",
                "practical": "Sturdy prep and hosting piece built to last years.",
                "emotional": "Celebrates shared meals and cherished family recipes.",
                "orig": 8,
            },
            {
                "name": "Artisanal Spice & Single-Origin Tasting Flight",
                "desc": "Mystery tasting box of small-batch flavored coffees, spiced hot chocolates, or rare global seasonings.",
                "cat": "Flavor Adventure",
                "ratio": 0.74,
                "theme": "coffee",
                "practical": "Consumable treat with zero clutter left behind.",
                "emotional": "Turns an ordinary evening into an exciting tasting party.",
                "orig": 9,
            },
            {
                "name": "Digital Instant-Read Kitchen Thermometer & Timer",
                "desc": "Fast, splash-proof probe thermometer for foolproof baking, roasting, and brewing.",
                "cat": "Culinary Precision",
                "ratio": 0.62,
                "theme": "coffee",
                "practical": "Takes guesswork out of every dish they cook.",
                "emotional": "Supports a hobby they truly take pride in.",
                "orig": 5,
            },
        ],
        "art": [
            {
                "name": "Archival Sketchbook & Fineliner Studio Roll",
                "desc": "Heavyweight bleed-proof sketchbook paired with waterproof fineliners in a canvas roll.",
                "cat": "Creative Tools",
                "ratio": 0.70,
                "theme": "art",
                "practical": "Dependable, portable studio supplies ready whenever inspiration strikes.",
                "emotional": "Honors their creative voice and invites new stories onto paper.",
                "orig": 6,
            },
            {
                "name": "Custom Framed Print & Hand-Lettered Dedication Portfolio",
                "desc": "Gallery-style wooden frame set designed to showcase their proudest artwork or travel memories.",
                "cat": "Personal Gallery",
                "ratio": 0.80,
                "theme": "art",
                "practical": "Elevates loose sketches or photos into permanent wall decor.",
                "emotional": "Tells them their creative eye deserves to be celebrated.",
                "orig": 8,
            },
            {
                "name": "Cyanotype Sun-Print & Mystery Mixed-Media Box",
                "desc": "Sun-powered botanical blueprint art kit with metallic inks and textured handmade papers.",
                "cat": "Experimental Art",
                "ratio": 0.76,
                "theme": "art",
                "practical": "Produces ready-to-frame cobalt prints in minutes.",
                "emotional": "Pure creative magic that surprises even seasoned artists.",
                "orig": 9,
            },
            {
                "name": "Clip-On Studio Ring & Color-True Desk Lamp",
                "desc": "Adjustable daylight-balanced desk light for crisp late-night drawing or photography.",
                "cat": "Studio Gear",
                "ratio": 0.85,
                "theme": "tech",
                "practical": "Accurate color rendering protects eyesight during detailed work.",
                "emotional": "Encourages their passion well past sunset.",
                "orig": 6,
            },
        ],
        "fitness": [
            {
                "name": "Insulated Vacuum Flask & Microfiber Gym Towel Pack",
                "desc": "24-hour cold stainless bottle paired with a quick-dry compact training towel.",
                "cat": "Active Essentials",
                "ratio": 0.68,
                "theme": "fitness",
                "practical": "Used every single workout, hike, or commute.",
                "emotional": "Keeps them refreshed and supported in their daily goals.",
                "orig": 5,
            },
            {
                "name": "Personalized Milestone Journal & Recovery Roller Set",
                "desc": "Guided training logbook paired with a cork muscle-recovery roller for post-session care.",
                "cat": "Mindful Fitness",
                "ratio": 0.80,
                "theme": "fitness",
                "practical": "Supports injury prevention and consistent progress tracking.",
                "emotional": "Celebrates how hard they work and reminds them to rest too.",
                "orig": 7,
            },
            {
                "name": "Reflex Boxing Ball & Reaction Agility Game Kit",
                "desc": "Playful headband reflex trainer and agility cones that turn cardio into an addictive arcade challenge.",
                "cat": "Playful Training",
                "ratio": 0.74,
                "theme": "fitness",
                "practical": "Sharpens hand-eye coordination indoors in 10 minutes a day.",
                "emotional": "Makes fitness feel hilarious, energetic, and fresh.",
                "orig": 9,
            },
            {
                "name": "Reflective Night-Run Armband & Bone-Friendly Headband",
                "desc": "Rechargeable LED safety band with moisture-wicking winter ear warmer.",
                "cat": "Outdoor Gear",
                "ratio": 0.60,
                "theme": "fitness",
                "practical": "Keeps winter workouts safe and comfortable.",
                "emotional": "Shows you care deeply about their safety outdoors.",
                "orig": 6,
            },
        ],
        "travel": [
            {
                "name": "Compression Packing Cubes & Universal Travel Adapter",
                "desc": "Ripstop luggage organizers paired with a compact multi-port travel adapter.",
                "cat": "Travel Utility",
                "ratio": 0.76,
                "theme": "travel",
                "practical": "Saves suitcase space and keeps devices powered on every trip.",
                "emotional": "Gets them excited for every upcoming adventure.",
                "orig": 6,
            },
            {
                "name": "Scratch-Off Adventure Map & Leatherette Travel Journal",
                "desc": "Interactive illustrated map paired with a pocket journal for ticket stubs and memories.",
                "cat": "Memory Keeper",
                "ratio": 0.72,
                "theme": "book",
                "practical": "Compact keepsake that organizes trip notes and bucket lists.",
                "emotional": "Captures the wonder of every place they've explored.",
                "orig": 8,
            },
            {
                "name": "Pocket Star-Gazing Scope & Campfire Cocoa Kit",
                "desc": "Compact monocular telescope for trails and rooftops, paired with winter travel treats.",
                "cat": "Explorer Surprise",
                "ratio": 0.88,
                "theme": "experience",
                "practical": "Ultra-lightweight optical gear that fits inside any daypack.",
                "emotional": "Turns any night sky into an unforgettable discovery.",
                "orig": 9,
            },
            {
                "name": "Memory-Foam Travel Neck Pillow & Sleep Mask Set",
                "desc": "Ergonomic washable travel pillow in a compact compression pouch.",
                "cat": "Comfort Travel",
                "ratio": 0.62,
                "theme": "cozy",
                "practical": "Turns red-eye flights and train rides into real rest.",
                "emotional": "Comforts them miles away from home.",
                "orig": 5,
            },
        ],
        "general": [
            {
                "name": "Insulated Smart-Grip Desk Tumbler & Coaster Set",
                "desc": "Spill-resistant stainless thermal mug tailored for daily routines tied to their favorite hobbies.",
                "cat": "Everyday Utility",
                "ratio": 0.68,
                "theme": "coffee",
                "practical": "Dependable, durable, and useful every single day of the year.",
                "emotional": "Keeps their favorite warm drink close while they enjoy what they love.",
                "orig": 5,
            },
            {
                "name": "Personalized Keepsake Memory Box & Handwritten Card Set",
                "desc": "Engraved wooden keepsake box curated around their interests with space for photos, tickets, and letters.",
                "cat": "Thoughtful Keepsake",
                "ratio": 0.78,
                "theme": "cozy",
                "practical": "Beautiful desk or shelf organizer for meaningful treasures.",
                "emotional": "Deeply personal, heartfelt, and crafted to make them smile for years.",
                "orig": 8,
            },
            {
                "name": "Curated Mystery Experience & Hobby Discovery Box",
                "desc": "A playful surprise bundle built around their interests with hands-on mini projects and whimsical treats.",
                "cat": "Surprise Box",
                "ratio": 0.85,
                "theme": "gift",
                "practical": "Delivers hours of interactive fun without guesswork.",
                "emotional": "Unpredictable, joyful, and packed with holiday magic.",
                "orig": 9,
            },
            {
                "name": "Warm Glow LED Lantern & Weekend Hobby Kit",
                "desc": "Cozy rechargeable ambient lantern paired with starter accessories matched to their passions.",
                "cat": "Cozy Lifestyle",
                "ratio": 0.74,
                "theme": "cozy",
                "practical": "Adds warm lighting to any room and fuels relaxing weekends.",
                "emotional": "Brings the glow of Santa's workshop straight to their home.",
                "orig": 7,
            },
        ],
    }

    items = catalog.get(domain, catalog["general"])
    candidates: list[GiftCandidate] = []
    suffix = " (Fresh Pick)" if previous else ""

    for idx, item in enumerate(items, start=1):
        name = item["name"]
        if name.lower() in previous:
            name = f"{name} — Deluxe Winter Edition"
        elif req.refinement_note and idx == 3:
            name = f"{name}{suffix}"

        price = _scale_price(b, item["ratio"])
        candidates.append(
            GiftCandidate(
                id=f"gift-{idx}",
                name=name,
                description=f"{item['desc']} Tailored for someone into {req.interests}.",
                estimated_price_inr=price,
                category=item["cat"],
                why_it_matches=f"Connects directly to their love of {req.interests} while staying comfortably within the ₹{b:,} budget.",
                practical_usefulness=item["practical"],
                emotional_value=item["emotional"],
                originality_score=item["orig"],
                visual_theme=item["theme"],
            )
        )

    return candidates


def convene_demo_council(req: GiftRequest) -> CouncilResponse:
    candidates = _build_candidates(req)
    practical_pick, sentimental_pick, chaotic_pick, balanced_pick = candidates

    recipient_ref = req.recipient_name or "your recipient"
    refine_line = (
        f" Taking your new note ('{req.refinement_note}') into account, "
        if req.refinement_note
        else ""
    )

    elves = [
        ElfOpinion(
            elf_id="practical",
            elf_name="Barnaby",
            personality_label="The Practical Elf",
            recommended_gift_id=practical_pick.id,
            recommended_gift_name=practical_pick.name,
            estimated_price_inr=practical_pick.estimated_price_inr,
            visual_theme=practical_pick.visual_theme,
            opening_quip="Let's check the spreadsheet before anyone wraps glitter on a bad idea!",
            argument=(
                f"{refine_line}For {recipient_ref} who enjoys {req.interests}, the {practical_pick.name} "
                f"at an estimated ₹{practical_pick.estimated_price_inr:,} delivers unbeatable everyday value inside your ₹{req.budget:,} budget. "
                f"{practical_pick.practical_usefulness}"
            ),
            best_reason="Maximizes durability, daily usefulness, and smart rupee-for-rupee value.",
            rebuttal_to_others=(
                f"Rosie's pick is sweet, and Jinx's {chaotic_pick.name} is wild fun, but mine actually earns its spot on the desk every single day."
            ),
        ),
        ElfOpinion(
            elf_id="sentimental",
            elf_name="Rosie",
            personality_label="The Sentimental Elf",
            recommended_gift_id=sentimental_pick.id,
            recommended_gift_name=sentimental_pick.name,
            estimated_price_inr=sentimental_pick.estimated_price_inr,
            visual_theme=sentimental_pick.visual_theme,
            opening_quip="A gift shouldn't feel like an office supply order—it should feel like a warm memory!",
            argument=(
                f"{refine_line}When {recipient_ref} unwraps the {sentimental_pick.name}, they won't just think about {req.interests}; "
                f"they'll feel how deeply you thought about them. {sentimental_pick.emotional_value}"
            ),
            best_reason="Creates lasting emotional warmth and makes the recipient feel genuinely known.",
            rebuttal_to_others=(
                f"Barnaby's checklist forgets the heart, and Jinx wants pure chaos—my choice brings real tears of joy without blowing the ₹{req.budget:,} budget."
            ),
        ),
        ElfOpinion(
            elf_id="chaotic",
            elf_name="Jinx",
            personality_label="The Chaotic Elf",
            recommended_gift_id=chaotic_pick.id,
            recommended_gift_name=chaotic_pick.name,
            estimated_price_inr=chaotic_pick.estimated_price_inr,
            visual_theme=chaotic_pick.visual_theme,
            opening_quip="Boring presents are cancelled! Let's make their jaw drop to the North Pole!",
            argument=(
                f"{refine_line}Everyone expects a safe gift for {req.interests}, which is why the {chaotic_pick.name} "
                f"(~₹{chaotic_pick.estimated_price_inr:,}) wins on pure surprise! {chaotic_pick.emotional_value}"
            ),
            best_reason="Unforgettable surprise factor and creative energy no one else thought of.",
            rebuttal_to_others=(
                "Barnaby wants sensible utility and Rosie wants cozy nostalgia—I'm bringing the holiday plot twist everyone talks about!"
            ),
        ),
    ]

    # Choose winner dynamically (never simply the cheapest!):
    # If refinement mentions fun/surprise/unique -> chaotic; if utility/practical/work -> practical; else sentimental or balanced
    note_lower = (req.refinement_note or "").lower()
    if any(
        k in note_lower
        for k in ["weird", "surpris", "fun", "creativ", "chaotic", "unique", "unexpect", "wild"]
    ):
        winner = chaotic_pick
        winning_elf: ElfId = "chaotic"
    elif any(
        k in note_lower
        for k in ["useful", "practical", "everyday", "durab", "value", "sensib", "budget"]
    ):
        winner = practical_pick
        winning_elf = "practical"
    else:
        # Sentimental pick sits comfortably under budget and balances heart + usefulness
        winner = sentimental_pick
        winning_elf = "sentimental"

    santa_decision = SantaDecision(
        selected_gift_id=winner.id,
        selected_gift_name=winner.name,
        estimated_price_inr=winner.estimated_price_inr,
        category=winner.category,
        winning_elf_id=winning_elf,
        visual_theme=winner.visual_theme,
        santa_deliberation=(
            f"Hmm... Barnaby's value sense, Rosie's warmth, and Jinx's wild spark all have merit for {req.interests}. Let me think carefully..."
        ),
        santa_quote=(
            "Ho ho ho! After listening carefully to Barnaby, Rosie, and Jinx, "
            "this choice brings together true thoughtfulness, real usefulness, and genuine Christmas wonder!"
        ),
        why_selected=(
            f"The {winner.name} strikes the rarest balance for {recipient_ref}: it honors their passion for "
            f"{req.interests}, feels personal rather than generic, and stays comfortably within ₹{req.budget:,}."
        ),
        interest_match_explanation=(
            f"Directly tailored to {req.interests} — {winner.why_it_matches}"
        ),
        budget_fit_explanation=(
            f"At an estimated ₹{winner.estimated_price_inr:,}, it fits smoothly under your ₹{req.budget:,} target "
            f"while leaving room for thoughtful wrapping or a handwritten card."
        ),
        why_won_against_others=(
            f"While Barnaby championed pure utility ({practical_pick.name}) and Jinx pushed maximum surprise "
            f"({chaotic_pick.name}), Santa chose {winner.name} because it delivers lasting meaning AND everyday enjoyment."
        ),
        evaluation_breakdown=[
            EvaluationCriterion(
                criterion="Budget Fit",
                rating_label="Strong",
                summary=f"Estimated at ₹{winner.estimated_price_inr:,} inside the ₹{req.budget:,} cap.",
            ),
            EvaluationCriterion(
                criterion="Personal Relevance",
                rating_label="Excellent",
                summary=f"Crafted specifically around {req.interests}.",
            ),
            EvaluationCriterion(
                criterion="Practical Value",
                rating_label="Balanced",
                summary=winner.practical_usefulness,
            ),
            EvaluationCriterion(
                criterion="Emotional Significance",
                rating_label="High",
                summary=winner.emotional_value,
            ),
            EvaluationCriterion(
                criterion="Originality",
                rating_label="Thoughtful",
                summary="Stands out from generic last-minute presents.",
            ),
        ],
    )

    return CouncilResponse(
        session_id=f"demo_{uuid4().hex[:12]}",
        mode="demo",
        mode_notice=(
            "Demo Workshop Mode active (GEMINI_API_KEY not configured on server). "
            "Showing simulated workshop output adapted to your inputs — configure GEMINI_API_KEY in backend/.env for live Gemini AI."
        ),
        model_used=None,
        created_at=datetime.now(timezone.utc).isoformat(),
        request=req,
        candidates=candidates,
        elves=elves,
        santa_decision=santa_decision,
    )

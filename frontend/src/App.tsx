import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ApiClientError, conveneCouncil, fetchHealth } from "./api/client";
import { AtmosphericBackdrop } from "./components/AtmosphericBackdrop";
import { resolveImageSrc } from "./components/GiftProductImage";
import { Navbar } from "./components/Navbar";
import { RecipientInputScreen } from "./components/RecipientInputScreen";
import { SantaRevealScreen } from "./components/SantaRevealScreen";
import { WelcomeScreen } from "./components/WelcomeScreen";
import { WorkshopCouncilStage } from "./components/WorkshopCouncilStage";
import type {
  CouncilResponse,
  GiftRequest,
  HealthResponse,
  StoryState,
} from "./types/council";

const COUNCIL_STATES: StoryState[] = [
  "workshop",
  "practical_elf",
  "sentimental_elf",
  "chaotic_elf",
  "santa_decision",
];

const REVEAL_STATES: StoryState[] = ["gift_opening", "gift_revealed"];

function preloadImageUrl(src: string | null | undefined): Promise<void> {
  const resolved = resolveImageSrc(src);
  if (!resolved) return Promise.resolve();
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = resolved;
  });
}

function cacheKeyForRequest(req: GiftRequest): string {
  return [
    req.interests.trim().toLowerCase(),
    req.budget,
    (req.recipient_name ?? "").trim().toLowerCase(),
    req.age_group ?? "",
    req.relationship ?? "",
    req.category ?? "",
  ].join("|");
}

export function App() {
  const [storyState, setStoryState] = useState<StoryState>("welcome");
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loadingStage, setLoadingStage] = useState("The elves are gathering ideas...");

  const [lastRequest, setLastRequest] = useState<GiftRequest | null>(null);
  const [council, setCouncil] = useState<CouncilResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const sessionCacheRef = useRef<Map<string, CouncilResponse>>(new Map());

  // Preload character portraits & audio early so transitions feel instant
  useEffect(() => {
    fetchHealth()
      .then(setHealth)
      .catch(() => setHealth(null));

    [
      "/images/santa-village.jpg",
      "/images/elf-practical.jpg",
      "/images/elf-sentimental.jpg",
      "/images/elf-chaotic.jpg",
    ].forEach((asset) => {
      const img = new Image();
      img.src = asset;
    });
  }, []);

  const handleSubmitRecipient = async (request: GiftRequest) => {
    if (storyState === "generating" || storyState === "validating") return;
    setStoryState("validating");
    setErrorMessage(null);
    setLastRequest(request);
    setLoadingStage("The elves are gathering personalized ideas...");
    setStoryState("generating");

    const key = cacheKeyForRequest(request);
    const cached = sessionCacheRef.current.get(key);
    if (cached) {
      setLoadingStage("Opening Santa's council table...");
      setCouncil(cached);
      setStoryState("workshop");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    try {
      const result = await conveneCouncil(request);
      sessionCacheRef.current.set(key, result);

      // Preload all gift images (including Santa's winning pick) right away
      setLoadingStage("Preloading gift visuals for the council...");
      await Promise.race([
        Promise.all([
          preloadImageUrl(result.santa_decision.image_url),
          ...result.elves.map((e) => preloadImageUrl(e.image_url)),
        ]),
        new Promise((resolve) => window.setTimeout(resolve, 1200)),
      ]);

      setCouncil(result);
      setStoryState("workshop");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setStoryState("error");
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage(
          "Could not reach Santa's Workshop AI backend. Check that the backend server and GEMINI_API_KEY are configured."
        );
      }
    }
  };

  const handleFindAnother = () => {
    setCouncil(null);
    setLastRequest(null);
    setErrorMessage(null);
    setStoryState("input");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const isCouncilActive = Boolean(council && COUNCIL_STATES.includes(storyState));
  const isRevealActive = Boolean(council && REVEAL_STATES.includes(storyState));

  return (
    <div className="relative min-h-screen bg-[#10172B] text-white">
      <AtmosphericBackdrop snowEnabled={snowEnabled} />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar
          onResetToWelcome={() => {
            setErrorMessage(null);
            setStoryState("welcome");
          }}
          snowEnabled={snowEnabled}
          onToggleSnow={() => setSnowEnabled((prev) => !prev)}
        />

        <main className="flex-1 pb-8">
          <AnimatePresence mode="wait">
            {storyState === "welcome" ? (
              <motion.div
                key="welcome"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.35 }}
              >
                <WelcomeScreen onEnterWorkshop={() => setStoryState("input")} />
              </motion.div>
            ) : storyState === "input" ||
              storyState === "validating" ||
              storyState === "generating" ||
              storyState === "error" ? (
              <motion.div
                key={`input-${lastRequest ? "retry" : "fresh"}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.35 }}
              >
                <RecipientInputScreen
                  onSubmit={handleSubmitRecipient}
                  onBackToWelcome={() => {
                    setErrorMessage(null);
                    setStoryState("welcome");
                  }}
                  isGenerating={storyState === "generating" || storyState === "validating"}
                  loadingStage={loadingStage}
                  errorMessage={storyState === "error" ? errorMessage : null}
                  health={health}
                  initialRequest={lastRequest}
                />
              </motion.div>
            ) : isCouncilActive && council ? (
              <motion.div
                key={`council-${council.session_id}`}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              >
                <WorkshopCouncilStage
                  council={council}
                  storyState={storyState}
                  onAdvanceState={(next) => setStoryState(next)}
                />
              </motion.div>
            ) : isRevealActive && council ? (
              <motion.div
                key={`reveal-${council.session_id}`}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
              >
                <SantaRevealScreen
                  council={council}
                  onGiftOpened={() => setStoryState("gift_revealed")}
                  onFindAnother={handleFindAnother}
                />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

export default App;

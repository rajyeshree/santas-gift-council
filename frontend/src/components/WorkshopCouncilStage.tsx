import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FastForward, Heart, IndianRupee, ShieldCheck, Sparkles, Zap } from "lucide-react";
import type { CouncilResponse, ElfId, ElfOpinion, StoryState } from "../types/council";
import { GiftProductImage } from "./GiftProductImage";
import { WorkshopSceneBackdrop } from "./WorkshopSceneBackdrop";

interface WorkshopCouncilStageProps {
  council: CouncilResponse;
  storyState: StoryState;
  onAdvanceState: (next: StoryState) => void;
}

const ELF_STYLE: Record<
  ElfId,
  {
    color: string;
    bg: string;
    border: string;
    img: string;
    role: string;
    icon: React.ReactNode;
  }
> = {
  practical: {
    color: "#39B86A",
    bg: "#183D32",
    border: "#4CCB7B",
    img: "/images/elf-practical.jpg",
    role: "Practical Elf",
    icon: <ShieldCheck className="h-3.5 w-3.5" />,
  },
  sentimental: {
    color: "#F28BAA",
    bg: "#44283D",
    border: "#F6A6C1",
    img: "/images/elf-sentimental.jpg",
    role: "Sentimental Elf",
    icon: <Heart className="h-3.5 w-3.5" />,
  },
  chaotic: {
    color: "#9B72CF",
    bg: "#34264E",
    border: "#B18AE8",
    img: "/images/elf-chaotic.jpg",
    role: "Chaotic Elf",
    icon: <Zap className="h-3.5 w-3.5" />,
  },
};

// 6 seconds per elf so users can comfortably inspect gift + explanation
const TIMINGS: Partial<Record<StoryState, { next: StoryState; ms: number }>> = {
  workshop: { next: "practical_elf", ms: 450 },
  practical_elf: { next: "sentimental_elf", ms: 6000 },
  sentimental_elf: { next: "chaotic_elf", ms: 6000 },
  chaotic_elf: { next: "santa_decision", ms: 6000 },
  santa_decision: { next: "gift_opening", ms: 2200 },
};

function shortSpeech(text: string, maxLen = 135): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen);
  const idx = slice.lastIndexOf(" ");
  return `${slice.slice(0, idx > 60 ? idx : maxLen)}...`;
}

const ElfWithSuggestion: React.FC<{
  elf: ElfOpinion;
  isActive: boolean;
  isRevealed: boolean;
  layout?: "side-right" | "side-left" | "bottom";
}> = ({ elf, isActive, isRevealed, layout = "side-right" }) => {
  const style = ELF_STYLE[elf.elf_id];

  const characterBlock = (
    <motion.div
      animate={{
        scale: isActive ? 1.07 : 1,
        y: isActive ? [0, -4, 0] : 0,
        opacity: isRevealed ? 1 : 0.65,
      }}
      transition={
        isActive
          ? { scale: { duration: 0.3 }, y: { duration: 1.4, repeat: Infinity, ease: "easeInOut" } }
          : { duration: 0.35 }
      }
      className="flex shrink-0 flex-col items-center"
    >
      <div
        className="relative overflow-hidden rounded-full border-[3px] transition-shadow duration-300"
        style={{
          borderColor: isActive || isRevealed ? style.border : "rgba(255,255,255,0.22)",
          boxShadow: isActive ? `0 0 34px ${style.color}88` : "0 10px 24px rgba(0,0,0,0.45)",
        }}
      >
        <img
          src={style.img}
          alt={`${elf.elf_name} — ${style.role}`}
          className="h-20 w-20 object-cover sm:h-24 sm:w-24"
        />
      </div>

      <div
        style={{ backgroundColor: style.bg, borderColor: style.border }}
        className="-mt-2.5 z-10 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold text-white shadow"
      >
        {style.icon}
        <span>{elf.elf_name}</span>
      </div>
      <span className="mt-0.5 text-[10px] font-medium text-[#B8C1D9]">{style.role}</span>
    </motion.div>
  );

  const panelBlock = (
    <AnimatePresence>
      {isRevealed && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35 }}
          style={{
            backgroundColor: "rgba(16, 23, 43, 0.88)",
            borderColor: isActive ? style.border : `${style.border}66`,
            boxShadow: isActive ? `0 0 24px ${style.color}33` : "0 12px 28px rgba(0,0,0,0.4)",
          }}
          className="min-w-0 flex-1 rounded-2xl border p-3.5 backdrop-blur-md transition-colors duration-300"
        >
          <div className="flex items-start gap-3">
            <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-white/15">
              <GiftProductImage
                imageUrl={elf.image_url}
                giftName={elf.recommended_gift_name}
                visualTheme={elf.visual_theme}
                className="h-full w-full"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-[10px] font-bold tracking-wide uppercase"
                  style={{ color: style.border }}
                >
                  {isActive ? "Speaking Now" : `${elf.elf_name}'s Idea`}
                </span>
                <span className="inline-flex shrink-0 items-center text-xs font-bold text-[#FFC857]">
                  <IndianRupee className="h-3 w-3" />
                  {elf.estimated_price_inr.toLocaleString("en-IN")}
                </span>
              </div>

              <h3 className="font-display mt-0.5 text-sm leading-snug font-bold text-white">
                {elf.recommended_gift_name}
              </h3>

              <p className="mt-1.5 text-xs leading-relaxed text-[#B8C1D9]">
                &ldquo;{shortSpeech(elf.argument)}&rdquo;
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <div
      className={`flex items-start gap-4 ${
        layout === "side-left" ? "flex-row-reverse" : "flex-row"
      }`}
    >
      {characterBlock}
      {panelBlock}
    </div>
  );
};

export const WorkshopCouncilStage: React.FC<WorkshopCouncilStageProps> = ({
  council,
  storyState,
  onAdvanceState,
}) => {
  const barnaby = council.elves.find((e) => e.elf_id === "practical") ?? council.elves[0];
  const rosie = council.elves.find((e) => e.elf_id === "sentimental") ?? council.elves[1];
  const jinx = council.elves.find((e) => e.elf_id === "chaotic") ?? council.elves[2];

  useEffect(() => {
    const step = TIMINGS[storyState];
    if (!step) return;
    const timer = window.setTimeout(() => {
      onAdvanceState(step.next);
    }, step.ms);
    return () => window.clearTimeout(timer);
  }, [storyState, onAdvanceState]);

  const activeElfId: ElfId | null =
    storyState === "practical_elf"
      ? "practical"
      : storyState === "sentimental_elf"
      ? "sentimental"
      : storyState === "chaotic_elf"
      ? "chaotic"
      : null;

  // Persistent visibility: once an elf speaks, they and their suggestion remain visible!
  const barnabyRevealed = [
    "practical_elf",
    "sentimental_elf",
    "chaotic_elf",
    "santa_decision",
  ].includes(storyState);
  const rosieRevealed = ["sentimental_elf", "chaotic_elf", "santa_decision"].includes(storyState);
  const jinxRevealed = ["chaotic_elf", "santa_decision"].includes(storyState);

  const santaReactionText =
    storyState === "santa_decision"
      ? council.santa_decision.santa_deliberation ??
        "Wonderful ideas, all three of you! I know which gift will shine brightest."
      : activeElfId === "practical"
      ? "Listening to Barnaby's practical pick..."
      : activeElfId === "sentimental"
      ? "Smiling at Rosie's heartfelt idea..."
      : activeElfId === "chaotic"
      ? "Chuckling at Jinx's wild surprise..."
      : "Gathering the council...";

  return (
    <section className="mx-auto max-w-7xl px-3 py-4 sm:px-6 lg:py-6">
      <div className="relative overflow-hidden rounded-[28px] border border-[#FFC857]/20 bg-[#10172B] px-4 py-6 shadow-2xl sm:px-8 sm:py-8">
        <WorkshopSceneBackdrop dimmed={storyState === "santa_decision"} />

        {/* DESKTOP SPACIOUS COUNCIL LAYOUT (No overlapping cards, no triangle lines) */}
        <div className="relative z-10 hidden lg:block">
          <div className="grid grid-cols-12 items-center gap-8">
            {/* UPPER-LEFT: Barnaby + Dedicated Left Panel */}
            <div className="col-span-4 self-start pt-2">
              <ElfWithSuggestion
                elf={barnaby}
                isActive={activeElfId === "practical"}
                isRevealed={barnabyRevealed}
                layout="side-right"
              />
            </div>

            {/* EXACT CENTER: Larger Santa Listening & Reacting */}
            <div className="col-span-4 flex flex-col items-center justify-center py-6 text-center">
              <motion.div
                animate={{
                  scale: storyState === "santa_decision" ? 1.09 : [1, 1.025, 1],
                  rotate:
                    activeElfId === "practical"
                      ? -2
                      : activeElfId === "sentimental"
                      ? 2
                      : 0,
                }}
                transition={
                  storyState === "santa_decision"
                    ? { duration: 0.4 }
                    : {
                        scale: { duration: 3.4, repeat: Infinity, ease: "easeInOut" },
                        rotate: { duration: 0.5 },
                      }
                }
                className="flex flex-col items-center"
              >
                <div
                  className="rounded-full p-1.5 transition-all duration-500"
                  style={{
                    background: "linear-gradient(180deg, #FFC857, #E63946)",
                    boxShadow:
                      storyState === "santa_decision"
                        ? "0 0 60px rgba(255, 200, 87, 0.8)"
                        : "0 0 36px rgba(255, 200, 87, 0.38)",
                  }}
                >
                  <img
                    src="/images/santa-village.jpg"
                    alt="Santa Claus listening in the centre of the workshop"
                    className="h-40 w-40 rounded-full border-2 border-[#10172B] object-cover"
                  />
                </div>

                <div className="mt-3 max-w-xs rounded-2xl border border-[#FFC857]/45 bg-[#3B2D25]/95 px-4 py-2 text-xs font-medium text-[#FFE9B3] shadow-lg">
                  <Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-[#FFC857]" />
                  {santaReactionText}
                </div>
              </motion.div>
            </div>

            {/* UPPER-RIGHT: Rosie + Dedicated Right Panel */}
            <div className="col-span-4 self-start pt-2">
              <ElfWithSuggestion
                elf={rosie}
                isActive={activeElfId === "sentimental"}
                isRevealed={rosieRevealed}
                layout="side-left"
              />
            </div>
          </div>

          {/* BOTTOM-CENTER: Jinx + Dedicated Bottom Panel */}
          <div className="mx-auto mt-6 max-w-xl">
            <ElfWithSuggestion
              elf={jinx}
              isActive={activeElfId === "chaotic"}
              isRevealed={jinxRevealed}
              layout="bottom"
            />
          </div>
        </div>

        {/* MOBILE / TABLET (<lg) VERTICAL RECOMPOSITION */}
        <div className="relative z-10 space-y-5 lg:hidden">
          <div className="flex flex-col items-center text-center">
            <div
              className="rounded-full p-1"
              style={{
                background: "linear-gradient(180deg, #FFC857, #E63946)",
                boxShadow: "0 0 32px rgba(255, 200, 87, 0.35)",
              }}
            >
              <img
                src="/images/santa-village.jpg"
                alt="Santa Claus listening"
                className="h-28 w-28 rounded-full border-2 border-[#10172B] object-cover"
              />
            </div>
            <p className="mt-2 rounded-full border border-[#FFC857]/40 bg-[#3B2D25]/90 px-3.5 py-1 text-xs font-medium text-[#FFE9B3]">
              {santaReactionText}
            </p>
          </div>

          <ElfWithSuggestion
            elf={barnaby}
            isActive={activeElfId === "practical"}
            isRevealed={barnabyRevealed}
            layout="side-right"
          />
          <ElfWithSuggestion
            elf={rosie}
            isActive={activeElfId === "sentimental"}
            isRevealed={rosieRevealed}
            layout="side-right"
          />
          <ElfWithSuggestion
            elf={jinx}
            isActive={activeElfId === "chaotic"}
            isRevealed={jinxRevealed}
            layout="side-right"
          />
        </div>

        {/* Single Subtle Control */}
        <div className="relative z-20 mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => onAdvanceState("gift_opening")}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#1C2540]/85 px-4 py-1.5 text-xs font-medium text-[#B8C1D9] transition hover:border-[#FFC857]/45 hover:text-white"
          >
            <FastForward className="h-3.5 w-3.5" />
            <span>Skip to Santa&apos;s decision</span>
          </button>
        </div>
      </div>
    </section>
  );
};

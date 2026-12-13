import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookmarkCheck,
  Check,
  ChevronDown,
  ChevronUp,
  Crown,
  IndianRupee,
  RotateCcw,
} from "lucide-react";
import type { CouncilResponse } from "../types/council";
import { GiftProductImage } from "./GiftProductImage";
import { ModeBanner } from "./ModeBanner";
import { WorkshopSceneBackdrop } from "./WorkshopSceneBackdrop";

interface WinnerRevealScreenProps {
  council: CouncilResponse;
  isSaving: boolean;
  savedAlready: boolean;
  onSaveGift: (recipientLabel: string) => Promise<void>;
  onFindAnother: () => void;
}

export const WinnerRevealScreen: React.FC<WinnerRevealScreenProps> = ({
  council,
  isSaving,
  savedAlready,
  onSaveGift,
  onFindAnother,
}) => {
  const { santa_decision: decision } = council;
  const [showWhy, setShowWhy] = useState(false);

  const confetti = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        id: i,
        left: `${6 + ((i * 5.8) % 88)}%`,
        top: `${8 + ((i * 10.2) % 72)}%`,
        color: i % 3 === 0 ? "#FFC857" : i % 3 === 1 ? "#E63946" : "#FFFFFF",
        delay: (i % 5) * 0.25,
      })),
    []
  );

  const handleSave = async () => {
    if (savedAlready || isSaving) return;
    const label =
      council.request.recipient_name ||
      council.request.relationship ||
      "Special Recipient";
    await onSaveGift(label);
  };

  return (
    <section className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:py-8">
      {council.mode === "demo" && (
        <div className="mb-4">
          <ModeBanner mode={council.mode} notice={council.mode_notice} />
        </div>
      )}

      <div className="relative overflow-hidden rounded-[28px] border border-[#FFC857]/40 bg-[#10172B] p-6 shadow-2xl sm:p-10">
        <WorkshopSceneBackdrop dimmed spotlight />

        {/* Subtle golden sparkle particles */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {confetti.map((item) => (
            <motion.span
              key={item.id}
              animate={{ opacity: [0.2, 0.9, 0.2], scale: [0.8, 1.2, 0.8] }}
              transition={{ duration: 3.2, repeat: Infinity, delay: item.delay }}
              className="absolute h-2 w-2 rounded-full"
              style={{
                left: item.left,
                top: item.top,
                backgroundColor: item.color,
                boxShadow: `0 0 12px ${item.color}`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 mx-auto max-w-xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFC857]/55 bg-[#FFC857]/15 px-3.5 py-1 text-xs font-bold text-[#FFC857]">
            <Crown className="h-3.5 w-3.5" />
            Santa&apos;s Winning Gift
          </span>

          {/* Large Revealed Gift Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="mx-auto mt-5 max-w-sm overflow-hidden rounded-[24px] border-2 border-[#FFC857] shadow-[0_0_55px_rgba(255,200,87,0.3)]"
          >
            <GiftProductImage
              imageUrl={decision.image_url}
              giftName={decision.selected_gift_name}
              visualTheme={decision.visual_theme}
              className="aspect-[4/3] w-full"
            />
          </motion.div>

          {/* Gift Name & Estimated Price */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="mt-6"
          >
            <h1 className="font-display text-3xl leading-tight font-bold text-white sm:text-4xl">
              {decision.selected_gift_name}
            </h1>

            <div className="mt-2.5 flex items-baseline justify-center gap-2">
              <span className="font-display inline-flex items-center gap-0.5 text-2xl font-bold text-[#FFC857] sm:text-3xl">
                <IndianRupee className="h-6 w-6" />
                {decision.estimated_price_inr.toLocaleString("en-IN")}
              </span>
              <span className="text-xs text-[#B8C1D9]">(estimated price)</span>
            </div>

            {/* Santa's Short Explanation */}
            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-white/95 sm:text-base">
              {decision.why_selected}
            </p>
          </motion.div>

          {/* Optional Expandable "Why Santa chose this" */}
          <div className="mx-auto mt-5 max-w-lg rounded-2xl border border-white/12 bg-[#1C2540]/70 px-4 py-3 text-left">
            <button
              type="button"
              onClick={() => setShowWhy((prev) => !prev)}
              aria-expanded={showWhy}
              className="flex w-full items-center justify-between text-xs font-semibold text-[#FFC857]"
            >
              <span>Why Santa chose this</span>
              {showWhy ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>

            <AnimatePresence>
              {showWhy && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-3 space-y-2 border-t border-white/10 pt-3 text-xs leading-relaxed text-[#B8C1D9]">
                    <p>
                      <strong className="text-white">Interests:</strong>{" "}
                      {decision.interest_match_explanation}
                    </p>
                    <p>
                      <strong className="text-white">Budget:</strong>{" "}
                      {decision.budget_fit_explanation}
                    </p>
                    <p>
                      <strong className="text-white">Council Verdict:</strong>{" "}
                      {decision.why_won_against_others}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Primary CTA: Find Another Gift + Subtle Save Link */}
          <div className="mt-7 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={onFindAnother}
              className="inline-flex w-full max-w-xs items-center justify-center gap-2 rounded-2xl bg-[#E63946] px-7 py-4 text-base font-semibold text-white shadow-xl shadow-[#E63946]/30 transition hover:bg-[#FF4D5A] active:scale-[0.98]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Find Another Gift</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving || savedAlready}
              className={`inline-flex items-center gap-1.5 text-xs font-semibold transition ${
                savedAlready
                  ? "text-[#4CCB7B]"
                  : "text-[#B8C1D9] hover:text-[#FFC857]"
              }`}
            >
              {savedAlready ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Saved to Gift List</span>
                </>
              ) : (
                <>
                  <BookmarkCheck className="h-3.5 w-3.5" />
                  <span>{isSaving ? "Saving..." : "Save to Gift List"}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

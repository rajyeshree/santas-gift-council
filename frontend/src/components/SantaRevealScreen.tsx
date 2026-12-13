import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { IndianRupee, Play, RefreshCw, RotateCcw, Volume2, VolumeX } from "lucide-react";
import type { CouncilResponse } from "../types/council";
import { GiftProductImage } from "./GiftProductImage";
import { RevealAnimationPhase, SantaGiftOpening3D } from "./SantaGiftOpening3D";

interface SantaRevealScreenProps {
  council: CouncilResponse;
  onGiftOpened: () => void;
  onFindAnother: () => void;
}

export const SantaRevealScreen: React.FC<SantaRevealScreenProps> = ({
  council,
  onGiftOpened,
  onFindAnother,
}) => {
  const { santa_decision: decision } = council;
  const [animPhase, setAnimPhase] = useState<RevealAnimationPhase>("intro");
  const [replayToken, setReplayToken] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const musicStartedForReplayRef = useRef<number>(-1);

  useEffect(() => {
    if (animPhase === "opening" && musicStartedForReplayRef.current !== replayToken) {
      musicStartedForReplayRef.current = replayToken;
      const audio = audioRef.current;
      if (audio) {
        audio.currentTime = 0;
        audio.volume = 0.34;
        audio.muted = isMuted;
        audio
          .play()
          .then(() => setAutoplayBlocked(false))
          .catch(() => setAutoplayBlocked(true));
      }
    }
    if (animPhase === "revealed") {
      onGiftOpened();
    }
  }, [animPhase, replayToken, isMuted, onGiftOpened]);

  const handleToggleMute = () => {
    const audio = audioRef.current;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (audio) {
      audio.muted = nextMuted;
      if (!nextMuted && audio.paused) {
        audio
          .play()
          .then(() => setAutoplayBlocked(false))
          .catch(() => setAutoplayBlocked(true));
      }
    }
  };

  const handleManualPlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.34;
    audio.muted = false;
    setIsMuted(false);
    audio
      .play()
      .then(() => setAutoplayBlocked(false))
      .catch(() => setAutoplayBlocked(true));
  };

  const handleReplay = () => {
    setAnimPhase("intro");
    setReplayToken((prev) => prev + 1);
  };

  return (
    <section className="mx-auto max-w-5xl px-3 py-4 sm:px-6 lg:py-6">
      {/* Public-domain instrumental Jingle Bells */}
      <audio ref={audioRef} src="/audio/jingle-bells.wav" loop preload="auto" />

      <div className="relative overflow-hidden rounded-[28px] border border-[#FFC857]/35 bg-[#10172B] px-4 pt-5 pb-8 shadow-2xl sm:px-8 sm:pt-6 sm:pb-10">
        {/* Golden Magical Light Behind Santa */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 35%, rgba(255, 200, 87, 0.24), rgba(230, 57, 70, 0.08) 45%, rgba(16, 23, 43, 0.98) 78%)",
          }}
        />

        {/* Minimal Top Controls: Replay & Audio */}
        <div className="relative z-20 mb-2 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#1C2540]/85 px-3 py-1.5 text-xs font-medium text-[#B8C1D9] transition hover:border-[#FFC857]/50 hover:text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Replay Opening</span>
          </button>

          <div className="flex items-center gap-2">
            {autoplayBlocked && (
              <button
                type="button"
                onClick={handleManualPlay}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FFC857] px-3.5 py-1.5 text-xs font-bold text-[#10172B] shadow-lg hover:brightness-105"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Play Jingle Bells</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? "Unmute Jingle Bells music" : "Mute Jingle Bells music"}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#1C2540]/85 px-3 py-1.5 text-xs font-medium text-white transition hover:border-[#FFC857]/55"
            >
              {isMuted ? (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-[#B8C1D9]" />
                  <span>Muted</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-[#FFC857]" />
                  <span>Jingle Bells</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 3D SANTA & PRESENT STAGE + FLOATING REVEALED GIFT ABOVE OPENED BOX */}
        <div className="relative z-10">
          <SantaGiftOpening3D replayToken={replayToken} onPhaseChange={setAnimPhase} />

          {/* Selected Gift Rising Framed Right Above the Opened 3D Present */}
          <AnimatePresence>
            {animPhase === "revealed" && (
              <motion.div
                initial={{ opacity: 0, y: 36, scale: 0.65 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-center sm:bottom-7"
              >
                <div className="h-40 w-52 overflow-hidden rounded-2xl border-2 border-[#FFC857] bg-[#10172B]/95 p-1 shadow-[0_0_55px_rgba(255,200,87,0.65)] sm:h-48 sm:w-64">
                  <GiftProductImage
                    imageUrl={decision.image_url}
                    giftName={decision.selected_gift_name}
                    visualTheme={decision.visual_theme}
                    className="h-full w-full rounded-xl"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Status caption during reaching / opening */}
        {animPhase !== "revealed" && (
          <p className="font-display relative z-10 mt-3 text-center text-base font-bold text-[#FFC857]">
            {animPhase === "intro"
              ? "Santa brings out the chosen present..."
              : animPhase === "reaching"
              ? "Santa reaches down to open the gift..."
              : "Opening the present..."}
          </p>
        )}

        {/* FINAL REVEAL INFO (Only Gift Name, Estimated Price, Santa's Short Explanation, Find Another Gift) */}
        <AnimatePresence>
          {animPhase === "revealed" && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="relative z-10 mx-auto mt-5 max-w-xl text-center"
            >
              <h1 className="font-display text-3xl leading-tight font-bold text-white sm:text-4xl">
                {decision.selected_gift_name}
              </h1>

              <p className="font-display mt-2 inline-flex items-center gap-0.5 text-2xl font-bold text-[#FFC857]">
                <IndianRupee className="h-5 w-5" />
                {decision.estimated_price_inr.toLocaleString("en-IN")}
                <span className="ml-2 font-sans text-xs font-normal text-[#B8C1D9]">
                  (estimated price)
                </span>
              </p>

              <p className="mt-3 text-sm leading-relaxed text-white/95 sm:text-base">
                &ldquo;{decision.why_selected}&rdquo;
              </p>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={onFindAnother}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#E63946] px-8 py-4 text-base font-semibold text-white shadow-xl shadow-[#E63946]/30 transition hover:bg-[#FF4D5A] active:scale-[0.98]"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Find Another Gift</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

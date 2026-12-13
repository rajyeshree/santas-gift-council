import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Gift, Sparkles } from "lucide-react";
import { WorkshopSceneBackdrop } from "./WorkshopSceneBackdrop";

interface WelcomeScreenProps {
  onEnterWorkshop: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onEnterWorkshop }) => {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-88px)] max-w-6xl items-center px-4 py-8 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 1.03 }}
        transition={{ duration: 0.5 }}
        className="relative w-full overflow-hidden rounded-[28px] border border-[#FFC857]/25 bg-[#1C2540]/60 p-6 shadow-2xl sm:p-10 lg:p-14"
      >
        <WorkshopSceneBackdrop />

        <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
          {/* Left: Minimal Welcome Narrative */}
          <div className="text-center lg:col-span-6 lg:text-left">
            <motion.span
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="inline-flex items-center gap-2 rounded-full border border-[#FFC857]/40 bg-[#FFC857]/12 px-4 py-1.5 text-xs font-semibold text-[#FFC857]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Santa&apos;s Magical Gift Council
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18 }}
              className="font-display mt-5 text-4xl leading-tight font-bold text-white sm:text-5xl lg:text-6xl"
            >
              Welcome to{" "}
              <span className="bg-gradient-to-r from-[#FFC857] via-[#FFB84D] to-[#FF4D5A] bg-clip-text text-transparent">
                Santa&apos;s Workshop
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#B8C1D9] sm:text-lg lg:mx-0"
            >
              Finding the perfect gift is serious business. Fortunately, Santa has three very
              opinionated elves.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.34 }}
              className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start"
            >
              <button
                type="button"
                onClick={onEnterWorkshop}
                className="group inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-[#E63946] px-8 py-4 text-base font-semibold text-white shadow-xl shadow-[#E63946]/35 transition hover:bg-[#FF4D5A] active:scale-[0.98] sm:w-auto"
              >
                <Gift className="h-5 w-5 transition-transform group-hover:-rotate-6" />
                <span>Enter the Workshop</span>
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </button>
            </motion.div>
          </div>

          {/* Right: Santa Welcoming User in Warm Workshop */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="lg:col-span-6"
          >
            <div className="relative mx-auto max-w-md">
              <div
                className="absolute -inset-4 rounded-full opacity-60 blur-2xl"
                style={{
                  background:
                    "radial-gradient(circle, rgba(255, 200, 87, 0.32), rgba(230, 57, 70, 0.18), transparent 70%)",
                }}
              />
              <div className="relative overflow-hidden rounded-[26px] border-2 border-[#FFC857]/45 bg-[#10172B] shadow-2xl">
                <img
                  src="/images/santa-village.jpg"
                  alt="Santa Claus welcoming guests outside his glowing Christmas workshop surrounded by presents"
                  className="aspect-square w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10172B]/80 via-transparent to-transparent" />
                <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between rounded-2xl border border-white/15 bg-[#10172B]/75 px-4 py-2.5 backdrop-blur-md">
                  <div className="flex -space-x-2">
                    <img
                      src="/images/elf-practical.jpg"
                      alt="Practical Elf"
                      className="h-8 w-8 rounded-full border-2 border-[#39B86A] object-cover"
                    />
                    <img
                      src="/images/elf-sentimental.jpg"
                      alt="Sentimental Elf"
                      className="h-8 w-8 rounded-full border-2 border-[#F28BAA] object-cover"
                    />
                    <img
                      src="/images/elf-chaotic.jpg"
                      alt="Chaotic Elf"
                      className="h-8 w-8 rounded-full border-2 border-[#9B72CF] object-cover"
                    />
                  </div>
                  <span className="text-xs font-semibold text-[#FFC857]">
                    Council Table Waiting Inside
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

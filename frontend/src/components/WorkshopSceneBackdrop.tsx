import React from "react";

interface WorkshopSceneBackdropProps {
  dimmed?: boolean;
  spotlight?: boolean;
}

export const WorkshopSceneBackdrop: React.FC<WorkshopSceneBackdropProps> = ({
  dimmed = false,
  spotlight = false,
}) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]"
    >
      {/* Rich wooden + midnight workshop walls */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background:
            "radial-gradient(ellipse at 50% 25%, rgba(61, 41, 28, 0.72), rgba(28, 37, 64, 0.92) 55%, rgba(16, 23, 43, 0.98) 100%)",
          opacity: dimmed ? 0.55 : 1,
        }}
      />

      {/* Snow-covered arched workshop windows (left & right) */}
      <div className="absolute top-6 left-6 hidden h-44 w-32 overflow-hidden rounded-t-full border-4 border-[#4d301d] bg-[#0b1224] shadow-inner md:block">
        <div className="absolute inset-0 bg-gradient-to-b from-[#172342] to-[#0b1224]" />
        <div className="absolute top-5 left-6 h-1.5 w-1.5 rounded-full bg-[#FFC857] opacity-80" />
        <div className="absolute top-12 right-7 h-1 w-1 rounded-full bg-white opacity-70" />
        <div className="absolute top-20 left-10 h-1 w-1 rounded-full bg-white opacity-60" />
        {/* Window panes & snow sills */}
        <div className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 bg-[#4d301d]" />
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-[#4d301d]" />
        <div className="absolute right-0 bottom-0 left-0 h-3 bg-white/85 blur-[0.5px]" />
      </div>

      <div className="absolute top-6 right-6 hidden h-44 w-32 overflow-hidden rounded-t-full border-4 border-[#4d301d] bg-[#0b1224] shadow-inner md:block">
        <div className="absolute inset-0 bg-gradient-to-b from-[#172342] to-[#0b1224]" />
        <div className="absolute top-7 right-8 h-1.5 w-1.5 rounded-full bg-[#FFC857] opacity-80" />
        <div className="absolute top-14 left-6 h-1 w-1 rounded-full bg-white opacity-75" />
        <div className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 bg-[#4d301d]" />
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 bg-[#4d301d]" />
        <div className="absolute right-0 bottom-0 left-0 h-3 bg-white/85 blur-[0.5px]" />
      </div>

      {/* Warm fireplace hearth glow in center background */}
      <div
        className="fireplace-glow absolute top-8 left-1/2 h-72 w-80 -translate-x-1/2 rounded-full blur-[70px]"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 184, 77, 0.34), rgba(230, 57, 70, 0.14) 52%, transparent 72%)",
          opacity: dimmed ? 0.25 : 0.7,
        }}
      />

      {/* Hanging golden lanterns */}
      <div className="absolute top-0 left-1/4 hidden -translate-x-1/2 flex-col items-center sm:flex">
        <div className="h-5 w-0.5 bg-[#4d301d]" />
        <div className="h-5 w-4 rounded-b-lg border border-[#FFC857]/70 bg-[#FFC857]/40 shadow-[0_0_18px_rgba(255,200,87,0.7)]" />
      </div>
      <div className="absolute top-0 right-1/4 hidden translate-x-1/2 flex-col items-center sm:flex">
        <div className="h-5 w-0.5 bg-[#4d301d]" />
        <div className="h-5 w-4 rounded-b-lg border border-[#FFC857]/70 bg-[#FFC857]/40 shadow-[0_0_18px_rgba(255,200,87,0.7)]" />
      </div>

      {/* Golden spotlight cone for Final Gift Reveal */}
      {spotlight && (
        <div
          className="absolute inset-x-0 top-0 bottom-0"
          style={{
            background:
              "radial-gradient(ellipse 46% 62% at 50% 44%, rgba(255, 200, 87, 0.24), rgba(16, 23, 43, 0.72) 72%)",
          }}
        />
      )}
    </div>
  );
};

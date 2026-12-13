import React from "react";
import { Snowflake, Sparkles } from "lucide-react";

interface NavbarProps {
  onResetToWelcome: () => void;
  snowEnabled: boolean;
  onToggleSnow: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onResetToWelcome,
  snowEnabled,
  onToggleSnow,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#10172B]/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={onResetToWelcome}
          className="flex items-center gap-3 rounded-xl text-left transition hover:opacity-90"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#E63946] to-[#FFC857] shadow-md shadow-[#E63946]/25">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="font-display text-base font-bold tracking-tight text-white sm:text-lg">
            Santa&apos;s Gift Council
          </span>
        </button>

        <button
          type="button"
          onClick={onToggleSnow}
          aria-label={snowEnabled ? "Pause falling snow" : "Enable falling snow"}
          title={snowEnabled ? "Snow On" : "Snow Off"}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
            snowEnabled
              ? "border-[#75A9FF]/35 bg-[#1C2540]/85 text-[#75A9FF]"
              : "border-white/10 bg-[#1C2540]/60 text-[#B8C1D9]"
          }`}
        >
          <Snowflake className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
};

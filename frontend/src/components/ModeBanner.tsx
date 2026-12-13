import React from "react";
import { AlertTriangle, Sparkles } from "lucide-react";

interface ModeBannerProps {
  mode: "live_ai" | "demo";
  notice: string;
  modelUsed?: string | null;
}

export const ModeBanner: React.FC<ModeBannerProps> = ({ mode, notice, modelUsed }) => {
  if (mode === "live_ai") {
    return (
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#4CCB7B]/40 bg-[#183D32]/75 px-4 py-2.5 text-xs text-white sm:text-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#39B86A]/20 px-2.5 py-0.5 font-semibold text-[#4CCB7B]">
          <Sparkles className="h-3.5 w-3.5" />
          Live Gemini AI
        </span>
        <span className="text-[#B8C1D9]">
          {notice} {modelUsed ? `(${modelUsed})` : ""}
        </span>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="flex flex-wrap items-start gap-2.5 rounded-2xl border border-[#FFC857]/45 bg-[#3B2D25]/85 px-4 py-3 text-xs text-[#FFC857] sm:text-sm"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FFC857]" />
      <div>
        <span className="font-semibold text-white">Demo Workshop Mode: </span>
        <span className="text-[#FFE4A3]">{notice}</span>
      </div>
    </div>
  );
};

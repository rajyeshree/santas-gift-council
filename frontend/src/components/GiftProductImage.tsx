import React, { useEffect, useState } from "react";
import {
  BookOpen,
  Coffee,
  Compass,
  Cpu,
  Dumbbell,
  Gamepad2,
  Gift,
  Headphones,
  Heart,
  Palette,
  Sparkles,
  Wrench,
} from "lucide-react";

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") ?? "";

export function resolveImageSrc(url?: string | null): string | null {
  if (!url) return null;
  if (url.startsWith("/api/")) {
    return `${API_BASE}${url}`;
  }
  return url;
}

interface GiftProductImageProps {
  imageUrl?: string | null;
  giftName: string;
  visualTheme?: string;
  className?: string;
}

const THEME_PALETTE: Record<string, { gradient: string; accent: string; label: string }> = {
  music: {
    gradient: "from-[#44283D] via-[#222B46] to-[#10172B]",
    accent: "#F28BAA",
    label: "Audio & Music",
  },
  game: {
    gradient: "from-[#34264E] via-[#222B46] to-[#10172B]",
    accent: "#B18AE8",
    label: "Gaming Gear",
  },
  book: {
    gradient: "from-[#3B2D25] via-[#222B46] to-[#10172B]",
    accent: "#FFC857",
    label: "Books & Reading",
  },
  tech: {
    gradient: "from-[#183D32] via-[#1C2540] to-[#10172B]",
    accent: "#4CCB7B",
    label: "Tech & Gadgets",
  },
  coffee: {
    gradient: "from-[#3B2D25] via-[#29334F] to-[#10172B]",
    accent: "#FFB84D",
    label: "Kitchen & Brew",
  },
  art: {
    gradient: "from-[#44283D] via-[#29334F] to-[#10172B]",
    accent: "#F6A6C1",
    label: "Creative Studio",
  },
  fitness: {
    gradient: "from-[#183D32] via-[#222B46] to-[#10172B]",
    accent: "#39B86A",
    label: "Active & Fitness",
  },
  craft: {
    gradient: "from-[#1C2540] via-[#34264E] to-[#10172B]",
    accent: "#75A9FF",
    label: "DIY & Maker",
  },
  travel: {
    gradient: "from-[#1C2540] via-[#222B46] to-[#10172B]",
    accent: "#75A9FF",
    label: "Travel & Explore",
  },
  experience: {
    gradient: "from-[#34264E] via-[#1C2540] to-[#10172B]",
    accent: "#FFC857",
    label: "Experience",
  },
  cozy: {
    gradient: "from-[#44283D] via-[#3B2D25] to-[#10172B]",
    accent: "#F28BAA",
    label: "Cozy Keepsake",
  },
  gift: {
    gradient: "from-[#3B2D25] via-[#222B46] to-[#10172B]",
    accent: "#FFC857",
    label: "Curated Gift",
  },
};

const FallbackIllustration: React.FC<{ theme: string }> = ({ theme }) => {
  const key = theme.toLowerCase();
  const palette = THEME_PALETTE[key] ?? THEME_PALETTE.gift;

  const iconProps = { className: "h-14 w-14 sm:h-16 sm:w-16", strokeWidth: 1.6 };
  let IconNode = <Gift {...iconProps} />;
  if (key === "music") IconNode = <Headphones {...iconProps} />;
  else if (key === "game") IconNode = <Gamepad2 {...iconProps} />;
  else if (key === "book") IconNode = <BookOpen {...iconProps} />;
  else if (key === "tech") IconNode = <Cpu {...iconProps} />;
  else if (key === "coffee") IconNode = <Coffee {...iconProps} />;
  else if (key === "art") IconNode = <Palette {...iconProps} />;
  else if (key === "fitness") IconNode = <Dumbbell {...iconProps} />;
  else if (key === "craft") IconNode = <Wrench {...iconProps} />;
  else if (key === "travel") IconNode = <Compass {...iconProps} />;
  else if (key === "experience") IconNode = <Sparkles {...iconProps} />;
  else if (key === "cozy") IconNode = <Heart {...iconProps} />;

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${palette.gradient} p-3 text-center`}
    >
      <div
        className="flex h-20 w-20 items-center justify-center rounded-2xl border bg-[#10172B]/75 shadow-lg sm:h-24 sm:w-24"
        style={{ borderColor: `${palette.accent}66`, color: palette.accent }}
      >
        {IconNode}
      </div>
      <span
        className="mt-2 rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
        style={{ backgroundColor: `${palette.accent}22`, color: palette.accent }}
      >
        {palette.label}
      </span>
    </div>
  );
};

export const GiftProductImage: React.FC<GiftProductImageProps> = ({
  imageUrl,
  giftName,
  visualTheme = "gift",
  className = "",
}) => {
  const src = resolveImageSrc(imageUrl);
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setErrored(false);
  }, [src, giftName]);

  const showPhoto = Boolean(src) && !errored;

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-b from-[#1C2540] to-[#10172B] ${className}`}
    >
      {showPhoto ? (
        <>
          {!loaded && (
            <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#222B46] to-[#10172B]" />
          )}
          <img
            src={src!}
            alt={giftName}
            onLoad={() => setLoaded(true)}
            onError={() => setErrored(true)}
            className={`h-full w-full object-contain p-1.5 transition-opacity duration-300 ${
              loaded ? "opacity-100" : "opacity-0"
            }`}
          />
        </>
      ) : (
        <FallbackIllustration theme={visualTheme} />
      )}
    </div>
  );
};

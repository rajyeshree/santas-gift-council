import React from "react";
import {
  BookOpen,
  Coffee,
  Compass,
  Cpu,
  Dumbbell,
  Gamepad2,
  Gift,
  Heart,
  Music,
  Palette,
  Sparkles,
  Wrench,
} from "lucide-react";

interface GiftVisualIconProps {
  theme?: string;
  size?: "sm" | "md" | "lg";
}

export const GiftVisualIcon: React.FC<GiftVisualIconProps> = ({ theme = "gift", size = "md" }) => {
  const sizeClass =
    size === "lg" ? "h-16 w-16 rounded-2xl" : size === "sm" ? "h-10 w-10 rounded-xl" : "h-12 w-12 rounded-xl";
  const iconClass = size === "lg" ? "h-8 w-8" : size === "sm" ? "h-5 w-5" : "h-6 w-6";

  const iconMap: Record<string, { icon: React.ReactNode; bg: string; color: string }> = {
    game: {
      icon: <Gamepad2 className={iconClass} />,
      bg: "bg-[#34264E] border-[#B18AE8]/40",
      color: "text-[#B18AE8]",
    },
    music: {
      icon: <Music className={iconClass} />,
      bg: "bg-[#44283D] border-[#F6A6C1]/40",
      color: "text-[#F28BAA]",
    },
    book: {
      icon: <BookOpen className={iconClass} />,
      bg: "bg-[#1C2540] border-[#FFC857]/40",
      color: "text-[#FFC857]",
    },
    tech: {
      icon: <Cpu className={iconClass} />,
      bg: "bg-[#183D32] border-[#4CCB7B]/40",
      color: "text-[#39B86A]",
    },
    coffee: {
      icon: <Coffee className={iconClass} />,
      bg: "bg-[#3B2D25] border-[#FFB84D]/40",
      color: "text-[#FFB84D]",
    },
    art: {
      icon: <Palette className={iconClass} />,
      bg: "bg-[#44283D] border-[#F28BAA]/40",
      color: "text-[#F28BAA]",
    },
    fitness: {
      icon: <Dumbbell className={iconClass} />,
      bg: "bg-[#183D32] border-[#39B86A]/40",
      color: "text-[#39B86A]",
    },
    craft: {
      icon: <Wrench className={iconClass} />,
      bg: "bg-[#1C2540] border-[#75A9FF]/40",
      color: "text-[#75A9FF]",
    },
    travel: {
      icon: <Compass className={iconClass} />,
      bg: "bg-[#1C2540] border-[#75A9FF]/40",
      color: "text-[#75A9FF]",
    },
    experience: {
      icon: <Sparkles className={iconClass} />,
      bg: "bg-[#34264E] border-[#9B72CF]/40",
      color: "text-[#FFC857]",
    },
    cozy: {
      icon: <Heart className={iconClass} />,
      bg: "bg-[#44283D] border-[#F6A6C1]/40",
      color: "text-[#F28BAA]",
    },
    gift: {
      icon: <Gift className={iconClass} />,
      bg: "bg-[#3B2D25] border-[#FFC857]/45",
      color: "text-[#FFC857]",
    },
  };

  const entry = iconMap[theme.toLowerCase()] ?? iconMap.gift;

  return (
    <div
      className={`flex shrink-0 items-center justify-center border ${sizeClass} ${entry.bg} ${entry.color}`}
    >
      {entry.icon}
    </div>
  );
};

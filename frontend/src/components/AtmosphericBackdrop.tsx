import React, { useMemo } from "react";

interface AtmosphericBackdropProps {
  snowEnabled: boolean;
}

export const AtmosphericBackdrop: React.FC<AtmosphericBackdropProps> = ({ snowEnabled }) => {
  const flakes = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 3.7 + (i % 5) * 4) % 100}%`,
        size: 3 + (i % 4) * 1.5,
        duration: 11 + (i % 7) * 2.4,
        delay: -((i * 1.9) % 14),
        opacity: 0.25 + (i % 4) * 0.14,
      })),
    []
  );

  const stars = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        left: `${(i * 4.5 + 3) % 98}%`,
        top: `${(i * 6.3 + 4) % 58}%`,
        size: i % 3 === 0 ? 3 : 2,
        duration: 2.8 + (i % 5) * 0.9,
        delay: (i % 6) * 0.4,
      })),
    []
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#10172B]"
    >
      {/* Subtle midnight radial ambiance */}
      <div
        className="absolute -top-40 left-1/4 h-[520px] w-[520px] rounded-full opacity-35 blur-[130px]"
        style={{ background: "radial-gradient(circle, rgba(255,200,87,0.18), transparent 70%)" }}
      />
      <div
        className="absolute top-1/3 -right-24 h-[460px] w-[460px] rounded-full opacity-30 blur-[130px]"
        style={{ background: "radial-gradient(circle, rgba(230,57,70,0.20), transparent 70%)" }}
      />
      <div
        className="absolute -bottom-32 left-1/3 h-[420px] w-[420px] rounded-full opacity-25 blur-[130px]"
        style={{ background: "radial-gradient(circle, rgba(155,114,207,0.18), transparent 70%)" }}
      />

      {/* Twinkling golden stars */}
      {stars.map((star) => (
        <span
          key={star.id}
          className="star-twinkle absolute rounded-full bg-[#FFC857]"
          style={{
            left: star.left,
            top: star.top,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDuration: `${star.duration}s`,
            animationDelay: `${star.delay}s`,
            boxShadow: "0 0 8px rgba(255, 200, 87, 0.8)",
          }}
        />
      ))}

      {/* Subtle top string-light bokeh */}
      <div className="absolute top-0 left-0 right-0 flex justify-around px-6 opacity-40">
        {Array.from({ length: 12 }, (_, idx) => {
          const colors = ["#FFC857", "#E63946", "#39B86A", "#F28BAA", "#9B72CF"];
          const color = colors[idx % colors.length];
          return (
            <div key={idx} className="flex flex-col items-center">
              <div className="h-3 w-px bg-white/15" />
              <div
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: color,
                  boxShadow: `0 0 12px ${color}`,
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Subtle snowfall */}
      {snowEnabled &&
        flakes.map((flake) => (
          <span
            key={flake.id}
            className="snowflake absolute -top-4 rounded-full bg-white"
            style={{
              left: flake.left,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              opacity: flake.opacity,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
              filter: "blur(0.3px)",
            }}
          />
        ))}
    </div>
  );
};

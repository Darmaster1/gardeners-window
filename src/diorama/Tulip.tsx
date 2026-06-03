/**
 * Tulip.tsx — A single CSS tulip. Sways gently. Wiggles & drops a petal on click.
 */
import { useState } from "react";

interface TulipProps {
  color: string;          // CSS color string (e.g. "hsl(var(--tulip-rose))")
  height?: number;        // Stem height in px
  scale?: number;         // Overall scale
  swayClass?: string;     // Animation class
  delay?: number;         // Sway delay (s)
  onPetalDrop?: () => void;
}

export function Tulip({ color, height = 120, scale = 1, swayClass = "animate-sway-soft", delay = 0, onPetalDrop }: TulipProps) {
  const [wiggle, setWiggle] = useState(false);
  const [petals, setPetals] = useState<{ id: number; dx: number }[]>([]);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setWiggle(true);
    setTimeout(() => setWiggle(false), 600);
    const id = Date.now();
    const dx = (Math.random() - 0.5) * 80;
    setPetals((p) => [...p, { id, dx }]);
    setTimeout(() => setPetals((p) => p.filter((x) => x.id !== id)), 2400);
    onPetalDrop?.();
  };

  return (
    <div
      className={`relative ${swayClass} ${wiggle ? "animate-wiggle" : ""}`}
      style={{ animationDelay: `${delay}s`, transform: `scale(${scale})`, transformOrigin: "bottom center" }}
      onClick={handleClick}
      role="button"
      aria-label="A tulip"
    >
      {/* Stem */}
      <div
        className="mx-auto"
        style={{
          width: 4,
          height,
          background: `linear-gradient(180deg, hsl(var(--moss-light)), hsl(var(--moss-deep)))`,
          borderRadius: 2,
        }}
      />
      {/* Leaf */}
      <div
        className="absolute"
        style={{
          left: "50%",
          bottom: height * 0.35,
          width: 28,
          height: 60,
          background: `linear-gradient(135deg, hsl(var(--moss-light)), hsl(var(--moss-deep)))`,
          borderRadius: "100% 0 100% 0",
          transform: "translateX(-90%) rotate(-25deg)",
          transformOrigin: "bottom right",
        }}
      />
      {/* Bulb — three painterly petals */}
      <div
        className="absolute"
        style={{
          left: "50%",
          bottom: height - 4,
          width: 44,
          height: 52,
          transform: "translateX(-50%)",
          filter: "drop-shadow(0 4px 6px hsl(0 0% 0% / 0.25))",
        }}
      >
        <div style={{ position: "absolute", inset: 0, background: color, borderRadius: "50% 50% 50% 50% / 70% 70% 30% 30%" }} />
        <div style={{ position: "absolute", inset: 0, transform: "translateX(-30%) rotate(-18deg)", background: color, opacity: 0.85, borderRadius: "50% 50% 50% 50% / 80% 80% 30% 30%" }} />
        <div style={{ position: "absolute", inset: 0, transform: "translateX(30%) rotate(18deg)", background: color, opacity: 0.85, borderRadius: "50% 50% 50% 50% / 80% 80% 30% 30%" }} />
        {/* Highlight */}
        <div style={{ position: "absolute", top: 6, left: 12, width: 10, height: 14, background: "hsl(0 0% 100% / 0.35)", borderRadius: "50%", filter: "blur(2px)" }} />
      </div>

      {/* Falling petals */}
      {petals.map((p) => (
        <div
          key={p.id}
          className="absolute pointer-events-none"
          style={{
            left: "50%",
            bottom: height,
            width: 14,
            height: 18,
            background: color,
            borderRadius: "50% 50% 50% 50% / 70% 70% 30% 30%",
            ["--dx" as string]: `${p.dx}px`,
            animation: "petal-fall 2.2s ease-in forwards",
          }}
        />
      ))}
    </div>
  );
}

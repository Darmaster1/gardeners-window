/**
 * Puppy.tsx — A small CSS terrier asleep on the windowsill.
 * Click → wakes, wags tail, barks, scatters insects.
 */
import { useState } from "react";

interface PuppyProps {
  awake: boolean;          // Externally-controlled (for night-time flat pose)
  onWake: () => void;
  flat?: boolean;          // Lies flat & whines at midnight
}

export function Puppy({ awake, onWake, flat }: PuppyProps) {
  const [bouncing, setBouncing] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setBouncing(true);
    setTimeout(() => setBouncing(false), 400);
    onWake();
  };

  const tilt = flat ? "rotate(-4deg) translateY(8px)" : awake ? "rotate(-2deg) translateY(-2px)" : "rotate(0deg)";

  return (
    <div
      className="relative cursor-pointer select-none animate-breathe"
      style={{ width: 220, height: 130, transform: tilt, transition: "transform 0.4s ease" }}
      onClick={handleClick}
      role="button"
      aria-label="A small terrier"
      title="A sleeping terrier"
    >
      {/* Body — scruffy oval */}
      <div
        className="absolute"
        style={{
          left: 30, bottom: 0, width: 170, height: 80,
          background: `radial-gradient(ellipse at 30% 30%, hsl(34 32% 62%), hsl(28 36% 38%))`,
          borderRadius: "60% 50% 50% 60% / 70% 60% 60% 70%",
          boxShadow: "inset -8px -10px 14px hsl(20 30% 20% / 0.4), 0 6px 10px hsl(0 0% 0% / 0.3)",
        }}
      />
      {/* Scruffy fur tufts */}
      <div className="absolute" style={{ left: 50, bottom: 60, width: 30, height: 22, background: "hsl(28 36% 38%)", borderRadius: "50%", transform: "rotate(-20deg)" }} />
      <div className="absolute" style={{ left: 130, bottom: 62, width: 26, height: 20, background: "hsl(28 36% 38%)", borderRadius: "50%", transform: "rotate(15deg)" }} />

      {/* Head */}
      <div
        className="absolute"
        style={{
          left: 130, bottom: 30, width: 90, height: 78,
          background: `radial-gradient(ellipse at 30% 30%, hsl(36 34% 64%), hsl(28 36% 38%))`,
          borderRadius: "55% 60% 50% 50% / 60% 60% 50% 50%",
          boxShadow: "inset -6px -8px 12px hsl(20 30% 20% / 0.4)",
        }}
      />
      {/* Snout */}
      <div className="absolute" style={{ left: 188, bottom: 42, width: 32, height: 26, background: "hsl(34 28% 58%)", borderRadius: "60% 70% 50% 50%" }} />
      {/* Nose */}
      <div className="absolute" style={{ left: 210, bottom: 56, width: 10, height: 8, background: "hsl(20 20% 12%)", borderRadius: "50%" }} />
      {/* Eyes */}
      <div className="absolute" style={{ left: 168, bottom: 76, width: 8, height: awake && !flat ? 8 : 2, background: "hsl(20 20% 10%)", borderRadius: "50%", transition: "height 0.3s" }} />
      <div className="absolute" style={{ left: 188, bottom: 76, width: 8, height: awake && !flat ? 8 : 2, background: "hsl(20 20% 10%)", borderRadius: "50%", transition: "height 0.3s" }} />
      {/* Eyebrow tufts */}
      <div className="absolute" style={{ left: 162, bottom: 88, width: 18, height: 8, background: "hsl(28 36% 38%)", borderRadius: "50%", transform: "rotate(-10deg)" }} />
      <div className="absolute" style={{ left: 184, bottom: 88, width: 18, height: 8, background: "hsl(28 36% 38%)", borderRadius: "50%", transform: "rotate(10deg)" }} />
      {/* Ear */}
      <div className="absolute" style={{ left: 150, bottom: 92, width: 26, height: 30, background: "hsl(24 30% 30%)", borderRadius: "60% 60% 50% 50%", transform: "rotate(-20deg)" }} />

      {/* Tail */}
      <div
        className={`absolute origin-left ${awake && !flat ? "animate-wag" : ""}`}
        style={{
          left: 28, bottom: 56, width: 36, height: 10,
          background: "hsl(28 36% 38%)",
          borderRadius: "40% 60% 60% 40%",
          transform: awake && !flat ? "rotate(-30deg)" : "rotate(15deg)",
          transition: "transform 0.3s",
        }}
      />

      {/* Whine bubble at midnight */}
      {flat && (
        <div className="absolute" style={{ left: 200, bottom: 110, color: "hsl(var(--lavender-dust))", fontSize: 22, fontStyle: "italic" }}>
          ~
        </div>
      )}

      {/* Bounce indicator on wake */}
      {bouncing && (
        <div className="absolute" style={{ left: 180, bottom: 130, fontSize: 14, color: "hsl(var(--clay-deep))", fontFamily: "'IM Fell English SC', serif" }}>
          woof
        </div>
      )}
    </div>
  );
}

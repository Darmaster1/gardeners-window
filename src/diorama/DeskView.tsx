/**
 * DeskView.tsx — Easter egg close-up of an old wooden desk.
 * Whatever the user types appears as handwritten ink on paper.
 * Magic words: bloom (new tulip), button (puppy bark), home (window glow).
 */
import { useEffect, useState } from "react";

interface DeskViewProps {
  onExit: () => void;
  onBloom: () => void;
  onBark: () => void;
  onHome: () => void;
}

export function DeskView({ onExit, onBloom, onBark, onHome }: DeskViewProps) {
  const [text, setText] = useState("");
  const [inkBloom, setInkBloom] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onExit();
      if (e.key === "Backspace") { setText((t) => t.slice(0, -1)); return; }
      if (e.key === "Enter") {
        const lower = text.toLowerCase().trim();
        if (lower.endsWith("bloom")) {
          setInkBloom(true);
          setTimeout(() => { setInkBloom(false); onBloom(); }, 1600);
        } else if (lower.endsWith("button")) {
          onBark();
        } else if (lower.endsWith("home")) {
          onHome();
        }
        setText((t) => t + "\n");
        return;
      }
      if (e.key.length === 1) setText((t) => (t + e.key).slice(-300));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [text, onExit, onBloom, onBark, onHome]);

  return (
    <div
      className="absolute inset-0 z-[150] flex items-center justify-center"
      style={{
        background: "radial-gradient(ellipse at center, hsl(28 32% 22%), hsl(20 30% 8%))",
      }}
      onDoubleClick={onExit}
    >
      {/* Wooden desk surface */}
      <div className="absolute inset-0 wood-grain opacity-90" />
      <div className="vignette" />

      {/* Paper */}
      <div
        className="relative"
        style={{
          width: "min(560px, 80vw)",
          minHeight: 360,
          padding: "48px 56px",
          background: "linear-gradient(180deg, hsl(var(--paper)), hsl(36 28% 80%))",
          boxShadow: "0 20px 50px hsl(0 0% 0% / 0.6), inset 0 0 0 1px hsl(28 18% 70%)",
          transform: "rotate(-2deg)",
        }}
      >
        <div className="font-cursive whitespace-pre-wrap" style={{ color: "hsl(var(--ink))", fontSize: 22, lineHeight: 1.6, minHeight: 240 }}>
          {text}
          <span className="inline-block w-[2px] h-6 ml-0.5 align-middle" style={{ background: "hsl(var(--ink))", animation: "breathe 1s ease-in-out infinite" }} />
        </div>
        <div className="font-display text-xs mt-4 opacity-60 text-right" style={{ color: "hsl(var(--ink))" }}>
          (try: bloom · button · home — then press Enter)
        </div>

        {/* Ink bloom animation */}
        {inkBloom && (
          <div className="absolute" style={{ left: "50%", bottom: 60, width: 30, height: 40, animation: "ink-bloom 1.6s ease-out forwards" }}>
            <div style={{ width: 30, height: 40, background: "hsl(var(--tulip-rose))", borderRadius: "50% 50% 50% 50% / 70% 70% 30% 30%", boxShadow: "0 0 20px hsl(var(--tulip-rose) / 0.6)" }} />
          </div>
        )}
      </div>

      {/* Quill */}
      <div className="absolute" style={{ right: "18%", bottom: "22%", width: 6, height: 180, background: "linear-gradient(180deg, hsl(38 28% 80%), hsl(28 24% 60%))", transform: "rotate(28deg)", borderRadius: 3, transformOrigin: "bottom" }}>
        <div style={{ position: "absolute", top: -10, left: -10, width: 26, height: 60, background: "linear-gradient(180deg, hsl(36 30% 88%), hsl(30 24% 70%))", borderRadius: "50% 50% 30% 70%", transform: "rotate(-10deg)" }} />
      </div>
      {/* Ink bottle */}
      <div className="absolute" style={{ right: "22%", bottom: "12%", width: 60, height: 70 }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 30% 30%, hsl(220 40% 25%), hsl(220 40% 8%))", borderRadius: "20% 20% 40% 40%", boxShadow: "inset -4px -4px 8px hsl(0 0% 0% / 0.6)" }} />
        <div style={{ position: "absolute", top: -8, left: 18, width: 24, height: 14, background: "hsl(28 22% 18%)", borderRadius: "20% 20% 30% 30%" }} />
      </div>

      <button
        onClick={onExit}
        className="absolute top-6 right-6 px-4 py-2 font-display text-sm rounded-sm"
        style={{ background: "hsl(var(--paper))", color: "hsl(var(--ink))", boxShadow: "0 4px 8px hsl(0 0% 0% / 0.5)" }}
      >
        return to window
      </button>
    </div>
  );
}

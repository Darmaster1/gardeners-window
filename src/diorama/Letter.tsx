/**
 * Letter.tsx — Folded envelope on the sill. Opens to a handwritten poem.
 */
import { useEffect } from "react";

interface LetterProps {
  open: boolean;
  read: boolean;
  onToggle: () => void;
  onClose: () => void;
}

const POEM = [
  "In a garden tucked away,",
  "a man tended tulips every day.",
  "His puppy slept upon the sill,",
  "the fountain whispered, the wind grew still.",
  "A door stood quiet at the back of it all,",
  "behind it: buttons, behind it: a call.",
  "He never opened, he never strayed —",
  "he watered the tulips, and there he stayed.",
  "For some doors hum what they cannot tell;",
  "the garden heals — and so do you, as well.",
];

export function Letter({ open, read, onToggle, onClose }: LetterProps) {
  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <>
      {/* Envelope on sill */}
      <div
        onClick={(e) => { e.stopPropagation(); onToggle(); }}
        className="cursor-pointer relative hover:-translate-y-0.5 transition-transform"
        style={{ width: 70, height: 46 }}
        role="button"
        aria-label="A folded letter"
      >
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(180deg, hsl(var(--paper)), hsl(38 28% 80%))",
            borderRadius: 3,
            boxShadow: "0 2px 4px hsl(0 0% 0% / 0.35), inset 0 0 0 1px hsl(28 18% 60%)",
          }}
        />
        {/* Fold flap — closed if unread, open if read */}
        <div
          className="absolute"
          style={{
            top: 0, left: 0, right: 0, height: 26,
            background: "hsl(38 28% 82%)",
            clipPath: read
              ? "polygon(0 0, 100% 0, 100% 0, 50% 0, 0 0)"
              : "polygon(0 0, 100% 0, 50% 100%)",
            transition: "clip-path 0.4s",
            boxShadow: "0 1px 1px hsl(0 0% 0% / 0.2)",
          }}
        />
        {/* Wax seal */}
        <div
          className="absolute"
          style={{
            left: "50%", top: 18, width: 12, height: 12,
            transform: "translateX(-50%)",
            background: "radial-gradient(circle at 30% 30%, hsl(var(--tulip-rose)), hsl(var(--tulip-plum)))",
            borderRadius: "50%",
            boxShadow: "0 1px 2px hsl(0 0% 0% / 0.4)",
          }}
        />
      </div>

      {/* Modal letter */}
      {open && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-6"
          style={{ background: "hsl(0 0% 0% / 0.55)", backdropFilter: "blur(4px)" }}
          onClick={onClose}
        >
          <div
            className="relative animate-letter-open"
            style={{
              width: "min(620px, 92vw)",
              padding: "56px 56px 48px",
              background:
                "radial-gradient(ellipse at top left, hsl(var(--paper)), hsl(36 32% 82%)), linear-gradient(180deg, hsl(var(--paper)), hsl(36 32% 80%))",
              boxShadow: "0 30px 80px hsl(0 0% 0% / 0.5), inset 0 0 0 1px hsl(28 18% 70%)",
              transform: "rotate(-1deg)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Subtle paper texture */}
            <div className="absolute inset-0 pointer-events-none" style={{
              background: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence baseFrequency='0.9'/><feColorMatrix values='0 0 0 0 0.4  0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0.15 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")",
              mixBlendMode: "multiply",
              opacity: 0.4,
            }} />
            <div className="font-display text-center text-xl mb-6" style={{ color: "hsl(var(--ink))", letterSpacing: "0.1em" }}>
              ~ a letter from the gardener ~
            </div>
            <div className="font-cursive text-center" style={{ color: "hsl(var(--ink))", lineHeight: 1.9, fontSize: 19 }}>
              {POEM.map((line, i) => (
                <div key={i} style={{ marginBottom: 6 }}>{line}</div>
              ))}
            </div>
            <div className="font-cursive text-right mt-8" style={{ color: "hsl(var(--ink))", fontSize: 16, opacity: 0.8 }}>
              — yours, the gardener
            </div>
            <button
              onClick={onClose}
              className="absolute -top-3 -right-3 w-9 h-9 rounded-full font-display text-sm"
              style={{ background: "hsl(var(--wood))", color: "hsl(var(--paper))", boxShadow: "0 4px 8px hsl(0 0% 0% / 0.4)" }}
              aria-label="Close letter"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </>
  );
}

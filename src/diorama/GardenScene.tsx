/**
 * GardenScene.tsx — The full diorama. Window frame, parallax garden,
 * tulips, fountain, door, puppy on sill, letter, key, and all the magic.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { Tulip } from "./Tulip";
import { Puppy } from "./Puppy";
import { Door } from "./Door";
import { Letter } from "./Letter";
import { Key } from "./Key";
import { DeskView } from "./DeskView";
import { musicBox } from "./audio";

const STORAGE_KEY = "gardeners-window-state-v1";

interface SaveState {
  bloomed: boolean;
  extraTulips: { x: number; color: string }[];
  letterRead: boolean;
  bloomTyped: boolean;
}

const DEFAULT_STATE: SaveState = {
  bloomed: false,
  extraTulips: [],
  letterRead: false,
  bloomTyped: false,
};

const TULIP_COLORS = [
  "hsl(var(--tulip-rose))",
  "hsl(var(--tulip-coral))",
  "hsl(var(--tulip-butter))",
  "hsl(var(--tulip-plum))",
];

export function GardenScene() {
  // Persisted state
  const [state, setState] = useState<SaveState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? { ...DEFAULT_STATE, ...JSON.parse(raw) } : DEFAULT_STATE;
    } catch { return DEFAULT_STATE; }
  });
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
  }, [state]);

  // Ephemeral state
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [puppyAwake, setPuppyAwake] = useState(false);
  const [puppyFlat, setPuppyFlat] = useState(false);
  const [insects, setInsects] = useState<{ id: number; sx: number; sy: number; x: number; y: number }[]>([]);
  const [doorState, setDoorState] = useState<"closed" | "ajar" | "open">("closed");
  const [keyGlow, setKeyGlow] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [ghost, setGhost] = useState(false);
  const [otherShadow, setOtherShadow] = useState(false);
  const [deskView, setDeskView] = useState(false);
  const [muted, setMuted] = useState(false);
  const [musicStarted, setMusicStarted] = useState(false);
  const [windowGlow, setWindowGlow] = useState(false);
  const [isNight, setIsNight] = useState(false);

  const wakeTimer = useRef<number | null>(null);
  const doorTimer = useRef<number | null>(null);

  // ----- Time of day -----
  useEffect(() => {
    const check = () => {
      const h = new Date().getHours();
      const m = new Date().getMinutes();
      const night = h >= 20 || h < 6;
      setIsNight(night);
      // Within 5 mins of midnight → Other Mother shadow
      const nearMidnight = (h === 23 && m >= 55) || (h === 0 && m <= 5);
      if (nearMidnight && !otherShadow) {
        setOtherShadow(true);
        setPuppyFlat(true);
      }
    };
    check();
    const t = setInterval(check, 30_000);
    return () => clearInterval(t);
  }, [otherShadow]);

  // Apply theme classes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("is-night", isNight);
    root.classList.toggle("is-other", doorState !== "closed");
    root.classList.toggle("is-bloom", state.bloomed);
  }, [isNight, doorState, state.bloomed]);

  // ----- Music: start on first interaction -----
  const startMusic = useCallback(() => {
    if (musicStarted) return;
    musicBox.start();
    setMusicStarted(true);
  }, [musicStarted]);

  useEffect(() => {
    musicBox.setMode(doorState !== "closed" ? "minor" : "major");
  }, [doorState]);

  // ----- Parallax mouse tracking -----
  const onMove = (e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x, y });
  };

  // ----- Puppy interactions -----
  const wakePuppy = () => {
    startMusic();
    setPuppyAwake(true);
    setPuppyFlat(false);
    musicBox.bark();
    // Insects scatter
    const newBugs = Array.from({ length: 6 }, (_, i) => ({
      id: Date.now() + i,
      sx: (Math.random() - 0.5) * 300,
      sy: -Math.random() * 200 - 50,
      x: 200 + Math.random() * 600,
      y: 200 + Math.random() * 200,
    }));
    setInsects(newBugs);
    setTimeout(() => setInsects([]), 1800);
    if (wakeTimer.current) clearTimeout(wakeTimer.current);
    wakeTimer.current = window.setTimeout(() => setPuppyAwake(false), 4000);
  };

  // Rapid clicks dispel the Other Mother shadow at midnight
  const handleSceneClick = () => {
    startMusic();
    if (otherShadow) {
      // each click adds; once accumulated, dispel
      setOtherShadow(false);
      setPuppyFlat(false);
      musicBox.bark();
    }
  };

  // ----- Door interactions -----
  const handleDoor = () => {
    startMusic();
    if (doorState === "ajar") {
      // Click while ajar → ghost gardener appears
      setGhost(true);
      setTimeout(() => setGhost(false), 3500);
      return;
    }
    if (doorState === "open") return;

    if (keyGlow) {
      // Open fully — ghost pets puppy, garden blooms
      setDoorState("open");
      setGhost(true);
      setKeyGlow(false);
      setState((s) => ({ ...s, bloomed: true }));
      musicBox.chime();
      if (doorTimer.current) clearTimeout(doorTimer.current);
      doorTimer.current = window.setTimeout(() => {
        setDoorState("closed");
        setGhost(false);
      }, 9000);
      return;
    }

    setDoorState("ajar");
    if (doorTimer.current) clearTimeout(doorTimer.current);
    doorTimer.current = window.setTimeout(() => setDoorState("closed"), 8000);
  };

  // ----- Key -----
  const handleKey = () => {
    startMusic();
    setKeyGlow(true);
    musicBox.chime();
    setTimeout(() => setKeyGlow(false), 12_000);
  };

  // ----- Letter -----
  const toggleLetter = () => {
    startMusic();
    setLetterOpen((o) => !o);
    if (!letterOpen) setState((s) => ({ ...s, letterRead: true }));
  };

  // ----- Desk magic words -----
  const handleBloomTyped = () => {
    setDeskView(false);
    setState((s) => {
      const newTulip = {
        x: 8 + Math.random() * 84,
        color: TULIP_COLORS[Math.floor(Math.random() * TULIP_COLORS.length)],
      };
      return { ...s, bloomTyped: true, extraTulips: [...s.extraTulips, newTulip] };
    });
    musicBox.chime();
  };
  const handleButtonTyped = () => { musicBox.bark(); };
  const handleHomeTyped = () => {
    setWindowGlow(true);
    setTimeout(() => setWindowGlow(false), 3500);
    musicBox.chime();
  };

  // ----- Mute toggle -----
  const toggleMute = () => {
    startMusic();
    musicBox.setMute(!muted);
    setMuted(!muted);
  };

  // ----- Double-click frame to enter desk -----
  const handleFrameDoubleClick = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement;
    if (t.dataset.frame === "true") setDeskView(true);
  };

  // Compose extra tulips for bloom state
  const extraTulipsForBloom: { x: number; color: string }[] = state.bloomed
    ? [
        { x: 18, color: "hsl(var(--tulip-butter))" },
        { x: 78, color: "hsl(var(--tulip-rose))" },
        { x: 92, color: "hsl(var(--tulip-coral))" },
      ]
    : [];

  if (deskView) {
    return (
      <DeskView
        onExit={() => setDeskView(false)}
        onBloom={handleBloomTyped}
        onBark={handleButtonTyped}
        onHome={handleHomeTyped}
      />
    );
  }

  return (
    <div
      className="relative w-full h-full overflow-hidden"
      onMouseMove={onMove}
      onClick={handleSceneClick}
      onDoubleClick={handleFrameDoubleClick}
      style={{ background: "hsl(var(--wood-dark))" }}
    >
      {/* ===== Window glass area (parallax garden lives inside) ===== */}
      <div
        className="absolute"
        style={{
          left: "8%", top: "8%", right: "8%", bottom: "8%",
          background: `linear-gradient(180deg,
            hsl(var(--sky)) 0%,
            hsl(var(--sky-deep)) 60%,
            hsl(var(--moss)) 100%)`,
          boxShadow: "inset 0 0 80px hsl(0 0% 0% / 0.45)",
          overflow: "hidden",
          transition: "background 1.2s ease, box-shadow 1s ease",
          ...(windowGlow ? { boxShadow: "inset 0 0 120px hsl(var(--tulip-butter) / 0.55), 0 0 60px hsl(var(--tulip-butter) / 0.4)" } : {}),
        }}
      >
        {/* Sky layer (slowest parallax) */}
        <div
          className="absolute inset-0"
          style={{
            transform: `translate(${parallax.x * -8}px, ${parallax.y * -6}px)`,
            transition: "transform 0.4s ease-out",
          }}
        >
          {/* Sun / moon */}
          <div
            className="absolute"
            style={{
              left: "70%", top: "12%", width: 90, height: 90,
              background: isNight
                ? "radial-gradient(circle at 35% 35%, hsl(220 30% 88%), hsl(220 30% 60%))"
                : "radial-gradient(circle at 35% 35%, hsl(46 90% 88%), hsl(38 70% 60%))",
              borderRadius: "50%",
              filter: "blur(0.5px)",
              boxShadow: isNight ? "0 0 60px hsl(220 40% 70% / 0.5)" : "0 0 80px hsl(46 80% 70% / 0.6)",
            }}
          />
          {/* Distant hills */}
          <div className="absolute" style={{ left: 0, right: 0, bottom: "40%", height: "30%", background: `linear-gradient(180deg, hsl(var(--lavender) / 0.6), hsl(var(--moss) / 0.7))`, clipPath: "polygon(0 60%, 15% 30%, 30% 50%, 50% 20%, 70% 45%, 85% 25%, 100% 50%, 100% 100%, 0 100%)" }} />
        </div>

        {/* Background garden (medium parallax) — fountain + door */}
        <div
          className="absolute inset-0"
          style={{
            transform: `translate(${parallax.x * -20}px, ${parallax.y * -12}px)`,
            transition: "transform 0.3s ease-out",
          }}
        >
          {/* Fountain */}
          <div className="absolute" style={{ left: "50%", bottom: "32%", transform: "translateX(-50%)", width: 120, height: 80 }}>
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 30, background: "radial-gradient(ellipse at center, hsl(var(--clay)), hsl(var(--clay-deep)))", borderRadius: "50%" }} />
            <div style={{ position: "absolute", bottom: 22, left: "50%", transform: "translateX(-50%)", width: 18, height: 50, background: "linear-gradient(180deg, hsl(var(--clay)), hsl(var(--clay-deep)))", borderRadius: 4 }} />
            <div style={{ position: "absolute", bottom: 60, left: "50%", transform: "translateX(-50%)", width: 60, height: 14, background: "radial-gradient(ellipse at center, hsl(var(--clay)), hsl(var(--clay-deep)))", borderRadius: "50%" }} />
            {/* Water trickle */}
            <div className="animate-breathe" style={{ position: "absolute", bottom: 70, left: "50%", transform: "translateX(-50%)", width: 4, height: 10, background: "hsl(220 50% 80% / 0.8)", borderRadius: 4, boxShadow: "0 0 6px hsl(220 50% 80% / 0.6)" }} />
          </div>

          {/* The tiny door — back of garden */}
          <div className="absolute" style={{ left: "20%", bottom: "44%" }}>
            <Door state={doorState} onClick={handleDoor} />
          </div>

          {/* Ghost gardener silhouette */}
          {ghost && (
            <div
              className="absolute pointer-events-none animate-ghost-fade"
              style={{
                left: "20%", bottom: "38%",
                width: 70, height: 180,
                background: "linear-gradient(180deg, hsl(var(--lavender-dust) / 0.75), transparent)",
                clipPath: "polygon(40% 0, 60% 0, 70% 25%, 75% 100%, 25% 100%, 30% 25%)",
                filter: "blur(2px)",
              }}
            />
          )}
        </div>

        {/* Mid-ground: tulip bed */}
        <div
          className="absolute inset-x-0 bottom-0"
          style={{
            height: "55%",
            transform: `translate(${parallax.x * -32}px, ${parallax.y * -16}px)`,
            transition: "transform 0.25s ease-out",
          }}
        >
          {/* Grass mound */}
          <div className="absolute inset-x-0 bottom-0 h-full" style={{ background: `linear-gradient(180deg, transparent 0%, hsl(var(--moss) / 0.5) 30%, hsl(var(--moss-deep)) 100%)` }} />
          {/* Grass blades */}
          {Array.from({ length: 40 }).map((_, i) => (
            <div
              key={i}
              className="absolute animate-sway-soft"
              style={{
                left: `${(i / 40) * 100}%`,
                bottom: `${Math.random() * 12}%`,
                width: 2, height: 14 + Math.random() * 14,
                background: `hsl(var(--moss-light))`,
                borderRadius: 2,
                animationDelay: `${(i % 7) * 0.4}s`,
                opacity: 0.7,
              }}
            />
          ))}

          {/* Tulip rows */}
          {[
            { x: 12, h: 110, c: TULIP_COLORS[0], d: 0.0 },
            { x: 28, h: 130, c: TULIP_COLORS[2], d: 0.6 },
            { x: 42, h: 100, c: TULIP_COLORS[1], d: 1.2 },
            { x: 60, h: 120, c: TULIP_COLORS[3], d: 0.3 },
            { x: 72, h: 140, c: TULIP_COLORS[0], d: 0.9 },
            { x: 88, h: 105, c: TULIP_COLORS[2], d: 1.5 },
          ].map((t, i) => (
            <div key={i} className="absolute" style={{ left: `${t.x}%`, bottom: 12, transform: "translateX(-50%)" }}>
              <Tulip color={t.c} height={t.h} delay={t.d} />
            </div>
          ))}

          {/* Persistent extra tulips from bloom + typed */}
          {[...extraTulipsForBloom, ...state.extraTulips].map((t, i) => (
            <div key={`extra-${i}`} className="absolute" style={{ left: `${t.x}%`, bottom: 8, transform: "translateX(-50%)" }}>
              <Tulip color={t.color} height={100 + Math.random() * 30} delay={i * 0.4} swayClass="animate-sway-strong" />
            </div>
          ))}

          {/* Insects (scatter on puppy wake) */}
          {insects.map((bug) => (
            <div
              key={bug.id}
              className="absolute pointer-events-none"
              style={{
                left: bug.x, bottom: bug.y,
                width: 8, height: 8,
                background: "hsl(var(--other-button))",
                borderRadius: "50%",
                boxShadow: "0 0 6px hsl(var(--other-button) / 0.8), inset 0 0 0 1.5px hsl(20 20% 10%)",
                ["--sx" as string]: `${bug.sx}px`,
                ["--sy" as string]: `${bug.sy}px`,
                animation: "scatter 1.6s ease-out forwards",
              }}
            />
          ))}
        </div>

        {/* Frost overlay at night */}
        {isNight && <div className="frost-overlay" />}

        {/* Other Mother shadow at midnight */}
        {otherShadow && (
          <div
            className="absolute pointer-events-none"
            style={{
              top: 0, bottom: 0, left: 0,
              width: 180,
              background: "linear-gradient(90deg, transparent, hsl(282 30% 4% / 0.85) 30%, hsl(282 30% 4% / 0.95) 50%, hsl(282 30% 4% / 0.85) 70%, transparent)",
              clipPath: "polygon(35% 0, 65% 0, 70% 18%, 75% 100%, 25% 100%, 30% 18%)",
              filter: "blur(1px)",
              animation: "shadow-pass 7s linear infinite",
            }}
          >
            {/* Button eyes */}
            <div className="absolute" style={{ left: "40%", top: "10%", width: 14, height: 14, background: "hsl(var(--other-button))", borderRadius: "50%", boxShadow: "0 0 16px hsl(var(--other-button))" }} />
            <div className="absolute" style={{ left: "55%", top: "10%", width: 14, height: 14, background: "hsl(var(--other-button))", borderRadius: "50%", boxShadow: "0 0 16px hsl(var(--other-button))" }} />
          </div>
        )}

        {/* Vignette inside the window */}
        <div className="vignette" />
      </div>

      {/* ===== Wooden window frame ===== */}
      {/* Outer frame planks */}
      <div data-frame="true" className="absolute inset-0 pointer-events-none">
        {/* top */}
        <div data-frame="true" className="absolute top-0 left-0 right-0 wood-grain pointer-events-auto" style={{ height: "8%", boxShadow: "inset 0 -8px 12px hsl(0 0% 0% / 0.5)" }} />
        {/* bottom — windowsill */}
        <div data-frame="true" className="absolute bottom-0 left-0 right-0 wood-grain pointer-events-auto" style={{ height: "8%", boxShadow: "inset 0 8px 12px hsl(0 0% 0% / 0.5)" }} />
        {/* left */}
        <div data-frame="true" className="absolute top-0 bottom-0 left-0 wood-grain-v pointer-events-auto" style={{ width: "8%", boxShadow: "inset -8px 0 12px hsl(0 0% 0% / 0.5)" }} />
        {/* right */}
        <div data-frame="true" className="absolute top-0 bottom-0 right-0 wood-grain-v pointer-events-auto" style={{ width: "8%", boxShadow: "inset 8px 0 12px hsl(0 0% 0% / 0.5)" }} />

        {/* Center mullion (cross bar) */}
        <div data-frame="true" className="absolute wood-grain pointer-events-auto" style={{ left: "8%", right: "8%", top: "50%", height: 12, transform: "translateY(-50%)", boxShadow: "0 4px 8px hsl(0 0% 0% / 0.4)" }} />
        <div data-frame="true" className="absolute wood-grain-v pointer-events-auto" style={{ top: "8%", bottom: "8%", left: "50%", width: 12, transform: "translateX(-50%)", boxShadow: "4px 0 8px hsl(0 0% 0% / 0.4)" }} />
      </div>

      {/* ===== Sill items: puppy, letter, key (z-index above frame inner shadow) ===== */}
      <div className="absolute pointer-events-none" style={{ left: 0, right: 0, bottom: "8%", height: 0 }}>
        {/* Puppy on left of sill */}
        <div className="absolute pointer-events-auto" style={{ left: "12%", bottom: -10 }}>
          <Puppy awake={puppyAwake} flat={puppyFlat} onWake={wakePuppy} />
        </div>
        {/* Letter + key on right of sill */}
        <div className="absolute pointer-events-auto flex items-end gap-6" style={{ right: "14%", bottom: 12 }}>
          <Key glowing={keyGlow} used={state.bloomed} onClick={handleKey} />
          <Letter
            open={letterOpen}
            read={state.letterRead}
            onToggle={toggleLetter}
            onClose={() => setLetterOpen(false)}
          />
        </div>
      </div>

      {/* ===== UI: mute, hint ===== */}
      <button
        onClick={(e) => { e.stopPropagation(); toggleMute(); }}
        className="absolute top-4 right-4 z-[100] w-10 h-10 rounded-full font-display text-lg pointer-events-auto"
        style={{
          background: "hsl(var(--paper) / 0.85)",
          color: "hsl(var(--ink))",
          boxShadow: "0 4px 8px hsl(0 0% 0% / 0.4)",
          border: "1px solid hsl(var(--border))",
        }}
        aria-label={muted ? "Unmute music" : "Mute music"}
        title={muted ? "Unmute" : "Mute"}
      >
        {muted ? "🔇" : "🎵"}
      </button>

      <div
        className="absolute bottom-3 left-1/2 -translate-x-1/2 font-display text-xs px-3 py-1 rounded-sm pointer-events-none z-[100]"
        style={{ color: "hsl(var(--paper))", background: "hsl(0 0% 0% / 0.4)", letterSpacing: "0.1em" }}
      >
        the gardener's window · double-click the frame
      </div>

      {/* Page-level grain overlay (above everything) */}
      <div className="grain-overlay" />
    </div>
  );
}

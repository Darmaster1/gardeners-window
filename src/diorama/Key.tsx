/**
 * Key.tsx — Rusty golden key on the sill. Glows after click.
 */
interface KeyProps {
  glowing: boolean;
  used: boolean;
  onClick: () => void;
}

export function Key({ glowing, used, onClick }: KeyProps) {
  return (
    <div
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      className={`cursor-pointer relative hover:-translate-y-0.5 transition-transform ${glowing ? "animate-glow-pulse" : ""}`}
      style={{ width: 70, height: 26 }}
      role="button"
      aria-label="An old key"
      title={used ? "the key has been turned" : "an old, rusty key"}
    >
      {/* Bow (the round end) */}
      <div
        className="absolute"
        style={{
          left: 0, top: 0, width: 26, height: 26,
          background: glowing
            ? "radial-gradient(circle at 30% 30%, hsl(var(--other-button)), hsl(38 60% 38%))"
            : "radial-gradient(circle at 30% 30%, hsl(46 50% 56%), hsl(28 40% 28%))",
          borderRadius: "50%",
          boxShadow: "inset -2px -2px 4px hsl(0 0% 0% / 0.5), 0 2px 3px hsl(0 0% 0% / 0.4)",
        }}
      >
        <div className="absolute" style={{ left: 9, top: 9, width: 8, height: 8, background: "hsl(var(--wood-dark))", borderRadius: "50%" }} />
      </div>
      {/* Shaft */}
      <div
        className="absolute"
        style={{
          left: 22, top: 11, width: 40, height: 4,
          background: glowing
            ? "linear-gradient(180deg, hsl(var(--other-button)), hsl(38 50% 32%))"
            : "linear-gradient(180deg, hsl(46 50% 56%), hsl(28 40% 28%))",
          borderRadius: 2,
        }}
      />
      {/* Teeth */}
      <div className="absolute" style={{ left: 56, top: 15, width: 4, height: 8, background: glowing ? "hsl(var(--other-button))" : "hsl(46 50% 50%)" }} />
      <div className="absolute" style={{ left: 50, top: 15, width: 3, height: 6, background: glowing ? "hsl(var(--other-button))" : "hsl(46 50% 50%)" }} />
    </div>
  );
}

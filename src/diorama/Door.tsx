/**
 * Door.tsx — A tiny wooden door at the back of the garden.
 * Closed: dark wood with iron hinges.
 * Cracked open: dark gap with two glowing button eyes peering out.
 * Fully open (after key): wide open, ghost gardener appears.
 */
interface DoorProps {
  state: "closed" | "ajar" | "open";
  onClick: () => void;
}

export function Door({ state, onClick }: DoorProps) {
  return (
    <div
      className="relative cursor-pointer"
      style={{ width: 60, height: 100, perspective: 400 }}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      role="button"
      aria-label="A tiny door"
    >
      {/* Doorway / dark interior */}
      <div
        className="absolute inset-0"
        style={{
          background: state === "closed"
            ? "hsl(var(--wood-dark))"
            : "radial-gradient(ellipse at center, hsl(282 60% 8%), hsl(0 0% 0%))",
          borderRadius: "50% 50% 4% 4% / 30% 30% 4% 4%",
          boxShadow: "inset 0 0 18px hsl(0 0% 0% / 0.7)",
        }}
      >
        {/* Button eyes inside, visible when ajar/open */}
        {state !== "closed" && (
          <>
            <div
              className="absolute animate-glow-pulse"
              style={{
                left: 16, top: 36, width: 10, height: 10,
                background: "hsl(var(--other-button))",
                borderRadius: "50%",
                boxShadow: "0 0 12px hsl(var(--other-button) / 0.9), inset 0 0 0 2px hsl(20 20% 10%)",
              }}
            />
            <div
              className="absolute animate-glow-pulse"
              style={{
                left: 34, top: 36, width: 10, height: 10,
                background: "hsl(var(--other-button))",
                borderRadius: "50%",
                boxShadow: "0 0 12px hsl(var(--other-button) / 0.9), inset 0 0 0 2px hsl(20 20% 10%)",
                animationDelay: "0.3s",
              }}
            />
            {/* Stitches across each button */}
            <div className="absolute" style={{ left: 17, top: 40, width: 8, height: 1, background: "hsl(20 20% 10%)" }} />
            <div className="absolute" style={{ left: 35, top: 40, width: 8, height: 1, background: "hsl(20 20% 10%)" }} />
          </>
        )}
      </div>

      {/* The door panel itself, hinged on the left */}
      <div
        className="absolute inset-0 wood-grain-v"
        style={{
          borderRadius: "50% 50% 4% 4% / 30% 30% 4% 4%",
          transformOrigin: "left center",
          transform:
            state === "closed" ? "rotateY(0deg)" :
            state === "ajar"   ? "rotateY(-25deg)" :
                                 "rotateY(-78deg)",
          transition: "transform 1.2s cubic-bezier(.4,.1,.2,1)",
          boxShadow: "inset -4px 0 8px hsl(0 0% 0% / 0.5), 4px 4px 8px hsl(0 0% 0% / 0.4)",
        }}
      >
        {/* Door knob */}
        <div className="absolute" style={{ right: 8, top: "50%", width: 6, height: 6, background: "hsl(46 60% 50%)", borderRadius: "50%", boxShadow: "0 0 4px hsl(0 0% 0% / 0.6)" }} />
        {/* Hinges */}
        <div className="absolute" style={{ left: 0, top: 14, width: 8, height: 4, background: "hsl(20 10% 18%)" }} />
        <div className="absolute" style={{ left: 0, bottom: 14, width: 8, height: 4, background: "hsl(20 10% 18%)" }} />
      </div>
    </div>
  );
}

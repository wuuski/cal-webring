import type { ReactNode } from "react";

/**
 * Swappable hand-drawn background layers (sky, left/right trees, ground).
 *
 * To swap in your own hand-drawn assets, replace the files in `public/bg/`
 * (or drop in `.png` / `.webp` files and update the paths in `SCENE_ASSETS`).
 *
 * Recommended canvas aspect ratios when drawing replacements:
 *  - sky:        1600 x 360  (transparent cloud layer over the sky gradient)
 *  - treesLeft:   380 x 860  (anchored bottom-left, transparent background)
 *  - treesRight:  380 x 860  (anchored bottom-right, transparent background)
 *  - ground:     1600 x 200  (horizon/curb line right at the top edge to meet the gate feet)
 */
export const SCENE_ASSETS = {
  sky: "/bg/sky.svg",
  treesLeft: "/bg/trees-left.svg",
  treesRight: "/bg/trees-right.svg",
  ground: "/bg/ground.svg",
} as const;

export default function SceneBackground() {
  return (
    <>
      {/* Mobile (< md) sky sits behind all text (z-0) so it never blocks or fades the title */}
      <div
        aria-hidden="true"
        className="md:hidden fixed top-0 left-0 right-0 z-0 h-[260px] pointer-events-none overflow-hidden select-none"
        style={{
          background:
            "linear-gradient(to bottom, #7abce8 0%, #a6d5f3 40%, #cde6f7 100%)",
        }}
      >
        <img
          src={SCENE_ASSETS.sky}
          alt=""
          className="w-full h-full object-cover object-top"
        />
      </div>

      {/* Desktop (md+) sky sits above scrolling table rows (z-15) and behind Sather Gate (z-20)
          so scrolled rows fade out cleanly behind the arch at any screen width. */}
      <div
        aria-hidden="true"
        className="hidden md:block fixed top-0 left-0 right-0 z-[15] h-[340px] pointer-events-none overflow-hidden select-none"
        style={{
          background:
            "linear-gradient(to bottom, #7abce8 0%, #a6d5f3 35%, #cde6f7 62%, rgba(205, 230, 247, 0) 100%)",
        }}
      >
        <img
          src={SCENE_ASSETS.sky}
          alt=""
          className="w-full max-w-[2000px] h-full mx-auto object-cover object-top"
        />
      </div>

      {/* Trees sit in front of the sky (z-16) and behind the ground/gate/RingGraph.
          On tall screens where the ground scales up, trees rise with the ground horizon. */}
      <div
        aria-hidden="true"
        className="hidden md:block fixed inset-0 z-[16] pointer-events-none overflow-hidden select-none"
      >
        <img
          src={SCENE_ASSETS.treesLeft}
          alt=""
          className="absolute left-0 h-[680px] max-h-[78vh] w-auto object-contain object-left-bottom opacity-95"
          style={{ bottom: "max(-24px, calc(100vh - 865px))" }}
        />
        <img
          src={SCENE_ASSETS.treesRight}
          alt=""
          className="absolute right-0 h-[680px] max-h-[78vh] w-auto object-contain object-right-bottom opacity-90 lg:opacity-80"
          style={{ bottom: "max(-24px, calc(100vh - 865px))" }}
        />
      </div>

      {/* Tall-screen ground: only has height when viewport > ~835px (so gate never floats on large monitors).
          Sits at z-17 (above scrolling table z-10, below Sather Gate z-20) so table text scrolls behind the ground. */}
      <div
        aria-hidden="true"
        className="hidden md:block fixed bottom-0 left-0 right-0 z-[17] pointer-events-none overflow-hidden select-none"
        style={{ height: "max(0px, calc(100vh - 832px))" }}
      >
        <img
          src={SCENE_ASSETS.ground}
          alt=""
          className="w-full h-full object-cover object-top"
        />
      </div>
    </>
  );
}

/**
 * Ground band anchored at the bottom of the document so its top curb connects
 * directly to the bottom of the sticky Sather Gate and appears when scrolling
 * to the bottom on standard screens.
 */
export function SceneGround({ children }: { children?: ReactNode }) {
  return (
    <div
      className="relative z-[18] w-full -mt-[28px] overflow-hidden flex items-center justify-center"
      style={{ minHeight: "max(190px, calc(100vh - 832px))" }}
    >
      <img
        src={SCENE_ASSETS.ground}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-top pointer-events-none select-none"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

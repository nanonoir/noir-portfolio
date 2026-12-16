/*
 * Every tunable of the interactive character. Lengths are SVG units of the
 * source viewBox (0 130 1122 1170); times are milliseconds unless noted.
 */

export type SpringParams = { stiffness: number; damping: number };

export const CHARACTER_VIEWBOX = { x: 0, y: 130, width: 1122, height: 1170 } as const;

export const CHARACTER_CONFIG = {
  /** Longest simulated step, in seconds, so a long frame never makes a spring explode. */
  maxStep: 1 / 30,
  /** Desk line: the torso is anchored here so the hands stay planted. */
  deskY: 1248,
  /** Where the head hinges on the neck. */
  headPivot: { x: 565, y: 690 },
  /** Centre of the face; the pointer is measured from here. */
  faceCenter: { x: 556, y: 446 },
  /** The neck path blends from the torso (at torsoY) to the head (at headY). */
  neck: { torsoY: 699, headY: 608 },
  head: {
    maxDegrees: 2.5,
    maxShiftX: 10,
    maxShiftY: 6,
    spring: { stiffness: 55, damping: 11 } satisfies SpringParams,
  },
  /** Extra shift inside the head, per unit of look, to fake depth. */
  depth: { featuresX: 2, featuresY: 1.5, browsX: 1 },
  lean: {
    maxDegrees: 0.7,
    /** |nx| below this does not lean at all. */
    deadzone: 0.35,
    spring: { stiffness: 18, damping: 8 } satisfies SpringParams,
  },
  breath: { amplitude: 0.004, periodMs: 4500 },
  eyes: {
    maxX: 12,
    maxY: 8,
    /** Pointer distance (px) at which the pupils reach their limit. */
    reachPx: 450,
    spring: { stiffness: 260, damping: 30 } satisfies SpringParams,
    left: { x: 494, y: 446 },
    right: { x: 617, y: 446 },
  },
  blink: {
    minDelay: 2500,
    maxDelay: 6000,
    closeMs: 70,
    openMs: 90,
    /** Share of blinks followed by a quick second one. */
    doubleChance: 0.15,
    doubleGapMs: 140,
    /** Pupils flatten to this fraction of their height when closed. */
    closedScale: 0.1,
  },
  brow: {
    rise: 14,
    holdMs: 450,
    /** Reduced motion: brows jump up and drop back after this long. */
    reducedHoldMs: 900,
    riseSpring: { stiffness: 300, damping: 34.6 } satisfies SpringParams,
    returnSpring: { stiffness: 60, damping: 15.5 } satisfies SpringParams,
  },
  /** Cached geometry of the box is refreshed at least this often, in ms. */
  rectRefreshMs: 500,
} as const;

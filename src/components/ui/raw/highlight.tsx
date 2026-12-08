"use client"

import { cn } from "cn"

import { Highlight as SharedHighlight, type HighlightProps as SharedHighlightProps } from "@/lib/miscellaneous-ui/highlight/mui-highlight"
import { highlightClamp as clamp, pointsEnvelope, ribbonPath, smoothPath, sweepCoverage, type HighlightInkShape, type HighlightPoint, type HighlightStation } from "@/lib/miscellaneous-ui/highlight/mui-highlight-geometry"
import type { HighlightShapes, HighlightVariant } from "@/lib/miscellaneous-ui/highlight/mui-highlight-lines"

const number = (value: number) => Math.round(value * 100) / 100
/** Deterministic 0–1 noise: the line index is the only seed, so a line draws the same stroke on every render. */
const noise = (line: number, step: number) => {
  let hash = Math.imul(line + 1, 0x9e3779b1) ^ Math.imul(step + 1, 0x85ebca6b)
  hash = Math.imul(hash ^ (hash >>> 15), 0x2c1b3c6d)
  return ((hash ^ (hash >>> 13)) >>> 0) / 4294967296
}
const jitter = (line: number, step: number, amount: number) => (noise(line, step) * 2 - 1) * amount

const rawHighlightShapes: HighlightShapes = {
  // A hand-dragged highlighter: rough top and bottom edges, a slight tilt that flips from line to line and bitten ends.
  marker: (width, height, line) => {
    const steps = Math.max(2, Math.round(width / 12))
    const rough = Math.min(3, height * 0.14)
    const tilt = Math.min(1.5, height * 0.08) * (line % 2 ? -1 : 1)
    const bleed = Math.min(3, height * 0.15)
    const span = width + bleed * 2
    const edge = (step: number, base: number, seed: number) => {
      const x = -bleed + (span * step) / steps
      return `${number(x)} ${number(base + tilt * (0.5 - step / steps) + jitter(line, seed + step, rough))}`
    }
    const bite = (side: number, seed: number) => [0.72, 0.5, 0.28].map((share, index) => {
      const depth = (index === 1 ? -1 : 1) * (1 + noise(line, seed + index) * bleed)
      return `${number((side ? -bleed : width + bleed) + (side ? -depth : depth))} ${number(height * (side ? share : 1 - share))}`
    })
    const top = Array.from({ length: steps + 1 }, (_, step) => edge(step, 0, 0))
    const bottom = Array.from({ length: steps + 1 }, (_, step) => edge(steps - step, height, 500))
    return `M${[...top, ...bite(0, 1000), ...bottom, ...bite(1, 2000)].join("L")}Z`
  },
  // A wobbly pen stroke that flicks past the end of the line.
  underline: (width, height, line) => {
    const middle = height / 2
    const steps = Math.max(2, Math.round(width / 18))
    const wobble = Math.min(1.5, Math.max(0.6, height * 0.5))
    const overshoot = 3 + noise(line, 3000) * 3
    const points = Array.from({ length: steps + 1 }, (_, step) => [(width * step) / steps, middle + (step ? jitter(line, 3001 + step, wobble) : 0)])
    points.push([width + overshoot, middle - 1 - noise(line, 3500) * 2])
    // Quadratic midpoints keep the stroke continuous through every wobble.
    const curve = points.slice(1, -1).map(([x, y], index) => {
      const [nextX, nextY] = points[index + 2]
      const last = index === points.length - 3
      return `Q${number(x)} ${number(y)} ${number(last ? nextX : (x + nextX) / 2)} ${number(last ? nextY : (y + nextY) / 2)}`
    })
    return `M${number(points[0][0] - 1)} ${number(points[0][1])}${curve.join("")}`
  },
}

const signed = (line: number, step: number) => noise(line, step) * 2 - 1

/** Subtle treatment: unequal manual contours and slanted, flicked pen ends, never an equally spaced sawtooth. */
const rawHighlightInkShapes: Record<HighlightVariant, HighlightInkShape> = {
  marker: (width, height, line) => {
    const amp = Math.min(2.5, height * 0.1)
    // The knot count saturates, so a long line gets longer curves rather than more teeth.
    const knots = clamp(Math.round(width / 90), 1, 4)
    const at = (k: number) => width * clamp((k + 1 + (noise(line, 10 + k) - 0.5) * 0.7) / (knots + 1), 0.08, 0.92)
    const edge = (seed: number, base: number) => Array.from({ length: knots }, (_, k): HighlightPoint => [at(k), base + signed(line, seed + k) * amp * (0.35 + 0.65 * noise(line, seed + 9 + k))])
    // Unequal, slanted starts and ends: the pen lands short and flicks past the far end.
    const [startReach, endReach] = [1.5 + noise(line, 1) * 3, 3 + noise(line, 2) * 5]
    const [startSlant, endSlant] = [(noise(line, 3) - 0.5) * height * 0.3, (noise(line, 4) - 0.5) * height * 0.3]
    const [bumpStart, bumpEnd] = [1 + noise(line, 5) * 2, 2 + noise(line, 6) * 4]
    const topLeft: HighlightPoint = [-startReach + startSlant, signed(line, 7) * amp * 0.5]
    const bottomLeft: HighlightPoint = [-startReach - startSlant, height + signed(line, 8) * amp * 0.5]
    const topRight: HighlightPoint = [width + endReach + endSlant, signed(line, 9) * amp * 0.5]
    const bottomRight: HighlightPoint = [width + endReach - endSlant, height + signed(line, 11) * amp * 0.5]
    const top = [topLeft, ...edge(100, 0), topRight]
    const bottom = [bottomRight, ...edge(200, height).reverse(), bottomLeft]
    const rightControl: HighlightPoint = [Math.max(topRight[0], bottomRight[0]) + bumpEnd, height / 2]
    const leftControl: HighlightPoint = [Math.min(topLeft[0], bottomLeft[0]) - bumpStart, height / 2]
    const d = `M${number(topLeft[0])} ${number(topLeft[1])}${smoothPath(top)}Q${number(rightControl[0])} ${number(rightControl[1])} ${number(bottomRight[0])} ${number(bottomRight[1])}${smoothPath(bottom)}Q${number(leftControl[0])} ${number(leftControl[1])} ${number(topLeft[0])} ${number(topLeft[1])}Z`
    const bounds = pointsEnvelope([...top, ...bottom, rightControl, leftControl], 1)
    // A hand drag: the leading edge is uneven but fixed, and the finished contour never changes during travel.
    return { d, bounds, coverage: sweepCoverage(bounds, [3 + noise(line, 40) * 5, 4 + noise(line, 41) * 6, 2 + noise(line, 42) * 5, 5 + noise(line, 43) * 5]) }
  },
  // A filled pen stroke: heavy where it lands, bounded pressure drift, lifting thinner past the end.
  underline: (width, height, line) => {
    const knots = clamp(Math.round(width / 110), 1, 3)
    const overshoot = 3 + noise(line, 3) * 4
    const xs = [0, ...Array.from({ length: knots }, (_, k) => width * clamp((k + 1 + (noise(line, 10 + k) - 0.5) * 0.6) / (knots + 1), 0.1, 0.9)), width + overshoot]
    const drift = Math.min(1.2, height * 0.4)
    const stations = xs.map((x, index): HighlightStation => {
      const [first, last] = [index === 0, index === xs.length - 1]
      const t = height * (first ? 1.05 : last ? 0.5 : 0.72 + noise(line, 20 + index) * 0.4)
      const c = height / 2 + (first ? 0 : signed(line, 30 + index) * drift) - (last ? 1 + noise(line, 40) * 1.5 : 0)
      return { x, c, t }
    })
    const { d, points } = ribbonPath(stations)
    const bounds = pointsEnvelope(points, 1)
    return { d, bounds, coverage: sweepCoverage(bounds, [3 + noise(line, 44) * 4, 2 + noise(line, 45) * 4]) }
  },
}

type HighlightProps = Omit<SharedHighlightProps, "shapes" | "inkShapes" | "defs">

function Highlight({ className, ...props }: HighlightProps) {
  return <SharedHighlight {...props} shapes={rawHighlightShapes} inkShapes={rawHighlightInkShapes} className={cn("mui-raw-highlight", className)} />
}

export { Highlight, rawHighlightShapes, rawHighlightInkShapes, type HighlightProps }

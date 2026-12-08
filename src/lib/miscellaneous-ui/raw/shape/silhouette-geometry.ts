import { paths } from "./paths";

export const silhouetteNames = ["landscape", "portrait"] as const;
export interface SilhouetteGeometry {
  path: string;
  viewBox: readonly [number, number, number, number];
}
export type SilhouetteShape = (typeof silhouetteNames)[number] | SilhouetteGeometry;
export interface ResolvedSilhouette extends SilhouetteGeometry {
  normalizedPath: string;
  valid: boolean;
  custom: boolean;
  name: (typeof silhouetteNames)[number];
}

const decimal = "[+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)";
const separator = "[\\s,]+";
const pair = `${decimal}${separator}${decimal}`;
// One explicit M, bounded explicit cubics, one terminal Z. Not an SVG parser.
const contour = new RegExp(`^\\s*M[\\s,]*${pair}(?:[\\s,]*C[\\s,]*${pair}${separator}${pair}${separator}${pair}){1,64}[\\s,]*Z\\s*$`);

function descriptor(name: (typeof silhouetteNames)[number]): SilhouetteGeometry {
  return { path: paths[name].rest, viewBox: paths[name].viewBox.split(" ").map(Number) as [number, number, number, number] };
}

function validated(input: unknown): input is SilhouetteGeometry {
  if (!input || typeof input !== "object") return false;
  const { path, viewBox } = input as Partial<SilhouetteGeometry>;
  if (typeof path !== "string" || path.length > 8192 || !Array.isArray(viewBox) || viewBox.length !== 4) return false;
  const [x, y, width, height] = viewBox;
  if (!viewBox.every(value => typeof value === "number" && Number.isFinite(value)) || x !== 0 || y !== 0 || width < 1 || height < 1 || width > 4096 || height > 4096 || width / height < 1 / 8 || width / height > 8 || !contour.test(path)) return false;
  const points = path.match(new RegExp(decimal, "g"))!.map(Number);
  if (points.some((value, index) => !Number.isFinite(value) || value < 0 || value > (index % 2 === 0 ? width : height))) return false;
  if (points.at(-2) !== points[0] || points.at(-1) !== points[1]) return false;
  const xs = points.filter((_, index) => index % 2 === 0);
  const ys = points.filter((_, index) => index % 2 !== 0);
  return Math.max(...xs) > Math.min(...xs) && Math.max(...ys) > Math.min(...ys);
}

/** Invalid input always retains visible content and resolves to original landscape. */
export function resolveSilhouette(input: unknown = "landscape"): ResolvedSilhouette {
  const named = input === "landscape" || input === "portrait";
  const custom = !named && validated(input);
  const name = input === "portrait" ? "portrait" : "landscape";
  const geometry = custom ? input : descriptor(name);
  let coordinate = 0;
  const normalizedPath = geometry.path.replace(new RegExp(decimal, "g"), value => String(Number(value) / geometry.viewBox[coordinate++ % 2 === 0 ? 2 : 3]));
  return { ...geometry, normalizedPath, valid: named || custom, custom, name };
}

export function silhouetteNumber(value: unknown, fallback: number, min: number, max: number): number {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max ? value : fallback;
}

/** Keep color input in a single CSS value during SSR too. Browser rejects invalid
 * color syntax against the existing ink declaration; SVG paint URLs are not colors.
 */
export function silhouetteColor(value: unknown): string | undefined {
  if (typeof value !== "string" || value.length > 256 || !/^[a-zA-Z0-9#.,%() +\-/]+$/.test(value) || /(?:url|expression)\s*\(/i.test(value)) return undefined;
  return value;
}

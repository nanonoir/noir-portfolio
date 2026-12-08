import { presentationPaths, type RawProportion } from "./paths";

export function Outline({ proportion }: { proportion: RawProportion }) {
  const path = presentationPaths[proportion];
  return <svg aria-hidden="true" focusable="false" className="mui-raw-outline" viewBox={path.viewBox} preserveAspectRatio="none" data-proportion={proportion}>
    <path className="mui-raw-outline-shadow" d={path.rest} vectorEffect="non-scaling-stroke" />
    <path className="mui-raw-outline-ink" d={path.rest} vectorEffect="non-scaling-stroke" />
  </svg>;
}

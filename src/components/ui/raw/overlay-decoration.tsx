import { Outline } from "@/lib/miscellaneous-ui/raw/shape/outline";

/** Only paint participates in effects; the popup and its scroller stay stationary. */
export function OverlayDecoration() {
  return <div aria-hidden="true" className="mui-raw-decoration mui-interaction-pulse"><div className="mui-raw-decoration mui-interaction-tilt"><Outline proportion="overlay" /><div className="mui-raw-surface-conventional" /></div></div>;
}

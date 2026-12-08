"use client";
import type { ComponentProps } from "react";
import { Button } from "./button";

/** Use render={<a href="…" />} and nativeButton={false} for navigation. */
function LinkButton({ onKeyDown, onKeyUp, ...props }: Omit<ComponentProps<typeof Button>, "variant">) {
  return <Button {...props} variant="link" role={props.role ?? (props.nativeButton === false ? "link" : undefined)} onKeyDown={event => {
    onKeyDown?.(event);
    // Base UI Button gives rendered anchors button-like Space activation. A
    // navigation link must instead keep native scrolling and Enter behavior.
    if (event.key === " " && event.currentTarget.tagName === "A" && event.currentTarget.hasAttribute("href")) event.preventBaseUIHandler();
  }} onKeyUp={event => {
    onKeyUp?.(event);
    if (event.key === " " && event.currentTarget.tagName === "A" && event.currentTarget.hasAttribute("href")) event.preventBaseUIHandler();
  }} />;
}
export { LinkButton };

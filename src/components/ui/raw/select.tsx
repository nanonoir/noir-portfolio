"use client";
import { Select as Primitive } from "@base-ui/react/select";
import { CheckIcon, ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { Outline } from "@/lib/miscellaneous-ui/raw/shape/outline";
import { rawClassName } from "@/lib/miscellaneous-ui/raw/styles/class-name";
import { RawPortalScope, rawPopupStyle, type PortalScope } from "@/lib/miscellaneous-ui/raw/styles/portal-scope";
import type { RawEffects } from "@/lib/miscellaneous-ui/raw/styles/raw-effects";
import { OverlayDecoration } from "./overlay-decoration";

const Select = Primitive.Root;
function SelectGroup({ className, ...props }: Primitive.Group.Props) { return <Primitive.Group {...props} data-slot="select-group" className={rawClassName("mui-raw-list-group", className)} />; }
function SelectValue({ className, ...props }: Primitive.Value.Props) { return <Primitive.Value {...props} data-slot="select-value" className={rawClassName("mui-raw-select-value", className)} />; }
function SelectTrigger({ className, children, size = "default", effects, style, ...props }: Primitive.Trigger.Props & { size?: "sm" | "default"; effects?: RawEffects; "data-interaction"?: RawEffects["intensity"] }) {
  return <Primitive.Trigger {...props} data-slot="select-trigger" data-size={size} data-interaction={effects?.intensity ?? props["data-interaction"]} style={rawPopupStyle(effects, style)} className={rawClassName("mui-raw-select-trigger mui-interaction-target", className)}><div aria-hidden="true" className="mui-raw-decoration mui-interaction-pulse"><div className="mui-raw-decoration mui-interaction-tilt"><Outline proportion="wide" /><div className="mui-raw-button-conventional" /></div></div><span className="mui-raw-select-value">{children}</span><Primitive.Icon className="mui-raw-select-icon"><ChevronDownIcon /></Primitive.Icon></Primitive.Trigger>;
}
function SelectContent({ portalContainer, portalScope, effects, style, className, children, align = "center", alignOffset = 0, side = "bottom", sideOffset = 12, alignItemWithTrigger = true, ...props }: Primitive.Popup.Props & { portalContainer?: Primitive.Portal.Props["container"]; portalScope?: PortalScope; effects?: RawEffects; "data-interaction"?: RawEffects["intensity"] } & Pick<Primitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger">) {
  if (portalContainer === null && !portalScope) return null;
  return <Primitive.Portal container={portalContainer}><RawPortalScope scope={portalScope}><Primitive.Positioner align={align} alignOffset={alignOffset} side={side} sideOffset={sideOffset} alignItemWithTrigger={alignItemWithTrigger} collisionPadding={12} className="mui-raw-positioner"><Primitive.Popup {...props} data-slot="select-content" data-interaction={effects?.intensity ?? props["data-interaction"]} style={rawPopupStyle(effects, style)} className={rawClassName("mui-raw-select-popup mui-raw-overlay mui-interaction-target", className)}><OverlayDecoration /><SelectScrollUpButton /><Primitive.List className="mui-raw-list-body">{children}</Primitive.List><SelectScrollDownButton /></Primitive.Popup></Primitive.Positioner></RawPortalScope></Primitive.Portal>;
}
function SelectLabel({ className, ...props }: Primitive.GroupLabel.Props) { return <Primitive.GroupLabel {...props} data-slot="select-label" className={rawClassName("mui-raw-list-label", className)} />; }
function SelectItem({ className, children, ...props }: Primitive.Item.Props) { return <Primitive.Item {...props} data-slot="select-item" className={rawClassName("mui-raw-list-item", className)}><Primitive.ItemText>{children}</Primitive.ItemText><Primitive.ItemIndicator className="mui-raw-shortcut"><CheckIcon /></Primitive.ItemIndicator></Primitive.Item>; }
function SelectSeparator({ className, ...props }: Primitive.Separator.Props) { return <Primitive.Separator {...props} data-slot="select-separator" className={rawClassName("mui-raw-list-separator", className)} />; }
function SelectScrollUpButton({ className, ...props }: Primitive.ScrollUpArrow.Props) { return <Primitive.ScrollUpArrow {...props} data-slot="select-scroll-up-button" className={rawClassName("mui-raw-select-scroll", className)}><ChevronUpIcon /></Primitive.ScrollUpArrow>; }
function SelectScrollDownButton({ className, ...props }: Primitive.ScrollDownArrow.Props) { return <Primitive.ScrollDownArrow {...props} data-slot="select-scroll-down-button" className={rawClassName("mui-raw-select-scroll", className)}><ChevronDownIcon /></Primitive.ScrollDownArrow>; }
export { Select, SelectGroup, SelectValue, SelectTrigger, SelectContent, SelectLabel, SelectItem, SelectSeparator, SelectScrollUpButton, SelectScrollDownButton };

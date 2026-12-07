"use client";
import type { ComponentProps } from "react";
import { Dialog as Primitive } from "@base-ui/react/dialog";
import { XIcon } from "lucide-react";
import { cn } from "cn";
import { Button } from "./button";
import { rawClassName } from "@/lib/miscellaneous-ui/raw/styles/class-name";
import { RawPortalScope, type PortalScope } from "@/lib/miscellaneous-ui/raw/styles/portal-scope";

const Sheet = Primitive.Root;
const SheetTrigger = Primitive.Trigger;
const SheetClose = Primitive.Close;
const SheetPortal = Primitive.Portal;
function SheetOverlay({ className, ...props }: Primitive.Backdrop.Props) { return <Primitive.Backdrop {...props} data-slot="sheet-overlay" className={rawClassName("mui-raw-backdrop", className)} />; }
function SheetContent({ portalContainer, portalScope, className, children, side = "right", showCloseButton = true, ...props }: Primitive.Popup.Props & { portalContainer?: Primitive.Portal.Props["container"]; portalScope?: PortalScope; side?: "top" | "right" | "bottom" | "left"; showCloseButton?: boolean; "data-slot"?: string }) {
  if (portalContainer === null && !portalScope) return null;
  return <SheetPortal container={portalContainer}><RawPortalScope scope={portalScope}><SheetOverlay /><Primitive.Popup {...props} data-slot={props["data-slot"] ?? "sheet-content"} data-side={side} className={rawClassName("mui-raw-sheet mui-raw-edge-panel", className)}><div className="mui-raw-panel-body">{children}</div>{showCloseButton && <SheetClose render={<Button variant="ghost" size="icon-sm" className="mui-raw-overlay-close" />}><XIcon /><span className="sr-only">Close</span></SheetClose>}</Primitive.Popup></RawPortalScope></SheetPortal>;
}
function SheetHeader({ className, ...props }: ComponentProps<"div">) { return <div {...props} data-slot="sheet-header" className={cn("mui-raw-card-header", className)} />; }
function SheetFooter({ className, ...props }: ComponentProps<"div">) { return <div {...props} data-slot="sheet-footer" className={cn("mui-raw-card-footer", className)} />; }
function SheetTitle({ className, ...props }: Primitive.Title.Props) { return <Primitive.Title {...props} data-slot="sheet-title" className={rawClassName("mui-raw-card-title", className)} />; }
function SheetDescription({ className, ...props }: Primitive.Description.Props) { return <Primitive.Description {...props} data-slot="sheet-description" className={rawClassName("mui-raw-card-description", className)} />; }
export { Sheet, SheetTrigger, SheetClose, SheetPortal, SheetOverlay, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription };

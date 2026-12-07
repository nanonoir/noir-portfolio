"use client";
import type { ComponentProps } from "react";
import { Dialog as Primitive } from "@base-ui/react/dialog";
import { XIcon } from "lucide-react";
import { cn } from "cn";
import { rawClassName } from "@/lib/miscellaneous-ui/raw/styles/class-name";
import { RawPortalScope, rawPopupStyle, type PortalScope } from "@/lib/miscellaneous-ui/raw/styles/portal-scope";
import type { RawEffects } from "@/lib/miscellaneous-ui/raw/styles/raw-effects";
import { Button } from "./button";
import { OverlayDecoration } from "./overlay-decoration";

const Dialog = Primitive.Root;
const DialogTrigger = Primitive.Trigger;
const DialogPortal = Primitive.Portal;
const DialogClose = Primitive.Close;
function DialogOverlay({ className, ...props }: Primitive.Backdrop.Props) { return <Primitive.Backdrop {...props} data-slot="dialog-overlay" className={rawClassName("mui-raw-backdrop", className)} />; }
function DialogContent({ portalContainer, portalScope, effects, style, className, children, showCloseButton = true, ...props }: Primitive.Popup.Props & { portalContainer?: Primitive.Portal.Props["container"]; portalScope?: PortalScope; effects?: RawEffects; "data-interaction"?: RawEffects["intensity"]; showCloseButton?: boolean }) {
  if (portalContainer === null && !portalScope) return null;
  return <DialogPortal container={portalContainer}><RawPortalScope scope={portalScope}><DialogOverlay /><Primitive.Popup {...props} data-slot="dialog-content" data-interaction={effects?.intensity ?? props["data-interaction"]} className={rawClassName("mui-raw-dialog mui-raw-overlay mui-interaction-target", className)} style={rawPopupStyle(effects, style)}>
    <OverlayDecoration /><div className="mui-raw-overlay-body">{children}</div>
    {showCloseButton && <DialogClose render={<Button variant="ghost" size="icon-sm" className="mui-raw-overlay-close" />}><XIcon /><span className="sr-only">Close</span></DialogClose>}
  </Primitive.Popup></RawPortalScope></DialogPortal>;
}
function DialogHeader({ className, ...props }: ComponentProps<"div">) { return <div {...props} data-slot="dialog-header" className={cn("mui-raw-card-header", className)} />; }
function DialogFooter({ className, children, showCloseButton = false, ...props }: ComponentProps<"div"> & { showCloseButton?: boolean }) { return <div {...props} data-slot="dialog-footer" className={cn("mui-raw-card-footer", className)}>{children}{showCloseButton && <DialogClose render={<Button variant="outline" />}>Close</DialogClose>}</div>; }
function DialogTitle({ className, ...props }: Primitive.Title.Props) { return <Primitive.Title {...props} data-slot="dialog-title" className={rawClassName("mui-raw-card-title", className)} />; }
function DialogDescription({ className, ...props }: Primitive.Description.Props) { return <Primitive.Description {...props} data-slot="dialog-description" className={rawClassName("mui-raw-card-description", className)} />; }
export { Dialog, DialogTrigger, DialogPortal, DialogClose, DialogOverlay, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription };

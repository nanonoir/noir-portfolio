"use client";
import type { CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react";
import { cn } from "cn";

/** Light-only. Mount in a safe Raw scope, not beneath a transformed ancestor. */
function Toaster({ className, icons, style, toastOptions, ...props }: Omit<ToasterProps, "theme">) {
  const classNames = toastOptions?.classNames;
  // Sonner's unlayered stylesheet owns layout/transforms. Its supported style
  // slots supply scoped paint without competing with stack/swipe geometry.
  return <Sonner {...props} theme="light" className={cn("mui-raw-toaster", className)} icons={{ success: <CircleCheckIcon />, info: <InfoIcon />, warning: <TriangleAlertIcon />, error: <OctagonXIcon />, loading: <Loader2Icon className="mui-raw-toast-loading" />, ...icons }} style={{ "--normal-bg": "var(--popover)", "--normal-text": "var(--popover-foreground)", "--normal-border": "var(--border)", "--border-radius": "var(--mui-raw-overlay-radius)", ...style } as CSSProperties} toastOptions={{ ...toastOptions, style: { background: "var(--popover)", color: "var(--popover-foreground)", border: "1.5px solid var(--border)", borderRadius: "var(--mui-raw-overlay-radius)", boxShadow: "3px 4px 0 var(--border)", fontFamily: "var(--font-sans)", ...toastOptions?.style }, actionButtonStyle: { background: "var(--primary)", color: "var(--primary-foreground)", border: "1px solid var(--border)", borderRadius: "var(--mui-raw-control-radius)", ...toastOptions?.actionButtonStyle }, cancelButtonStyle: { background: "var(--secondary)", color: "var(--secondary-foreground)", ...toastOptions?.cancelButtonStyle }, classNames: { ...classNames, toast: cn("mui-raw-toast", classNames?.toast), title: cn("mui-raw-toast-title", classNames?.title), description: cn("mui-raw-toast-description", classNames?.description), actionButton: cn("mui-raw-toast-action", classNames?.actionButton), cancelButton: cn("mui-raw-toast-cancel", classNames?.cancelButton) } }} />;
}
export { Toaster };

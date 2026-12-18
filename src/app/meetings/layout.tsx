import type { Metadata } from "next";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ThemeScript } from "@/components/providers/theme-script";
import { fontVariables } from "@/app/fonts";
import { SEO_ORIGIN } from "@/i18n/routes";
import "@/app/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SEO_ORIGIN),
  robots: { index: false, follow: false },
};

export default function MeetingsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${fontVariables} h-full antialiased`}>
      <body
        className="flex min-h-full flex-col bg-background text-foreground"
        data-style="raw"
        data-shape="irregular"
        data-interaction="expressive"
      >
        <ThemeScript />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}

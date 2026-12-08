import { IBM_Plex_Mono } from "next/font/google";
import localFont from "next/font/local";

// The Neue Montreal files are proprietary: git-ignored and provisioned by
// scripts/fetch-fonts.mjs. The package has no Medium (500); only 400 and 600
// are requested.
export const neueMontreal = localFont({
  src: [
    { path: "../assets/fonts/neue-montreal/PPNeueMontreal-Regular.otf", weight: "400", style: "normal" },
    { path: "../assets/fonts/neue-montreal/PPNeueMontreal-Italic.otf", weight: "400", style: "italic" },
    { path: "../assets/fonts/neue-montreal/PPNeueMontreal-Semibold.otf", weight: "600", style: "normal" },
  ],
  variable: "--font-neue-montreal",
  display: "swap",
  fallback: ["Helvetica Neue", "Helvetica", "Arial", "sans-serif"],
});

export const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const fontVariables = `${neueMontreal.variable} ${ibmPlexMono.variable}`;

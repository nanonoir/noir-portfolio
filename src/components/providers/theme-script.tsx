"use client";

import { useEffect, useState } from "react";
import { THEME_STORAGE_KEY } from "@/components/providers/theme-constants";

// Runs before first paint: an explicit stored choice wins, otherwise the
// system preference. Keeps the `dark` class in step with what ThemeProvider
// resolves on the client, so there is no flash and no hydration mismatch.
const script = `(function(){try{var s=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});var d=s==="dark"||(s!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

// Flipped after the first hydration. A language switch soft-navigates between
// `[locale]` root layouts and remounts this component on the client, where a
// `<script>` would never run and React warns about it. Those remounts are not
// hydrations, so rendering nothing there cannot cause a mismatch; the theme is
// already applied and ThemeProvider owns it from then on.
let hasHydrated = false;

export function ThemeScript() {
  const [shouldRender] = useState(() => !hasHydrated);

  useEffect(() => {
    hasHydrated = true;
  }, []);

  return shouldRender ? <script dangerouslySetInnerHTML={{ __html: script }} /> : null;
}

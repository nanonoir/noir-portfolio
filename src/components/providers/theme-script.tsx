import { THEME_STORAGE_KEY } from "@/components/providers/theme-constants";

// Runs before first paint: an explicit stored choice wins, otherwise the
// system preference. Keeps the `dark` class in step with what ThemeProvider
// resolves on the client, so there is no flash and no hydration mismatch.
const script = `(function(){try{var s=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});var d=s==="dark"||(s!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

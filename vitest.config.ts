import path from "node:path";

import { configDefaults, defineConfig } from "vitest/config";

import { getTestEnvironment } from "./tests/helpers/test-environment";

const rootDirectory = process.cwd();

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(rootDirectory, "src"),
      // Same substitution as `turbopack.resolveAlias` in next.config.ts.
      "lucide-react": path.resolve(rootDirectory, "src/components/ui/lucide-shim.tsx"),
      // `server-only` throws unless it is resolved with the `react-server`
      // condition, which only Next.js sets. Tests run server modules directly,
      // so they resolve the guard to the package's own no-op entry.
      "server-only": path.resolve(rootDirectory, "node_modules/server-only/empty.js"),
    },
  },
  test: {
    environment: "node",
    env: getTestEnvironment(rootDirectory),
    globals: false,
    pool: "forks",
    server: {
      deps: {
        inline: ["next-intl"],
      },
    },
    setupFiles: ["tests/setup.ts"],
    allowOnly: false,
    exclude: [...configDefaults.exclude, "tests/e2e/**/*.spec.ts"],
    coverage: {
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.d.ts"],
      provider: "v8",
      reporter: ["text-summary", "json", "html"],
      thresholds: {
        branches: 25,
        functions: 35,
        lines: 40,
        statements: 40,
      },
    },
  },
});

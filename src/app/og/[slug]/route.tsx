import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { isLocale, type Locale } from "@/i18n/locales";
import { getMessagesForLocale } from "@/i18n/messages";

export const runtime = "nodejs";

type FontBundle = {
  regular: ArrayBuffer;
  semibold: ArrayBuffer;
};

let cachedFontsPromise: Promise<FontBundle> | null = null;

function toArrayBuffer(buffer: Buffer): ArrayBuffer {
  return buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer;
}

function loadOgFonts(): Promise<FontBundle> {
  if (!cachedFontsPromise) {
    const fontsDir = path.join(process.cwd(), "src/assets/fonts/neue-montreal");
    cachedFontsPromise = Promise.all([
      readFile(path.join(fontsDir, "PPNeueMontreal-Regular.otf")),
      readFile(path.join(fontsDir, "PPNeueMontreal-Semibold.otf")),
    ]).then(([regular, semibold]) => ({
      regular: toArrayBuffer(regular),
      semibold: toArrayBuffer(semibold),
    }));
  }
  return cachedFontsPromise;
}

function parseLocaleSlug(slug: string): Locale | null {
  if (!slug.endsWith(".png")) {
    return null;
  }
  const candidate = slug.slice(0, -4);
  return isLocale(candidate) ? candidate : null;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const locale = parseLocaleSlug(slug);
  if (!locale) {
    return new Response("Not Found", { status: 404 });
  }

  const meta = getMessagesForLocale(locale).meta;
  const fonts = await loadOgFonts();

  return new ImageResponse(
    (
      <div
        style={{
          background: "#141414",
          color: "#f5f4ef",
          display: "flex",
          flexDirection: "column",
          fontFamily: "PPNeueMontreal",
          height: "100%",
          justifyContent: "space-between",
          padding: "68px 76px",
          width: "100%",
        }}
      >
        <div
          style={{
            alignItems: "center",
            display: "flex",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ color: "#d0cfca", fontSize: 24, letterSpacing: "0.18em" }}>NOIRNAHUEL.COM</div>
          <div
            style={{
              border: "1.5px solid #facc15",
              borderRadius: 999,
              color: "#facc15",
              fontSize: 20,
              fontWeight: 600,
              letterSpacing: "0.08em",
              padding: "8px 20px",
            }}
          >
            {locale.toUpperCase()}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ color: "#facc15", fontSize: 26, fontWeight: 600, letterSpacing: "0.14em" }}>
            FULL STACK DEVELOPER | AI ENGINEER
          </div>
          <div style={{ fontSize: 74, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1.05 }}>
            {meta.siteName}
          </div>
          <div style={{ color: "#d0cfca", fontSize: 30, lineHeight: 1.35, maxWidth: "960px" }}>
            {meta.ogTagline}
          </div>
        </div>

        <div
          style={{
            alignItems: "baseline",
            borderTop: "1px solid #303030",
            display: "flex",
            justifyContent: "space-between",
            paddingTop: 24,
            width: "100%",
          }}
        >
          <div style={{ color: "#9c9b96", fontSize: 22 }}>
            Next.js · NestJS · TypeScript · PostgreSQL · LangGraph
          </div>
          <div style={{ display: "flex", fontSize: 42, fontWeight: 600, letterSpacing: "-0.04em" }}>
            <span>noir</span>
            <span style={{ color: "#facc15" }}>.</span>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "PPNeueMontreal", data: fonts.regular, style: "normal", weight: 400 },
        { name: "PPNeueMontreal", data: fonts.semibold, style: "normal", weight: 600 },
      ],
      headers: {
        "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
      },
    },
  );
}

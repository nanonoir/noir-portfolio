import { expect, test } from "@playwright/test";

function locationPath(location: string | undefined) {
  expect(location).toBeDefined();
  return new URL(location!, "http://localhost");
}

function parseJsonLd(html: string) {
  const scripts = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g) ?? [];
  expect(scripts).toHaveLength(1);
  const firstScript = scripts[0];
  expect(firstScript).toBeDefined();
  const content = firstScript!.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  expect(content).toBeDefined();
  return JSON.parse(content!);
}

function linkHref(html: string, rel: string, hrefLang?: string) {
  const tag = (html.match(/<link\b[^>]*>/g) ?? []).find(
    (candidate) => candidate.includes(`rel="${rel}"`) && (!hrefLang || candidate.includes(`hrefLang="${hrefLang}"`)),
  );
  expect(tag).toBeDefined();
  const href = tag!.match(/\bhref="([^"]+)"/)?.[1];
  expect(href).toBeDefined();
  return href!;
}

function metadataContent(html: string, property: string) {
  const tag = (html.match(/<meta\b[^>]*>/g) ?? []).find((candidate) => candidate.includes(`property="${property}"`));
  expect(tag).toBeDefined();
  const content = tag!.match(/\bcontent="([^"]+)"/)?.[1];
  expect(content).toBeDefined();
  return content!;
}

function expectCanonicalUrl(url: string, pathname: string) {
  const parsed = new URL(url);
  expect(parsed.origin).toBe("https://noirnahuel.com");
  expect(parsed.pathname).toBe(pathname);
  expect(parsed.search).toBe("");
  expect(parsed.hash).toBe("");
}

test.describe("SEO foundation and Googlebot-safe negotiation", () => {
  test("serves Spanish root for crawlers and honors Googlebot-safe first-visit English negotiation", async ({
    baseURL,
    playwright,
  }) => {
    const freshGet = async (path: string, headers: Record<string, string> = {}) => {
      const api = await playwright.request.newContext({ baseURL });
      try {
        const response = await api.get(path, { headers, maxRedirects: 0 });
        const body = await response.text();
        return {
          status: response.status(),
          headers: response.headers(),
          body,
        };
      } finally {
        await api.dispose();
      }
    };

    // Missing Accept-Language (Googlebot, curl, monitors) -> 200 in Spanish, never redirects.
    const crawler = await freshGet("/", { "Accept-Language": "" });
    expect(crawler.status).toBe(200);
    expect(crawler.headers.location).toBeUndefined();
    expect(crawler.headers["cache-control"]).toContain("private");
    expect(crawler.headers["cache-control"]).toContain("no-store");
    expect(crawler.body).toContain('<html lang="es-AR"');

    // Explicit Spanish preference -> 200 in Spanish.
    const spanish = await freshGet("/", { "Accept-Language": "es-AR,es;q=0.9,en;q=0.8" });
    expect(spanish.status).toBe(200);
    expect(spanish.headers.location).toBeUndefined();
    expect(spanish.body).toContain('<html lang="es-AR"');

    // Tie between en and es -> 200 in Spanish.
    const tie = await freshGet("/", { "Accept-Language": "en-US;q=0.8,es-AR;q=0.8" });
    expect(tie.status).toBe(200);
    expect(tie.headers.location).toBeUndefined();

    // First visit with English strictly above Spanish and no cookie -> 307 to /en preserving query.
    const englishFirstVisit = await freshGet("/?utm_source=linkedin", {
      "Accept-Language": "en-US,en;q=0.9,es;q=0.5",
    });
    expect(englishFirstVisit.status).toBe(307);
    const redirectLocation = locationPath(englishFirstVisit.headers.location);
    expect(redirectLocation.pathname).toBe("/en");
    expect(redirectLocation.search).toBe("?utm_source=linkedin");
    expect(englishFirstVisit.headers["cache-control"]).toContain("no-store");
    expect(englishFirstVisit.headers.vary?.toLowerCase()).toContain("accept-language");
    expect(englishFirstVisit.headers.vary?.toLowerCase()).toContain("cookie");
    expect(englishFirstVisit.headers["set-cookie"]).toContain("NEXT_LOCALE=en");
    expect(englishFirstVisit.headers["set-cookie"]).toContain("HttpOnly");

    // Existing NEXT_LOCALE cookie suppresses negotiation even with English Accept-Language.
    const withCookie = await freshGet("/", {
      Cookie: "NEXT_LOCALE=es",
      "Accept-Language": "en-US,en;q=0.9",
    });
    expect(withCookie.status).toBe(200);
    expect(withCookie.headers.location).toBeUndefined();
    expect(withCookie.body).toContain('<html lang="es-AR"');

    // English route always returns 200.
    const english = await freshGet("/en");
    expect(english.status).toBe(200);
    expect(english.body).toContain('<html lang="en"');
  });

  test("normalizes legacy and trailing-slash locale URLs without dropping queries", async ({ request }) => {
    for (const path of ["/es?ref=foo&source=bar", "/es/?ref=foo&source=bar"]) {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status()).toBe(301);
      const location = locationPath(response.headers().location);
      expect(location.pathname).toBe("/");
      expect(location.search).toBe("?ref=foo&source=bar");
    }

    const english = await request.get("/en/?ref=foo", { maxRedirects: 0 });
    expect([301, 308]).toContain(english.status());
    const location = locationPath(english.headers().location);
    expect(location.pathname).toBe("/en");
    expect(location.search).toBe("?ref=foo");
  });

  test("publishes reciprocal metadata, localized JSON-LD, clean sitemap, OG images, and llms.txt", async ({
    request,
  }) => {
    for (const [path, htmlLang, canonicalPath, ogPath] of [
      ["/", "es-AR", "/", "/og/es.png"],
      ["/en", "en", "/en", "/og/en.png"],
    ] as const) {
      const response = await request.get(path, {
        headers: { Cookie: "NEXT_LOCALE=es" },
        maxRedirects: 0,
      });
      expect(response.status()).toBe(200);
      expect(response.headers().link).toBeUndefined();
      const html = await response.text();
      expect(html).toContain(`<html lang="${htmlLang}"`);
      expectCanonicalUrl(linkHref(html, "canonical"), canonicalPath);
      expectCanonicalUrl(linkHref(html, "alternate", "en"), "/en");
      expectCanonicalUrl(linkHref(html, "alternate", "es"), "/");
      expectCanonicalUrl(linkHref(html, "alternate", "x-default"), "/");
      expectCanonicalUrl(metadataContent(html, "og:url"), canonicalPath);
      expect(metadataContent(html, "og:image")).toBe(`https://noirnahuel.com${ogPath}`);
      expect(html).toContain('name="twitter:card" content="summary_large_image"');

      const graph = parseJsonLd(html);
      expect(graph["@context"]).toBe("https://schema.org");
      expect(graph["@graph"]).toHaveLength(2);
      expect(graph["@graph"][0]).toMatchObject({
        "@id": "https://noirnahuel.com/#person",
        jobTitle: "Full Stack Developer & AI Engineer",
        name: "Nahuel Nicolás Noir",
        url: "https://noirnahuel.com/",
      });
      expect(graph["@graph"][1]).toMatchObject({
        "@id": "https://noirnahuel.com/#website",
        inLanguage: htmlLang,
        publisher: { "@id": "https://noirnahuel.com/#person" },
      });

      const ogResponse = await request.get(ogPath);
      expect(ogResponse.status()).toBe(200);
      expect(ogResponse.headers()["content-type"]).toContain("image/png");
    }

    const robots = await request.get("/robots.txt");
    const robotsText = await robots.text();
    expect(robots.status()).toBe(200);
    expect(robotsText).toContain("Allow: /");
    expect(robotsText).toContain("Allow: /en");
    expect(robotsText).toContain("Disallow: /api");
    expect(robotsText).toContain("Disallow: /meetings");
    expect(robotsText).toContain("https://noirnahuel.com/sitemap.xml");

    const sitemap = await request.get("/sitemap.xml");
    const sitemapText = await sitemap.text();
    expect(sitemap.status()).toBe(200);
    expect(sitemapText).toContain("https://noirnahuel.com/");
    expect(sitemapText).toContain("https://noirnahuel.com/en");
    expect(sitemapText).not.toContain("https://noirnahuel.com/es");
    expect(sitemapText).not.toContain("xhtml:link");
    expect(sitemapText).not.toContain("/api/");
    expect(sitemapText).not.toContain("/meetings/");

    const llmsEs = await request.get("/llms.txt");
    expect(llmsEs.status()).toBe(200);
    expect(llmsEs.headers()["content-type"]).toContain("text/plain");
    const llmsEsText = await llmsEs.text();
    expect(llmsEsText).toContain("Nahuel Nicolás Noir");
    expect(llmsEsText).toContain("Agendoxa");
    expect(llmsEsText).toContain("## English");

    const llmsEn = await request.get("/en/llms.txt");
    expect(llmsEn.status()).toBe(200);
    expect(llmsEn.headers()["content-type"]).toContain("text/plain");
    const llmsEnText = await llmsEn.text();
    expect(llmsEnText).toContain("Full Stack Developer & AI Engineer");
    expect(llmsEnText).toContain("## Projects");
  });

  test("preserves semantic, definitive copy, and private-route protections", async ({ request }) => {
    for (const [path, headline, liveLabel] of [
      ["/", "Construyendo productos con IA desde la idea hasta producción.", "Ver sitio"],
      ["/en", "Building AI products from idea to production.", "View live"],
    ] as const) {
      const response = await request.get(path, { headers: { Cookie: "NEXT_LOCALE=es" } });
      const html = await response.text();
      expect(html.match(/<main(?:\s|>)/g)).toHaveLength(1);
      expect(html).toContain(`aria-label="${headline}"`);
      expect(html).not.toContain("Respuesta en menos de 24 h");
      expect(html).not.toContain("< 24h response");
      expect(html.match(/<h3(?:\s|>)/g)?.length).toBeGreaterThan(0);
      expect(html).toContain(`>${liveLabel}<`);
      expect(html).toMatch(/<img\b[^>]*alt="[^"]+"/);
      expect(html).toMatch(/<video\b[^>]*aria-label="[^"]+"/);
    }

    const invalid = await request.get("/fr");
    expect(invalid.status()).toBe(404);

    const descendant = await request.get("/en/unknown", { maxRedirects: 0 });
    expect(descendant.status()).toBe(404);

    const health = await request.get("/api/health", { maxRedirects: 0 });
    expect(health.status()).toBe(200);
    expect(health.headers().location).toBeUndefined();
    expect(health.headers()["x-robots-tag"]).toBe("noindex, nofollow, noarchive");

    const meeting = await request.get("/meetings/test/propose", { maxRedirects: 0 });
    expect(meeting.status()).toBe(200);
    expect(meeting.headers().location).toBeUndefined();
    expect(await meeting.text()).toContain('name="robots" content="noindex, nofollow"');
  });

  test("switches between root Spanish and English while preserving query, hash, and NEXT_LOCALE preference", async ({
    browser,
  }) => {
    const context = await browser.newContext({ locale: "en-US" });
    const page = await context.newPage();

    // Even with an English browser, visiting /en and switching to Spanish persists NEXT_LOCALE=es.
    await page.goto("/en?ref=portfolio#projects", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    await page.evaluate(() => window.scrollTo(0, 0));
    const toSpanish = page.getByRole("button", { name: /spanish|español/i }).first();
    await expect(toSpanish).toBeVisible();
    await toSpanish.click();
    await expect(page).toHaveURL(/\/\?ref=portfolio#projects$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "es-AR");

    // Hard reload stays on Spanish root instead of bouncing back to /en.
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/\?ref=portfolio#projects$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "es-AR");

    await page.evaluate(() => window.scrollTo(0, 0));
    const toEnglish = page.getByRole("button", { name: /english|inglés/i }).first();
    await expect(toEnglish).toBeVisible();
    await toEnglish.click();
    await expect(page).toHaveURL(/\/en\?ref=portfolio#projects$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    // Footer project links activate the chosen project tab.
    const footer = page.locator("footer");
    await footer.scrollIntoViewIfNeeded();
    await footer.getByRole("link", { name: "Butaca" }).click();
    await expect(page.locator("#project-tab-butaca")).toHaveAttribute("aria-selected", "true");
    await expect(footer.getByRole("link", { name: "Download Resume →" })).toHaveAttribute(
      "href",
      "/Noir_Nahuel_Nicolas_EN.pdf",
    );

    await context.close();
  });

  test("switches languages in dark theme without console errors or losing the dark class", async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: "dark", locale: "es-AR" });
    const page = await context.newPage();
    const problems: string[] = [];

    page.on("console", (message) => {
      if (message.type() === "error" || message.type() === "warning") {
        problems.push(message.text());
      }
    });
    page.on("pageerror", (error) => problems.push(error.message));

    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("lang", "es-AR");
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);

    const toEnglish = page.getByRole("button", { name: /english|inglés/i }).first();
    await expect(toEnglish).toBeVisible();
    await toEnglish.click();
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);

    const toSpanish = page.getByRole("button", { name: /spanish|español/i }).first();
    await expect(toSpanish).toBeVisible();
    await toSpanish.click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "es-AR");
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);

    expect(problems).toEqual([]);
    await context.close();
  });
});

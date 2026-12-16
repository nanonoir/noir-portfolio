import { expect, test } from "@playwright/test";

test.describe("Phase 2 interactive behaviors", () => {
  test("projects showcase switches tabpanels, cycles with prev/next, and navigates multi-media", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en", { waitUntil: "domcontentloaded" });

    const projectsSection = page.locator("#projects");
    await projectsSection.scrollIntoViewIfNeeded();

    const tablist = projectsSection.getByRole("tablist", { name: "Choose a project" });
    await expect(tablist).toBeVisible();

    const agendoxaTab = tablist.getByRole("tab", { name: /Agendoxa/i });
    const entrenarTab = tablist.getByRole("tab", { name: /EntrenAR/i });
    const gympointTab = tablist.getByRole("tab", { name: /GymPoint/i });
    const butacaTab = tablist.getByRole("tab", { name: /Butaca/i });

    const agendoxaPanel = projectsSection.locator("#project-panel-agendoxa");
    const entrenarPanel = projectsSection.locator("#project-panel-entrenar");
    const gympointPanel = projectsSection.locator("#project-panel-gympoint");
    const butacaPanel = projectsSection.locator("#project-panel-butaca");

    // All four panels exist in the DOM; only the active one is visible.
    await expect(agendoxaTab).toHaveAttribute("aria-selected", "true");
    await expect(entrenarTab).toHaveAttribute("aria-selected", "false");
    await expect(agendoxaPanel).toBeVisible();
    await expect(entrenarPanel).toHaveAttribute("hidden", "");
    await expect(gympointPanel).toHaveAttribute("hidden", "");
    await expect(butacaPanel).toHaveAttribute("hidden", "");

    // Switch via tab to the multi-media project and advance media controls.
    await gympointTab.click();
    await expect(gympointTab).toHaveAttribute("aria-selected", "true");
    await expect(agendoxaTab).toHaveAttribute("aria-selected", "false");
    await expect(gympointPanel).toBeVisible();
    await expect(agendoxaPanel).toHaveAttribute("hidden", "");

    await expect(gympointPanel.getByText(/Media 1 of \d+/)).toBeVisible();
    await gympointPanel.getByRole("button", { name: "View next media" }).click();
    await expect(gympointPanel.getByText(/Media 2 of \d+/)).toBeVisible();
    await gympointPanel.getByRole("button", { name: "View previous media" }).click();
    await expect(gympointPanel.getByText(/Media 1 of \d+/)).toBeVisible();

    // Advance one more media item, switch away and back via prev/next buttons, and confirm media resets to 1.
    await gympointPanel.getByRole("button", { name: "View next media" }).click();
    await expect(gympointPanel.getByText(/Media 2 of \d+/)).toBeVisible();

    await projectsSection.getByRole("button", { name: "View next project" }).click();
    await expect(butacaTab).toHaveAttribute("aria-selected", "true");
    await expect(butacaPanel).toBeVisible();
    await expect(gympointPanel).toHaveAttribute("hidden", "");

    await projectsSection.getByRole("button", { name: "View previous project" }).click();
    await expect(gympointTab).toHaveAttribute("aria-selected", "true");
    await expect(gympointPanel).toBeVisible();
    await expect(gympointPanel.getByText(/Media 1 of \d+/)).toBeVisible();
  });

  test("community carousel updates slide and caption with next/prev and dot controls", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en", { waitUntil: "domcontentloaded" });

    const carousel = page.getByRole("group", { name: "Hackathon photos" });
    await carousel.scrollIntoViewIfNeeded();

    const caption = carousel.locator(".community-carousel-caption");
    const firstDot = carousel.getByRole("button", { name: "View photo 1 of 6" });
    const secondDot = carousel.getByRole("button", { name: "View photo 2 of 6" });
    const fourthDot = carousel.getByRole("button", { name: "View photo 4 of 6" });

    await expect(firstDot).toHaveAttribute("aria-current", "true");
    await expect(caption).toHaveText("Devlights hackIAthon — Presenting the project");

    await carousel.getByRole("button", { name: "View next photo" }).click();
    await expect(secondDot).toHaveAttribute("aria-current", "true");
    await expect(caption).toHaveText("Devlights hackIAthon — The team with their prizes");

    await carousel.getByRole("button", { name: "View previous photo" }).click();
    await expect(firstDot).toHaveAttribute("aria-current", "true");
    await expect(caption).toHaveText("Devlights hackIAthon — Presenting the project");

    await fourthDot.click();
    await expect(fourthDot).toHaveAttribute("aria-current", "true");
    await expect(caption).toHaveText("NEA Tech 2026 — Award ceremony on stage");
  });

  test("Reveal reveals below-the-fold sections on scroll under normal motion and immediately under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en", { waitUntil: "domcontentloaded" });

    const contactReveal = page.locator("#contact [data-reveal]").first();
    await expect(contactReveal).toHaveAttribute("data-reveal", "pending");

    await page.locator("#contact").scrollIntoViewIfNeeded();
    await expect(contactReveal).toHaveAttribute("data-reveal", "in");
    await expect.poll(() => contactReveal.evaluate((element) => getComputedStyle(element).opacity)).toBe("1");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en", { waitUntil: "domcontentloaded" });

    await expect(page.locator("[data-reveal='pending']")).toHaveCount(0);
    const contactContent = page.locator("#contact form").first();
    const contactState = await contactContent.evaluate((element) => {
      const enterParent = element.closest(".enter");
      const target = enterParent ?? element;
      return {
        opacity: getComputedStyle(target).opacity,
        runningAnimations: document
          .getAnimations()
          .filter((animation) => animation.playState === "running").length,
      };
    });
    expect(contactState.opacity).toBe("1");
    expect(contactState.runningAnimations).toBe(0);
  });

  test("clean URLs header navigation scrolls to sections without mutating window.location.hash", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en", { waitUntil: "domcontentloaded" });

    const primaryNav = page.getByRole("navigation", { name: "Primary navigation" });
    await primaryNav.getByRole("link", { name: "Projects" }).click();

    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
    const locationState = await page.evaluate(() => ({
      hash: window.location.hash,
      pathname: window.location.pathname,
    }));
    expect(locationState).toEqual({ hash: "", pathname: "/en" });
  });

  test("InkTrail marks keyboard-focused controls with data-ink-focus and suppresses pen trail under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en", { waitUntil: "domcontentloaded" });

    await page.keyboard.press("Tab");
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.hasAttribute("data-ink-focus") ?? false))
      .toBe(true);

    await page.keyboard.press("Tab");
    await expect
      .poll(() =>
        page.evaluate(() => ({
          activeFocused: document.activeElement?.hasAttribute("data-ink-focus") ?? false,
          totalMarked: document.querySelectorAll("[data-ink-focus]").length,
        })),
      )
      .toEqual({ activeFocused: true, totalMarked: 1 });

    // Under reduced motion, pointer ink strokes do not activate, while static focus rings still mark :focus-visible.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en", { waitUntil: "domcontentloaded" });

    await page.mouse.move(120, 140);
    await page.mouse.move(340, 260, { steps: 5 });

    const inkCanvasHasPixels = await page.evaluate(
      () =>
        new Promise<boolean>((resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              const canvas = document.querySelector<HTMLCanvasElement>("canvas.-z-1");
              if (!canvas) {
                resolve(false);
                return;
              }
              const context = canvas.getContext("2d");
              if (!context) {
                resolve(false);
                return;
              }
              const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
              for (let index = 3; index < data.length; index += 4) {
                if (data[index] > 0) {
                  resolve(true);
                  return;
                }
              }
              resolve(false);
            });
          });
        }),
    );
    expect(inkCanvasHasPixels).toBe(false);

    await page.keyboard.press("Tab");
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.hasAttribute("data-ink-focus") ?? false))
      .toBe(true);
  });
});

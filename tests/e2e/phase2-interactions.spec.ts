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

  test("InkTrail scopes hover and keyboard rings to data-ink-ring targets while keeping CSS focus on excluded controls", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en", { waitUntil: "domcontentloaded" });

    const ringCanvasHasPixels = () =>
      page.evaluate(
        () =>
          new Promise<boolean>((resolve) => {
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                  const canvas = document.querySelector<HTMLCanvasElement>("canvas.z-\\[90\\]");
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
            });
          }),
      );

    // Hovering an excluded RAW button lifts the pen without drawing a ring on the top canvas.
    const heroContactButton = page.locator("#top").getByRole("button", { name: "Contact" });
    await heroContactButton.hover();
    expect(await ringCanvasHasPixels()).toBe(false);

    // Hovering an opted-in borderless nav link draws the hand-drawn ring.
    const aboutNavLink = page.getByRole("navigation", { name: "Primary navigation" }).getByRole("link", { name: "About Me" });
    await aboutNavLink.hover();
    await expect.poll(ringCanvasHasPixels).toBe(true);

    // Move away so hover rings do not interfere with keyboard-focus checks.
    await page.mouse.move(4, 4);

    // Header theme and language toggles opt into the ink focus ring; Resume stays excluded.
    const themeToggle = page.getByRole("button", { name: "Toggle theme" }).first();
    await themeToggle.focus();
    await expect.poll(() => themeToggle.evaluate((el) => el.hasAttribute("data-ink-focus"))).toBe(true);

    await page.keyboard.press("Tab");
    const languageToggle = page.getByRole("button", { name: "Change language to Spanish" }).first();
    await expect(languageToggle).toBeFocused();
    await expect.poll(() => languageToggle.evaluate((el) => el.hasAttribute("data-ink-focus"))).toBe(true);

    await page.keyboard.press("Tab");
    const headerResumeButton = page.getByRole("button", { name: "Resume" }).first();
    await expect(headerResumeButton).toBeFocused();
    await expect.poll(() => headerResumeButton.evaluate((el) => el.hasAttribute("data-ink-focus"))).toBe(false);

    // Contact form inputs (D4B) and social paper strips opt into the ink focus ring, while Submit stays excluded with CSS outline.
    const emailInput = page.locator("#contact-email");
    await emailInput.scrollIntoViewIfNeeded();
    await emailInput.click();
    await expect.poll(() => emailInput.evaluate((el) => el.hasAttribute("data-ink-focus"))).toBe(true);

    await page.keyboard.press("Tab");
    const messageTextarea = page.locator("#contact-message");
    await expect(messageTextarea).toBeFocused();
    await expect.poll(() => messageTextarea.evaluate((el) => el.hasAttribute("data-ink-focus"))).toBe(true);

    await page.keyboard.press("Tab");
    const submitButton = page.locator("#contact").getByRole("button", { name: "Send message" });
    await expect(submitButton).toBeFocused();
    const submitFocusState = await submitButton.evaluate((el) => {
      const style = getComputedStyle(el);
      return {
        hasInkFocus: el.hasAttribute("data-ink-focus"),
        outlineColor: style.outlineColor,
        outlineStyle: style.outlineStyle,
      };
    });
    expect(submitFocusState.hasInkFocus).toBe(false);
    expect(submitFocusState.outlineStyle).not.toBe("none");
    expect(submitFocusState.outlineColor).not.toBe("rgba(0, 0, 0, 0)");

    await page.keyboard.press("Tab");
    const firstContactStrip = page.locator("#contact .contact-strip-link").first();
    await expect(firstContactStrip).toBeFocused();
    await expect.poll(() => firstContactStrip.evaluate((el) => el.hasAttribute("data-ink-focus"))).toBe(true);

    // Project index tabs opt in; the neighboring previous-project arrow button stays excluded.
    const firstProjectTab = page.locator("#project-tab-agendoxa");
    await firstProjectTab.scrollIntoViewIfNeeded();
    await firstProjectTab.focus();
    await expect.poll(() => firstProjectTab.evaluate((el) => el.hasAttribute("data-ink-focus"))).toBe(true);

    await page.keyboard.press("Tab");
    const previousProjectButton = page.locator("#projects").getByRole("button", { name: "View previous project" });
    await expect(previousProjectButton).toBeFocused();
    await expect.poll(() => previousProjectButton.evaluate((el) => el.hasAttribute("data-ink-focus"))).toBe(false);

    // Community carousel dots stay excluded.
    const firstCarouselDot = page.locator(".community-carousel-dot").first();
    await firstCarouselDot.scrollIntoViewIfNeeded();
    await firstCarouselDot.focus();
    await expect.poll(() => firstCarouselDot.evaluate((el) => el.hasAttribute("data-ink-focus"))).toBe(false);

    // Footer: quick-access links opt in, while social icon buttons and Download Resume stay excluded.
    const footer = page.locator("footer");
    await footer.scrollIntoViewIfNeeded();
    const footerHomeLink = footer.getByRole("link", { name: "Home" });
    await footerHomeLink.focus();
    await expect.poll(() => footerHomeLink.evaluate((el) => el.hasAttribute("data-ink-focus"))).toBe(true);

    const footerLinkedIn = footer.getByRole("link", { name: "LinkedIn" });
    await footerLinkedIn.focus();
    await expect.poll(() => footerLinkedIn.evaluate((el) => el.hasAttribute("data-ink-focus"))).toBe(false);

    const footerResume = footer.getByRole("link", { name: "Download Resume →" });
    await footerResume.focus();
    await expect.poll(() => footerResume.evaluate((el) => el.hasAttribute("data-ink-focus"))).toBe(false);
  });
});

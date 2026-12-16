import { expect, test, type Locator, type Page } from "@playwright/test";

const CHARACTER_ASPECT_RATIO = 1122 / 1170;

function parseTransformY(transform: string | null): number | null {
  if (!transform) return null;
  const matrixMatch = /matrix\(([^)]+)\)/.exec(transform);
  if (matrixMatch) {
    const parts = matrixMatch[1].trim().split(/[\s,]+/).map(Number);
    if (parts.length === 6 && Number.isFinite(parts[5])) return parts[5];
  }
  const translateMatch = /translate\(([^)]+)\)/.exec(transform);
  if (translateMatch) {
    const parts = translateMatch[1].trim().split(/[\s,]+/).map(Number);
    if (parts.length >= 2 && Number.isFinite(parts[1])) return parts[1];
  }
  return null;
}

async function scrollToCharacter(page: Page) {
  const about = page.locator("#about");
  const box = about.locator(".noir-character");
  await box.scrollIntoViewIfNeeded();

  const character = box.locator('[data-part="character"]');
  await expect(character).toBeVisible();

  await expect
    .poll(() =>
      box.evaluate((element) => {
        const enterParent = element.closest(".enter");
        if (!enterParent) return 0;
        return enterParent.getAnimations().filter((animation) => animation.playState === "running").length;
      }),
    )
    .toBe(0);

  return { about, box, character };
}

async function readCharacterThemeVars(box: Locator) {
  return box.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      darkClass: document.documentElement.classList.contains("dark"),
      ink: style.getPropertyValue("--noir-ink").trim().toLowerCase(),
      paper: style.getPropertyValue("--noir-paper").trim().toLowerCase(),
      desk: style.getPropertyValue("--noir-desk").trim().toLowerCase(),
      edge: style.getPropertyValue("--noir-edge").trim().toLowerCase(),
    };
  });
}

test.describe("Interactive character", () => {
  for (const viewport of [
    { name: "desktop", width: 1440, height: 900 },
    { name: "mobile", width: 390, height: 844 },
  ]) {
    test(`lazy-loads SVG on scroll to #about with 1122/1170 aspect ratio and no overflow (${viewport.name})`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto("/en", { waitUntil: "domcontentloaded" });

      const box = page.locator("#about .noir-character");
      await expect(box.locator('[data-part="character"]')).toHaveCount(0);

      await box.scrollIntoViewIfNeeded();
      await expect(box.locator('[data-part="character"]')).toBeVisible();

      const metrics = await box.evaluate((element) => {
        const boxRect = element.getBoundingClientRect();
        const svgRect = element.querySelector("svg")?.getBoundingClientRect();
        return {
          boxRatio: boxRect.height > 0 ? boxRect.width / boxRect.height : 0,
          svgWidth: svgRect?.width ?? 0,
          svgHeight: svgRect?.height ?? 0,
          svgRatio: svgRect && svgRect.height > 0 ? svgRect.width / svgRect.height : 0,
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        };
      });

      expect(metrics.svgWidth).toBeGreaterThan(0);
      expect(metrics.svgHeight).toBeGreaterThan(0);
      expect(Math.abs(metrics.boxRatio - CHARACTER_ASPECT_RATIO)).toBeLessThan(0.02);
      expect(Math.abs(metrics.svgRatio - CHARACTER_ASPECT_RATIO)).toBeLessThan(0.02);
      expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth);
    });
  }

  test("toggling site theme updates .noir-character palette variables via .dark, overriding OS preference", async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: "dark" });
    const page = await context.newPage();

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en", { waitUntil: "domcontentloaded" });

    const { box } = await scrollToCharacter(page);
    await expect
      .poll(() => readCharacterThemeVars(box))
      .toEqual({
        darkClass: true,
        ink: "#242424",
        paper: "#faf8f6",
        desk: "#e7e5e4",
        edge: "#e7e5e4",
      });

    // Scrolling down to #about hides the scroll-direction bars; scroll up slightly to reveal the floating bar.
    await page.evaluate(() => window.scrollBy(0, -120));

    // Manual light toggle overrides dark OS preference.
    const themeToggle = page.getByRole("button", { name: /theme|tema/i }).first();
    await expect(themeToggle).toBeVisible();
    await themeToggle.click();

    await expect
      .poll(() => readCharacterThemeVars(box))
      .toEqual({
        darkClass: false,
        ink: "#242424",
        paper: "#faf8f6",
        desk: "#242424",
        edge: "#242424",
      });

    // Switch OS preference to light, then manually toggle back to dark.
    await page.emulateMedia({ colorScheme: "light" });
    await themeToggle.click();

    await expect
      .poll(() => readCharacterThemeVars(box))
      .toEqual({
        darkClass: true,
        ink: "#242424",
        paper: "#faf8f6",
        desk: "#e7e5e4",
        edge: "#e7e5e4",
      });

    await context.close();
  });

  test("pointer click on character and Enter on reaction button lift eyebrows while clicking desk does nothing", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en", { waitUntil: "domcontentloaded" });

    const { box, character } = await scrollToCharacter(page);
    const leftEyebrow = box.locator('[data-part="left-eyebrow"]');
    const rightEyebrow = box.locator('[data-part="right-eyebrow"]');

    await expect.poll(async () => parseTransformY(await leftEyebrow.getAttribute("transform"))).toBe(0);
    await expect.poll(async () => parseTransformY(await rightEyebrow.getAttribute("transform"))).toBe(0);

    // Click exposed left segment of [data-part="desk"] (x=30, y=1253 in viewBox 0 130 1122 1170).
    const deskPoint = await box.evaluate((element) => {
      const svg = element.querySelector("svg");
      const rect = svg?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return null;
      const x = rect.left + (30 / 1122) * rect.width;
      const y = rect.top + ((1253 - 130) / 1170) * rect.height;
      const hitPart = document.elementFromPoint(x, y)?.closest("[data-part]")?.getAttribute("data-part") ?? null;
      return { x, y, hitPart };
    });

    expect(deskPoint).not.toBeNull();
    expect(deskPoint?.hitPart).not.toBe("character");

    await page.mouse.click(deskPoint!.x, deskPoint!.y);

    // Sample across several animation frames to prove clicking the desk triggers no reaction.
    const deskSampleMaxAbsY = await box.evaluate(
      (element) =>
        new Promise<number>((resolve) => {
          const left = element.querySelector('[data-part="left-eyebrow"]');
          const right = element.querySelector('[data-part="right-eyebrow"]');
          let frames = 0;
          let maxAbsY = 0;

          const readY = (node: Element | null) => {
            const match = /matrix\(([^)]+)\)/.exec(node?.getAttribute("transform") ?? "");
            if (!match) return 0;
            const value = Number(match[1].trim().split(/[\s,]+/)[5]);
            return Number.isFinite(value) ? Math.abs(value) : 0;
          };

          const tick = () => {
            maxAbsY = Math.max(maxAbsY, readY(left), readY(right));
            frames += 1;
            if (frames >= 8) {
              resolve(maxAbsY);
              return;
            }
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }),
    );
    expect(deskSampleMaxAbsY).toBeLessThan(0.1);

    // Clicking the character body lifts both eyebrows upward. Use pointer coordinates because
    // ambient breathing updates the SVG group's bounding box continuously on every frame.
    const characterBox = await character.boundingBox();
    expect(characterBox).not.toBeNull();
    await page.mouse.click(characterBox!.x + characterBox!.width / 2, characterBox!.y + characterBox!.height / 2);
    await expect.poll(async () => parseTransformY(await leftEyebrow.getAttribute("transform"))).toBeLessThan(-5);
    await expect.poll(async () => parseTransformY(await rightEyebrow.getAttribute("transform"))).toBeLessThan(-5);

    // Wait for eyebrows to settle back to rest before testing keyboard activation.
    await expect
      .poll(async () => Math.abs((await parseTransformY(await leftEyebrow.getAttribute("transform"))) ?? 99))
      .toBeLessThan(0.25);

    const reactionButton = box.getByRole("button", { name: "Surprise Nahuel" });
    await reactionButton.focus();
    await expect(reactionButton).toBeFocused();
    await page.keyboard.press("Enter");

    await expect.poll(async () => parseTransformY(await leftEyebrow.getAttribute("transform"))).toBeLessThan(-5);
    await expect.poll(async () => parseTransformY(await rightEyebrow.getAttribute("transform"))).toBeLessThan(-5);
  });

  test("under prefers-reduced-motion: reduce, pointer moves do not transform head or pupils while reaction lifts eyebrows immediately", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en", { waitUntil: "domcontentloaded" });

    const { box, character } = await scrollToCharacter(page);
    const head = box.locator('[data-part="head"]');
    const leftPupil = box.locator('[data-part="left-pupil"]');
    const leftEyebrow = box.locator('[data-part="left-eyebrow"]');
    const rightEyebrow = box.locator('[data-part="right-eyebrow"]');

    await page.mouse.move(120, 140);
    await page.mouse.move(1160, 320, { steps: 5 });

    await page.evaluate(
      () =>
        new Promise<void>((resolve) => {
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
        }),
    );

    await expect(head).not.toHaveAttribute("transform", /.+/);
    await expect(leftPupil).not.toHaveAttribute("transform", /.+/);
    await expect(leftEyebrow).not.toHaveAttribute("transform", /.+/);

    await character.click();

    await expect(leftEyebrow).toHaveAttribute("transform", "matrix(1 0 0 1 0 -14)");
    await expect(rightEyebrow).toHaveAttribute("transform", "matrix(1 0 0 1 0 -14)");
    await expect(head).toHaveAttribute("transform", "matrix(1 0 0 1 0 0)");
    await expect(leftPupil).toHaveAttribute("transform", "matrix(1 0 0 1 0 0)");

    // Confirm no continuous spring animation runs across consecutive frames.
    const browTransforms = await box.evaluate(
      (element) =>
        new Promise<string[]>((resolve) => {
          const brow = element.querySelector('[data-part="left-eyebrow"]');
          const samples: string[] = [];
          const tick = () => {
            samples.push(brow?.getAttribute("transform") ?? "");
            if (samples.length >= 3) {
              resolve(samples);
              return;
            }
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }),
    );
    expect(browTransforms).toEqual(["matrix(1 0 0 1 0 -14)", "matrix(1 0 0 1 0 -14)", "matrix(1 0 0 1 0 -14)"]);

    // After reducedHoldMs, eyebrows drop straight back to neutral.
    await expect(leftEyebrow).toHaveAttribute("transform", "matrix(1 0 0 1 0 0)");
  });

  test("renders static <noscript> fallback image when JavaScript is disabled", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en", { waitUntil: "load" });

    const box = page.locator("#about .noir-character");
    await box.scrollIntoViewIfNeeded();

    await expect(box.locator('[data-part="character"]')).toHaveCount(0);

    const fallbackImage = box.locator('noscript img[src="/noir-character.svg"]');
    await expect(fallbackImage).toBeVisible();

    const imageState = await fallbackImage.evaluate((element) => {
      const img = element as HTMLImageElement;
      return { complete: img.complete, naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight };
    });
    expect(imageState.complete).toBe(true);
    expect(imageState.naturalWidth).toBeGreaterThan(0);
    expect(imageState.naturalHeight).toBeGreaterThan(0);

    await context.close();
  });
});

import { expect, test, type Page } from "@playwright/test";

function captureApplicationErrors(page: Page) {
  const errors: string[] = [];

  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(message.text());
    }
  });
  page.on("pageerror", (error) => errors.push(error.message));

  return errors;
}

async function openHomepage(page: Page) {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("main")).toBeVisible();
}

function heroActions(page: Page) {
  return page.locator("#top .mui-raw-button");
}

// Hero actions fade and slide in after the headline; interact only once they are opaque and still.
async function waitUntilSettled(button: ReturnType<Page["locator"]>) {
  await expect
    .poll(async () =>
      button.evaluate(async (element) => {
        const read = () => {
          const bounds = element.getBoundingClientRect();
          let opacity = 1;
          for (let node: Element | null = element; node; node = node.parentElement) {
            opacity *= Number(getComputedStyle(node).opacity);
          }
          return `${bounds.x.toFixed(1)},${bounds.y.toFixed(1)},${opacity}`;
        };
        const first = read();
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        return first === read() && first.endsWith(",1");
      }),
    )
    .toBe(true);
}

async function pressPulseScale(page: Page, button: ReturnType<Page["locator"]>) {
  await button.evaluate((element) => element.scrollIntoView({ block: "center", inline: "nearest" }));
  await waitUntilSettled(button);
  const box = await button.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  const pulse = button.locator(".mui-interaction-pulse");
  try {
    // The press scale transitions over ~120ms, so the used value is still 1 on the first frame.
    await expect.poll(async () => pulse.evaluate((element) => getComputedStyle(element).scale), { timeout: 1000 }).not.toBe("1");
    return pulse.evaluate((element) => getComputedStyle(element).scale);
  } finally {
    await page.mouse.up();
  }
}

function scaleIsPressed(scale: string) {
  const values = scale.split(/\s+/).map(Number).filter((value) => Number.isFinite(value));
  return values.some((value) => value < 0.999);
}

function scaleIsRest(scale: string) {
  if (scale === "none" || scale === "1") return true;
  const values = scale.split(/\s+/).map(Number).filter((value) => Number.isFinite(value));
  return values.length > 0 && values.every((value) => Math.abs(value - 1) < 0.001);
}

function rotateIsRest(rotate: string) {
  return rotate === "none" || rotate === "0deg" || rotate === "0rad";
}

test.describe("@wu1 @foundation frontend foundation", () => {
  test("renders at desktop and mobile without overflow or application errors", async ({ page }) => {
    const errors = captureApplicationErrors(page);

    await page.setViewportSize({ width: 1440, height: 900 });
    await openHomepage(page);
    await expect(page.locator("html")).toHaveJSProperty("scrollWidth", 1440);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(page.locator("main")).toBeVisible();

    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );

    expect(mobileOverflow).toBe(false);
    expect(errors).toEqual([]);
  });

  test("loads Neue Montreal as the primary typeface, including the italic", async ({ page }) => {
    await openHomepage(page);

    const font = await page.evaluate(async () => {
      await document.fonts.ready;

      const element = document.createElement("em");
      element.textContent = "Editorial";
      document.body.appendChild(element);

      const rootVariable = getComputedStyle(document.documentElement)
        .getPropertyValue("--font-neue-montreal")
        .trim();
      const family = getComputedStyle(element).fontFamily;
      const italic = getComputedStyle(element).fontStyle;
      const bodyFamily = getComputedStyle(document.body).fontFamily;
      element.remove();

      const loaded = (weight: string, style: string) =>
        Array.from(document.fonts).some(
          (face) => face.status === "loaded" && /neueMontreal/i.test(face.family) && face.weight === weight && face.style === style,
        );

      return { bodyFamily, family, italic, italicLoaded: loaded("400", "italic"), regularLoaded: loaded("400", "normal"), rootVariable };
    });

    expect(font.rootVariable).not.toBe("");
    expect(font.family).toMatch(/neueMontreal/i);
    expect(font.italic).toBe("italic");
    expect(font.bodyFamily).toMatch(/neueMontreal/i);
    expect(font.regularLoaded).toBe(true);
    expect(font.italicLoaded).toBe(true);
  });

  test("preserves theme parity through the real theme control", async ({ page }) => {
    await openHomepage(page);

    const themeToggle = page.getByRole("button", { name: /theme|tema/i }).first();
    await expect(themeToggle).toBeVisible();

    const before = await page.locator("html").evaluate((element) => getComputedStyle(element).backgroundColor);
    const hadDarkTheme = await page.locator("html").evaluate((element) => element.classList.contains("dark"));

    await themeToggle.click();
    await expect(page.locator("html")).toHaveClass(hadDarkTheme ? /^(?!.*\bdark\b).*$/ : /\bdark\b/);

    const after = await page.locator("html").evaluate((element) => getComputedStyle(element).backgroundColor);
    expect(after).not.toBe(before);
  });

  test("keeps section headings within mobile and enlarged-text layouts", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openHomepage(page);

    const headings = page.locator(".section-heading-rhythm");
    await expect(headings.first()).toBeVisible();

    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });

    const overflowingHeadings = await headings.evaluateAll((elements) =>
      elements.flatMap((element) => {
        const bounds = element.getBoundingClientRect();
        const viewportWidth = document.documentElement.clientWidth;
        return bounds.left < 0 || bounds.right > viewportWidth
          ? [{ left: bounds.left, right: bounds.right, viewportWidth }]
          : [];
      }),
    );

    expect(overflowingHeadings).toEqual([]);

    // The whole document, not only the headings, must stay within the viewport.
    const documentOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(documentOverflow).toBeLessThanOrEqual(0);
  });

  test("provides tactile button feedback for normal motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await openHomepage(page);

    const button = heroActions(page).first();
    await expect(button).toBeVisible();
    await button.focus();
    await expect(button).toBeFocused();

    const scale = await pressPulseScale(page, button);
    expect(scaleIsPressed(scale), `pulse scale was ${scale}`).toBe(true);
  });

  test("keeps the shared action contract semantic and perceptible", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await openHomepage(page);

    const button = page.locator("#contact button[type='submit']");
    const link = heroActions(page).first();
    const outlined = heroActions(page).nth(1);
    const ghost = page.getByRole("button", { name: /tema|theme/i }).first();

    await expect(button).toBeVisible();
    await expect(link).toBeVisible();
    await expect(outlined).toBeVisible();
    await expect(ghost).toBeVisible();

    const contract = await page.evaluate(() => {
      const submit = document.querySelector<HTMLButtonElement>("#contact button[type='submit']");
      const anchor = document.querySelector<HTMLAnchorElement>("#top .mui-raw-button");
      if (!submit || !anchor) throw new Error("Action controls are missing.");
      const disabledCursor = (() => {
        submit.disabled = true;
        const cursor = getComputedStyle(submit).cursor;
        submit.disabled = false;
        return cursor;
      })();
      return {
        buttonCursor: getComputedStyle(submit).cursor,
        buttonTag: submit.tagName,
        disabledCursor,
        linkCursor: getComputedStyle(anchor).cursor,
        linkTag: anchor.tagName,
      };
    });

    expect(contract).toEqual({
      buttonCursor: "pointer",
      buttonTag: "BUTTON",
      disabledCursor: "not-allowed",
      linkCursor: "pointer",
      linkTag: "A",
    });

    for (const control of [outlined, ghost]) {
      if (control === ghost) {
        // Scrolling down to the hero CTA hides the scroll-direction header; return to top before exercising it.
        await page.evaluate(() => window.scrollTo(0, 0));
        await expect(ghost).toBeVisible();
      }
      await control.evaluate((element) => element.scrollIntoView({ block: "center", inline: "nearest" }));
      await waitUntilSettled(control);
      const tilt = control.locator(".mui-interaction-tilt");
      expect(rotateIsRest(await tilt.evaluate((element) => getComputedStyle(element).rotate))).toBe(true);
      await control.hover();
      // Tilt rotates over ~180ms; read the settled used value, not the first frame.
      await expect.poll(async () => tilt.evaluate((element) => getComputedStyle(element).rotate), { timeout: 1000 }).not.toBe("0deg");
      const hovered = await tilt.evaluate((element) => getComputedStyle(element).rotate);
      expect(rotateIsRest(hovered), `tilt rotate was ${hovered}`).toBe(false);
    }

    await ghost.evaluate((element) => {
      element.dataset.foundationClickCount = "0";
      element.addEventListener("click", () => {
        element.dataset.foundationClickCount = String(Number(element.dataset.foundationClickCount) + 1);
      }, { once: true });
    });
    await ghost.click();
    expect(await ghost.evaluate((element) => element.dataset.foundationClickCount)).toBe("1");
  });

  test("exposes accessible status-token contrast in both themes", async ({ page }) => {
    await openHomepage(page);

    const ratios = await page.evaluate(() => {
      const toRgb = (color: string) => {
        const canvas = document.createElement("canvas");
        canvas.width = 1;
        canvas.height = 1;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context) throw new Error("Canvas 2D context is unavailable.");
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        return Array.from(context.getImageData(0, 0, 1, 1).data.slice(0, 3));
      };
      const luminance = ([red, green, blue]: number[]) => {
        const [r, g, b] = [red, green, blue].map((value) => {
          const channel = value / 255;
          return channel <= 0.04045
            ? channel / 12.92
            : ((channel + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const contrast = (foreground: string, background: string) => {
        const first = luminance(toRgb(foreground));
        const second = luminance(toRgb(background));
        return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
      };
      const measure = (dark: boolean) => {
        const hadDark = document.documentElement.classList.contains("dark");
        document.documentElement.classList.toggle("dark", dark);
        const wrapper = document.createElement("div");
        document.body.appendChild(wrapper);

        const result = Object.fromEntries(
          ["success", "warning", "danger"].map((status) => {
            const element = document.createElement("div");
            element.style.color = `var(--${status})`;
            element.style.backgroundColor = `var(--${status}-surface)`;
            wrapper.appendChild(element);
            const styles = getComputedStyle(element);
            return [status, contrast(styles.color, styles.backgroundColor)];
          }),
        );

        wrapper.remove();
        document.documentElement.classList.toggle("dark", hadDark);
        return result;
      };

      return { dark: measure(true), light: measure(false) };
    });

    for (const theme of Object.values(ratios)) {
      for (const ratio of Object.values(theme)) {
        expect(ratio).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

test.describe("@wu1 @foundation reduced motion", () => {
  test("removes press movement without removing focus", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openHomepage(page);

    const button = heroActions(page).first();
    await expect(button).toBeVisible();
    await button.focus();
    await expect(button).toBeFocused();

    const indicator = await button.evaluate((element) => {
      const focus = element.focus.bind(element) as (options?: FocusOptions & { focusVisible?: boolean }) => void;
      focus({ focusVisible: true });
      const style = getComputedStyle(element);
      return {
        outlineStyle: style.outlineStyle,
        outlineWidth: Number.parseFloat(style.outlineWidth),
      };
    });
    expect(indicator.outlineStyle).not.toBe("none");
    expect(indicator.outlineWidth).toBeGreaterThan(0);

    const motion = await (async () => {
      const box = await button.boundingBox();
      expect(box).not.toBeNull();
      await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
      await page.mouse.down();
      const reading = await button.evaluate((element) => {
        const pulse = element.querySelector(".mui-interaction-pulse");
        const tilt = element.querySelector(".mui-interaction-tilt");
        if (!pulse || !tilt) throw new Error("RAW button motion parts are missing.");
        return {
          pulseScale: getComputedStyle(pulse).scale,
          runningAnimations: element.getAnimations({ subtree: true }).filter((animation) => animation.playState === "running").length,
          tiltRotate: getComputedStyle(tilt).rotate,
          tiltScale: getComputedStyle(tilt).scale,
        };
      });
      await page.mouse.up();
      return reading;
    })();

    expect(scaleIsRest(motion.pulseScale)).toBe(true);
    expect(scaleIsRest(motion.tiltScale)).toBe(true);
    expect(rotateIsRest(motion.tiltRotate)).toBe(true);
    expect(motion.runningAnimations).toBe(0);
  });

  test("suppresses action sweeps while preserving focus", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openHomepage(page);

    const outlined = heroActions(page).nth(1);
    const ghost = page.getByRole("button", { name: /tema|theme/i }).first();
    await outlined.focus();
    await expect(outlined).toBeFocused();

    const reduced = await outlined.evaluate((element) => {
      const focus = element.focus.bind(element) as (options?: FocusOptions & { focusVisible?: boolean }) => void;
      focus({ focusVisible: true });
      const style = getComputedStyle(element);
      const tilt = element.querySelector(".mui-interaction-tilt");
      if (!tilt) throw new Error("RAW button motion parts are missing.");
      return {
        focusVisible: document.activeElement === element,
        outlineStyle: style.outlineStyle,
        outlineWidth: Number.parseFloat(style.outlineWidth),
        tiltRotate: getComputedStyle(tilt).rotate,
      };
    });
    await ghost.hover();
    const ghostRotate = await ghost.locator(".mui-interaction-tilt").evaluate((element) => getComputedStyle(element).rotate);

    expect(reduced.focusVisible).toBe(true);
    expect(reduced.outlineStyle).not.toBe("none");
    expect(reduced.outlineWidth).toBeGreaterThan(0);
    expect(rotateIsRest(reduced.tiltRotate)).toBe(true);
    expect(rotateIsRest(ghostRotate)).toBe(true);
  });
});

test.describe("@wu2 @layout icon-label horizontal layout", () => {
  test("drawer nav items render icon and label side-by-side (horizontal)", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openHomepage(page);

    const menuButton = page.getByRole("button", { name: /^(open menu|abrir menú)$/i });
    await expect(menuButton).toBeVisible();
    await menuButton.click();

    const drawerDialog = page.getByRole("dialog", { name: /navigation menu|menú de navegación/i });
    await expect(drawerDialog).toBeVisible();

    const drawerItems = drawerDialog.getByRole("navigation", { name: /mobile navigation|navegación móvil/i }).getByRole("link");
    const count = await drawerItems.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const item = drawerItems.nth(i);
      const icon = item.locator("svg, img").first();
      const label = item.locator("span").first();

      const iconBox = await icon.boundingBox();
      const labelBox = await label.boundingBox();

      expect(iconBox).not.toBeNull();
      expect(labelBox).not.toBeNull();

      const verticalDiff = Math.abs((iconBox!.y + iconBox!.height / 2) - (labelBox!.y + labelBox!.height / 2));
      expect(verticalDiff).toBeLessThan(20);
      expect(iconBox!.x).toBeLessThan(labelBox!.x);
    }
  });

  test("mobile menu traps focus and closes with Escape", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openHomepage(page);

    const trigger = page.getByRole("button", { name: /^(open menu|abrir menú)$/i });
    await expect(trigger).toBeVisible();
    await trigger.click();

    const dialog = page.getByRole("dialog", { name: /navigation menu|menú de navegación/i });
    await expect(dialog).toBeVisible();
    await expect.poll(() => dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true);

    await page.keyboard.press("Shift+Tab");
    await expect.poll(() => dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true);

    for (let step = 0; step < 12; step += 1) {
      await page.keyboard.press("Tab");
      await expect.poll(() => dialog.evaluate((node) => node.contains(document.activeElement))).toBe(true);
    }

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("hero CTAs render label before icon (icon at END)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openHomepage(page);

    const heroCtas = page.locator("#top a");
    const count = await heroCtas.count();
    expect(count).toBeGreaterThan(0);

    for (let i = 0; i < count; i++) {
      const cta = heroCtas.nth(i);
      const content = cta.locator(".mui-raw-button-content");
      const icon = content.locator("svg");
      const label = content.locator("span");

      const hasIcon = await icon.count();
      if (hasIcon === 0) continue;

      const iconBox = await icon.boundingBox();
      const labelBox = await label.boundingBox();

      if (!iconBox || !labelBox) continue;

      expect(labelBox.x).toBeLessThan(iconBox.x);
    }
  });

  test("contact form submit button (Enviar) renders with explicit icon slot, label and icon horizontally aligned", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openHomepage(page);

    await page.locator("#contact").scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);

    const submitButton = page.locator("#contact button[type='submit']");
    await expect(submitButton).toBeVisible();

    const content = submitButton.locator(".mui-raw-button-content");
    const icon = content.locator("svg");
    const label = content.locator("span");

    await expect(icon).toBeVisible();
    await expect(label).toBeVisible();

    const iconBox = await icon.boundingBox();
    const labelBox = await label.boundingBox();

    expect(iconBox).not.toBeNull();
    expect(labelBox).not.toBeNull();

    const verticalDiff = Math.abs((iconBox!.y + iconBox!.height / 2) - (labelBox!.y + labelBox!.height / 2));
    expect(verticalDiff).toBeLessThan(10);
    expect(labelBox!.x).toBeLessThan(iconBox!.x);
  });

  test("outlined button icon remains visible on hover (not hidden by fill)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openHomepage(page);

    const outlined = heroActions(page).nth(1);
    const icon = outlined.locator(".mui-raw-button-content svg");
    await expect(outlined).toBeVisible();
    await expect(icon).toBeVisible();

    await waitUntilSettled(outlined);
    await outlined.hover();

    const visible = await icon.evaluate((element) => {
      const style = getComputedStyle(element);
      const box = element.getBoundingClientRect();
      const face = element.closest(".mui-raw-button-face");
      const faceStyle = face ? getComputedStyle(face) : null;
      return {
        height: box.height,
        opacity: style.opacity,
        visibility: style.visibility,
        width: box.width,
        color: style.color,
        faceBackground: faceStyle?.backgroundColor ?? "",
      };
    });

    expect(visible.visibility).toBe("visible");
    expect(visible.opacity).toBe("1");
    expect(visible.width).toBeGreaterThan(0);
    expect(visible.height).toBeGreaterThan(0);
    expect(visible.color).not.toBe(visible.faceBackground);
  });
});

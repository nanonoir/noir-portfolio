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

      const element = document.createElement("span");
      element.className = "editorial";
      element.textContent = "Editorial";
      document.body.appendChild(element);

      const rootVariable = getComputedStyle(document.documentElement)
        .getPropertyValue("--font-neue-montreal")
        .trim();
      const family = getComputedStyle(element).fontFamily;
      const bodyFamily = getComputedStyle(document.body).fontFamily;
      element.remove();

      const loaded = (weight: string, style: string) =>
        Array.from(document.fonts).some(
          (face) => face.status === "loaded" && /neueMontreal/i.test(face.family) && face.weight === weight && face.style === style,
        );

      return { bodyFamily, family, italicLoaded: loaded("400", "italic"), regularLoaded: loaded("400", "normal"), rootVariable };
    });

    expect(font.rootVariable).not.toBe("");
    expect(font.family).toMatch(/neueMontreal/i);
    expect(font.bodyFamily).toMatch(/neueMontreal/i);
    expect(font.regularLoaded).toBe(true);
    expect(font.italicLoaded).toBe(true);
  });

  test("preserves theme parity through the real theme control", async ({ page }) => {
    await openHomepage(page);

    const themeToggle = page.getByRole("button", { name: /theme|tema/i }).first();
    await expect(themeToggle).toBeVisible();

    const before = await page.locator("body").evaluate((element) => getComputedStyle(element).backgroundColor);
    const hadDarkTheme = await page.locator("html").evaluate((element) => element.classList.contains("dark"));

    await themeToggle.click();
    await expect(page.locator("html")).toHaveClass(hadDarkTheme ? /^(?!.*\bdark\b).*$/ : /\bdark\b/);

    const after = await page.locator("body").evaluate((element) => getComputedStyle(element).backgroundColor);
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
  });

  test("provides tactile button feedback for normal motion", async ({ page }) => {
    await openHomepage(page);

    const button = page.locator("button.button-feedback").filter({ visible: true }).first();
    await expect(button).toBeVisible();
    await button.focus();
    await expect(button).toBeFocused();
    await button.scrollIntoViewIfNeeded();

    const box = await button.boundingBox();
    expect(box).not.toBeNull();

    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(60);

    const transform = await button.evaluate((element) => getComputedStyle(element).transform);
    await page.mouse.up();

    expect(transform).not.toBe("none");
  });

  test("keeps the shared action contract semantic and perceptible", async ({ page }) => {
    await openHomepage(page);

    const actionContract = await page.evaluate(() => {
      const button = document.createElement("button");
      button.className = "action-control button-feedback button-primary px-6 py-3";
      button.dataset.action = "button";
      button.textContent = "Primary action";

      const link = document.createElement("a");
      link.className = "action-control button-feedback button-outlined px-5 py-2.5";
      link.dataset.action = "link";
      link.href = "#contract";
      link.id = "foundation-outlined-contract";
      link.textContent = "Outlined action";

      const ghost = document.createElement("a");
      ghost.className = "action-control button-feedback button-ghost px-3 py-1.5";
      ghost.dataset.action = "link";
      ghost.href = "#ghost";
      ghost.id = "foundation-ghost-contract";
      ghost.textContent = "Ghost action";

      const disabled = document.createElement("button");
      disabled.disabled = true;
      disabled.textContent = "Disabled action";

      document.body.append(button, link, ghost, disabled);
      const result = {
        buttonCursor: getComputedStyle(button).cursor,
        buttonTag: button.tagName,
        disabledCursor: getComputedStyle(disabled).cursor,
        linkCursor: getComputedStyle(link).cursor,
        linkTag: link.tagName,
        outlineStart: getComputedStyle(link, "::before").transform,
        ghostStart: getComputedStyle(ghost, "::after").transform,
      };
      disabled.remove();
      return result;
    });

    expect(actionContract).toMatchObject({
      buttonCursor: "pointer",
      buttonTag: "BUTTON",
      disabledCursor: "not-allowed",
      linkCursor: "pointer",
      linkTag: "A",
    });
    expect(actionContract.outlineStart).toBe("matrix(0, 0, 0, 1, 0, 0)");
    expect(actionContract.ghostStart).toBe("matrix(0, 0, 0, 1, 0, 0)");

    const outlined = page.locator("#foundation-outlined-contract");
    const ghost = page.locator("#foundation-ghost-contract");
    await outlined.hover();
    await page.waitForTimeout(260);
    await expect(outlined).toHaveCSS("color", await page.locator("body").evaluate((element) => getComputedStyle(element).backgroundColor));
    expect(await outlined.evaluate((element) => getComputedStyle(element, "::before").transform)).toBe("matrix(1, 0, 0, 1, 0, 0)");
    await ghost.hover();
    await page.waitForTimeout(260);
    expect(await ghost.evaluate((element) => getComputedStyle(element, "::after").transform)).toBe("matrix(1, 0, 0, 1, 0, 0)");
    await outlined.evaluate((element) => element.remove());
    await ghost.evaluate((element) => element.remove());

    const primary = page.locator("button.button-primary").filter({ visible: true }).first();
    await expect(primary).toBeEnabled();
    await primary.evaluate((element) => {
      element.dataset.foundationClickCount = "0";
      element.addEventListener("click", () => {
        element.dataset.foundationClickCount = String(Number(element.dataset.foundationClickCount) + 1);
      }, { once: true });
    });
    await primary.click();
    expect(await primary.evaluate((element) => element.dataset.foundationClickCount)).toBe("1");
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

    const button = page.locator("button.button-feedback").filter({ visible: true }).first();
    await expect(button).toBeVisible();
    await button.focus();
    await expect(button).toBeFocused();

    const box = await button.boundingBox();
    expect(box).not.toBeNull();

    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await page.mouse.down();

    const transform = await button.evaluate((element) => getComputedStyle(element).transform);
    await page.mouse.up();

    expect(["none", "matrix(1, 0, 0, 1, 0, 0)"]).toContain(transform);
  });

  test("suppresses action sweeps while preserving focus", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openHomepage(page);

    const reducedMotionStyles = await page.evaluate(() => {
      const outlined = document.createElement("a");
      outlined.className = "action-control button-feedback button-outlined px-5 py-2.5";
      outlined.href = "#outlined";
      const ghost = document.createElement("a");
      ghost.className = "action-control button-feedback button-ghost px-3 py-1.5";
      ghost.href = "#ghost";
      document.body.append(outlined, ghost);
      outlined.focus();
      const result = {
        focusVisible: document.activeElement === outlined,
        ghostSweep: getComputedStyle(ghost, "::after").transform,
        outlinedSweep: getComputedStyle(outlined, "::before").transform,
      };
      outlined.remove();
      ghost.remove();
      return result;
    });

    expect(reducedMotionStyles.focusVisible).toBe(true);
    expect(reducedMotionStyles.outlinedSweep).toBe("matrix(0, 0, 0, 1, 0, 0)");
    expect(reducedMotionStyles.ghostSweep).toBe("matrix(0, 0, 0, 1, 0, 0)");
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

  test("desktop Services nav item renders icon and label side-by-side", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await openHomepage(page);

    const servicesLink = page
      .getByRole("navigation", { name: /primary navigation|navegación principal/i })
      .getByRole("link", { name: /services|servicios/i });
    await expect(servicesLink).toBeVisible();

    const icon = servicesLink.locator("svg, img").first();
    const label = servicesLink.locator("span").first();

    await expect(icon).toBeVisible();
    await expect(label).toBeVisible();

    const iconBox = await icon.boundingBox();
    const labelBox = await label.boundingBox();

    expect(iconBox).not.toBeNull();
    expect(labelBox).not.toBeNull();

    const verticalDiff = Math.abs((iconBox!.y + iconBox!.height / 2) - (labelBox!.y + labelBox!.height / 2));
    expect(verticalDiff).toBeLessThan(10);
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

    await page.evaluate(() => {
      const link = document.createElement("a");
      link.id = "wu2-outlined-hover-icon-test";
      link.className = "action-control button-feedback button-outlined px-5 py-2.5";
      link.dataset.action = "link";
      link.href = "#test-icon-visibility";
      link.style.cssText = "position:fixed;top:10px;left:10px;z-index:9999;";

      const iconSpan = document.createElement("span");
      iconSpan.dataset.actionIcon = "true";
      iconSpan.style.display = "inline-flex";

      const img = document.createElement("img");
      img.id = "wu2-outlined-hover-icon-img";
      img.alt = "";
      img.src = "/handwritten-icons/card.svg";
      img.className = "size-4";
      iconSpan.appendChild(img);

      const labelSpan = document.createElement("span");
      labelSpan.dataset.actionLabel = "true";
      labelSpan.textContent = "Test";
      link.append(iconSpan, labelSpan);
      document.body.appendChild(link);
    });

    const testLink = page.locator("#wu2-outlined-hover-icon-test");
    const testImg = page.locator("#wu2-outlined-hover-icon-img");
    await expect(testLink).toBeVisible();

    const filterBefore = await testImg.evaluate((el) => getComputedStyle(el).filter);

    await testLink.hover();
    await page.waitForTimeout(300);

    const filterAfter = await testImg.evaluate((el) => getComputedStyle(el).filter);

    await page.evaluate(() => document.getElementById("wu2-outlined-hover-icon-test")?.remove());

    expect(filterBefore).toBe("none");
    expect(filterAfter).toBe("invert(1)");
  });
});

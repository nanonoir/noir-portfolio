import { expect, test, type Page } from "@playwright/test";

const PAPER = { light: "rgb(245, 244, 239)", dark: "rgb(32, 32, 32)" } as const;
const INK = { light: "rgb(17, 17, 17)", dark: "rgb(245, 244, 239)" } as const;
const POPOVER = { light: "rgb(255, 255, 255)", dark: "rgb(41, 41, 41)" } as const;

type Theme = keyof typeof PAPER;

function captureConsoleProblems(page: Page) {
  const problems: string[] = [];

  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      problems.push(message.text());
    }
  });
  page.on("pageerror", (error) => problems.push(error.message));

  return problems;
}

async function documentTheme(page: Page) {
  return page.evaluate(() => {
    const root = getComputedStyle(document.documentElement);
    const body = getComputedStyle(document.body);
    return {
      dark: document.documentElement.classList.contains("dark"),
      background: root.backgroundColor,
      color: body.color,
      colorScheme: body.colorScheme,
      stored: window.localStorage.getItem("nn-theme"),
    };
  });
}

async function expectTheme(page: Page, theme: Theme) {
  await expect.poll(async () => (await documentTheme(page)).dark).toBe(theme === "dark");
  const state = await documentTheme(page);
  expect(state.background).toBe(PAPER[theme]);
  expect(state.color).toBe(INK[theme]);
  expect(state.colorScheme).toBe(theme);
}

test.describe("@theme global light and dark themes", () => {
  for (const theme of ["dark", "light"] as const) {
    test(`a new visitor with a ${theme} system preference gets the ${theme} theme before hydration`, async ({ browser }) => {
      // JavaScript bundles are blocked, so only the inline script can set the class:
      // this is the state of the very first paint.
      const context = await browser.newContext({ colorScheme: theme });
      const page = await context.newPage();
      await page.route("**/*.js", (route) => route.abort());

      await page.goto("/", { waitUntil: "load" });

      const state = await documentTheme(page);
      expect(state.dark).toBe(theme === "dark");
      expect(state.background).toBe(PAPER[theme]);
      expect(state.stored).toBeNull();

      await context.close();
    });
  }

  test("an explicit choice persists across reloads and overrides the system preference", async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: "light" });
    const page = await context.newPage();
    await page.goto("/");
    await expectTheme(page, "light");

    await page.getByRole("button", { name: /theme|tema/i }).first().click();
    await expectTheme(page, "dark");
    expect((await documentTheme(page)).stored).toBe("dark");

    await page.reload();
    await expectTheme(page, "dark");

    await page.emulateMedia({ colorScheme: "light" });
    await expectTheme(page, "dark");

    await page.getByRole("button", { name: /theme|tema/i }).first().click();
    await expectTheme(page, "light");
    expect((await documentTheme(page)).stored).toBe("light");

    await context.close();
  });

  test("without an explicit choice the theme follows live system changes", async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: "light" });
    const page = await context.newPage();
    await page.goto("/");
    await expectTheme(page, "light");

    await page.emulateMedia({ colorScheme: "dark" });
    await expectTheme(page, "dark");

    await page.emulateMedia({ colorScheme: "light" });
    await expectTheme(page, "light");
    expect((await documentTheme(page)).stored).toBeNull();

    await context.close();
  });

  for (const theme of ["dark", "light"] as const) {
    test(`hydrates without console errors or warnings in the ${theme} theme`, async ({ browser }) => {
      const context = await browser.newContext({ colorScheme: theme });
      const page = await context.newPage();
      const problems = captureConsoleProblems(page);

      await page.goto("/", { waitUntil: "networkidle" });
      await expectTheme(page, theme);

      expect(problems).toEqual([]);
      await context.close();
    });

    // Real meeting dialog, nested date/time dialog and contact toast. All three render in portals.
    test(`meeting dialog, date/time dialog and toast take the ${theme} surfaces`, async ({ browser }) => {
      const context = await browser.newContext({ colorScheme: theme });
      const page = await context.newPage();
      await page.route("**/api/leads", async (route) => {
        await route.fulfill({ json: { success: true }, status: 200 });
      });
      await page.goto("/en");
      await expectTheme(page, theme);

      const opener = page.getByRole("button", { name: "Schedule a call" });
      await opener.click();
      const dialog = page.getByRole("dialog", { name: "Schedule a call" });
      await expect(dialog).toBeVisible();

      await dialog.getByRole("button", { name: "Choose date and time" }).click();
      const dateTimeDialog = page.getByRole("dialog", { name: "Choose a date and time" });
      await expect(dateTimeDialog).toBeVisible();
      const nestedOverlay = await dateTimeDialog.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          color: style.color,
          colorScheme: style.colorScheme,
          insideMain: element.closest("main") !== null,
        };
      });
      expect(nestedOverlay.insideMain).toBe(false);
      expect(nestedOverlay.color).toBe(INK[theme]);
      expect(nestedOverlay.colorScheme).toBe(theme);

      await page.keyboard.press("Escape");
      await expect(dateTimeDialog).toBeHidden();

      const overlay = await dialog.evaluate((element) => {
        const contentStyle = getComputedStyle(element);
        return {
          insideMain: element.closest("main") !== null,
          dialogColor: contentStyle.color,
          dialogScheme: contentStyle.colorScheme,
        };
      });

      expect(overlay.insideMain).toBe(false);
      expect(overlay.dialogColor).toBe(INK[theme]);
      expect(overlay.dialogScheme).toBe(theme);

      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(opener).toBeFocused();

      const contact = page.locator("#contact form");
      await contact.getByLabel("Email").fill("contact@example.com");
      await contact.getByLabel("Message").fill("I need help with a software project.");
      await contact.getByRole("button", { name: "Send message" }).click();

      const toast = page.locator("[data-sonner-toast]").first();
      await expect(toast).toBeVisible();
      const toastStyle = await toast.evaluate((element) => {
        const style = getComputedStyle(element);
        return { background: style.backgroundColor, color: style.color, insideMain: element.closest("main") !== null };
      });
      expect(toastStyle.insideMain).toBe(false);
      expect(toastStyle.background).toBe(POPOVER[theme]);
      expect(toastStyle.color).toBe(INK[theme]);

      await context.close();
    });

    test(`a booking action page follows the ${theme} theme`, async ({ browser }) => {
      const context = await browser.newContext({ colorScheme: theme });
      const page = await context.newPage();
      await page.goto("/meetings/e2e-confirm/confirm#t=fragment-only-token");
      await expectTheme(page, theme);

      const scope = await page.evaluate(() => ({
        style: document.body.dataset.style,
        shape: document.body.dataset.shape,
        interaction: document.body.dataset.interaction,
      }));
      expect(scope).toEqual({ style: "raw", shape: "irregular", interaction: "expressive" });

      await context.close();
    });
  }
});

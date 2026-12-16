import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

function blockingViolations(results: Awaited<ReturnType<AxeBuilder["analyze"]>>) {
  return results.violations
    .filter((violation) => violation.impact === "serious" || violation.impact === "critical")
    .map((violation) => ({
      help: violation.help,
      id: violation.id,
      impact: violation.impact,
      targets: violation.nodes.slice(0, 8).map((node) => node.target.join(" >> ")),
    }));
}

async function expectNoBlockingViolations(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  expect(blockingViolations(results)).toEqual([]);
}

for (const theme of ["light", "dark"] as const) {
  test.describe(`@a11y ${theme} theme`, () => {
    test.use({ colorScheme: theme });

    test("home (es) has no serious or critical violations", async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/");
      await expect(page.locator("main")).toBeVisible();
      await expectNoBlockingViolations(page);
    });

    test("home (en) has no serious or critical violations", async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/en");
      await expect(page.locator("main")).toBeVisible();
      await expectNoBlockingViolations(page);
    });

    test("home at mobile width with the menu open has no serious or critical violations", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto("/");
      await page.getByRole("button", { name: "Abrir menú" }).click();
      await expect(page.getByRole("dialog", { name: "Menú de navegación" })).toBeVisible();
      await expectNoBlockingViolations(page);
    });

    test("meeting dialog and date/time picker dialog have no serious or critical violations", async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/");
      await page.getByRole("button", { name: "Agendar llamada" }).click();
      const dialog = page.getByRole("dialog", { name: "Agendar llamada" });
      await expect(dialog).toBeVisible();
      await expectNoBlockingViolations(page);

      await dialog.getByRole("button", { name: "Elegir fecha y horario" }).click();
      const dateTimeDialog = page.getByRole("dialog", { name: "Elegí fecha y horario" });
      await expect(dateTimeDialog).toBeVisible();
      await expectNoBlockingViolations(page);
    });

    test("resume dialog has no serious or critical violations", async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("/");
      await page.getByRole("button", { name: "Resumen" }).first().click();
      await expect(page.getByRole("dialog", { name: "Resumen" })).toBeVisible();
      await expectNoBlockingViolations(page);
    });

    test("booking action page has no serious or critical violations", async ({ page }) => {
      await page.goto("/meetings/e2e-confirm/confirm#t=fragment-only-token");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectNoBlockingViolations(page);
    });
  });
}

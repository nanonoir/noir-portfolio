import { expect, test } from "@playwright/test";

import { mockJsonSuccess } from "./fixtures";

test.describe("@smoke @mocked-backend public lead forms", () => {
  test("submits the contact form and preserves the generic WhatsApp link", async ({ page }) => {
    await mockJsonSuccess(page, "**/api/leads", { success: true });
    await page.goto("/en");

    const contact = page.locator("#contact form");
    await contact.getByLabel("Email").fill("contact@example.com");
    await contact.getByLabel("Message").fill("I need help with a software project.");
    await contact.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByRole("status")).toContainText("I received your message. I will get back to you soon.");
    await expect(page.locator("#contact").getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", /text=Hola/);
  });
});

test.describe("@smoke @mocked-backend public lead forms on mobile", () => {
  test.use({ viewport: { height: 844, width: 390 } });

  test("submits a contact request from the mobile form", async ({ page }) => {
    await mockJsonSuccess(page, "**/api/leads", { success: true });
    await page.goto("/en");

    const contact = page.locator("#contact form");
    await contact.getByLabel("Email").fill("contact@example.com");
    await contact.getByLabel("Message").fill("I need help with a software project.");
    await contact.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByRole("status")).toContainText("I received your message. I will get back to you soon.");
  });
});

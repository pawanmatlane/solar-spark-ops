import { test, expect } from "@playwright/test";

test("app loads and logs page opens", async ({ page }) => {
  await page.goto("/");
  
  await expect(page.locator("h1")).toContainText("Solar Ops Mini-Cockpit");
  
  await page.click('text=Logs');
  await expect(page).toHaveURL(/\/logs/);
  await expect(page.locator("h1")).toContainText("System Logs");
});

test("upload placeholder behavior", async ({ page }) => {
  await page.goto("/");
  
  // Note: Actual file upload requires real XLSX files
  // This test verifies the upload button exists
  const uploadButton = page.locator('text=Upload XLSX Files');
  await expect(uploadButton).toBeVisible();
});

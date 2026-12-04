import { expect, test } from "@playwright/test";

test("la page d'accueil présente le projet et son périmètre", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { level: 1, name: /Apprendre le développement en pratiquant/i }),
  ).toBeVisible();
  await expect(page.getByText("Java 21, algorithmie sans POO")).toBeVisible();
  await expect(page.getByText("Exécution de code : phase 2")).toBeVisible();
});

test("le lien d'évitement mène au contenu principal", async ({ page }) => {
  await page.goto("/");

  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Aller au contenu" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#contenu")).toBeInViewport();
});

import { expect, test } from "@playwright/test";

test("le tableau de bord redirige vers la connexion", async ({ page }) => {
  await page.goto("/tableau-de-bord");

  await expect(page).toHaveURL(/\/connexion/);
  await expect(page.getByRole("heading", { level: 1, name: "Connexion" })).toBeVisible();
});

test("la page de connexion signale l'absence de provider OAuth", async ({ page }) => {
  await page.goto("/connexion");

  await expect(page.getByRole("heading", { level: 1, name: "Connexion" })).toBeVisible();
  await expect(page.getByText("Configuration OAuth requise")).toBeVisible();
  await expect(page.getByText(/Aucun mot de passe n[’']est stocké/)).toBeVisible();
});

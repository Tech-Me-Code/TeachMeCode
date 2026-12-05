import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("le catalogue affiche le cours Java seedé", async ({ page }) => {
  await page.goto("/cours");

  await expect(page.getByRole("heading", { level: 1, name: "Cours et challenges" })).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 2, name: "Découvrir Java et les variables" }),
  ).toBeVisible();
  await expect(page.getByText("Java 21").first()).toBeVisible();
  await expect(
    page.getByText("Exercices statiques — exécution non disponible").first(),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /Exécuter/i })).toHaveCount(0);
});

test("la recherche filtre les cours et affiche un état vide", async ({ page }) => {
  await page.goto("/cours?q=variables");
  await expect(
    page.getByRole("heading", { level: 2, name: "Découvrir Java et les variables" }),
  ).toBeVisible();

  await page.goto("/cours?q=kubernetes");
  await expect(page.getByText("Aucun cours trouvé")).toBeVisible();
  await expect(page.getByRole("link", { name: "Réinitialiser les filtres" })).toBeVisible();
});

test("les filtres de niveau et de catégorie sont combinables", async ({ page }) => {
  await page.goto("/cours?niveau=debutant&categorie=bases&duree=long");

  await expect(
    page.getByRole("heading", { level: 2, name: "Découvrir Java et les variables" }),
  ).toBeVisible();
  await expect(page.getByLabel("Niveau")).toHaveValue("debutant");
  await expect(page.getByLabel("Catégorie")).toHaveValue("bases");
  await expect(page.getByLabel("Durée")).toHaveValue("long");
});

test("la navigation principale mène au catalogue", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Catalogue" }).first().click();

  await expect(page).toHaveURL(/\/cours$/);
  await expect(page.getByRole("heading", { level: 1, name: "Cours et challenges" })).toBeVisible();
});

test("le catalogue ne présente pas de violation d'accessibilité détectable", async ({ page }) => {
  await page.goto("/cours");

  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

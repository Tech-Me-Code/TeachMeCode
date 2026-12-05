import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { canCreateTestSession, createTestSession, deleteTestUser } from "./fixtures/auth";

const describeAuthenticated = canCreateTestSession() ? test.describe : test.describe.skip;

describeAuthenticated("studio de création", () => {
  test("crée un brouillon, modifie ses métadonnées et le retrouve dans la liste", async ({
    page,
    context,
  }) => {
    const session = await createTestSession({ verified: true });
    await context.addCookies([session.cookie]);

    try {
      await page.goto("/studio");
      await expect(
        page.getByRole("heading", { level: 1, name: "Studio de création" }),
      ).toBeVisible();
      await expect(page.getByText("Ton compte peut publier immédiatement.")).toBeVisible();

      await page.getByRole("link", { name: "Nouveau cours" }).click();
      await page.getByLabel("Titre", { exact: true }).fill("Cours E2E Studio");
      await page.getByLabel("Slug", { exact: true }).fill("cours-e2e-studio");
      await page.getByLabel("Description", { exact: true }).fill("Description du cours E2E.");
      await page.getByLabel("Objectifs", { exact: true }).fill("Objectif un\nObjectif deux");
      await page.getByRole("button", { name: "Créer le brouillon" }).click();

      await expect(page).toHaveURL(/\/studio\/cours\/[0-9a-f-]+$/, { timeout: 15_000 });
      await expect(page.getByRole("heading", { level: 1, name: "Cours E2E Studio" })).toBeVisible();
      await expect(page.getByText("Brouillon").first()).toBeVisible();

      await page.getByLabel("Titre", { exact: true }).fill("Cours E2E Studio modifié");
      await page.getByRole("button", { name: "Enregistrer le brouillon" }).click();

      await expect(page.getByText("Brouillon enregistré.")).toBeVisible();
      await expect(
        page.getByRole("heading", { level: 1, name: "Cours E2E Studio modifié" }),
      ).toBeVisible();

      await page.getByRole("button", { name: "Ajouter un module" }).click();
      await page.getByLabel("Titre du module").nth(1).fill("Module E2E");
      await page.getByRole("button", { name: "Ajouter une leçon" }).last().click();
      await page.getByLabel("Titre de la leçon").last().fill("Leçon E2E");

      const exerciseSelect = page.getByRole("combobox", { name: "Choisir un exercice" }).last();
      await exerciseSelect.selectOption({ index: 1 });
      await page.getByRole("button", { name: "Ajouter", exact: true }).last().click();
      await expect(page.getByRole("button", { name: /Retirer l’exercice/ }).last()).toBeVisible();

      await page.getByRole("button", { name: "Enregistrer le brouillon" }).click();
      await expect(page.getByText("Brouillon enregistré.")).toBeVisible();

      await page.reload();
      await expect(page.getByLabel("Titre du module").nth(1)).toHaveValue("Module E2E");
      await expect(page.getByLabel("Titre de la leçon").last()).toHaveValue("Leçon E2E");
      await expect(page.getByRole("button", { name: /Retirer l’exercice/ }).last()).toBeVisible();

      await page.goto("/studio");
      await expect(
        page.getByRole("heading", { level: 3, name: "Cours E2E Studio modifié" }),
      ).toBeVisible();
    } finally {
      await deleteTestUser(session.userId);
    }
  });

  test("bloque la publication pour un compte non vérifié", async ({ page, context }) => {
    const session = await createTestSession();
    await context.addCookies([session.cookie]);

    try {
      await page.goto("/studio");
      await expect(
        page.getByText(
          "Ton compte doit être vérifié pour publier. La revue du premier contenu arrive avec M5.",
        ),
      ).toBeVisible();
    } finally {
      await deleteTestUser(session.userId);
    }
  });

  test("ne présente pas de violation d'accessibilité détectable", async ({ page, context }) => {
    const session = await createTestSession({ verified: true });
    await context.addCookies([session.cookie]);

    try {
      await page.goto("/studio");
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
    } finally {
      await deleteTestUser(session.userId);
    }
  });
});

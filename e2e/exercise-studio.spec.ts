import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { canCreateTestSession, createTestSession, deleteTestUser } from "./fixtures/auth";

const describeAuthenticated = canCreateTestSession() ? test.describe : test.describe.skip;

describeAuthenticated("studio d’exercices", () => {
  test.describe.configure({ timeout: 90_000 });

  test("crée un brouillon, enregistre les champs communs et ouvre l’aperçu", async ({
    page,
    context,
  }) => {
    const session = await createTestSession({ verified: true });
    await context.addCookies([session.cookie]);

    try {
      await page.goto("/studio/exercices");
      await expect(
        page.getByRole("heading", { level: 1, name: "Studio d’exercices" }),
      ).toBeVisible();

      await page.getByRole("link", { name: "Nouvel exercice" }).click();
      await page.getByLabel("Prédiction").check();
      await page.getByRole("button", { name: "Créer le brouillon" }).click();

      await expect(page).toHaveURL(/\/studio\/exercices\/[0-9a-f-]+$/, {
        timeout: 15_000,
      });
      const editorUrl = page.url();

      await page.getByLabel("Titre", { exact: true }).fill("Exercice E2E prédiction");
      await page.getByLabel("Consigne").fill("Prédis le résultat du programme.");
      await page.getByLabel("Tags").fill("bases, boucles");
      await page.getByLabel("XP").fill("20");
      await page.getByRole("button", { name: "Enregistrer le brouillon" }).click();

      await expect(page.getByText("Brouillon enregistré.")).toBeVisible();
      await page.reload();
      await expect(page.getByLabel("Titre", { exact: true })).toHaveValue(
        "Exercice E2E prédiction",
      );
      await expect(page.getByLabel("Consigne")).toHaveValue("Prédis le résultat du programme.");
      await expect(page.getByLabel("Tags")).toHaveValue("bases, boucles");
      await expect(page.getByLabel("XP")).toHaveValue("20");

      await page.getByRole("link", { name: "Aperçu de l’exercice" }).click();
      await expect(page.getByText("Corrige les erreurs pour afficher l’aperçu.")).toBeVisible();

      await page.getByRole("link", { name: "Retour à l’éditeur" }).click();
      await expect(page).toHaveURL(editorUrl);
      await page.getByRole("link", { name: "Retour aux exercices" }).click();
      await expect(
        page.getByRole("heading", { level: 3, name: "Exercice E2E prédiction" }),
      ).toBeVisible();
    } finally {
      await deleteTestUser(session.userId);
    }
  });

  test("ne présente pas de violation d'accessibilité détectable", async ({ page, context }) => {
    const session = await createTestSession({ verified: true });
    await context.addCookies([session.cookie]);

    try {
      await page.goto("/studio/exercices");
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
    } finally {
      await deleteTestUser(session.userId);
    }
  });
});

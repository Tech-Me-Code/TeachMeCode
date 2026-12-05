import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { canCreateTestSession, createTestSession, deleteTestUser } from "./fixtures/auth";

const describeAuthenticated = canCreateTestSession() ? test.describe : test.describe.skip;

describeAuthenticated("tableau de bord apprenant", () => {
  test("affiche l'état vide, puis l'XP et les essais après une réponse", async ({
    page,
    context,
  }) => {
    const session = await createTestSession();
    await context.addCookies([session.cookie]);

    try {
      await page.goto("/tableau-de-bord");

      await expect(page.getByRole("heading", { level: 1 })).toContainText("Bonjour");
      await expect(page.getByText("Commence ton premier cours")).toBeVisible();
      await expect(page.getByRole("link", { name: "Explorer le catalogue" })).toBeVisible();

      await page.goto("/cours/decouvrir-java/lecons/m0-l1");
      const quiz = page.locator('[data-exercise-type="quiz"]').first();
      await quiz.getByRole("radio", { name: "public static void main(String[] args)" }).check();
      await quiz.getByRole("button", { name: "Valider" }).click();
      await expect(quiz.getByText("Bonne réponse")).toBeVisible();

      await page.goto("/tableau-de-bord");

      await expect(page.getByText("10 XP", { exact: true })).toBeVisible();
      await expect(page.getByText("Niveau 1").first()).toBeVisible();
      await expect(page.getByText("La signature de main")).toBeVisible();
      await expect(page.getByText("Réussi")).toBeVisible();
      await expect(
        page.getByRole("link", { name: "Découvrir Java et les variables" }),
      ).toBeVisible();
      await expect(page.getByRole("progressbar").first()).toBeVisible();
    } finally {
      await deleteTestUser(session.userId);
    }
  });

  test("ne présente pas de violation d'accessibilité détectable", async ({ page, context }) => {
    const session = await createTestSession();
    await context.addCookies([session.cookie]);

    try {
      await page.goto("/cours/decouvrir-java/lecons/m0-l1");
      const quiz = page.locator('[data-exercise-type="quiz"]').first();
      await quiz.getByRole("radio", { name: "public static void main(String[] args)" }).check();
      await quiz.getByRole("button", { name: "Valider" }).click();
      await expect(quiz.getByText("Bonne réponse")).toBeVisible();

      await page.goto("/tableau-de-bord");
      const results = await new AxeBuilder({ page }).analyze();

      expect(results.violations).toEqual([]);
    } finally {
      await deleteTestUser(session.userId);
    }
  });
});

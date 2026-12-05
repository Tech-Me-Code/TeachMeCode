import { expect, test } from "@playwright/test";
import {
  canCreateTestSession,
  createTestSession,
  deleteTestUser,
  type TestSession,
} from "./fixtures/auth";

const describeAuthenticated = canCreateTestSession() ? test.describe : test.describe.skip;

describeAuthenticated("parcours d'apprentissage authentifié", () => {
  let session: TestSession;

  test.beforeAll(async () => {
    session = await createTestSession();
  });

  test.afterAll(async () => {
    await deleteTestUser(session.userId);
  });

  test.beforeEach(async ({ context }) => {
    await context.addCookies([session.cookie]);
  });

  test("répond à un quiz, affiche les indices et termine la leçon avec la prédiction", async ({
    page,
  }) => {
    await page.goto("/cours/decouvrir-java/lecons/m0-l1");

    const quiz = page.locator('[data-exercise-type="quiz"]').first();
    await expect(
      quiz.getByRole("heading", { level: 3, name: "La signature de main" }),
    ).toBeVisible();

    await quiz.getByRole("button", { name: "Afficher l’indice 1" }).click();
    await expect(quiz.getByText(/La méthode doit être publique et statique/)).toBeVisible();

    await quiz.getByRole("radio", { name: "public static void main(String[] args)" }).check();
    await quiz.getByRole("button", { name: "Valider" }).click();

    await expect(quiz.getByText("Bonne réponse")).toBeVisible();
    await expect(quiz.getByText("Déjà réussi")).toBeVisible();

    const predict = page.locator('[data-exercise-type="predict"]').first();
    await predict.getByRole("radio", { name: "7", exact: true }).check();
    await predict.getByRole("button", { name: "Valider" }).click();

    await expect(predict.getByText("Bonne réponse")).toBeVisible();
    await expect(predict.getByText("Leçon terminée !")).toBeVisible();
    await expect(predict.getByRole("link", { name: "Leçon suivante" })).toBeVisible();
  });

  test("réorganise un exercice Parsons au clavier", async ({ page }) => {
    await page.goto("/cours/decouvrir-java/lecons/m1-l1");

    const parsons = page.locator('[data-exercise-type="parsons"]').first();
    await expect(
      parsons.getByRole("heading", { level: 3, name: "Afficher un prénom" }),
    ).toBeVisible();

    await parsons.getByRole("button", { name: "Ajouter" }).first().click();
    await parsons.getByRole("button", { name: "Ajouter" }).first().click();

    await parsons.getByRole("button", { name: "Monter" }).nth(1).click();
    await parsons.getByRole("button", { name: "Descendre" }).nth(0).click();

    await parsons.getByRole("button", { name: "Valider" }).click();
    await expect(parsons.getByText("Bonne réponse")).toBeVisible();
  });

  test("complète un texte à trous", async ({ page }) => {
    await page.goto("/cours/decouvrir-java/lecons/m0-l3");

    const fill = page.locator('[data-exercise-type="fill"]').first();
    await fill.getByRole("textbox", { name: "Trou 1" }).fill("21");
    await fill.getByRole("button", { name: "Valider" }).click();

    await expect(fill.getByText("Bonne réponse")).toBeVisible();
  });

  test("identifie une ligne fautive en debug", async ({ page }) => {
    await page.goto("/cours/decouvrir-java/lecons/m0-l2");

    const debug = page.locator('[data-exercise-type="debug"]').first();
    await debug.getByRole("radio", { name: "Ligne 1" }).check();
    await debug.getByRole("button", { name: "Valider" }).click();

    await expect(debug.getByText("Bonne réponse")).toBeVisible();
  });

  test("démarre le cours, affiche la progression et termine une leçon manuellement", async ({
    page,
  }) => {
    await page.goto("/cours/decouvrir-java");

    await expect(page.getByRole("link", { name: "Se connecter" })).toHaveCount(0);
    await page.getByRole("button", { name: /Commencer le cours|Reprendre/ }).click();
    await expect(page).toHaveURL(/\/cours\/decouvrir-java\/lecons\//);

    await page.goto("/cours/decouvrir-java");
    await expect(page.getByRole("progressbar")).toBeVisible();

    await page.goto("/cours/decouvrir-java/lecons/m1-l3");
    await page.getByRole("button", { name: "Terminer la leçon" }).click();
    await expect(page).toHaveURL(/\/lecons\/m1-l4$/);

    await page.goto("/cours/decouvrir-java/lecons/m1-l3");
    await expect(page.getByText("Leçon terminée").first()).toBeVisible();
  });
});

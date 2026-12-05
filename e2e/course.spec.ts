import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("la page cours présente le programme et les leçons", async ({ page }) => {
  await page.goto("/cours/decouvrir-java");

  await expect(
    page.getByRole("heading", { level: 1, name: "Découvrir Java et les variables" }),
  ).toBeVisible();
  await expect(page.getByText("Java 21").first()).toBeVisible();
  await expect(
    page.getByText("Exercices statiques — exécution non disponible").first(),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /Un programme Java/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Exécuter/i })).toHaveCount(0);
});

test("une leçon rend les blocs, le code et les appels à l'action", async ({ page }) => {
  await page.goto("/cours/decouvrir-java/lecons/m0-l1");

  await expect(
    page.getByRole("heading", { level: 1, name: "Un programme Java, de l’extérieur" }),
  ).toBeVisible();
  await expect(page.getByText("Extrait vérifié en CI")).toBeVisible();
  await expect(page.locator("pre code").first()).toContainText("public class PremierProgramme");
  await expect(page.getByText("Information")).toBeVisible();
  await expect(page.getByRole("button", { name: /Exécuter/i })).toHaveCount(0);
});

test("un visiteur non connecté est invité à se connecter à la place des exercices", async ({
  page,
}) => {
  await page.goto("/cours/decouvrir-java/lecons/m0-l1");

  await expect(page.getByText("Connecte-toi pour t’entraîner").first()).toBeVisible();
  await expect(page.locator('a[href^="/connexion?redirect="]').first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Valider" })).toHaveCount(0);
});

test("la navigation entre leçons fonctionne", async ({ page }) => {
  await page.goto("/cours/decouvrir-java/lecons/m0-l1");
  await page.getByRole("link", { name: "Leçon suivante" }).click();

  await expect(page).toHaveURL(/\/lecons\/m0-l2$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Compiler puis exécuter" }),
  ).toBeVisible();
});

test("un cours ou une leçon inconnus renvoient 404", async ({ page }) => {
  const courseResponse = await page.goto("/cours/cours-inexistant");
  expect(courseResponse?.status()).toBe(404);

  const lessonResponse = await page.goto("/cours/decouvrir-java/lecons/lecon-inexistante");
  expect(lessonResponse?.status()).toBe(404);
});

test("la route média masque les identifiants invalides ou inconnus", async ({ request }) => {
  const invalid = await request.get("/api/media/pas-un-uuid");
  expect(invalid.status()).toBe(404);

  const unknown = await request.get("/api/media/11111111-1111-4111-8111-111111111111");
  expect(unknown.status()).toBe(404);
});

test("les pages cours et leçon ne présentent pas de violation d'accessibilité détectable", async ({
  page,
}) => {
  await page.goto("/cours/decouvrir-java");
  const courseResults = await new AxeBuilder({ page }).analyze();
  expect(courseResults.violations).toEqual([]);

  await page.goto("/cours/decouvrir-java/lecons/m0-l1");
  const lessonResults = await new AxeBuilder({ page }).analyze();
  expect(lessonResults.violations).toEqual([]);
});

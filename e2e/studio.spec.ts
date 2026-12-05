import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { canCreateTestSession, createTestSession, deleteTestUser } from "./fixtures/auth";

const describeAuthenticated = canCreateTestSession() ? test.describe : test.describe.skip;

describeAuthenticated("studio de création", () => {
  test.describe.configure({ timeout: 90_000 });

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

      await expect(page.locator(".bn-editor")).toBeVisible();
      await page.locator(".bn-editor").click({ position: { x: 10, y: 10 } });
      await page.keyboard.press("Control+End");
      await page.keyboard.type(" Ajout BlockNote");
      await page.getByRole("button", { name: "Insérer un encadré" }).click();
      await expect(page.getByText("Encadré").first()).toBeVisible();

      await page.getByRole("button", { name: "Enregistrer le brouillon" }).click();
      await expect(page.getByText("Brouillon enregistré.")).toBeVisible();

      await page.reload();
      await expect(page.getByText("Ajout BlockNote")).toBeVisible();
      await expect(page.getByText("Encadré").first()).toBeVisible();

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

  test("prévisualise et publie des versions immuables", async ({ page, context }) => {
    test.setTimeout(120_000);
    const session = await createTestSession({ verified: true });
    await context.addCookies([session.cookie]);
    const slug = `cours-publie-e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    try {
      await page.goto("/studio/cours/nouveau");
      await page.getByLabel("Titre", { exact: true }).fill("Cours E2E publication");
      await page.getByLabel("Slug", { exact: true }).fill(slug);
      await page.getByLabel("Description", { exact: true }).fill("Description publication.");
      await page.getByLabel("Objectifs", { exact: true }).fill("Objectif publication.");
      await page.getByRole("button", { name: "Créer le brouillon" }).click();

      await expect(page).toHaveURL(/\/studio\/cours\/[0-9a-f-]+$/, { timeout: 15_000 });
      const courseUrl = page.url();

      await page.getByRole("link", { name: "Aperçu apprenant" }).click();
      await expect(
        page.getByRole("heading", { level: 1, name: "Cours E2E publication" }),
      ).toBeVisible();
      await expect(page.getByText("Aperçu du brouillon.")).toBeVisible();
      await page.getByRole("link", { name: "Retour à l’éditeur" }).click();

      await page.getByRole("button", { name: "Publier", exact: true }).click();
      await expect(page.getByText("Cours publié en version 1.")).toBeVisible({
        timeout: 20_000,
      });
      await expect(page.getByText("Version publiée : 1")).toBeVisible();

      await page.goto(`/cours/${slug}`);
      await expect(
        page.getByRole("heading", { level: 1, name: "Cours E2E publication" }),
      ).toBeVisible();

      await page.goto(courseUrl);
      await page.getByLabel("Titre", { exact: true }).fill("Cours E2E publication v2");
      await page.getByRole("button", { name: "Enregistrer le brouillon" }).click();
      await expect(page.getByText("Brouillon enregistré.")).toBeVisible();
      await page.getByRole("button", { name: "Publier une nouvelle version" }).click();
      await expect(page.getByText("Cours publié en version 2.")).toBeVisible({
        timeout: 20_000,
      });

      await page.goto(`/cours/${slug}`);
      await expect(
        page.getByRole("heading", { level: 1, name: "Cours E2E publication v2" }),
      ).toBeVisible();
    } finally {
      await deleteTestUser(session.userId);
    }
  });

  test("importe une image et la publie avec la leçon", async ({ page, context }) => {
    test.setTimeout(120_000);
    const session = await createTestSession({ verified: true });
    await context.addCookies([session.cookie]);
    const slug = `cours-image-e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const image = await sharp({
      create: {
        width: 8,
        height: 8,
        channels: 4,
        background: { r: 20, g: 120, b: 200, alpha: 1 },
      },
    })
      .png()
      .toBuffer();

    try {
      await page.goto("/studio/cours/nouveau");
      await page.getByLabel("Titre", { exact: true }).fill("Cours E2E image");
      await page.getByLabel("Slug", { exact: true }).fill(slug);
      await page.getByLabel("Description", { exact: true }).fill("Description image.");
      await page.getByLabel("Objectifs", { exact: true }).fill("Objectif image.");
      await page.getByRole("button", { name: "Créer le brouillon" }).click();

      await expect(page).toHaveURL(/\/studio\/cours\/[0-9a-f-]+$/, { timeout: 15_000 });
      await page.getByRole("button", { name: "Insérer une image" }).click();
      await page.getByLabel("Texte alternatif").fill("Schéma de test");
      await page
        .getByLabel("Choisir une image")
        .setInputFiles({ name: "schema.png", mimeType: "image/png", buffer: image });

      await expect(page.getByRole("img", { name: "Schéma de test" })).toBeVisible({
        timeout: 20_000,
      });

      await page.getByRole("button", { name: "Enregistrer le brouillon" }).click();
      await expect(page.getByText("Brouillon enregistré.")).toBeVisible();
      await page.getByRole("button", { name: "Publier", exact: true }).click();
      await expect(page.getByText("Cours publié en version 1.")).toBeVisible({
        timeout: 20_000,
      });

      await page.goto(`/cours/${slug}`);
      await page
        .getByRole("link", { name: /Leçon 1/ })
        .first()
        .click();
      await expect(page.getByRole("img", { name: "Schéma de test" })).toBeVisible();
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

  test("ne présente pas de violation d'accessibilité dans l'éditeur", async ({ page, context }) => {
    const session = await createTestSession({ verified: true });
    await context.addCookies([session.cookie]);

    try {
      await page.goto("/studio/cours/nouveau");
      await page.getByLabel("Titre", { exact: true }).fill("Cours axe éditeur");
      await page
        .getByLabel("Slug", { exact: true })
        .fill(`cours-axe-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
      await page.getByLabel("Description", { exact: true }).fill("Description.");
      await page.getByLabel("Objectifs", { exact: true }).fill("Objectif.");
      await page.getByRole("button", { name: "Créer le brouillon" }).click();

      await expect(page.locator(".bn-editor")).toBeVisible({ timeout: 20_000 });
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
    } finally {
      await deleteTestUser(session.userId);
    }
  });
});

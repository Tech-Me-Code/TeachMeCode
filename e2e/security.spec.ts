import { expect, test } from "@playwright/test";

test("les en-têtes de sécurité sont présents sur les pages publiques", async ({ request }) => {
  const response = await request.get("/");
  const headers = response.headers();

  expect(response.ok()).toBe(true);
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["permissions-policy"]).toContain("camera=()");

  const csp = headers["content-security-policy"];
  expect(csp).toContain("script-src 'self' 'unsafe-inline'");
  expect(csp).toContain("frame-ancestors 'none'");
  expect(csp).not.toContain("nonce-");
});

test("les pages privées utilisent une CSP à nonce", async ({ request }) => {
  const response = await request.get("/connexion");
  const csp = response.headers()["content-security-policy"];

  expect(response.ok()).toBe(true);
  expect(csp).toMatch(/nonce-[A-Za-z0-9+/=]+/);
  expect(csp).toContain("'strict-dynamic'");
  expect(csp).toContain("frame-ancestors 'none'");
});

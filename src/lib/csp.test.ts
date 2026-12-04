import { describe, expect, it } from "vitest";
import { buildCsp } from "./csp";

describe("buildCsp", () => {
  it("uses a nonce and strict-dynamic for private pages", () => {
    const csp = buildCsp({ nonce: "abc123", isDev: false, isProd: true });

    expect(csp).toContain("script-src 'self' 'nonce-abc123' 'strict-dynamic'");
    expect(csp).toContain("style-src 'self' 'unsafe-inline'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("upgrade-insecure-requests");
  });

  it("keeps a static-compatible policy for public pages", () => {
    const csp = buildCsp({ isDev: false, isProd: true });

    expect(csp).toContain("script-src 'self' 'unsafe-inline'");
    expect(csp).not.toContain("nonce-");
    expect(csp).toContain("frame-ancestors 'none'");
  });

  it("allows unsafe-eval only in development", () => {
    expect(buildCsp({ isDev: true, isProd: false })).toContain("'unsafe-eval'");
    expect(buildCsp({ isDev: false, isProd: false })).not.toContain("'unsafe-eval'");
  });
});

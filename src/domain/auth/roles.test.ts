import { describe, expect, it } from "vitest";
import { hasRole, isAdminEmail, isModeratorOrAdmin, parseAdminEmails } from "./roles";

describe("parseAdminEmails", () => {
  it("returns an empty list for empty input", () => {
    expect(parseAdminEmails(undefined)).toEqual([]);
    expect(parseAdminEmails("")).toEqual([]);
    expect(parseAdminEmails(" , , ")).toEqual([]);
  });

  it("trims, lowercases and deduplicates emails", () => {
    expect(parseAdminEmails(" Admin@Example.com, admin@example.com ,second@example.com ")).toEqual([
      "admin@example.com",
      "second@example.com",
    ]);
  });
});

describe("isAdminEmail", () => {
  it("matches case-insensitively", () => {
    expect(isAdminEmail("Admin@Example.com", "admin@example.com")).toBe(true);
    expect(isAdminEmail("user@example.com", "admin@example.com")).toBe(false);
  });

  it("rejects missing emails", () => {
    expect(isAdminEmail(null, "admin@example.com")).toBe(false);
    expect(isAdminEmail(undefined, "admin@example.com")).toBe(false);
  });
});

describe("hasRole", () => {
  it("checks allowed roles", () => {
    expect(hasRole("admin", ["admin"])).toBe(true);
    expect(hasRole("moderator", ["moderator", "admin"])).toBe(true);
    expect(hasRole("user", ["moderator", "admin"])).toBe(false);
    expect(hasRole(undefined, ["admin"])).toBe(false);
  });
});

describe("isModeratorOrAdmin", () => {
  it("accepts moderators and admins only", () => {
    expect(isModeratorOrAdmin("admin")).toBe(true);
    expect(isModeratorOrAdmin("moderator")).toBe(true);
    expect(isModeratorOrAdmin("user")).toBe(false);
    expect(isModeratorOrAdmin(null)).toBe(false);
  });
});

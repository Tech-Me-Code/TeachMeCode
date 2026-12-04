export const APP_ROLES = ["user", "moderator", "admin"] as const;

export type AppRole = (typeof APP_ROLES)[number];

/**
 * Parse une liste d'emails séparés par des virgules.
 * Les doublons et les espaces sont ignorés, la comparaison est insensible à la casse.
 */
export function parseAdminEmails(raw: string | undefined): string[] {
  if (!raw) {
    return [];
  }

  return [
    ...new Set(
      raw
        .split(",")
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
}

export function isAdminEmail(email: string | null | undefined, raw: string | undefined): boolean {
  if (!email) {
    return false;
  }

  return parseAdminEmails(raw).includes(email.trim().toLowerCase());
}

export function hasRole(
  role: string | null | undefined,
  allowed: readonly AppRole[],
): role is AppRole {
  return typeof role === "string" && (allowed as readonly string[]).includes(role);
}

export function isModeratorOrAdmin(role: string | null | undefined): boolean {
  return hasRole(role, ["moderator", "admin"]);
}

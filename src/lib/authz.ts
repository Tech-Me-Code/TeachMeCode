import { redirect } from "next/navigation";
import { hasRole, type AppRole } from "@/domain/auth/roles";
import { requireUser } from "@/lib/session";

/**
 * Vérification d'autorisation côté serveur. Le proxy ne fait qu'une redirection
 * optimiste basée sur le cookie ; cette fonction reste la source de vérité.
 */
export async function requireRole(...allowed: AppRole[]) {
  const session = await requireUser();

  if (!hasRole(session.user.role, allowed)) {
    redirect("/");
  }

  return session;
}

export function requireAdmin() {
  return requireRole("admin");
}

export function requireModerator() {
  return requireRole("admin", "moderator");
}

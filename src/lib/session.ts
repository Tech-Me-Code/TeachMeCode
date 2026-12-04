import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/**
 * Session mise en cache pour la durée de la requête. Les pages protégées
 * doivent utiliser requireUser() ou requireRole() plutôt que lire le cookie.
 */
export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

export async function requireUser() {
  const session = await getSession();

  if (!session) {
    redirect("/connexion");
  }

  return session;
}

import { isModeratorOrAdmin } from "@/domain/auth/roles";

export type MediaStatus = "pending" | "published" | "hidden";

export type MediaAccessInput = {
  status: MediaStatus;
  ownerId: string | null;
  viewerId?: string | null;
  viewerRole?: string | null;
};

/**
 * Un média publié est public. Un média non publié reste accessible à son
 * propriétaire, aux modérateurs et aux administrateurs. Les autres visiteurs
 * reçoivent un 404, pour ne pas révéler l'existence du média.
 */
export function canReadMedia(input: MediaAccessInput): boolean {
  if (input.status === "published") {
    return true;
  }

  if (!input.viewerId) {
    return false;
  }

  if (input.ownerId && input.viewerId === input.ownerId) {
    return true;
  }

  return isModeratorOrAdmin(input.viewerRole);
}

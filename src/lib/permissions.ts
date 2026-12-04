import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";

const statement = { ...defaultStatements } as const;

export const ac = createAccessControl(statement);

export const user = ac.newRole({});

/**
 * Le modérateur peut consulter et bannir des utilisateurs, et révoquer leurs
 * sessions. Il ne peut pas modifier les rôles ni supprimer des comptes.
 */
export const moderator = ac.newRole({
  user: ["list", "get", "ban"],
  session: ["list", "revoke"],
});

export const admin = ac.newRole({
  ...adminAc.statements,
});

export const roles = {
  user,
  moderator,
  admin,
};

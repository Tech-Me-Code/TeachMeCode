import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { admin as adminPlugin } from "better-auth/plugins";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { db } from "@/db/client";
import * as schema from "@/db/schema";
import { isAdminEmail } from "@/domain/auth/roles";
import { ac, admin as adminRole, moderator, user as userRole } from "@/lib/permissions";

const githubClientId = process.env.GITHUB_CLIENT_ID;
const githubClientSecret = process.env.GITHUB_CLIENT_SECRET;
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

const trustedOrigins = [
  process.env.BETTER_AUTH_URL,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
].filter((origin): origin is string => Boolean(origin));

/**
 * Les providers ne sont activés que si leurs credentials sont présents.
 * Cela permet de builder et de rendre les pages publiques sans secrets OAuth.
 * En production, l'absence de provider est signalée sur /connexion.
 */
const socialProviders = {
  ...(githubClientId && githubClientSecret
    ? {
        github: {
          clientId: githubClientId,
          clientSecret: githubClientSecret,
          scope: ["read:user", "user:email"],
        },
      }
    : {}),
  ...(googleClientId && googleClientSecret
    ? {
        google: {
          clientId: googleClientId,
          clientSecret: googleClientSecret,
          scope: ["openid", "email", "profile"],
        },
      }
    : {}),
};

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  socialProviders,
  account: {
    accountLinking: {
      enabled: true,
      allowDifferentEmails: false,
    },
  },
  user: {
    additionalFields: {
      creatorVerifiedAt: {
        type: "date",
        required: false,
        input: false,
      },
      bio: {
        type: "string",
        required: false,
        input: false,
      },
      locale: {
        type: "string",
        required: false,
        defaultValue: "fr",
        input: false,
      },
      profileVisibility: {
        type: "string",
        required: false,
        defaultValue: "public",
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (isAdminEmail(user.email, process.env.ADMIN_EMAILS)) {
            return { data: { ...user, role: "admin" } };
          }
        },
      },
    },
  },
  plugins: [
    adminPlugin({
      ac,
      roles: {
        admin: adminRole,
        moderator,
        user: userRole,
      },
      defaultRole: "user",
    }),
    nextCookies(),
  ],
  trustedOrigins: trustedOrigins.length > 0 ? trustedOrigins : ["http://localhost:3000"],
});

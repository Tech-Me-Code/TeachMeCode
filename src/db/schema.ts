import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export * from "./auth-schema";
export * from "./content-schema";

/**
 * Table de métadonnées applicatives.
 * Les tables métier seront ajoutées au fil des milestones M0 à M7.
 */
export const appMeta = pgTable("app_meta", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

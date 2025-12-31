import { pgTable, text, serial, integer, boolean, timestamp, varchar, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export * from "./models/auth";
export * from "./models/chat";

// === Access Codes (VIP System) ===
export const accessCodes = pgTable("access_codes", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 20 }).notNull().unique(),
  type: varchar("type", { length: 10 }).default("standard").notNull(), // 'vip', 'standard'
  isUsed: boolean("is_used").default(false).notNull(),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  createdBy: varchar("created_by").notNull(), // Admin User ID
});

export const insertAccessCodeSchema = createInsertSchema(accessCodes).omit({ 
  id: true, 
  createdAt: true, 
  isUsed: true 
});

// === Subscriptions (One-time links for payment) ===
export const subscriptions = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  token: varchar("token", { length: 64 }).notNull().unique(),
  status: varchar("status", { length: 20 }).default("pending").notNull(), // 'pending', 'active'
  usedAt: timestamp("used_at"),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// === Child Sessions (Track device/usage) ===
export const childSessions = pgTable("child_sessions", {
  id: serial("id").primaryKey(),
  codeId: integer("code_id").references(() => accessCodes.id),
  deviceId: varchar("device_id").notNull(), // Fingerprint
  lastActive: timestamp("last_active").defaultNow(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// === Settings (Theme/Voice per user or code) ===
export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  entityId: varchar("entity_id").notNull().unique(), // User ID or Access Code ID
  theme: varchar("theme", { length: 20 }).default("luxury").notNull(), // 'luxury', 'dark', 'light'
  voiceId: varchar("voice_id", { length: 50 }).default("alloy").notNull(),
  language: varchar("language", { length: 10 }).default("ar").notNull(),
});

export const insertSettingsSchema = createInsertSchema(settings).omit({ id: true });

// === Relations ===
export const accessCodeRelations = relations(accessCodes, ({ many }) => ({
  sessions: many(childSessions),
}));

export const childSessionRelations = relations(childSessions, ({ one }) => ({
  code: one(accessCodes, {
    fields: [childSessions.codeId],
    references: [accessCodes.id],
  }),
}));

// === Types ===
export type AccessCode = typeof accessCodes.$inferSelect;
export type InsertAccessCode = z.infer<typeof insertAccessCodeSchema>;
export type ChildSession = typeof childSessions.$inferSelect;
export type Settings = typeof settings.$inferSelect;
export type Subscription = typeof subscriptions.$inferSelect;

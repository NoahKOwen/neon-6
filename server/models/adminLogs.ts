import { pgTable, varchar, timestamp, uuid } from "drizzle-orm/pg-core";

export const adminLogs = pgTable("admin_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  adminId: varchar("admin_id", { length: 64 }).notNull(),
  action: varchar("action", { length: 255 }).notNull(),
  targetType: varchar("target_type", { length: 64 }).notNull(),
  targetId: varchar("target_id", { length: 64 }).notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

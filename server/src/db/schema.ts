import { pgTable, serial, varchar, integer, decimal, timestamp, boolean, text } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';

// Users table
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: varchar('password', { length: 255 }).notNull(),
  role: varchar('role', { length: 50 }).default('user'),
  permissions: text('permissions').array().default([]),
  isActive: boolean('is_active').default(true),
  kycStatus: varchar('kyc_status', { length: 50 }).default('pending'),
  referredBy: integer('referred_by'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// XNRT Wallets table
export const xnrtWallets = pgTable('xnrt_wallets', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  balance: decimal('balance', { precision: 18, scale: 8 }).default('0'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Staking Tiers table
export const stakingTiers = pgTable('staking_tiers', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  durationDays: integer('duration_days').notNull(),
  roiPercent: decimal('roi_percent', { precision: 5, scale: 2 }).notNull(),
  minAmount: decimal('min_amount', { precision: 18, scale: 8 }).default('0'),
  maxAmount: decimal('max_amount', { precision: 18, scale: 8 }),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

// Stakes table
export const stakes = pgTable('stakes', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id).notNull(),
  tierId: integer('tier_id').references(() => stakingTiers.id).notNull(),
  amount: decimal('amount', { precision: 18, scale: 8 }).notNull(),
  startDate: varchar('start_date', { length: 50 }).notNull(),
  endDate: varchar('end_date', { length: 50 }).notNull(),
  status: varchar('status', { length: 50 }).default('active'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  wallet: one(xnrtWallets, {
    fields: [users.id],
    references: [xnrtWallets.userId],
  }),
  stakes: many(stakes),
}));

export const xnrtWalletsRelations = relations(xnrtWallets, ({ one }) => ({
  user: one(users, {
    fields: [xnrtWallets.userId],
    references: [users.id],
  }),
}));

export const stakingTiersRelations = relations(stakingTiers, ({ many }) => ({
  stakes: many(stakes),
}));

export const stakesRelations = relations(stakes, ({ one }) => ({
  user: one(users, {
    fields: [stakes.userId],
    references: [users.id],
  }),
  tier: one(stakingTiers, {
    fields: [stakes.tierId],
    references: [stakingTiers.id],
  }),
}));

// Zod schemas for validation
export const insertStakingTierSchema = createInsertSchema(stakingTiers).omit({
  id: true,
  createdAt: true,
});

export const insertStakeSchema = createInsertSchema(stakes).omit({
  id: true,
  createdAt: true,
  status: true,
});

// TypeScript types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertStakingTierSchema>;
export type XnrtWallet = typeof xnrtWallets.$inferSelect;
export type StakingTier = typeof stakingTiers.$inferSelect;
export type InsertStakingTier = z.infer<typeof insertStakingTierSchema>;
export type Stake = typeof stakes.$inferSelect;
export type InsertStake = z.infer<typeof insertStakeSchema>;
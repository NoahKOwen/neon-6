import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").default("user"),
  referredBy: integer("referred_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const deposits = pgTable("deposits", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  amountUSDT: integer("amount_usdt"),
  xnrtIssued: integer("xnrt_issued"),
  status: text("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const xnrtWallets = pgTable("xnrt_wallets", {
  userId: integer("user_id").primaryKey().references(() => users.id),
  balance: integer("balance").default(0),
});

export const stakingTiers = pgTable("staking_tiers", {
  id: serial("id").primaryKey(),
  name: text("name"),
  durationDays: integer("duration_days"),
  roiPercent: integer("roi_percent"),
});

export const stakes = pgTable("stakes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  tierId: integer("tier_id").references(() => stakingTiers.id),
  amount: integer("amount"),
  startDate: timestamp("start_date").defaultNow(),
  endDate: timestamp("end_date"),
});

export const referralRewards = pgTable("referral_rewards", {
  id: serial("id").primaryKey(),
  refereeId: integer("referee_id").references(() => users.id),
  referrerId: integer("referrer_id").references(() => users.id),
  level: integer("level"),
  rewardAmount: integer("reward_amount"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  wallet: one(xnrtWallets),
  deposits: many(deposits),
  stakes: many(stakes),
  referralRewards: many(referralRewards, { relationName: "referrer" }),
  receivedRewards: many(referralRewards, { relationName: "referee" }),
  referrer: one(users, { fields: [users.referredBy], references: [users.id] }),
  referrals: many(users, { relationName: "referrals" }),
}));

export const depositsRelations = relations(deposits, ({ one }) => ({
  user: one(users, { fields: [deposits.userId], references: [users.id] }),
}));

export const xnrtWalletsRelations = relations(xnrtWallets, ({ one }) => ({
  user: one(users, { fields: [xnrtWallets.userId], references: [users.id] }),
}));

export const stakesRelations = relations(stakes, ({ one }) => ({
  user: one(users, { fields: [stakes.userId], references: [users.id] }),
  tier: one(stakingTiers, { fields: [stakes.tierId], references: [stakingTiers.id] }),
}));

export const referralRewardsRelations = relations(referralRewards, ({ one }) => ({
  referee: one(users, { fields: [referralRewards.refereeId], references: [users.id], relationName: "referee" }),
  referrer: one(users, { fields: [referralRewards.referrerId], references: [users.id], relationName: "referrer" }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  password: true,
  referredBy: true,
});

export const insertDepositSchema = createInsertSchema(deposits).omit({
  id: true,
  createdAt: true,
});

export const insertStakeSchema = createInsertSchema(stakes).omit({
  id: true,
  startDate: true,
  endDate: true,
});

export const insertStakingTierSchema = createInsertSchema(stakingTiers).omit({
  id: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Deposit = typeof deposits.$inferSelect;
export type XnrtWallet = typeof xnrtWallets.$inferSelect;
export type StakingTier = typeof stakingTiers.$inferSelect;
export type Stake = typeof stakes.$inferSelect;
export type ReferralReward = typeof referralRewards.$inferSelect;

import {
  pgTable,
  serial,
  text,
  timestamp,
  numeric,
  integer,
  boolean,
} from "drizzle-orm/pg-core";

export const stakingPlans = pgTable("staking_plans", {
  id: serial("id").primaryKey(),
  tierName: text("tier_name").notNull(),
  planDays: integer("plan_days").notNull(),
  dailyEarningInXnrt: numeric("daily_earning").notNull(),
  earningAtMaturity: numeric("earning_at_maturity").notNull(),
  totalReturn: numeric("total_return").notNull(),
  fee125Percent: numeric("fee_125").notNull(),
  netReceived: numeric("net_received").notNull(),
  roiAfterFee: numeric("roi_after_fee").notNull(),
  minAmount: numeric("min_amount").notNull(),
  maxAmount: numeric("max_amount").notNull(),
  isActive: boolean("is_active").default(true),
});

export const stakingPositions = pgTable("staking_positions", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  planId: integer("plan_id")
    .notNull()
    .references(() => stakingPlans.id),
  planName: text("plan_name").notNull(),
  amount: numeric("amount").notNull(),
  dailyReward: numeric("daily_reward").notNull(),
  totalReward: numeric("total_reward").notNull(),
  startDate: timestamp("start_date").defaultNow(),
  endDate: timestamp("end_date").notNull(),
  lastRewardDate: timestamp("last_reward_date"),
  status: text("status").default("active"),
});

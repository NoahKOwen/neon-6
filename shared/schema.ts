import {
  pgTable,
  text,
  serial,
  integer,
  decimal,
  timestamp,
  uniqueIndex,
  boolean,
  varchar,
  json,
  unique,
  date,
  numeric,
  jsonb,
  index,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username"), // temporarily removed .unique()
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  walletAddress: text("wallet_address"), // temporarily removed .unique()
  role: text("role").default("user"),
  referredBy: integer("referred_by"),
  isActive: text("is_active").default("true").notNull(),
  isSuspicious: text("is_suspicious").default("false").notNull(),
  kycStatus: text("kyc_status").default("pending"),
  balance: decimal("balance", { precision: 10, scale: 2 }).default("0"),
  referralCode: text("referral_code"), // temporarily removed .unique()
  updatedAt: timestamp("updated_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const deposits = pgTable("deposits", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  amount: integer("amount").notNull(), // USDT amount
  txHash: text("tx_hash"), // transaction hash
  proofImage: text("proof_image"), // uploaded proof image URL
  xnrtIssued: integer("xnrt_issued").default(0), // amount * 100
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  createdAt: timestamp("created_at").defaultNow().notNull(),
  approvedAt: timestamp("approved_at"), // when admin approved
}, (table) => ({
  // Database indexes for performance
  userIdx: index("deposits_user_idx").on(table.userId),
  statusIdx: index("deposits_status_idx").on(table.status),
  createdAtIdx: index("deposits_created_at_idx").on(table.createdAt),
  txHashIdx: index("deposits_tx_hash_idx").on(table.txHash),
}));

// Main wallet table for the Wallet Module
export const wallets = pgTable("wallets", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .unique()
    .references(() => users.id),
  balance: integer("balance").default(0), // XNRT balance
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const xnrtWallets = pgTable("xnrt_wallets", {
  userId: integer("user_id")
    .primaryKey()
    .references(() => users.id),
  balance: integer("balance").default(0),
});

// Unified Staking System - Using staking_plans as the single source of truth
export const stakingPlans = pgTable("staking_plans", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  tier: text("tier").notNull(),
  name: text("name").notNull(),
  durationDays: integer("duration_days").notNull(),
  dailyRate: integer("daily_rate").notNull(), // XNRT per 10K
  minXNRT: integer("min_xnrt").notNull(),
  maxXNRT: integer("max_xnrt").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  // Database indexes for performance
  tierIdx: index("staking_plans_tier_idx").on(table.tier),
  activeIdx: index("staking_plans_active_idx").on(table.isActive),
}));

export const stakingPositions = pgTable("staking_positions", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: integer("user_id").notNull().references(() => users.id),
  planId: text("plan_id").notNull().references(() => stakingPlans.id),
  amount: integer("amount").notNull(),
  startDate: timestamp("start_date").defaultNow().notNull(),
  endDate: timestamp("end_date").notNull(),
  expectedReward: integer("expected_reward").notNull(), // Calculated at creation
  actualReward: integer("actual_reward").default(0), // Actual earned reward
  status: text("status", { enum: ["active", "completed", "cancelled"] }).default("active"),
  claimStatus: text("claim_status", { enum: ["pending", "claimed"] }).default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  // Database indexes for performance
  userIdx: index("staking_positions_user_idx").on(table.userId),
  statusIdx: index("staking_positions_status_idx").on(table.status),
  planIdx: index("staking_positions_plan_idx").on(table.planId),
  endDateIdx: index("staking_positions_end_date_idx").on(table.endDate),
}));

export const referralRewards = pgTable("referral_rewards", {
  id: serial("id").primaryKey(),
  depositId: integer("deposit_id").notNull().references(() => deposits.id),
  level1Id: integer("level1_id").references(() => users.id),
  level2Id: integer("level2_id").references(() => users.id),
  level3Id: integer("level3_id").references(() => users.id),
  level1Reward: integer("level1_reward").default(0),
  level2Reward: integer("level2_reward").default(0),
  level3Reward: integer("level3_reward").default(0),
  companyCatch: integer("company_catch").default(0),
  totalDepositAmount: integer("total_deposit_amount").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  // Database indexes for performance
  depositIdx: index("referral_rewards_deposit_idx").on(table.depositId),
  level1Idx: index("referral_rewards_level1_idx").on(table.level1Id),
  level2Idx: index("referral_rewards_level2_idx").on(table.level2Id),
  level3Idx: index("referral_rewards_level3_idx").on(table.level3Id),
  createdAtIdx: index("referral_rewards_created_at_idx").on(table.createdAt),
}));

export const referralConfig = pgTable("referral_config", {
  id: serial("id").primaryKey(),
  bonusPercent: decimal("bonus_percent", { precision: 5, scale: 2 }).default(
    "10.00",
  ),
  level1Percent: decimal("level1_percent", { precision: 5, scale: 2 }).default(
    "6.00",
  ),
  level2Percent: decimal("level2_percent", { precision: 5, scale: 2 }).default(
    "3.00",
  ),
  level3Percent: decimal("level3_percent", { precision: 5, scale: 2 }).default(
    "1.00",
  ),
  conversionRate: integer("conversion_rate").default(100),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const withdrawals = pgTable("withdrawals", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  amount: integer("amount").notNull(), // XNRT amount
  fee: integer("fee").notNull(), // 1.25% fee in XNRT
  status: text("status").notNull().default("pending"), // pending, approved, rejected
  adminNote: text("admin_note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  // Database indexes for performance
  userIdx: index("withdrawals_user_idx").on(table.userId),
  statusIdx: index("withdrawals_status_idx").on(table.status),
  createdAtIdx: index("withdrawals_created_at_idx").on(table.createdAt),
}));

export const miningSessions = pgTable("mining_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  baseReward: integer("base_reward").notNull().default(5),
  adBoostPercent: integer("ad_boost_percent").notNull().default(0),
  totalReward: integer("total_reward").notNull(),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const kycSubmissions = pgTable("kyc_submissions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  documentUrl: text("document_url").notNull(),
  status: text("status").notNull().default("pending"),
  adminNote: text("admin_note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const loyaltyScores = pgTable("loyalty_scores", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  xp: integer("xp").notNull().default(0),
  level: integer("level").notNull().default(0),
  totalScore: integer("total_score").notNull().default(0),
  miningSessionsCount: integer("mining_sessions_count").notNull().default(0),
  directReferralsCount: integer("direct_referrals_count").notNull().default(0),
  lastUpdated: timestamp("last_updated").defaultNow().notNull(),
});

// XP tracking logs for detailed history
export const xpLogs = pgTable("xp_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  source: text("source").notNull(), // 'deposit' | 'task' | 'staking' | 'referral' | 'daily-login'
  points: integer("points").notNull(),
  description: text("description"), // Optional description of the XP gain
  referenceId: integer("reference_id"), // ID of related deposit, task, etc.
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Loan Requests
export const loanRequests = pgTable("loan_requests", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  requestedAmount: integer("requested_amount").notNull(),
  loyaltySnapshot: integer("loyalty_snapshot").notNull(),
  status: text("status").$type<'pending' | 'approved' | 'rejected'>().default('pending').notNull(),
  adminNote: text("admin_note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  reviewedAt: timestamp("reviewed_at"),
  reviewedBy: integer("reviewed_by").references(() => users.id),
});

// Active Loans
export const loans = pgTable("loans", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  loanRequestId: integer("loan_request_id").references(() => loanRequests.id),
  amount: integer("amount").notNull(),
  interestRate: decimal("interest_rate", { precision: 5, scale: 2 }).default("5.00").notNull(),
  durationDays: integer("duration_days").default(30).notNull(),
  status: text("status").$type<'active' | 'repaid' | 'overdue'>().default('active').notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  approvedAt: timestamp("approved_at"),
  repaidAt: timestamp("repaid_at"),
  dueDate: timestamp("due_date").notNull(),
  totalOwed: integer("total_owed").notNull(), // amount + interest
});

// Task templates (admin creates these)
export const taskTemplates = pgTable("task_templates", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  link: text("link").notNull(), // External link users must visit
  rewardAmount: integer("reward_amount").notNull().default(10),
  rewardType: text("reward_type").notNull().default("XNRT"), // 'XNRT' or 'loyalty'
  loyaltyPoints: integer("loyalty_points").default(5), // Points awarded for loyalty score
  isActive: boolean("is_active").notNull().default(true),
  startDate: timestamp("start_date").defaultNow().notNull(),
  endDate: timestamp("end_date"), // null means no end date
  dailyLimit: integer("daily_limit").default(1), // How many times per day a user can submit
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// User task submissions
export const taskSubmissions = pgTable("task_submissions", {
  id: serial("id").primaryKey(),
  taskId: integer("task_id")
    .notNull()
    .references(() => taskTemplates.id),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  submittedAt: timestamp("submitted_at").defaultNow().notNull(),
  status: text("status").notNull().default("pending"), // 'pending' | 'approved' | 'rejected'
  adminNote: text("admin_note"),
  processedAt: timestamp("processed_at"),
  processedBy: integer("processed_by").references(() => users.id),
});

// Track daily task submissions to enforce daily limits
export const dailyTaskSubmissions = pgTable("daily_task_submissions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  taskId: integer("task_id")
    .notNull()
    .references(() => taskTemplates.id),
  submissionDate: timestamp("submission_date").defaultNow().notNull(),
  submissionCount: integer("submission_count").notNull().default(1),
});

// Legacy tasks table (keeping for backward compatibility)
export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  description: text("description").notNull(),
  proofUrl: text("proof_url").notNull(),
  status: text("status").notNull().default("pending"),
  reward: integer("reward").notNull().default(10),
  adminNote: text("admin_note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const dailyCheckins = pgTable("daily_checkins", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  checkinDate: timestamp("checkin_date").notNull(),
  reward: integer("reward").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  category: text("category").notNull(),
  requirementType: text("requirement_type").notNull(),
  requirementValue: integer("requirement_value").notNull(),
  rewardXnrt: integer("reward_xnrt").default(0),
  badgeColor: text("badge_color").default("gray"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userAchievements = pgTable("user_achievements", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  achievementId: integer("achievement_id").notNull().references(() => achievements.id),
  unlockedAt: timestamp("unlocked_at").defaultNow(),
  progress: integer("progress").default(0),
  isClaimed: boolean("is_claimed").default(false),
});

export const userStats = pgTable("user_stats", {
  userId: integer("user_id").primaryKey().references(() => users.id),
  totalStaked: integer("total_staked").default(0),
  totalStakesCount: integer("total_stakes_count").default(0),
  totalRoiEarned: integer("total_roi_earned").default(0),
  loyaltyPoints: integer("loyalty_points").default(0), // Points from tasks and activities
  totalTasksCompleted: integer("total_tasks_completed").default(0),
  daysActive: integer("days_active").default(0),
  longestStakeDays: integer("longest_stake_days").default(0),
  currentStreakDays: integer("current_streak_days").default(0),
  highestTierReached: text("highest_tier_reached"),
  lastActivityDate: timestamp("last_activity_date").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  adminId: integer("admin_id").references(() => users.id),
  action: text("action").notNull(), // "deposit_approved", "withdrawal_rejected", etc.
  entityType: text("entity_type").notNull(), // "deposit", "withdrawal", "user", etc.
  entityId: integer("entity_id"), // ID of the affected entity
  details: text("details"), // Additional details about the action (JSON string)
  ipAddress: text("ip_address"), // IPv4 or IPv6
  userAgent: text("user_agent"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  success: boolean("success").default(true),
  errorMessage: text("error_message"),
});

// Streak System Tables
export const userStreaks = pgTable("user_streaks", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  streakType: text("streak_type").notNull(), // 'login', 'task', 'mining', 'staking', 'overall'
  currentStreak: integer("current_streak").default(0).notNull(),
  longestStreak: integer("longest_streak").default(0).notNull(),
  lastActivityDate: timestamp("last_activity_date"),
  streakStartDate: timestamp("streak_start_date"),
  totalActiveDays: integer("total_active_days").default(0).notNull(),
  streakMultiplier: decimal("streak_multiplier", { precision: 5, scale: 2 }).default("1.00").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const streakActivities = pgTable("streak_activities", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  activityType: text("activity_type").notNull(), // 'login', 'task_completion', 'mining_session', 'stake_created', 'daily_checkin'
  activityDate: timestamp("activity_date").notNull(),
  points: integer("points").default(1).notNull(),
  bonusPoints: integer("bonus_points").default(0).notNull(),
  streakDay: integer("streak_day").notNull(),
  description: text("description"),
  metadata: json("metadata"), // Additional activity-specific data
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const streakRewards = pgTable("streak_rewards", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  streakType: text("streak_type").notNull(),
  streakMilestone: integer("streak_milestone").notNull(), // 3, 7, 15, 30, 60, 100 days
  rewardType: text("reward_type").notNull(), // 'XNRT', 'loyalty', 'multiplier', 'badge'
  rewardAmount: decimal("reward_amount", { precision: 15, scale: 2 }),
  rewardDescription: text("reward_description").notNull(),
  claimedAt: timestamp("claimed_at").defaultNow().notNull(),
  isSpecial: boolean("is_special").default(false).notNull(),
  metadata: json("metadata"),
});

export const streakMilestones = pgTable("streak_milestones", {
  id: serial("id").primaryKey(),
  streakType: text("streak_type").notNull(),
  dayCount: integer("day_count").notNull(),
  rewardType: text("reward_type").notNull(),
  rewardAmount: decimal("reward_amount", { precision: 15, scale: 2 }),
  multiplierBonus: decimal("multiplier_bonus", { precision: 5, scale: 2 }).default("0.00"),
  badgeName: text("badge_name"),
  badgeDescription: text("badge_description"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Staking System Tables
export const stakingTiers = pgTable("staking_tiers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  duration: integer("duration").notNull(), // in days
  dailyRate: decimal("daily_rate", { precision: 10, scale: 6 }).notNull(), // per 10,000 XNRT per day
  roiPercent: decimal("roi_percent", { precision: 10, scale: 2 }).notNull(), // total ROI percentage
  minAmount: decimal("min_amount", { precision: 20, scale: 2 }).notNull(),
  maxAmount: decimal("max_amount", { precision: 20, scale: 2 }).notNull(),
  description: text("description"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const stakes = pgTable("stakes", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  tierId: integer("tier_id")
    .notNull()
    .references(() => stakingTiers.id),
  amount: decimal("amount", { precision: 20, scale: 2 }).notNull(),
  reward: decimal("reward", { precision: 20, scale: 2 }).notNull(),
  startDate: timestamp("start_date").defaultNow().notNull(),
  endDate: timestamp("end_date").notNull(),
  status: text("status").default("active").notNull(), // active, completed, cancelled
  claimedAt: timestamp("claimed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// RELATIONS - Updated for unified staking system
export const usersRelations = relations(users, ({ one, many }) => ({
  wallet: one(xnrtWallets),
  deposits: many(deposits),
  stakingPositions: many(stakingPositions),
  stakes: many(stakes),
  withdrawals: many(withdrawals),
  miningSessions: many(miningSessions),
  kycSubmissions: many(kycSubmissions),
  loyaltyScore: one(loyaltyScores),
  loans: many(loans),
  tasks: many(tasks),
  taskSubmissions: many(taskSubmissions),
  dailyCheckins: many(dailyCheckins),
  userAchievements: many(userAchievements),
  userStats: one(userStats),
  referralRewards: many(referralRewards, { relationName: "referrer" }),
  receivedRewards: many(referralRewards, { relationName: "referee" }),
  referrer: one(users, { fields: [users.referredBy], references: [users.id] }),
  referrals: many(users, { relationName: "referrals" }),
  userStreaks: many(userStreaks),
  streakActivities: many(streakActivities),
  streakRewards: many(streakRewards),
  xpLogs: many(xpLogs),
  notifications: many(notifications),
}));

export const depositsRelations = relations(deposits, ({ one }) => ({
  user: one(users, { fields: [deposits.userId], references: [users.id] }),
}));

export const walletsRelations = relations(wallets, ({ one }) => ({
  user: one(users, { fields: [wallets.userId], references: [users.id] }),
}));

export const xnrtWalletsRelations = relations(xnrtWallets, ({ one }) => ({
  user: one(users, { fields: [xnrtWallets.userId], references: [users.id] }),
}));

// Legacy stakesRelations removed - using stakingPositions instead

export const stakingPlansRelations = relations(stakingPlans, ({ many }) => ({
  positions: many(stakingPositions),
}));

export const stakingPositionsRelations = relations(stakingPositions, ({ one }) => ({
  user: one(users, { fields: [stakingPositions.userId], references: [users.id] }),
  plan: one(stakingPlans, { fields: [stakingPositions.planId], references: [stakingPlans.id] }),
}));

export const referralRewardsRelations = relations(
  referralRewards,
  ({ one }) => ({
    level1User: one(users, {
      fields: [referralRewards.level1Id],
      references: [users.id],
      relationName: "level1User",
    }),
    level2User: one(users, {
      fields: [referralRewards.level2Id],
      references: [users.id],
      relationName: "level2User",
    }),
    level3User: one(users, {
      fields: [referralRewards.level3Id],
      references: [users.id],
      relationName: "level3User",
    }),
    deposit: one(deposits, {
      fields: [referralRewards.depositId],
      references: [deposits.id],
    }),
  }),
);

export const referralConfigRelations = relations(
  referralConfig,
  ({ many }) => ({}),
);

export const withdrawalsRelations = relations(withdrawals, ({ one }) => ({
  user: one(users, { fields: [withdrawals.userId], references: [users.id] }),
}));

export const miningSessionsRelations = relations(miningSessions, ({ one }) => ({
  user: one(users, { fields: [miningSessions.userId], references: [users.id] }),
}));

export const kycSubmissionsRelations = relations(kycSubmissions, ({ one }) => ({
  user: one(users, { fields: [kycSubmissions.userId], references: [users.id] }),
}));

export const loyaltyScoresRelations = relations(loyaltyScores, ({ one }) => ({
  user: one(users, { fields: [loyaltyScores.userId], references: [users.id] }),
}));

export const loanRequestsRelations = relations(loanRequests, ({ one }) => ({
  user: one(users, { fields: [loanRequests.userId], references: [users.id] }),
  reviewedByUser: one(users, { fields: [loanRequests.reviewedBy], references: [users.id], relationName: "reviewedByUser" }),
  loan: one(loans, { fields: [loanRequests.id], references: [loans.loanRequestId] }),
}));

export const loansRelations = relations(loans, ({ one }) => ({
  user: one(users, { fields: [loans.userId], references: [users.id] }),
  loanRequest: one(loanRequests, { fields: [loans.loanRequestId], references: [loanRequests.id] }),
}));

// Task template relations
export const taskTemplatesRelations = relations(taskTemplates, ({ many }) => ({
  submissions: many(taskSubmissions),
}));

// Task submission relations
export const taskSubmissionsRelations = relations(taskSubmissions, ({ one }) => ({
  task: one(taskTemplates, { fields: [taskSubmissions.taskId], references: [taskTemplates.id] }),
  user: one(users, { fields: [taskSubmissions.userId], references: [users.id] }),
  processedByUser: one(users, { 
    fields: [taskSubmissions.processedBy], 
    references: [users.id],
    relationName: "processedByUser"
  }),
}));

// Daily task submissions relations
export const dailyTaskSubmissionsRelations = relations(dailyTaskSubmissions, ({ one }) => ({
  user: one(users, { fields: [dailyTaskSubmissions.userId], references: [users.id] }),
  task: one(taskTemplates, { fields: [dailyTaskSubmissions.taskId], references: [taskTemplates.id] }),
}));

// Legacy tasks relations
export const tasksRelations = relations(tasks, ({ one }) => ({
  user: one(users, { fields: [tasks.userId], references: [users.id] }),
}));

export const dailyCheckinsRelations = relations(dailyCheckins, ({ one }) => ({
  user: one(users, { fields: [dailyCheckins.userId], references: [users.id] }),
}));

export const achievementsRelations = relations(achievements, ({ many }) => ({
  userAchievements: many(userAchievements),
}));

export const userAchievementsRelations = relations(userAchievements, ({ one }) => ({
  user: one(users, { fields: [userAchievements.userId], references: [users.id] }),
  achievement: one(achievements, { fields: [userAchievements.achievementId], references: [achievements.id] }),
}));

export const userStatsRelations = relations(userStats, ({ one }) => ({
  user: one(users, { fields: [userStats.userId], references: [users.id] }),
}));

// Streak System Relations
export const userStreaksRelations = relations(userStreaks, ({ one, many }) => ({
  user: one(users, { fields: [userStreaks.userId], references: [users.id] }),
  activities: many(streakActivities),
  rewards: many(streakRewards),
}));

export const streakActivitiesRelations = relations(streakActivities, ({ one }) => ({
  user: one(users, { fields: [streakActivities.userId], references: [users.id] }),
}));

export const streakRewardsRelations = relations(streakRewards, ({ one }) => ({
  user: one(users, { fields: [streakRewards.userId], references: [users.id] }),
}));

export const xpLogsRelations = relations(xpLogs, ({ one }) => ({
  user: one(users, { fields: [xpLogs.userId], references: [users.id] }),
}));

// Staking Relations
export const stakingTiersRelations = relations(stakingTiers, ({ many }) => ({
  stakes: many(stakes),
}));

export const stakesRelations = relations(stakes, ({ one }) => ({
  user: one(users, { fields: [stakes.userId], references: [users.id] }),
  tier: one(stakingTiers, { fields: [stakes.tierId], references: [stakingTiers.id] }),
}));

// Zod schemas (unchanged)
export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  password: true,
  referredBy: true,
});

export const insertDepositSchema = createInsertSchema(deposits).omit({
  id: true,
  createdAt: true,
});

// Legacy stake schemas removed - using stakingPositions instead

export const insertWithdrawalSchema = createInsertSchema(withdrawals).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMiningSessionSchema = createInsertSchema(
  miningSessions,
).omit({
  id: true,
  createdAt: true,
});

export const insertKycSubmissionSchema = createInsertSchema(
  kycSubmissions,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertLoyaltyScoreSchema = createInsertSchema(loyaltyScores).omit({
  id: true,
  lastUpdated: true,
});

export const insertXpLogSchema = createInsertSchema(xpLogs).omit({
  id: true,
  createdAt: true,
});

export const insertLoanRequestSchema = createInsertSchema(loanRequests).omit({
  id: true,
  createdAt: true,
  reviewedAt: true,
  reviewedBy: true,
});

export const insertLoanSchema = createInsertSchema(loans).omit({
  id: true,
  createdAt: true,
  approvedAt: true,
  repaidAt: true,
});

// Task template schemas
export const insertTaskTemplateSchema = createInsertSchema(taskTemplates).omit({
  id: true,
  createdAt: true,
});

// Task submission schemas
export const insertTaskSubmissionSchema = createInsertSchema(taskSubmissions).omit({
  id: true,
  submittedAt: true,
  processedAt: true,
});

// Legacy task schema
export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDailyCheckinSchema = createInsertSchema(dailyCheckins).omit({
  id: true,
  createdAt: true,
});

// Staking schemas
export const insertStakingTierSchema = createInsertSchema(stakingTiers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStakeSchema = createInsertSchema(stakes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  claimedAt: true,
});

export const insertStakingPlanSchema = createInsertSchema(stakingPlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStakingPositionSchema = createInsertSchema(stakingPositions).omit({
  id: true,
  createdAt: true,
});

export const insertWalletSchema = createInsertSchema(wallets).omit({
  id: true,
  updatedAt: true,
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({
  id: true,
  timestamp: true,
});

// Streak System Insert Schemas
export const insertUserStreakSchema = createInsertSchema(userStreaks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertStreakActivitySchema = createInsertSchema(streakActivities).omit({
  id: true,
  createdAt: true,
});

export const insertStreakRewardSchema = createInsertSchema(streakRewards).omit({
  id: true,
  claimedAt: true,
});

export const insertStreakMilestoneSchema = createInsertSchema(streakMilestones).omit({
  id: true,
  createdAt: true,
});

// Onboarding System Tables
export const onboardingSteps = pgTable("onboarding_steps", {
  id: serial("id").primaryKey(),
  stepKey: text("step_key").notNull().unique(), // e.g., "complete_profile", "first_deposit"
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // "profile", "wallet", "staking", "rewards"
  orderIndex: integer("order_index").notNull(),
  requiredAction: text("required_action").notNull(), // "navigate_to", "click_button", "fill_form"
  targetSelector: text("target_selector"), // CSS selector for highlighting
  rewardType: text("reward_type").default("xp"), // "xp", "xnrt", "badge"
  rewardAmount: integer("reward_amount").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userOnboarding = pgTable("user_onboarding", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  stepKey: text("step_key").notNull().references(() => onboardingSteps.stepKey),
  isCompleted: boolean("is_completed").default(false),
  completedAt: timestamp("completed_at"),
  skippedAt: timestamp("skipped_at"),
  attempts: integer("attempts").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  userStepUnique: unique().on(table.userId, table.stepKey),
}));

export const onboardingRewards = pgTable("onboarding_rewards", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  stepKey: text("step_key").notNull().references(() => onboardingSteps.stepKey),
  rewardType: text("reward_type").notNull(),
  rewardAmount: integer("reward_amount").notNull(),
  isClaimed: boolean("is_claimed").default(false),
  claimedAt: timestamp("claimed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Tutorial System Tables  
export const tutorialModules = pgTable("tutorial_modules", {
  id: serial("id").primaryKey(),
  moduleKey: text("module_key").notNull().unique(), // e.g., "staking_basics", "wallet_setup"
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // "basics", "advanced", "features"
  difficulty: text("difficulty").default("beginner"), // "beginner", "intermediate", "advanced"
  estimatedTime: integer("estimated_time").notNull(), // in minutes
  prerequisites: json("prerequisites").$type<string[]>().default([]), // array of required module keys
  isActive: boolean("is_active").default(true),
  orderIndex: integer("order_index").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const tutorialSteps = pgTable("tutorial_steps", {
  id: serial("id").primaryKey(),
  moduleKey: text("module_key").notNull().references(() => tutorialModules.moduleKey),
  stepKey: text("step_key").notNull().unique(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  stepType: text("step_type").notNull(), // "info", "interactive", "quiz", "task"
  interactionData: jsonb("interaction_data"), // stores interaction config
  orderIndex: integer("order_index").notNull(),
  isRequired: boolean("is_required").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userTutorialProgress = pgTable("user_tutorial_progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  moduleKey: text("module_key").notNull().references(() => tutorialModules.moduleKey),
  stepKey: text("step_key").references(() => tutorialSteps.stepKey),
  status: text("status").default("not_started"), // "not_started", "in_progress", "completed", "skipped"
  progress: integer("progress").default(0), // percentage 0-100
  timeSpent: integer("time_spent").default(0), // in seconds
  score: integer("score"), // for quiz steps
  startedAt: timestamp("started_at"),
  completedAt: timestamp("completed_at"),
  lastAccessedAt: timestamp("last_accessed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  userModuleUnique: unique().on(table.userId, table.moduleKey),
}));

// Enhanced Notification System as requested
export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull(), // 'deposit', 'reward', 'stake', 'kyc', 'loan', 'achievement', 'mining', 'admin'
  category: text("category").notNull(), // 'info', 'alert', 'success', 'warning', 'error'
  isRead: boolean("read").default(false),
  priority: text("priority").default("normal"), // 'normal', 'high', 'urgent'
  data: jsonb("data"), // Additional metadata as JSON
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index("notifications_user_id_idx").on(table.userId),
  typeIdx: index("notifications_type_idx").on(table.type),
  categoryIdx: index("notifications_category_idx").on(table.category),
  createdAtIdx: index("notifications_created_at_idx").on(table.createdAt),
  isReadIdx: index("notifications_read_idx").on(table.isRead),
  userReadIdx: index("notifications_user_read_idx").on(table.userId, table.isRead),
}));

// Gamification Tables
export const badges = pgTable("badges", {
  id: serial("id").primaryKey(),
  badgeKey: text("badge_key").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  iconUrl: text("icon_url"),
  category: text("category").notNull(), // "onboarding", "achievement", "milestone"
  rarity: text("rarity").default("common"), // "common", "rare", "epic", "legendary"
  conditions: jsonb("conditions").notNull(), // badge earning conditions
  rewardXp: integer("reward_xp").default(0),
  rewardXnrt: integer("reward_xnrt").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userBadges = pgTable("user_badges", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  badgeKey: text("badge_key").notNull().references(() => badges.badgeKey),
  earnedAt: timestamp("earned_at").defaultNow().notNull(),
  isDisplayed: boolean("is_displayed").default(true),
}, (table) => ({
  userBadgeUnique: unique().on(table.userId, table.badgeKey),
}));

// Insert Schemas for Onboarding System
export const insertOnboardingStepSchema = createInsertSchema(onboardingSteps).omit({
  id: true,
  createdAt: true,
});

export const insertUserOnboardingSchema = createInsertSchema(userOnboarding).omit({
  id: true,
  createdAt: true,
});

export const insertOnboardingRewardSchema = createInsertSchema(onboardingRewards).omit({
  id: true,
  createdAt: true,
});

export const insertTutorialModuleSchema = createInsertSchema(tutorialModules).omit({
  id: true,
  createdAt: true,
});

export const insertTutorialStepSchema = createInsertSchema(tutorialSteps).omit({
  id: true,
  createdAt: true,
});

export const insertUserTutorialProgressSchema = createInsertSchema(userTutorialProgress).omit({
  id: true,
  createdAt: true,
});

export const insertBadgeSchema = createInsertSchema(badges).omit({
  id: true,
  createdAt: true,
});

export const insertUserBadgeSchema = createInsertSchema(userBadges).omit({
  id: true,
  earnedAt: true,
});

// Notification system insert schemas
export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Deposit = typeof deposits.$inferSelect;
export type Wallet = typeof wallets.$inferSelect;
export type XnrtWallet = typeof xnrtWallets.$inferSelect;
// New staking types
export type StakingTier = typeof stakingTiers.$inferSelect;
export type Stake = typeof stakes.$inferSelect;
export type InsertStakingTier = z.infer<typeof insertStakingTierSchema>;
export type InsertStake = z.infer<typeof insertStakeSchema>;
export type ReferralReward = typeof referralRewards.$inferSelect;
export type ReferralConfig = typeof referralConfig.$inferSelect;
export type Withdrawal = typeof withdrawals.$inferSelect;
export type MiningSession = typeof miningSessions.$inferSelect;
export type KycSubmission = typeof kycSubmissions.$inferSelect;
export type LoyaltyScore = typeof loyaltyScores.$inferSelect;
export type LoanRequest = typeof loanRequests.$inferSelect;
export type Loan = typeof loans.$inferSelect;
export type InsertLoanRequest = z.infer<typeof insertLoanRequestSchema>;
export type InsertLoan = z.infer<typeof insertLoanSchema>;
export type TaskTemplate = typeof taskTemplates.$inferSelect;
export type TaskSubmission = typeof taskSubmissions.$inferSelect;
export type Task = typeof tasks.$inferSelect;
export type DailyCheckin = typeof dailyCheckins.$inferSelect;
export type StakingPlan = typeof stakingPlans.$inferSelect;
export type StakingPosition = typeof stakingPositions.$inferSelect;
export type Achievement = typeof achievements.$inferSelect;
export type UserAchievement = typeof userAchievements.$inferSelect;
export type UserStats = typeof userStats.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;

// Streak System Types
export type UserStreak = typeof userStreaks.$inferSelect;
export type StreakActivity = typeof streakActivities.$inferSelect;
export type StreakReward = typeof streakRewards.$inferSelect;
export type StreakMilestone = typeof streakMilestones.$inferSelect;
export type InsertUserStreak = z.infer<typeof insertUserStreakSchema>;
export type InsertStreakActivity = z.infer<typeof insertStreakActivitySchema>;
export type InsertStreakReward = z.infer<typeof insertStreakRewardSchema>;
export type InsertStreakMilestone = z.infer<typeof insertStreakMilestoneSchema>;

// Notification System Types
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;

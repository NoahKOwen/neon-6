
import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import { db } from "../db";
import { referralRewards, referralConfig, users } from "@shared/schema";
import { eq, desc, and, gte } from "drizzle-orm";
import { getUserReferralRewards, processReferralRewards } from "../utils/referral";

export class ReferralController {
  /**
   * GET /referral/rewards/me - Get current user's referral rewards
   */
  static async getMyRewards(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required"
        });
      }

      const rewardsData = await getUserReferralRewards(req.user.userId);

      return res.status(200).json({
        success: true,
        data: rewardsData,
        message: "Referral rewards retrieved successfully"
      });
    } catch (error) {
      console.error("Error in getMyRewards:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  }

  /**
   * GET /referral/code/me - Get current user's referral code and stats
   */
  static async getMyReferralCode(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required"
        });
      }

      const user = await db.query.users.findFirst({
        where: eq(users.id, req.user.userId),
        columns: { referralCode: true, email: true, username: true }
      });

      if (!user || !user.referralCode) {
        return res.status(404).json({
          success: false,
          message: "Referral code not found"
        });
      }

      // Get referral statistics
      const rewardsData = await getUserReferralRewards(req.user.userId);

      return res.status(200).json({
        success: true,
        data: {
          referralCode: user.referralCode,
          shareLink: `${process.env.CLIENT_URL || 'http://localhost:5000'}/register?ref=${user.referralCode}`,
          stats: rewardsData.summary
        },
        message: "Referral code retrieved successfully"
      });
    } catch (error) {
      console.error("Error in getMyReferralCode:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  }

  /**
   * POST /referral/process/:depositId - Process referral rewards for a deposit (admin only)
   */
  static async processRewards(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required"
        });
      }

      const depositId = parseInt(req.params.depositId);
      if (isNaN(depositId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid deposit ID"
        });
      }

      const result = await processReferralRewards(depositId);

      return res.status(200).json({
        success: true,
        data: result,
        message: result.success ? "Referral rewards processed successfully" : "No rewards to process"
      });
    } catch (error) {
      console.error("Error in processRewards:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  }

  /**
   * GET /admin/referral/rewards - Get all referral rewards (admin only)
   */
  static async getAllRewards(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required"
        });
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = (page - 1) * limit;

      const rewards = await db.query.referralRewards.findMany({
        with: {
          referee: { columns: { email: true, username: true } },
          referrer: { columns: { email: true, username: true } },
          deposit: { columns: { amountUSDT: true, createdAt: true } }
        },
        orderBy: [desc(referralRewards.createdAt)],
        limit: limit,
        offset: offset
      });

      return res.status(200).json({
        success: true,
        data: {
          rewards: rewards.map(reward => ({
            id: reward.id,
            level: reward.level,
            amount: reward.rewardInXnrt,
            refereeEmail: reward.referee?.email || 'Unknown',
            referrerEmail: reward.referrer?.email || 'Unknown',
            depositAmount: reward.deposit?.amountUSDT || 0,
            createdAt: reward.createdAt
          })),
          pagination: {
            page,
            limit,
            total: rewards.length
          }
        },
        message: "All referral rewards retrieved successfully"
      });
    } catch (error) {
      console.error("Error in getAllRewards:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  }

  /**
   * GET /admin/referral/config - Get referral configuration (admin only)
   */
  static async getConfig(req: AuthenticatedRequest, res: Response) {
    try {
      const config = await db.query.referralConfig.findFirst();
      
      if (!config) {
        // Create default config if none exists
        const [newConfig] = await db.insert(referralConfig).values({}).returning();
        return res.status(200).json({
          success: true,
          data: newConfig,
          message: "Default referral configuration created"
        });
      }

      return res.status(200).json({
        success: true,
        data: config,
        message: "Referral configuration retrieved successfully"
      });
    } catch (error) {
      console.error("Error in getConfig:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  }

  /**
   * PUT /admin/referral/config - Update referral configuration (admin only)
   */
  static async updateConfig(req: AuthenticatedRequest, res: Response) {
    try {
      const { bonusPercent, level1Percent, level2Percent, level3Percent, conversionRate } = req.body;

      // Validation
      if (bonusPercent !== undefined && (bonusPercent < 0 || bonusPercent > 100)) {
        return res.status(400).json({
          success: false,
          message: "Bonus percent must be between 0 and 100"
        });
      }

      const updateData: any = { updatedAt: new Date() };
      if (bonusPercent !== undefined) updateData.bonusPercent = bonusPercent.toString();
      if (level1Percent !== undefined) updateData.level1Percent = level1Percent.toString();
      if (level2Percent !== undefined) updateData.level2Percent = level2Percent.toString();
      if (level3Percent !== undefined) updateData.level3Percent = level3Percent.toString();
      if (conversionRate !== undefined) updateData.conversionRate = conversionRate;

      const config = await db.query.referralConfig.findFirst();
      
      if (!config) {
        const [newConfig] = await db.insert(referralConfig).values(updateData).returning();
        return res.status(200).json({
          success: true,
          data: newConfig,
          message: "Referral configuration created successfully"
        });
      }

      const [updatedConfig] = await db
        .update(referralConfig)
        .set(updateData)
        .where(eq(referralConfig.id, config.id))
        .returning();

      return res.status(200).json({
        success: true,
        data: updatedConfig,
        message: "Referral configuration updated successfully"
      });
    } catch (error) {
      console.error("Error in updateConfig:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  }
}

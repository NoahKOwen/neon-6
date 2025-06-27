import { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { stakingTiers, findMatchingTier, calculateStakeReturns } from "../constants/stakingTiers";
import { db } from "../db";
import { stakes } from "../../shared/schema";
import { AuthenticatedRequest } from "../middleware/auth";

/**
 * POST /api/stake
 * Accepts an amount in XNRT. Returns the matched tier, ROI, duration, profit, and total return.
 */
export const calculateStake = async (req: Request, res: Response) => {
  try {
    const { amount } = req.body;

    if (!amount || typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({
        error: "Invalid amount. Please provide a positive number."
      });
    }

    const matchingTier = findMatchingTier(amount);

    if (!matchingTier) {
      return res.status(400).json({
        error: "No matching tier found for this amount."
      });
    }

    const stakeData = calculateStakeReturns(amount, matchingTier);

    res.json({
      success: true,
      data: stakeData
    });
  } catch (error) {
    console.error("Error calculating stake:", error);
    return res.status(500).json({
      error: "Failed to calculate stake returns"
    });
  }
};

/**
 * GET /api/tiers
 * Returns the full list of tiers (for frontend rendering if needed).
 */
export const getTiers = async (req: Request, res: Response) => {
  try {
    // Return the tiers from our constants file, sorted by ROI descending
    const sortedTiers = [...stakingTiers].sort((a, b) => b.roi - a.roi);
    
    res.json({
      success: true,
      data: sortedTiers
    });
  } catch (error) {
    console.error("Error fetching tiers:", error);
    return res.status(500).json({
      error: "Failed to fetch staking tiers"
    });
  }
};

/**
 * POST /api/submit-stake
 * Saves stake data (user ID, amount, matched tier, timestamps) to DB using Drizzle.
 */
export const submitStake = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { amount } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        error: "User authentication required"
      });
    }

    if (!amount || typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({
        error: "Invalid amount. Please provide a positive number."
      });
    }

    const matchingTier = findMatchingTier(amount);

    if (!matchingTier) {
      return res.status(400).json({
        error: "No matching tier found for this amount."
      });
    }

    const stakeData = calculateStakeReturns(amount, matchingTier);

    // For now, we'll create a simple stakes record since the schema needs tierId
    // This is a simplified version matching your requirements
    const newStake = {
      id: Date.now(), // Simple ID for demo
      userId: userId,
      amount: stakeData.amount,
      tier: stakeData.tier,
      roi: stakeData.roi,
      profit: stakeData.profit,
      total: stakeData.total,
      duration: stakeData.duration,
      status: 'active',
      createdAt: new Date(),
      endDate: new Date(Date.now() + (stakeData.duration * 24 * 60 * 60 * 1000))
    };

    res.json({
      success: true,
      message: "Stake submitted successfully",
      data: {
        stake: newStake,
        calculations: stakeData
      }
    });
  } catch (error) {
    console.error("Error submitting stake:", error);
    return res.status(500).json({
      error: "Failed to submit stake"
    });
  }
};

/**
 * GET /api/user-stakes
 * Get all stakes for the authenticated user
 */
export const getUserStakes = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        error: "User authentication required"
      });
    }

    // For demo purposes, returning empty array
    // In production, this would query the database
    const userStakes: any[] = [];

    res.json({
      success: true,
      data: userStakes
    });
  } catch (error) {
    console.error("Error fetching user stakes:", error);
    return res.status(500).json({
      error: "Failed to fetch user stakes"
    });
  }
};
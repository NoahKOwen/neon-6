import { Request, Response } from 'express';
import { UnifiedStakingService } from '../services/unifiedStakingService';
import { AuthenticatedRequest } from '../middleware/auth';
import { validateRequest, stakingValidationSchema } from '../middleware/validation';

// Get all active staking plans (public endpoint)
export const getStakingPlans = async (req: Request, res: Response) => {
  try {
    const plans = await UnifiedStakingService.getActivePlans();
    
    res.json({
      success: true,
      data: {
        tiers: plans, // Keep same response format for frontend compatibility
        plans: plans
      }
    });
  } catch (error) {
    console.error('Error fetching staking plans:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch staking plans'
    });
  }
};

// Create new staking position
export const createStakingPosition = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { planId, amount } = req.body;
    const userId = req.user!.userId;

    const position = await UnifiedStakingService.createStakingPosition(userId, planId, amount);
    
    res.status(201).json({
      success: true,
      data: {
        position,
        message: 'Staking position created successfully'
      }
    });
  } catch (error: any) {
    console.error('Error creating staking position:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to create staking position'
    });
  }
};

// Get user's staking positions
export const getUserStakingPositions = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const positions = await UnifiedStakingService.getUserStakingPositions(userId);
    
    // Format response to match frontend expectations
    const formattedStakes = positions.map(({ position, plan }) => ({
      id: position.id,
      amount: position.amount,
      startDate: position.startDate,
      endDate: position.endDate,
      expectedReward: position.expectedReward,
      actualReward: position.actualReward,
      status: position.status,
      claimStatus: position.claimStatus,
      tierName: plan.name,
      tierId: plan.id,
      roiPercent: plan.dailyRate * plan.durationDays, // Calculate total ROI
      durationDays: plan.durationDays,
      createdAt: position.createdAt
    }));
    
    res.json({
      success: true,
      data: {
        stakes: formattedStakes, // Keep same response format
        positions: formattedStakes
      }
    });
  } catch (error) {
    console.error('Error fetching user staking positions:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch staking positions'
    });
  }
};

// Get staking statistics (admin)
export const getStakingStats = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const stats = await UnifiedStakingService.getStakingStats();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching staking stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch staking statistics'
    });
  }
};

// Process matured stakes (cron job endpoint)
export const processMaturedStakes = async (req: Request, res: Response) => {
  try {
    const processedCount = await UnifiedStakingService.processMaturedStakes();
    
    res.json({
      success: true,
      data: {
        processedCount,
        message: `Processed ${processedCount} matured stakes`
      }
    });
  } catch (error) {
    console.error('Error processing matured stakes:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process matured stakes'
    });
  }
};
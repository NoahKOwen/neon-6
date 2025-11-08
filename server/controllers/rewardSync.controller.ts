import { Request, Response } from 'express';
import { RewardSyncService } from '../services/rewardSyncService';

interface AuthenticatedRequest extends Request {
  user?: {
    userId: number;
    id?: number;
    email: string;
    role: string;
  };
}

/**
 * Audit user's reward system and ensure balance synchronization
 */
export async function auditUserRewards(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user?.userId || req.user?.id;
    if (!userId) {
      return res.status(401).json({ 
        success: false, 
        error: 'User not authenticated' 
      });
    }

    const auditResult = await RewardSyncService.auditAllRewardSystems(req, userId);

    res.json({
      success: true,
      data: {
        userId,
        auditTimestamp: new Date(),
        ...auditResult,
        isSynchronized: auditResult.discrepancy === 0,
        recommendations: auditResult.discrepancy > 0 ? [
          'Wallet balance discrepancy detected',
          'Contact support for balance correction',
          'Check recent transaction history'
        ] : [
          'All reward systems synchronized',
          'Wallet balance is accurate'
        ]
      }
    });

  } catch (error) {
    console.error('Error auditing user rewards:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to audit reward systems'
    });
  }
}

/**
 * Get detailed reward breakdown for user
 */
export async function getRewardBreakdown(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user?.userId || req.user?.id;
    if (!userId) {
      return res.status(401).json({ 
        success: false, 
        error: 'User not authenticated' 
      });
    }

    // Get audit results which include breakdown
    const auditResult = await RewardSyncService.auditAllRewardSystems(req, userId);

    // Calculate percentages
    const total = auditResult.totalCalculated;
    const percentages = {
      achievements: total > 0 ? ((auditResult.breakdown.achievements / total) * 100).toFixed(1) : '0',
      tasks: total > 0 ? ((auditResult.breakdown.tasks / total) * 100).toFixed(1) : '0',
      mining: total > 0 ? ((auditResult.breakdown.mining / total) * 100).toFixed(1) : '0',
      referrals: total > 0 ? ((auditResult.breakdown.referrals / total) * 100).toFixed(1) : '0'
    };

    res.json({
      success: true,
      data: {
        userId,
        breakdown: auditResult.breakdown,
        percentages,
        totalEarned: auditResult.totalCalculated,
        currentBalance: auditResult.currentBalance,
        balanceAccuracy: auditResult.discrepancy === 0 ? 'Perfect' : 'Needs Sync',
        lastUpdated: new Date()
      }
    });

  } catch (error) {
    console.error('Error getting reward breakdown:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get reward breakdown'
    });
  }
}

/**
 * Force synchronization of all reward systems (admin only)
 */
export async function forceSyncRewards(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user?.userId || req.user?.id;
    const userRole = req.user?.role;
    
    if (!userId) {
      return res.status(401).json({ 
        success: false, 
        error: 'User not authenticated' 
      });
    }

    if (userRole !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        error: 'Admin access required' 
      });
    }

    const { targetUserId } = req.body;

    if (!targetUserId) {
      return res.status(400).json({ 
        success: false, 
        error: 'Target user ID required' 
      });
    }

    // Perform audit to identify discrepancies
    const auditResult = await RewardSyncService.auditAllRewardSystems(req, targetUserId);

    res.json({
      success: true,
      data: {
        targetUserId,
        forceSyncTimestamp: new Date(),
        auditResult,
        message: 'Reward system audit completed',
        syncRequired: auditResult.discrepancy > 0
      }
    });

  } catch (error) {
    console.error('Error force syncing rewards:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to force sync rewards'
    });
  }
}
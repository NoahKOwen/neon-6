import { Request, Response } from 'express';
import { ReferralService } from '../services/referral.service';

/**
 * Get referral summary for a user
 * Route: GET /api/referrals/summary/:userId
 */
export async function getReferralSummary(req: any, res: Response) {
  try {
    const userId = parseInt(req.params.userId);
    const requestingUserId = req.user?.userId;

    if (!userId || isNaN(userId)) {
      res.status(400).json({ 
        error: 'Valid user ID is required' 
      });
      return;
    }

    // Security check: Users can only view their own referral summary unless they're admin
    if (requestingUserId !== userId && req.user?.role !== 'admin') {
      res.status(403).json({ 
        error: 'Access denied: You can only view your own referral summary' 
      });
      return;
    }

    const summary = await ReferralService.getReferralSummary(userId);
    
    res.json({
      success: true,
      data: summary
    });

  } catch (error) {
    console.error('Error getting referral summary:', error);
    res.status(500).json({ 
      error: 'Failed to get referral summary',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * Get current user's referral summary
 * Route: GET /api/referrals/my-summary
 */
export async function getMyReferralSummary(req: any, res: Response) {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ 
        error: 'User not authenticated' 
      });
    }

    const summary = await ReferralService.getReferralSummary(userId);
    
    res.json({
      success: true,
      data: summary
    });

  } catch (error) {
    console.error('Error getting my referral summary:', error);
    res.status(500).json({ 
      error: 'Failed to get referral summary',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * Get referral chain for a user
 * Route: GET /api/referrals/chain/:userId
 */
export async function getReferralChain(req: any, res: Response) {
  try {
    const userId = parseInt(req.params.userId);
    const requestingUserId = req.user?.userId;

    if (!userId || isNaN(userId)) {
      return res.status(400).json({ 
        error: 'Valid user ID is required' 
      });
    }

    // Security check: Users can only view their own referral chain unless they're admin
    if (requestingUserId !== userId && req.user?.role !== 'admin') {
      return res.status(403).json({ 
        error: 'Access denied: You can only view your own referral chain' 
      });
    }

    const chain = await ReferralService.fetchReferralChain(userId);
    
    res.json({
      success: true,
      data: {
        userId,
        referralChain: chain
      }
    });

  } catch (error) {
    console.error('Error getting referral chain:', error);
    res.status(500).json({ 
      error: 'Failed to get referral chain',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * Manually trigger referral reward distribution (admin only)
 * Route: POST /api/referrals/distribute/:depositId
 */
export async function distributeReferralReward(req: any, res: Response) {
  try {
    const depositId = parseInt(req.params.depositId);

    if (!depositId || isNaN(depositId)) {
      return res.status(400).json({ 
        error: 'Valid deposit ID is required' 
      });
    }

    // Security check: Only admins can manually trigger distributions
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ 
        error: 'Access denied: Admin privileges required' 
      });
    }

    await ReferralService.distributeReferralReward(depositId);
    
    res.json({
      success: true,
      message: `Referral rewards distributed for deposit ${depositId}`
    });

  } catch (error) {
    console.error('Error distributing referral reward:', error);
    res.status(500).json({ 
      error: 'Failed to distribute referral reward',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

/**
 * Get referral statistics (admin only)
 * Route: GET /api/referrals/admin/stats
 */
export async function getReferralStats(req: any, res: Response) {
  try {
    // Security check: Only admins can view system stats
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ 
        error: 'Access denied: Admin privileges required' 
      });
    }

    // This could be expanded to include system-wide referral statistics
    res.json({
      success: true,
      data: {
        message: 'Referral stats endpoint - implementation can be expanded based on needs',
        rewardPercentages: {
          level1: '6%',
          level2: '3%',
          level3: '1%',
          totalPool: '10%'
        }
      }
    });

  } catch (error) {
    console.error('Error getting referral stats:', error);
    res.status(500).json({ 
      error: 'Failed to get referral stats',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
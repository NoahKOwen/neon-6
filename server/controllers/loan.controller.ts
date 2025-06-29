import { Request, Response } from 'express';
import { eq, desc, and } from 'drizzle-orm';
import { db } from '../db';
import { 
  loanRequests, 
  loans, 
  loyaltyScores, 
  xnrtWallets, 
  users,
  insertLoanRequestSchema,
  type InsertLoanRequest
} from '../../shared/schema';
import { AuthenticatedRequest } from '../middleware/auth';

// Eligibility logic based on loyalty score
const calculateEligibleAmount = (loyaltyScore: number): number => {
  if (loyaltyScore >= 300) return 5000;
  if (loyaltyScore >= 200) return 3000;
  if (loyaltyScore >= 100) return 1000;
  return 0;
};

const calculateTotalOwed = (amount: number, interestRate: number = 5): number => {
  return Math.floor(amount * (1 + interestRate / 100));
};

export const getLoanEligibility = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    // Get user's loyalty score
    const [loyaltyScore] = await db
      .select()
      .from(loyaltyScores)
      .where(eq(loyaltyScores.userId, userId));

    const currentXP = loyaltyScore?.xp || 0;
    const eligibleAmount = calculateEligibleAmount(currentXP);

    // Check if user has active loans
    const [activeLoan] = await db
      .select()
      .from(loans)
      .where(and(
        eq(loans.userId, userId),
        eq(loans.status, 'active')
      ));

    // Check if user has pending loan request
    const [pendingRequest] = await db
      .select()
      .from(loanRequests)
      .where(and(
        eq(loanRequests.userId, userId),
        eq(loanRequests.status, 'pending')
      ));

    res.json({
      success: true,
      data: {
        currentXP,
        eligibleAmount,
        hasActiveLoan: !!activeLoan,
        hasPendingRequest: !!pendingRequest,
        canApply: eligibleAmount > 0 && !activeLoan && !pendingRequest,
        requirements: [
          { xp: 100, amount: 1000, unlocked: currentXP >= 100 },
          { xp: 200, amount: 3000, unlocked: currentXP >= 200 },
          { xp: 300, amount: 5000, unlocked: currentXP >= 300 }
        ]
      }
    });
  } catch (error) {
    console.error('Error checking loan eligibility:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check loan eligibility'
    });
  }
};

export const requestLoan = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { requestedAmount } = req.body;

    // Validate request body
    const validatedData = insertLoanRequestSchema.parse({
      userId,
      requestedAmount,
      loyaltySnapshot: 0 // Will be updated below
    });

    // Get user's current loyalty score
    const [loyaltyScore] = await db
      .select()
      .from(loyaltyScores)
      .where(eq(loyaltyScores.userId, userId));

    const currentXP = loyaltyScore?.xp || 0;
    const eligibleAmount = calculateEligibleAmount(currentXP);

    // Validation checks
    if (requestedAmount > eligibleAmount) {
      res.status(400).json({
        success: false,
        error: `Requested amount exceeds eligible amount. You can borrow up to ${eligibleAmount} XNRT with your current XP.`
      });
      return;
    }

    // Check for existing active loan
    const [existingLoan] = await db
      .select()
      .from(loans)
      .where(and(
        eq(loans.userId, userId),
        eq(loans.status, 'active')
      ));

    if (existingLoan) {
      res.status(400).json({
        success: false,
        error: 'You already have an active loan. Please repay it before requesting a new one.'
      });
      return;
    }

    // Check for pending request
    const [pendingRequest] = await db
      .select()
      .from(loanRequests)
      .where(and(
        eq(loanRequests.userId, userId),
        eq(loanRequests.status, 'pending')
      ));

    if (pendingRequest) {
      res.status(400).json({
        success: false,
        error: 'You already have a pending loan request. Please wait for admin review.'
      });
      return;
    }

    // Create loan request
    const [loanRequest] = await db
      .insert(loanRequests)
      .values({
        userId,
        requestedAmount,
        loyaltySnapshot: currentXP
      })
      .returning();

    res.json({
      success: true,
      data: loanRequest,
      message: 'Loan request submitted successfully. Waiting for admin approval.'
    });
  } catch (error) {
    console.error('Error requesting loan:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to submit loan request'
    });
  }
};

export const getMyLoans = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    // Get loan requests
    const loanRequestsList = await db
      .select({
        id: loanRequests.id,
        requestedAmount: loanRequests.requestedAmount,
        loyaltySnapshot: loanRequests.loyaltySnapshot,
        status: loanRequests.status,
        adminNote: loanRequests.adminNote,
        createdAt: loanRequests.createdAt,
        reviewedAt: loanRequests.reviewedAt
      })
      .from(loanRequests)
      .where(eq(loanRequests.userId, userId))
      .orderBy(desc(loanRequests.createdAt));

    // Get active loans
    const activeLoans = await db
      .select()
      .from(loans)
      .where(eq(loans.userId, userId))
      .orderBy(desc(loans.createdAt));

    res.json({
      success: true,
      data: {
        requests: loanRequestsList,
        loans: activeLoans
      }
    });
  } catch (error) {
    console.error('Error fetching user loans:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch loan information'
    });
  }
};

export const repayLoan = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { loanId } = req.params;

    // Get the loan
    const [loan] = await db
      .select()
      .from(loans)
      .where(and(
        eq(loans.id, parseInt(loanId)),
        eq(loans.userId, userId),
        eq(loans.status, 'active')
      ));

    if (!loan) {
      return res.status(404).json({
        success: false,
        error: 'Active loan not found'
      });
    }

    // Check wallet balance
    const [wallet] = await db
      .select()
      .from(xnrtWallets)
      .where(eq(xnrtWallets.userId, userId));

    if (!wallet || (wallet.balance || 0) < loan.totalOwed) {
      return res.status(400).json({
        success: false,
        error: `Insufficient balance. You need ${loan.totalOwed} XNRT to repay this loan.`
      });
    }

    // Process repayment
    await db.transaction(async (tx) => {
      // Update loan status
      await tx
        .update(loans)
        .set({
          status: 'repaid',
          repaidAt: new Date()
        })
        .where(eq(loans.id, loan.id));

      // Deduct from wallet
      await tx
        .update(xnrtWallets)
        .set({
          balance: (wallet.balance || 0) - loan.totalOwed
        })
        .where(eq(xnrtWallets.userId, userId));
    });

    return res.json({
      success: true,
      message: 'Loan repaid successfully',
      data: {
        repaidAmount: loan.totalOwed,
        remainingBalance: (wallet.balance || 0) - loan.totalOwed
      }
    });
  } catch (error) {
    console.error('Error repaying loan:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to process loan repayment'
    });
  }
};

// Admin controllers
export const getAllLoanRequests = async (req: Request, res: Response) => {
  try {
    const { status, limit = 50, offset = 0 } = req.query;

    const whereConditions = [];
    if (status && status !== 'all') {
      whereConditions.push(eq(loanRequests.status, status as string));
    }

    let query = db
      .select({
        id: loanRequests.id,
        userId: loanRequests.userId,
        userEmail: users.email,
        requestedAmount: loanRequests.requestedAmount,
        loyaltySnapshot: loanRequests.loyaltySnapshot,
        status: loanRequests.status,
        adminNote: loanRequests.adminNote,
        createdAt: loanRequests.createdAt,
        reviewedAt: loanRequests.reviewedAt
      })
      .from(loanRequests)
      .leftJoin(users, eq(loanRequests.userId, users.id));

    if (whereConditions.length > 0) {
      query = query.where(whereConditions[0]);
    }

    const requests = await query
      .orderBy(desc(loanRequests.createdAt))
      .limit(parseInt(limit as string))
      .offset(parseInt(offset as string));

    return res.json({
      success: true,
      data: requests
    });
  } catch (error) {
    console.error('Error fetching loan requests:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch loan requests'
    });
  }
};

export const reviewLoanRequest = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { requestId } = req.params;
    const { action, adminNote } = req.body; // action: 'approve' | 'reject'
    const adminId = req.user!.userId;

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid action. Must be "approve" or "reject"'
      });
    }

    // Get the loan request
    const [loanRequest] = await db
      .select()
      .from(loanRequests)
      .where(and(
        eq(loanRequests.id, parseInt(requestId)),
        eq(loanRequests.status, 'pending')
      ));

    if (!loanRequest) {
      return res.status(404).json({
        success: false,
        error: 'Pending loan request not found'
      });
    }

    if (action === 'approve') {
      // Create loan and update wallet
      await db.transaction(async (tx) => {
        // Update request status
        await tx
          .update(loanRequests)
          .set({
            status: 'approved',
            adminNote,
            reviewedAt: new Date(),
            reviewedBy: adminId
          })
          .where(eq(loanRequests.id, loanRequest.id));

        // Calculate loan details
        const totalOwed = calculateTotalOwed(loanRequest.requestedAmount);
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 30); // 30 days from now

        // Create loan
        const [newLoan] = await tx
          .insert(loans)
          .values({
            userId: loanRequest.userId,
            loanRequestId: loanRequest.id,
            amount: loanRequest.requestedAmount,
            interestRate: "5.00",
            durationDays: 30,
            status: 'active',
            approvedAt: new Date(),
            dueDate,
            totalOwed
          })
          .returning();

        // Update user's wallet
        const [wallet] = await tx
          .select()
          .from(xnrtWallets)
          .where(eq(xnrtWallets.userId, loanRequest.userId));

        if (wallet) {
          await tx
            .update(xnrtWallets)
            .set({
              balance: (wallet.balance || 0) + loanRequest.requestedAmount
            })
            .where(eq(xnrtWallets.userId, loanRequest.userId));
        } else {
          // Create wallet if doesn't exist
          await tx
            .insert(xnrtWallets)
            .values({
              userId: loanRequest.userId,
              balance: loanRequest.requestedAmount
            });
        }
      });

      return res.json({
        success: true,
        message: 'Loan request approved and funds disbursed',
        data: { action: 'approved' }
      });
    } else {
      // Reject the request
      await db
        .update(loanRequests)
        .set({
          status: 'rejected',
          adminNote,
          reviewedAt: new Date(),
          reviewedBy: adminId
        })
        .where(eq(loanRequests.id, loanRequest.id));

      return res.json({
        success: true,
        message: 'Loan request rejected',
        data: { action: 'rejected' }
      });
    }
  } catch (error) {
    console.error('Error reviewing loan request:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to review loan request'
    });
  }
};

export const getAllLoans = async (req: Request, res: Response) => {
  try {
    const { status, limit = 50, offset = 0 } = req.query;

    const whereConditions = [];
    if (status && status !== 'all') {
      whereConditions.push(eq(loans.status, status as string));
    }

    let query = db
      .select({
        id: loans.id,
        userId: loans.userId,
        userEmail: users.email,
        amount: loans.amount,
        interestRate: loans.interestRate,
        durationDays: loans.durationDays,
        status: loans.status,
        createdAt: loans.createdAt,
        approvedAt: loans.approvedAt,
        repaidAt: loans.repaidAt,
        dueDate: loans.dueDate,
        totalOwed: loans.totalOwed
      })
      .from(loans)
      .leftJoin(users, eq(loans.userId, users.id));

    if (whereConditions.length > 0) {
      query = query.where(whereConditions[0]);
    }

    const loansList = await query
      .orderBy(desc(loans.createdAt))
      .limit(parseInt(limit as string))
      .offset(parseInt(offset as string));

    return res.json({
      success: true,
      data: loansList
    });
  } catch (error) {
    console.error('Error fetching loans:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch loans'
    });
  }
};
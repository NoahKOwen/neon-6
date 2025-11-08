import { Router, Request, Response } from "express";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";
import { db } from "../db";
import { wallets, deposits, withdrawals, xnrtWallets } from "../../shared/schema";
import { authenticateToken } from "../middleware/auth";
import { COMPANY_WALLET_ADDRESS, SUPPORTED_NETWORKS } from "../constants";
import multer from 'multer';
import path from 'path';

interface AuthenticatedRequest extends Request {
  user?: {
    userId: number;
    email: string;
    role: string;
  };
}

const router = Router();

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/proofs/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'proof-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Validation schemas
const depositSchema = z.object({
  amount: z.number().min(1, "Amount must be at least 1 USDT"),
  txHash: z.string().min(1, "Transaction hash is required"),
});

const withdrawSchema = z.object({
  amount: z.number().min(1, "Amount must be at least 1 XNRT"),
});

// GET /api/wallet-module/company-info - Get company wallet address and networks
router.get("/company-info", (req: Request, res: Response) => {
  try {
    res.json({
      success: true,
      data: {
        walletAddress: COMPANY_WALLET_ADDRESS,
        supportedNetworks: SUPPORTED_NETWORKS,
        defaultNetwork: "BSC",
        instructions: "Send USDT to the wallet address above and submit your transaction hash with proof of payment."
      },
    });
  } catch (error) {
    console.error("Get company info error:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

// GET /api/wallet - Get current user's XNRT balance
router.get("/wallet", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    // Check XNRT wallet (the correct table for XNRT balance)
    let xnrtWallet = await db.query.xnrtWallets.findFirst({
      where: eq(xnrtWallets.userId, userId),
    });

    if (!xnrtWallet) {
      // Create XNRT wallet for user if it doesn't exist
      [xnrtWallet] = await db.insert(xnrtWallets).values({
        userId,
        balance: 0,
      }).returning();
    }

    res.json({
      success: true,
      data: {
        balance: xnrtWallet.balance || 0,
        xnrtBalance: xnrtWallet.balance || 0,
        updatedAt: new Date(), // xnrt_wallets doesn't have updatedAt field
      },
    });
  } catch (error) {
    console.error("Get wallet error:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

// POST /api/deposit - User submits deposit with proof
router.post("/deposit", 
  authenticateToken, 
  upload.single('proofImage'),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.userId;
      const { amount, txHash } = req.body;
      
      // Validate input
      const validatedData = depositSchema.parse({
        amount: parseFloat(amount),
        txHash: txHash?.trim(),
      });

      // Check if proof image was uploaded
      if (!req.file) {
        return res.status(400).json({ 
          success: false, 
          error: "Proof image is required" 
        });
      }

      // Check if txHash already exists
      const existingDeposit = await db.query.deposits.findFirst({
        where: eq(deposits.txHash, validatedData.txHash),
      });

      if (existingDeposit) {
        return res.status(400).json({
          success: false,
          error: "Transaction hash already used",
        });
      }

      // Calculate XNRT to be issued (amount * 100)
      const xnrtToIssue = validatedData.amount * 100;

      // Create deposit record
      const [deposit] = await db.insert(deposits).values({
        userId,
        amount: validatedData.amount,
        txHash: validatedData.txHash,
        proofImage: `/uploads/proofs/${req.file.filename}`,
        xnrtIssued: xnrtToIssue,
        status: "pending",
      }).returning();

      res.json({
        success: true,
        message: "Deposit submitted successfully and pending admin approval",
        data: {
          depositId: deposit.id,
          amount: deposit.amount,
          xnrtToIssue,
          status: deposit.status,
        },
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: "Validation error",
          details: error.errors,
        });
      }

      console.error("Deposit creation error:", error);
      res.status(500).json({ success: false, error: "Internal server error" });
    }
  }
);

// POST /api/withdraw - User requests XNRT withdrawal
router.post("/withdraw", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const validatedData = withdrawSchema.parse(req.body);

    // Check user's XNRT wallet balance (using the correct table)
    const xnrtWallet = await db.query.xnrtWallets.findFirst({
      where: eq(xnrtWallets.userId, userId),
    });

    if (!xnrtWallet || (xnrtWallet.balance || 0) < validatedData.amount) {
      return res.status(400).json({
        success: false,
        error: "Insufficient XNRT balance",
      });
    }

    // Calculate 1.25% fee
    const fee = Math.floor(validatedData.amount * 0.0125);
    const totalDeduction = validatedData.amount + fee;

    if ((xnrtWallet.balance || 0) < totalDeduction) {
      return res.status(400).json({
        success: false,
        error: `Insufficient balance. You need ${totalDeduction} XNRT (${validatedData.amount} + ${fee} fee)`,
      });
    }

    // Create withdrawal request
    const [withdrawal] = await db.insert(withdrawals).values({
      userId,
      amount: validatedData.amount,
      fee,
      status: "pending",
    }).returning();

    res.json({
      success: true,
      message: "Withdrawal request submitted successfully",
      data: {
        withdrawalId: withdrawal.id,
        amount: withdrawal.amount,
        fee: withdrawal.fee,
        totalDeduction,
        status: withdrawal.status,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: "Validation error",
        details: error.errors,
      });
    }

    console.error("Withdrawal creation error:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

// GET /api/user/deposits - Get user's deposit history
router.get("/user/deposits", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    const userDeposits = await db.query.deposits.findMany({
      where: eq(deposits.userId, userId),
      orderBy: [desc(deposits.createdAt)],
    });

    res.json({
      success: true,
      data: userDeposits,
    });
  } catch (error) {
    console.error("Get user deposits error:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

// GET /api/user/withdrawals - Get user's withdrawal history
router.get("/user/withdrawals", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    const userWithdrawals = await db.query.withdrawals.findMany({
      where: eq(withdrawals.userId, userId),
      orderBy: [desc(withdrawals.createdAt)],
    });

    res.json({
      success: true,
      data: userWithdrawals,
    });
  } catch (error) {
    console.error("Get user withdrawals error:", error);
    res.status(500).json({ success: false, error: "Internal server error" });
  }
});

export default router;
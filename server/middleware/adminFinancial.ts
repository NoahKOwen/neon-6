import { Request, Response, NextFunction } from "express";
import { AuthenticatedRequest } from "./auth";
import { storage } from "../storage";

/**
 * Middleware to check if wallet address is required for financial operations
 * Admins can perform financial operations without wallet address unless explicitly needed
 */
export function requireWalletForFinancialOps(requireWalletForAdmins: boolean = false) {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      if (!req.user) {
        return res.status(401).json({ 
          success: false, 
          message: "Authentication required" 
        });
      }

      const user = await storage.getUser(req.user.userId);
      if (!user) {
        return res.status(404).json({ 
          success: false, 
          message: "User not found" 
        });
      }

      // Admin bypass: Allow admins to perform financial operations without wallet address
      // unless explicitly required (like withdrawals)
      if (user.role === 'admin' && !requireWalletForAdmins) {
        console.log(`[ADMIN FINANCIAL] Admin ${user.email} performing financial operation without wallet requirement`);
        next();
        return;
      }

      // For non-admins or when admin wallet is required, check wallet address
      if (!user.walletAddress) {
        return res.status(400).json({
          success: false,
          message: "Wallet address is required for this operation. Please update your profile.",
          code: "WALLET_REQUIRED"
        });
      }

      next();
    } catch (error) {
      console.error("Wallet requirement check error:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  };
}

/**
 * Middleware to check KYC status with admin bypass
 * Admins can access all features regardless of KYC status
 */
export function requireKYCWithAdminBypass() {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      if (!req.user) {
        return res.status(401).json({ 
          success: false, 
          message: "Authentication required" 
        });
      }

      const user = await storage.getUser(req.user.userId);
      if (!user) {
        return res.status(404).json({ 
          success: false, 
          message: "User not found" 
        });
      }

      // Admin bypass: Allow admins full access regardless of KYC status
      if (user.role === 'admin') {
        console.log(`[ADMIN KYC BYPASS] Admin ${user.email} accessing feature without KYC requirement`);
        next();
        return;
      }

      // For non-admins, check KYC status
      if (user.kycStatus !== 'approved') {
        return res.status(403).json({
          success: false,
          message: "KYC verification required for this operation. Please complete your verification.",
          code: "KYC_REQUIRED",
          kycStatus: user.kycStatus
        });
      }

      next();
    } catch (error) {
      console.error("KYC requirement check error:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  };
}
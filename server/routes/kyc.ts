import { Router, Response } from "express";
import { db } from "../db";
import { kycSubmissions } from "@shared/schema";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth";
import { eq } from "drizzle-orm";
import { z } from "zod";

const router = Router();

// Validation schemas
const kycSubmissionSchema = z.object({
  documentUrl: z.string().url("Please provide a valid document URL"),
});

const adminKycUpdateSchema = z.object({
  status: z.enum(["approved", "rejected"]),
  adminNote: z.string().optional(),
});

// POST /api/kyc - Submit KYC document URL
router.post(
  "/kyc",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { documentUrl } = kycSubmissionSchema.parse(req.body);
      const userId = req.user!.userId;

      // Check if user already has a pending or approved KYC submission
      const [existingKyc] = await db
        .select()
        .from(kycSubmissions)
        .where(eq(kycSubmissions.userId, userId));

      if (existingKyc) {
        if (existingKyc.status === "approved") {
          return res.status(400).json({ error: "KYC already approved" });
        }
        if (existingKyc.status === "pending") {
          return res
            .status(400)
            .json({ error: "KYC submission already pending review" });
        }
      }

      // Create new KYC submission
      const [kycSubmission] = await db
        .insert(kycSubmissions)
        .values({
          userId,
          documentUrl,
          status: "pending",
        })
        .returning();

      res.json({
        message: "KYC document submitted successfully",
        submission: {
          id: kycSubmission.id,
          documentUrl: kycSubmission.documentUrl,
          status: kycSubmission.status,
          createdAt: kycSubmission.createdAt,
        },
      });
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("KYC submission error:", error);
      res.status(500).json({ error: "Failed to submit KYC document" });
    }
  },
);

// GET /api/kyc/status - Get user's KYC status
router.get(
  "/kyc/status",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.userId;

      const [kycSubmission] = await db
        .select()
        .from(kycSubmissions)
        .where(eq(kycSubmissions.userId, userId));

      if (!kycSubmission) {
        return res.json({
          hasKyc: false,
          status: "not_submitted",
          message: "No KYC submission found",
        });
      }

      res.json({
        hasKyc: true,
        submission: {
          id: kycSubmission.id,
          status: kycSubmission.status,
          adminNote: kycSubmission.adminNote,
          createdAt: kycSubmission.createdAt,
          updatedAt: kycSubmission.updatedAt,
        },
      });
    } catch (error) {
      console.error("Get KYC status error:", error);
      res.status(500).json({ error: "Failed to get KYC status" });
    }
  },
);

// GET /api/admin/kyc - Admin view all KYC submissions
router.get(
  "/admin/kyc",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      // Check if user is admin
      if (
        req.user!.email !== "admin@xnrt.app" &&
        req.user!.email !== "company@xnrt.app"
      ) {
        return res.status(403).json({ error: "Admin access required" });
      }

      const allKycSubmissions = await db
        .select({
          id: kycSubmissions.id,
          userId: kycSubmissions.userId,
          documentUrl: kycSubmissions.documentUrl,
          status: kycSubmissions.status,
          adminNote: kycSubmissions.adminNote,
          createdAt: kycSubmissions.createdAt,
          updatedAt: kycSubmissions.updatedAt,
        })
        .from(kycSubmissions)
        .orderBy(kycSubmissions.createdAt);

      // Get statistics
      const stats = {
        total: allKycSubmissions.length,
        pending: allKycSubmissions.filter((kyc) => kyc.status === "pending")
          .length,
        approved: allKycSubmissions.filter((kyc) => kyc.status === "approved")
          .length,
        rejected: allKycSubmissions.filter((kyc) => kyc.status === "rejected")
          .length,
      };

      res.json({
        submissions: allKycSubmissions,
        stats,
      });
    } catch (error) {
      console.error("Admin get KYC submissions error:", error);
      res.status(500).json({ error: "Failed to fetch KYC submissions" });
    }
  },
);

// PATCH /api/admin/kyc/:id - Approve/Reject KYC
router.patch(
  "/admin/kyc/:id",
  authenticateToken,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      // Check if user is admin
      if (
        req.user!.email !== "admin@xnrt.app" &&
        req.user!.email !== "company@xnrt.app"
      ) {
        return res.status(403).json({ error: "Admin access required" });
      }

      const kycId = parseInt(req.params.id);
      const { status, adminNote } = adminKycUpdateSchema.parse(req.body);

      // Get KYC submission
      const [kycSubmission] = await db
        .select()
        .from(kycSubmissions)
        .where(eq(kycSubmissions.id, kycId));

      if (!kycSubmission) {
        return res.status(404).json({ error: "KYC submission not found" });
      }

      if (kycSubmission.status !== "pending") {
        return res
          .status(400)
          .json({ error: "KYC submission already processed" });
      }

      // Update KYC status
      const [updatedKyc] = await db
        .update(kycSubmissions)
        .set({
          status,
          adminNote,
          updatedAt: new Date(),
        })
        .where(eq(kycSubmissions.id, kycId))
        .returning();

      res.json({
        message: `KYC ${status} successfully`,
        submission: updatedKyc,
      });
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Admin KYC update error:", error);
      res.status(500).json({ error: "Failed to update KYC submission" });
    }
  },
);

export default router;

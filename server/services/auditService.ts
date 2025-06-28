import { db } from "../db.js";
import { auditLogs } from "../../shared/schema.js";
import type { Request } from "express";

interface AuditLogData {
  userId?: number;
  adminId?: number;
  action: string;
  entityType: string;
  entityId?: number;
  details?: any;
  success?: boolean;
  errorMessage?: string;
}

interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: string;
  };
}

export class AuditService {
  static async log(
    req: AuthenticatedRequest | Request,
    data: AuditLogData
  ): Promise<void> {
    try {
      const ipAddress = 
        req.ip || 
        req.headers['x-forwarded-for'] as string || 
        req.connection?.remoteAddress || 
        'unknown';
      
      const userAgent = req.headers['user-agent'] || 'unknown';
      
      // Parse details as JSON string if it's an object
      const detailsString = data.details 
        ? typeof data.details === 'string' 
          ? data.details 
          : JSON.stringify(data.details)
        : null;

      await db.insert(auditLogs).values({
        userId: data.userId,
        adminId: data.adminId,
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId,
        details: detailsString,
        ipAddress: Array.isArray(ipAddress) ? ipAddress[0] : ipAddress,
        userAgent,
        success: data.success ?? true,
        errorMessage: data.errorMessage,
      });
    } catch (error) {
      console.error('Failed to create audit log:', error);
      // Don't throw error to avoid disrupting main operations
    }
  }

  static async logDepositAction(
    req: AuthenticatedRequest,
    action: 'deposit_created' | 'deposit_approved' | 'deposit_rejected',
    depositId: number,
    details?: any
  ): Promise<void> {
    const adminId = req.user?.id;
    const userId = action === 'deposit_created' ? adminId : details?.userId;
    
    await this.log(req, {
      userId,
      adminId: action !== 'deposit_created' ? adminId : undefined,
      action,
      entityType: 'deposit',
      entityId: depositId,
      details,
    });
  }

  static async logWithdrawalAction(
    req: AuthenticatedRequest,
    action: 'withdrawal_created' | 'withdrawal_approved' | 'withdrawal_rejected',
    withdrawalId: number,
    details?: any
  ): Promise<void> {
    const adminId = req.user?.id;
    const userId = action === 'withdrawal_created' ? adminId : details?.userId;
    
    await this.log(req, {
      userId,
      adminId: action !== 'withdrawal_created' ? adminId : undefined,
      action,
      entityType: 'withdrawal',
      entityId: withdrawalId,
      details,
    });
  }

  static async logError(
    req: AuthenticatedRequest | Request,
    action: string,
    entityType: string,
    error: Error,
    entityId?: number
  ): Promise<void> {
    await this.log(req, {
      userId: (req as AuthenticatedRequest).user?.id,
      action,
      entityType,
      entityId,
      success: false,
      errorMessage: error.message,
      details: { stack: error.stack },
    });
  }
}
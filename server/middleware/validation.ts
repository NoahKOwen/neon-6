import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import validator from 'validator';
import DOMPurify from 'isomorphic-dompurify';

// Extended validation utilities
export class ValidationUtils {
  // Sanitize text input
  static sanitizeText(input: string): string {
    if (!input || typeof input !== 'string') return '';
    return DOMPurify.sanitize(input.trim());
  }

  // Validate transaction hash format
  static isValidTxHash(hash: string): boolean {
    if (!hash) return false;
    // Support common blockchain tx hash formats (64 char hex)
    return /^0x[a-fA-F0-9]{64}$/.test(hash) || /^[a-fA-F0-9]{64}$/.test(hash);
  }

  // Validate wallet address format
  static isValidWalletAddress(address: string): boolean {
    if (!address) return false;
    // Support Ethereum, Tron, BSC address formats
    return /^0x[a-fA-F0-9]{40}$/.test(address) || /^T[a-zA-Z0-9]{33}$/.test(address);
  }

  // Validate file upload
  static validateFileUpload(file: Express.Multer.File, allowedTypes: string[] = [], maxSize = 5 * 1024 * 1024): { valid: boolean; error?: string } {
    if (!file) {
      return { valid: false, error: 'No file provided' };
    }

    // Check file size
    if (file.size > maxSize) {
      return { valid: false, error: `File size exceeds ${maxSize / (1024 * 1024)}MB limit` };
    }

    // Check file type
    if (allowedTypes.length > 0 && !allowedTypes.includes(file.mimetype)) {
      return { valid: false, error: `File type not allowed. Accepted types: ${allowedTypes.join(', ')}` };
    }

    // Check for potentially dangerous file extensions
    const dangerousExtensions = ['.exe', '.bat', '.cmd', '.scr', '.pif', '.com', '.js', '.vbs', '.ps1'];
    const extension = file.originalname.toLowerCase().substring(file.originalname.lastIndexOf('.'));
    
    if (dangerousExtensions.includes(extension)) {
      return { valid: false, error: 'File type not allowed for security reasons' };
    }

    return { valid: true };
  }

  // Validate numeric amount ranges
  static validateAmount(amount: number, min = 0, max = Number.MAX_SAFE_INTEGER): { valid: boolean; error?: string } {
    if (typeof amount !== 'number' || isNaN(amount)) {
      return { valid: false, error: 'Invalid amount format' };
    }

    if (amount < min) {
      return { valid: false, error: `Amount must be at least ${min}` };
    }

    if (amount > max) {
      return { valid: false, error: `Amount must not exceed ${max}` };
    }

    return { valid: true };
  }
}

// Enhanced deposit validation schema
export const depositValidationSchema = z.object({
  amount: z.number()
    .positive('Amount must be positive')
    .min(1, 'Minimum deposit is $1')
    .max(100000, 'Maximum deposit is $100,000')
    .refine(val => Number.isInteger(val * 100), 'Amount must have at most 2 decimal places'),
  
  txHash: z.string()
    .min(1, 'Transaction hash is required')
    .refine(ValidationUtils.isValidTxHash, 'Invalid transaction hash format'),
    
  walletAddress: z.string()
    .optional()
    .refine(val => !val || ValidationUtils.isValidWalletAddress(val), 'Invalid wallet address format')
});

// Enhanced withdrawal validation schema
export const withdrawalValidationSchema = z.object({
  amount: z.number()
    .positive('Amount must be positive')
    .min(100, 'Minimum withdrawal is 100 XNRT')
    .max(1000000, 'Maximum withdrawal is 1,000,000 XNRT')
    .int('Amount must be a whole number'),
    
  walletAddress: z.string()
    .min(1, 'Wallet address is required')
    .refine(ValidationUtils.isValidWalletAddress, 'Invalid wallet address format'),
    
  twoFactorCode: z.string()
    .optional()
    .refine(val => !val || /^\d{6}$/.test(val), 'Two-factor code must be 6 digits')
});

// Enhanced KYC validation schema
export const kycValidationSchema = z.object({
  documentType: z.enum(['passport', 'driving_license', 'national_id'], {
    errorMap: () => ({ message: 'Document type must be passport, driving_license, or national_id' })
  }),
  
  documentNumber: z.string()
    .min(1, 'Document number is required')
    .max(50, 'Document number too long')
    .refine(val => /^[a-zA-Z0-9\-\s]+$/.test(val), 'Document number contains invalid characters'),
    
  fullName: z.string()
    .min(1, 'Full name is required')
    .max(100, 'Full name too long')
    .refine(val => /^[a-zA-Z\s\-'\.]+$/.test(val), 'Full name contains invalid characters'),
    
  dateOfBirth: z.string()
    .refine(val => validator.isDate(val), 'Invalid date format')
    .refine(val => {
      const age = new Date().getFullYear() - new Date(val).getFullYear();
      return age >= 18 && age <= 120;
    }, 'Age must be between 18 and 120 years'),
    
  nationality: z.string()
    .min(1, 'Nationality is required')
    .max(50, 'Nationality too long'),
    
  address: z.string()
    .min(1, 'Address is required')
    .max(500, 'Address too long')
});

// Enhanced staking validation schema
export const stakingValidationSchema = z.object({
  planId: z.string()
    .uuid('Invalid plan ID format'),
    
  amount: z.number()
    .positive('Amount must be positive')
    .int('Amount must be a whole number')
    .min(100, 'Minimum stake is 100 XNRT')
    .max(10000000, 'Maximum stake is 10,000,000 XNRT')
});

// Enhanced loan request validation schema
export const loanRequestValidationSchema = z.object({
  requestedAmount: z.number()
    .positive('Amount must be positive')
    .int('Amount must be a whole number')
    .min(500, 'Minimum loan is 500 XNRT')
    .max(10000, 'Maximum loan is 10,000 XNRT'),
    
  purpose: z.string()
    .min(10, 'Purpose must be at least 10 characters')
    .max(500, 'Purpose too long'),
    
  repaymentPlan: z.enum(['30_days', '60_days', '90_days'], {
      errorMap: () => ({ message: 'Repayment plan must be 30, 60, or 90 days' })
  })
});

// Validation middleware factory
export function validateRequest<T>(schema: z.ZodSchema<T>) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      // Sanitize text fields in request body
      if (req.body && typeof req.body === 'object') {
        const sanitized = { ...req.body };
        
        Object.keys(sanitized).forEach(key => {
          if (typeof sanitized[key] === 'string') {
            sanitized[key] = ValidationUtils.sanitizeText(sanitized[key]);
          }
        });
        
        req.body = sanitized;
      }

      // Validate against schema
      const result = schema.safeParse(req.body);
      
      if (!result.success) {
        const errors = result.error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message
        }));
        
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: errors
        });
      }
      
      // Replace body with validated data
      req.body = result.data;
      next();
    } catch (error) {
      console.error('Validation middleware error:', error);
      res.status(500).json({
        success: false,
        error: 'Validation error'
      });
    }
  };
}

// File upload validation middleware
export function validateFileUpload(
  allowedTypes: string[] = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
  maxSize = 5 * 1024 * 1024 // 5MB
) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'File upload is required'
      });
    }

    const validation = ValidationUtils.validateFileUpload(req.file, allowedTypes, maxSize);
    
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: validation.error
      });
    }

    next();
  };
}

// Rate limiting validation
export function validateRateLimit(userId: number, action: string, limit = 5, window = 3600000): boolean {
  // Implementation would track rate limits per user/action
  // This is a placeholder for the actual rate limiting logic
  return true;
}

// Input sanitization for search queries
export function sanitizeSearchQuery(query: string): string {
  if (!query || typeof query !== 'string') return '';
  
  // Remove potentially dangerous SQL characters
  return query
    .replace(/['";\-\-\/\*]/g, '')
    .trim()
    .substring(0, 100); // Limit length
}
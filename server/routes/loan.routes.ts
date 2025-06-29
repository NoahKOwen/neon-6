import { Router } from 'express';
import { 
  getLoanEligibility,
  requestLoan,
  getMyLoans,
  repayLoan,
  getAllLoanRequests,
  reviewLoanRequest,
  getAllLoans
} from '../controllers/loan.controller';
import { authenticateToken } from '../auth/middleware';
import { requirePermission } from '../auth/rbac-middleware';

const router = Router();

// User routes (require authentication)
router.get('/eligibility', authenticateToken, getLoanEligibility);
router.post('/request', authenticateToken, requestLoan);
router.get('/my', authenticateToken, getMyLoans);
router.patch('/:loanId/repay', authenticateToken, repayLoan);

// Admin routes (require authentication + permissions)
router.get('/admin/requests', 
  authenticateToken, 
  requirePermission('MANAGE_LOANS'), 
  getAllLoanRequests
);

router.patch('/admin/requests/:requestId/review', 
  authenticateToken, 
  requirePermission('MANAGE_LOANS'), 
  reviewLoanRequest
);

router.get('/admin/loans', 
  authenticateToken, 
  requirePermission('MANAGE_LOANS'), 
  getAllLoans
);

export default router;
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
import { authenticateToken } from '../middleware/auth';
import { requirePermission } from '../middleware/rbac';

const router = Router();

// User routes (require authentication)
router.get('/eligibility', authenticateToken, getLoanEligibility);
router.post('/request', authenticateToken, requestLoan);
router.get('/my-loans', authenticateToken, getMyLoans);
router.patch('/:loanId/repay', authenticateToken, repayLoan);

// Admin routes (require authentication - simplified for now)
router.get('/admin/requests', 
  authenticateToken, 
  getAllLoanRequests
);

router.patch('/admin/requests/:requestId/review', 
  authenticateToken, 
  reviewLoanRequest
);

router.get('/admin/loans', 
  authenticateToken, 
  getAllLoans
);

export default router;
import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import {
  getActiveTasks,
  submitTask,
  getUserTaskHistory,
  getAllTaskSubmissions,
  processTaskSubmission,
  createTaskTemplate,
  bulkApproveTaskSubmissions
} from '../controllers/tasks.controller';

const router = Router();

// Public routes
router.get('/', getActiveTasks);

// User routes (require authentication)
router.post('/:id/submit', authenticateToken, submitTask);
router.get('/my-history', authenticateToken, getUserTaskHistory);

// Admin routes (simplified permissions for now)
router.get('/admin/submissions', authenticateToken, getAllTaskSubmissions);
router.patch('/admin/submissions/:id', authenticateToken, processTaskSubmission);
router.post('/admin/create', authenticateToken, createTaskTemplate);
router.post('/admin/bulk-approve', authenticateToken, bulkApproveTaskSubmissions);

export default router;
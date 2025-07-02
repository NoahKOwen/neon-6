import express from "express";
import { adminOnly, adminLogger } from "../middleware/adminOnly";
import {
  fetchAdminLogs,
  recordAdminAction,
} from "../controllers/adminLog.controller";

const router = express.Router();

// ✅ Apply both middleware before route definitions
router.use(adminOnly, adminLogger);

// ✅ Define admin log routes
router.get("/admin-logs", fetchAdminLogs);
router.post("/admin-logs", recordAdminAction);

export default router;

import { Request, Response } from "express";
import { createAdminLog, getAdminLogs } from "../services/logService";

export const recordAdminAction = async (req: Request, res: Response) => {
  try {
    const { adminId, action, targetType, targetId } = req.body;
    const log = await createAdminLog({ adminId, action, targetType, targetId });
    res.status(201).json(log);
  } catch (err) {
    res
      .status(500)
      .json({ error: "Failed to record admin action", details: err.message });
  }
};

export const fetchAdminLogs = async (_req: Request, res: Response) => {
  try {
    const logs = await getAdminLogs();
    res.status(200).json(logs);
  } catch (err) {
    res
      .status(500)
      .json({ error: "Failed to fetch admin logs", details: err.message });
  }
};

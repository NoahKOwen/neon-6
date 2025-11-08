import { db } from "../db";
import { adminLogs } from "../models/adminLogs";
import { desc } from "drizzle-orm";

export const createAdminLog = async ({
  adminId,
  action,
  targetType,
  targetId,
}) => {
  return await db
    .insert(adminLogs)
    .values({
      adminId,
      action,
      targetType,
      targetId,
    })
    .returning();
};

export const getAdminLogs = async () => {
  return await db
    .select()
    .from(adminLogs)
    .orderBy(desc(adminLogs.timestamp))
    .limit(100);
};

import {
  users,
  type User,
  type InsertUser,
  deposits,
  stakes,
  xnrtWallets,
  referralRewards,
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(
    user: InsertUser & { role?: string; permissions?: string[] },
  ): Promise<User>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db
      .select({
        id: users.id,
        email: users.email,
        password: users.password,
        role: users.role,
        kycStatus: users.kycStatus,
        walletAddress: users.walletAddress,
        referralCode: users.referralCode,
        referredBy: users.referredBy,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
        isActive: users.isActive,
        username: users.username,
        isSuspicious: users.isSuspicious,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    return result[0] || undefined;
  }

  async createUser(
    insertUser: InsertUser & { role?: string; permissions?: string[] },
  ): Promise<User> {
    const [user] = await db
      .insert(users)
      .values({
        ...insertUser,
        role: insertUser.role || "user",
        permissions: insertUser.permissions || ["basic:read"],
      })
      .returning();
    return user;
  }
}

export const storage = new DatabaseStorage();
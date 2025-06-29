
import { db } from "../db";
import { users } from "../../shared/schema";
import { eq } from "drizzle-orm";

export interface UpdateUserData {
  username?: string;
  walletAddress?: string;
}

export class UserService {
  /**
   * Get user by ID with admin profile enhancements
   */
  static async getUserById(userId: number) {
    try {
      const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
      
      if (user.length === 0) {
        return null;
      }

      // Remove password from response
      const { password, ...userWithoutPassword } = user[0];
      
      // Admin profile enhancements
      const enhancedUser = {
        ...userWithoutPassword,
        // Fallback display name for admins
        displayName: userWithoutPassword.username || 
                    (userWithoutPassword.role === 'admin' ? 'Admin' : 
                     userWithoutPassword.email?.split('@')[0] || 'User'),
        // Admin privileges
        isAdmin: userWithoutPassword.role === 'admin',
        hasElevatedPermissions: userWithoutPassword.role === 'admin' || userWithoutPassword.role === 'moderator',
        // Make walletAddress optional for admins unless performing financial actions
        requiresWalletForFinancial: userWithoutPassword.role !== 'admin'
      };
      
      return enhancedUser;
    } catch (error) {
      console.error("Error fetching user by ID:", error);
      throw new Error("Failed to fetch user");
    }
  }

  /**
   * Update user information
   */
  static async updateUser(userId: number, updateData: UpdateUserData) {
    try {
      const updateFields: Partial<typeof users.$inferInsert> = {};
      
      if (updateData.username !== undefined) {
        updateFields.username = updateData.username;
      }
      
      if (updateData.walletAddress !== undefined) {
        updateFields.walletAddress = updateData.walletAddress;
      }

      if (Object.keys(updateFields).length === 0) {
        throw new Error("No valid fields to update");
      }

      updateFields.updatedAt = new Date();

      const updatedUser = await db
        .update(users)
        .set(updateFields)
        .where(eq(users.id, userId))
        .returning();

      if (updatedUser.length === 0) {
        return null;
      }

      // Remove password from response
      const { password, ...userWithoutPassword } = updatedUser[0];
      return userWithoutPassword;
    } catch (error) {
      console.error("Error updating user:", error);
      throw new Error("Failed to update user");
    }
  }

  /**
   * Check if username is available
   */
  static async isUsernameAvailable(username: string, excludeUserId?: number) {
    try {
      const query = db.select().from(users).where(eq(users.username, username));
      
      if (excludeUserId) {
        // If we're excluding a user (for updates), we need to import and use the ne operator
        const { ne, and } = await import("drizzle-orm");
        const existingUsers = await db
          .select()
          .from(users)
          .where(and(eq(users.username, username), ne(users.id, excludeUserId)));
        return existingUsers.length === 0;
      } else {
        const existingUsers = await query;
        return existingUsers.length === 0;
      }
    } catch (error) {
      console.error("Error checking username availability:", error);
      throw new Error("Failed to check username availability");
    }
  }

  /**
   * Check if wallet address is available
   */
  static async isWalletAddressAvailable(walletAddress: string, excludeUserId?: number) {
    try {
      if (excludeUserId) {
        const { ne, and } = await import("drizzle-orm");
        const existingUsers = await db
          .select()
          .from(users)
          .where(and(eq(users.walletAddress, walletAddress), ne(users.id, excludeUserId)));
        return existingUsers.length === 0;
      } else {
        const existingUsers = await db
          .select()
          .from(users)
          .where(eq(users.walletAddress, walletAddress));
        return existingUsers.length === 0;
      }
    } catch (error) {
      console.error("Error checking wallet address availability:", error);
      throw new Error("Failed to check wallet address availability");
    }
  }
}

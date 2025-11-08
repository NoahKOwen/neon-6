
import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/auth";
import { UserService } from "../services/user.service";

export class UserController {
  /**
   * GET /user/me - Get current user information
   */
  static async getCurrentUser(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ 
          success: false, 
          message: "Authentication required" 
        });
      }

      const user = await UserService.getUserById(req.user.userId);
      
      if (!user) {
        return res.status(404).json({ 
          success: false, 
          message: "User not found" 
        });
      }

      return res.status(200).json({
        success: true,
        data: user,
        message: "User information retrieved successfully"
      });
    } catch (error) {
      console.error("Error in getCurrentUser:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  }

  /**
   * PATCH /user/update - Update user information
   */
  static async updateUser(req: AuthenticatedRequest, res: Response) {
    try {
      if (!req.user) {
        return res.status(401).json({ 
          success: false, 
          message: "Authentication required" 
        });
      }

      const { username, walletAddress } = req.body;
      const userId = req.user.userId;

      // Validate input
      if (!username && !walletAddress) {
        return res.status(400).json({
          success: false,
          message: "At least one field (username or walletAddress) is required"
        });
      }

      // Validate username format if provided
      if (username !== undefined) {
        if (typeof username !== 'string' || username.trim().length < 3) {
          return res.status(400).json({
            success: false,
            message: "Username must be at least 3 characters long"
          });
        }

        if (username.trim().length > 50) {
          return res.status(400).json({
            success: false,
            message: "Username must be less than 50 characters"
          });
        }

        // Check if username is already taken
        const isUsernameAvailable = await UserService.isUsernameAvailable(username.trim(), userId);
        if (!isUsernameAvailable) {
          return res.status(409).json({
            success: false,
            message: "Username is already taken"
          });
        }
      }

      // Validate wallet address format if provided
      if (walletAddress !== undefined) {
        if (typeof walletAddress !== 'string' || walletAddress.trim().length === 0) {
          return res.status(400).json({
            success: false,
            message: "Wallet address cannot be empty"
          });
        }

        // Basic wallet address validation (you can make this more specific based on your requirements)
        if (walletAddress.trim().length < 26 || walletAddress.trim().length > 62) {
          return res.status(400).json({
            success: false,
            message: "Invalid wallet address format"
          });
        }

        // Check if wallet address is already taken
        const isWalletAvailable = await UserService.isWalletAddressAvailable(walletAddress.trim(), userId);
        if (!isWalletAvailable) {
          return res.status(409).json({
            success: false,
            message: "Wallet address is already registered"
          });
        }
      }

      // Update user
      const updateData: any = {};
      if (username !== undefined) updateData.username = username.trim();
      if (walletAddress !== undefined) updateData.walletAddress = walletAddress.trim();

      const updatedUser = await UserService.updateUser(userId, updateData);
      
      if (!updatedUser) {
        return res.status(404).json({
          success: false,
          message: "User not found"
        });
      }

      return res.status(200).json({
        success: true,
        data: updatedUser,
        message: "User updated successfully"
      });
    } catch (error) {
      console.error("Error in updateUser:", error);
      return res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  }
}

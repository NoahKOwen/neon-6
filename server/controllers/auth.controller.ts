import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { storage } from "../storage";
import { generateToken } from "../utils/jwt";

export const loginController = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Get user by email
    const user = await storage.getUserByEmail(email);
    if (!user) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    // Check password
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    // Generate JWT token
    const token = generateToken({ userId: user.id, email: user.email, role: user.role });

    return res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role || 'user'
      }
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const registerController = async (req: Request, res: Response) => {
  try {
    const { email, password, referralCode } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    // Check if user already exists
    const existingUser = await storage.getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Handle referral
    let referredBy: number | null = null;
    if (referralCode) {
      const referrer = await storage.getUserByReferralCode?.(referralCode);
      if (referrer) {
        referredBy = referrer.id;
      }
    }

    // Create user
    const newUser = await storage.createUser({
      email,
      password: hashedPassword,
      referredBy,
      role: 'user',
      isActive: 'yes',
      isSuspicious: 'no'
    });

    // Generate JWT token
    const token = generateToken({ userId: newUser.id, email: newUser.email, role: newUser.role });

    return res.status(201).json({
      message: "Registration successful",
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        role: newUser.role || 'user'
      }
    });
  } catch (error) {
    console.error("Registration error:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};
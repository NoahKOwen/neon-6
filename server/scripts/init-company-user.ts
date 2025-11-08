import { db } from "../db";
import { users, xnrtWallets } from "@shared/schema";
import bcrypt from "bcrypt";

async function initCompanyUser() {
  try {
    console.log("Initializing company user...");

    // Create company user
    await db.insert(users).values({
      id: 999,
      email: "company@xnrt.app",
      password: await bcrypt.hash("dummy-password", 12),
      role: "admin",
      createdAt: new Date(),
    });

    // Create company wallet
    await db.insert(xnrtWallets).values({
      userId: 999,
      balance: 0,
    });

    console.log("Company user and wallet initialized successfully");
  } catch (error: any) {
    if (error.code === "23505") {
      console.log("Company user already exists, skipping initialization");
    } else {
      console.error("Error initializing company user:", error);
    }
  }
}

initCompanyUser()
  .then(() => {
    console.log("Initialization complete");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Initialization failed:", error);
    process.exit(1);
  });

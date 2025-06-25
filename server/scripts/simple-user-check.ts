import { db } from "../db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";

async function checkUser(userEmail: string) {
  console.log(`Checking user: ${userEmail}`);
  
  try {
    // Use raw SQL to avoid schema issues
    const result = await db.execute(
      `SELECT id, email, role, created_at FROM users WHERE email = $1 LIMIT 1`,
      [userEmail]
    );

    if (result.length === 0) {
      console.log('User not found');
      return null;
    }

    const user = result[0];
    console.log('User found:');
    console.log(`  ID: ${user.id}`);
    console.log(`  Email: ${user.email}`);
    console.log(`  Role: ${user.role}`);
    console.log(`  Created: ${user.created_at}`);
    
    return user;
  } catch (error) {
    console.error('Database error:', error);
    return null;
  }
}

async function main() {
  const userEmail = 'noman_css@hotmail.com';
  await checkUser(userEmail);
  process.exit(0);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}
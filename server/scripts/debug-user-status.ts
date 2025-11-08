import { db } from "../db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";

async function debugUserStatus(userEmail: string) {
  try {
    console.log(`🔍 Debugging user status for: ${userEmail}`);
    
    const user = await db
      .select()
      .from(users)
      .where(eq(users.email, userEmail))
      .limit(1);

    if (user.length === 0) {
      console.log('❌ User not found');
      return;
    }

    const userData = user[0];
    console.log('📋 User Details:');
    console.log(`   ID: ${userData.id}`);
    console.log(`   Email: ${userData.email}`);
    console.log(`   Role: ${userData.role}`);
    console.log(`   Active: ${userData.isActive}`);
    console.log(`   Suspicious: ${userData.isSuspicious}`);
    console.log(`   KYC Status: ${userData.kycStatus}`);
    console.log(`   Created At: ${userData.createdAt}`);
    console.log(`   Referred By: ${userData.referredBy || 'None'}`);

    // Check if user needs activation
    if (userData.isActive === 'false') {
      console.log('⚠️  User is INACTIVE - needs activation');
    } else {
      console.log('✅ User is ACTIVE');
    }

    if (userData.isSuspicious === 'true') {
      console.log('🚨 User is marked as SUSPICIOUS');
    }

  } catch (error) {
    console.error('Error debugging user status:', error);
  }
}

async function activateUser(userEmail: string) {
  try {
    console.log(`🔧 Activating user: ${userEmail}`);
    
    const result = await db
      .update(users)
      .set({ 
        isActive: 'true',
        isSuspicious: 'false',
        updatedAt: new Date()
      })
      .where(eq(users.email, userEmail))
      .returning();

    if (result.length === 0) {
      console.log('❌ User not found for activation');
      return false;
    }

    console.log('✅ User activated successfully');
    console.log(`   Updated user: ${result[0].email}`);
    console.log(`   Active status: ${result[0].isActive}`);
    console.log(`   Suspicious status: ${result[0].isSuspicious}`);
    
    return true;
  } catch (error) {
    console.error('Error activating user:', error);
    return false;
  }
}

async function main() {
  console.log('🚀 Starting user status debug...');
  
  const userEmail = 'noman_css@hotmail.com';
  
  await debugUserStatus(userEmail);
  await activateUser(userEmail);
  await debugUserStatus(userEmail);
  
  console.log('\n✅ Debug complete');
  process.exit(0);
}

// Run the script if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export { debugUserStatus, activateUser };
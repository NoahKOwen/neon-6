import { db } from "../db";
import { stakingPositions } from "@shared/schema";
import { eq, and, sql } from "drizzle-orm";

/**
 * Clean up duplicate stakes that may have been created during testing
 */
async function cleanDuplicateStakes() {
  console.log("🧹 Cleaning duplicate stakes...");

  try {
    // Find and remove duplicate Silver stakes for the same user
    const duplicateStakes = await db
      .select({
        id: stakingPositions.id,
        userId: stakingPositions.userId,
        amount: stakingPositions.amount,
        count: sql<number>`count(*) over (partition by user_id, amount) as count`
      })
      .from(stakingPositions)
      .where(eq(stakingPositions.status, 'active'));

    console.log(`Found ${duplicateStakes.length} total stakes`);

    // Group by user and amount to find duplicates
    const duplicateGroups = new Map<string, typeof duplicateStakes>();
    
    for (const stake of duplicateStakes) {
      const key = `${stake.userId}-${stake.amount}`;
      if (!duplicateGroups.has(key)) {
        duplicateGroups.set(key, []);
      }
      duplicateGroups.get(key)!.push(stake);
    }

    let deletedCount = 0;
    
    // For each group with duplicates, keep only the first one
    for (const [key, stakes] of duplicateGroups) {
      if (stakes.length > 1) {
        console.log(`Found ${stakes.length} duplicate stakes for user-amount: ${key}`);
        
        // Sort by creation date and keep the first one
        stakes.sort((a, b) => a.id.localeCompare(b.id));
        const stakesToDelete = stakes.slice(1); // Keep first, delete rest
        
        for (const stakeToDelete of stakesToDelete) {
          await db
            .delete(stakingPositions)
            .where(eq(stakingPositions.id, stakeToDelete.id));
          
          console.log(`  ✅ Deleted duplicate stake: ${stakeToDelete.id}`);
          deletedCount++;
        }
      }
    }

    console.log(`🎉 Cleanup completed! Deleted ${deletedCount} duplicate stakes`);
    
    // Show final count
    const finalStakes = await db
      .select()
      .from(stakingPositions)
      .where(eq(stakingPositions.status, 'active'));
    
    console.log(`📊 Remaining active stakes: ${finalStakes.length}`);

  } catch (error) {
    console.error("❌ Error cleaning duplicate stakes:", error);
    throw error;
  }
}

// Run cleanup if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  cleanDuplicateStakes()
    .then(() => {
      console.log("✅ Duplicate stakes cleanup completed");
      process.exit(0);
    })
    .catch((error) => {
      console.error("❌ Duplicate stakes cleanup failed:", error);
      process.exit(1);
    });
}

export { cleanDuplicateStakes };
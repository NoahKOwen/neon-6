import { Request, Response } from "express";
import { db } from "../db";
import { 
  onboardingSteps, 
  userOnboarding, 
  onboardingRewards,
  tutorialModules,
  badges,
  userBadges,
  users,
  loyaltyScores
} from "@shared/schema";
import { AuthenticatedRequest } from "../middleware/auth";
import { eq, desc, and, inArray, sql } from "drizzle-orm";
import { addXP } from "./loyalty.controller";

// Get user's onboarding progress
export const getUserOnboardingProgress = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    // Get all onboarding steps with user progress
    const stepsWithProgress = await db
      .select({
        stepKey: onboardingSteps.stepKey,
        title: onboardingSteps.title,
        description: onboardingSteps.description,
        category: onboardingSteps.category,
        orderIndex: onboardingSteps.orderIndex,
        requiredAction: onboardingSteps.requiredAction,
        targetSelector: onboardingSteps.targetSelector,
        rewardType: onboardingSteps.rewardType,
        rewardAmount: onboardingSteps.rewardAmount,
        isCompleted: userOnboarding.isCompleted,
        completedAt: userOnboarding.completedAt,
        attempts: userOnboarding.attempts,
      })
      .from(onboardingSteps)
      .leftJoin(
        userOnboarding,
        and(
          eq(onboardingSteps.stepKey, userOnboarding.stepKey),
          eq(userOnboarding.userId, userId)
        )
      )
      .where(eq(onboardingSteps.isActive, true))
      .orderBy(onboardingSteps.orderIndex);

    // Calculate overall progress
    const totalSteps = stepsWithProgress.length;
    const completedSteps = stepsWithProgress.filter(step => step.isCompleted).length;
    const progressPercentage = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

    // Get next step to complete
    const nextStep = stepsWithProgress.find(step => !step.isCompleted);

    // Group steps by category
    const stepsByCategory = stepsWithProgress.reduce((acc, step) => {
      if (!acc[step.category]) {
        acc[step.category] = [];
      }
      acc[step.category].push(step);
      return acc;
    }, {} as Record<string, typeof stepsWithProgress>);

    // Get user's earned badges
    const earnedBadges = await db
      .select({
        badgeKey: badges.badgeKey,
        name: badges.name,
        description: badges.description,
        iconUrl: badges.iconUrl,
        rarity: badges.rarity,
        earnedAt: userBadges.earnedAt,
      })
      .from(userBadges)
      .innerJoin(badges, eq(userBadges.badgeKey, badges.badgeKey))
      .where(eq(userBadges.userId, userId))
      .orderBy(desc(userBadges.earnedAt));

    res.json({
      success: true,
      data: {
        overallProgress: progressPercentage,
        totalSteps,
        completedSteps,
        nextStep,
        stepsByCategory,
        earnedBadges,
        steps: stepsWithProgress,
      },
    });
  } catch (error) {
    console.error("Error fetching onboarding progress:", error);
    res.status(500).json({ success: false, message: "Failed to fetch onboarding progress" });
  }
};

// Complete an onboarding step
export const completeOnboardingStep = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { stepKey } = req.params;

    // Get the step details
    const [step] = await db
      .select()
      .from(onboardingSteps)
      .where(eq(onboardingSteps.stepKey, stepKey));

    if (!step) {
      return res.status(404).json({ success: false, message: "Onboarding step not found" });
    }

    // Check if already completed
    const [existingProgress] = await db
      .select()
      .from(userOnboarding)
      .where(
        and(
          eq(userOnboarding.userId, userId),
          eq(userOnboarding.stepKey, stepKey)
        )
      );

    if (existingProgress?.isCompleted) {
      return res.status(400).json({ success: false, message: "Step already completed" });
    }

    // Insert or update user progress
    await db
      .insert(userOnboarding)
      .values({
        userId,
        stepKey,
        isCompleted: true,
        completedAt: new Date(),
        attempts: (existingProgress?.attempts || 0) + 1,
      })
      .onConflictDoUpdate({
        target: [userOnboarding.userId, userOnboarding.stepKey],
        set: {
          isCompleted: true,
          completedAt: new Date(),
          attempts: sql`${userOnboarding.attempts} + 1`,
        },
      });

    // Award rewards
    let rewardAwarded = null;
    if (step.rewardType && step.rewardAmount && step.rewardAmount > 0) {
      if (step.rewardType === "xp") {
        // Award XP through loyalty system
        await addXP(userId, "task", step.rewardAmount, `Completed onboarding step: ${step.title}`);
        rewardAwarded = { type: "xp", amount: step.rewardAmount };
      } else if (step.rewardType === "xnrt") {
        // Award XNRT (would need wallet integration)
        rewardAwarded = { type: "xnrt", amount: step.rewardAmount };
      }

      // Record reward
      await db.insert(onboardingRewards).values({
        userId,
        stepKey,
        rewardType: step.rewardType,
        rewardAmount: step.rewardAmount,
        isClaimed: true,
        claimedAt: new Date(),
      });
    }

    // Check for badge eligibility
    await checkAndAwardBadges(userId);

    res.json({
      success: true,
      message: "Onboarding step completed successfully",
      data: {
        stepKey,
        rewardAwarded,
      },
    });
  } catch (error) {
    console.error("Error completing onboarding step:", error);
    res.status(500).json({ success: false, message: "Failed to complete onboarding step" });
  }
};

// Skip an onboarding step
export const skipOnboardingStep = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { stepKey } = req.params;

    // Insert or update user progress as skipped
    await db
      .insert(userOnboarding)
      .values({
        userId,
        stepKey,
        isCompleted: false,
        skippedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [userOnboarding.userId, userOnboarding.stepKey],
        set: {
          skippedAt: new Date(),
        },
      });

    res.json({
      success: true,
      message: "Onboarding step skipped",
    });
  } catch (error) {
    console.error("Error skipping onboarding step:", error);
    res.status(500).json({ success: false, message: "Failed to skip onboarding step" });
  }
};

// Get available tutorial modules
export const getTutorialModules = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    // Get all tutorial modules with user progress
    const modules = await db
      .select({
        moduleKey: tutorialModules.moduleKey,
        title: tutorialModules.title,
        description: tutorialModules.description,
        category: tutorialModules.category,
        difficulty: tutorialModules.difficulty,
        estimatedTime: tutorialModules.estimatedTime,
        prerequisites: tutorialModules.prerequisites,
        orderIndex: tutorialModules.orderIndex,
      })
      .from(tutorialModules)
      .where(eq(tutorialModules.isActive, true))
      .orderBy(tutorialModules.orderIndex);

    res.json({
      success: true,
      data: modules,
    });
  } catch (error) {
    console.error("Error fetching tutorial modules:", error);
    res.status(500).json({ success: false, message: "Failed to fetch tutorial modules" });
  }
};

// Get user's badges
export const getUserBadges = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    const earnedBadges = await db
      .select({
        badgeKey: badges.badgeKey,
        name: badges.name,
        description: badges.description,
        iconUrl: badges.iconUrl,
        category: badges.category,
        rarity: badges.rarity,
        rewardXp: badges.rewardXp,
        rewardXnrt: badges.rewardXnrt,
        earnedAt: userBadges.earnedAt,
        isDisplayed: userBadges.isDisplayed,
      })
      .from(userBadges)
      .innerJoin(badges, eq(userBadges.badgeKey, badges.badgeKey))
      .where(eq(userBadges.userId, userId))
      .orderBy(desc(userBadges.earnedAt));

    const availableBadges = await db
      .select({
        badgeKey: badges.badgeKey,
        name: badges.name,
        description: badges.description,
        iconUrl: badges.iconUrl,
        category: badges.category,
        rarity: badges.rarity,
        rewardXp: badges.rewardXp,
        rewardXnrt: badges.rewardXnrt,
        conditions: badges.conditions,
      })
      .from(badges)
      .where(eq(badges.isActive, true));

    res.json({
      success: true,
      data: {
        earned: earnedBadges,
        available: availableBadges,
        totalEarned: earnedBadges.length,
        totalAvailable: availableBadges.length,
      },
    });
  } catch (error) {
    console.error("Error fetching user badges:", error);
    res.status(500).json({ success: false, message: "Failed to fetch badges" });
  }
};

// Helper function to check and award badges
async function checkAndAwardBadges(userId: number) {
  try {
    // Get user's current progress
    const userProgress = await db
      .select()
      .from(userOnboarding)
      .where(and(eq(userOnboarding.userId, userId), eq(userOnboarding.isCompleted, true)));

    const completedSteps = userProgress.length;

    // Get available badges that user hasn't earned yet
    const availableBadges = await db
      .select()
      .from(badges)
      .leftJoin(userBadges, and(eq(badges.badgeKey, userBadges.badgeKey), eq(userBadges.userId, userId)))
      .where(and(eq(badges.isActive, true), sql`${userBadges.badgeKey} IS NULL`));

    // Check badge conditions and award if eligible
    for (const { badges: badge } of availableBadges) {
      let eligible = false;

      if (badge.category === "onboarding") {
        // Check onboarding-specific conditions
        if (badge.conditions && typeof badge.conditions === "object") {
          const conditions = badge.conditions as any;
          
          if (conditions.completedSteps && completedSteps >= conditions.completedSteps) {
            eligible = true;
          }
        }
      }

      if (eligible) {
        // Award the badge
        await db.insert(userBadges).values({
          userId,
          badgeKey: badge.badgeKey,
        });

        // Award XP/XNRT rewards if any
        if (badge.rewardXp && badge.rewardXp > 0) {
          await addXP(userId, "task", badge.rewardXp, `Earned badge: ${badge.name}`);
        }
      }
    }
  } catch (error) {
    console.error("Error checking and awarding badges:", error);
  }
}

// Reset user onboarding (admin only)
export const resetUserOnboarding = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { userId } = req.params;

    // Delete user's onboarding progress
    await db.delete(userOnboarding).where(eq(userOnboarding.userId, parseInt(userId)));
    
    // Delete onboarding rewards
    await db.delete(onboardingRewards).where(eq(onboardingRewards.userId, parseInt(userId)));

    res.json({
      success: true,
      message: "User onboarding reset successfully",
    });
  } catch (error) {
    console.error("Error resetting user onboarding:", error);
    res.status(500).json({ success: false, message: "Failed to reset user onboarding" });
  }
};
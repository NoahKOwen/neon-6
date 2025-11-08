import cron from "node-cron";
import { updateAllLoyaltyScores } from "../routes/loyalty";
// import stakingMaturityChecker from "../jobs/stakingMaturityChecker"; // Removed

export function initializeCronJobs() {
  console.log("Initializing cron jobs...");

  // Daily loyalty score update at 2 AM
  cron.schedule(
    "0 2 * * *",
    async () => {
      console.log("Running daily loyalty score update at 2 AM...");
      try {
        await updateAllLoyaltyScores();
        console.log("Daily loyalty score update completed successfully");
      } catch (error) {
        console.error("Daily loyalty score update failed:", error);
      }
    },
    {
      timezone: "UTC",
    },
  );

  // Daily staking maturity checker at 3 AM - Removed
  // cron.schedule(
  //   "0 3 * * *",
  //   async () => {
  //     console.log("Running daily staking maturity checker at 3 AM...");
  //     try {
  //       await stakingMaturityChecker();
  //       console.log("Daily staking maturity checker completed successfully");
  //     } catch (error) {
  //       console.error("Daily staking maturity checker failed:", error);
  //     }
  //   },
  //   {
  //     timezone: "UTC",
  //   },
  // );

  console.log("Cron jobs initialized successfully");
}

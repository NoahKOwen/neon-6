import { clearOldViolations } from "./rateLimitLogger";

// Scheduled cleanup function to run via cron
export function scheduleRateLimitCleanup(): void {
  // Clear violations older than 24 hours every 6 hours
  setInterval(
    () => {
      try {
        const cleared = clearOldViolations(24);
        if (cleared > 0) {
          console.log(`Rate limit cleanup: Cleared ${cleared} old violations`);
        }
      } catch (error) {
        console.error("Error during rate limit cleanup:", error);
      }
    },
    6 * 60 * 60 * 1000,
  ); // Run every 6 hours

  console.log("Rate limit cleanup scheduler initialized");
}

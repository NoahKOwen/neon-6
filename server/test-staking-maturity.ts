import stakingMaturityChecker from "./jobs/stakingMaturityChecker";

async function testStakingMaturityChecker() {
  console.log("Testing staking maturity checker...");
  await stakingMaturityChecker();
  console.log("Test completed!");
  process.exit(0);
}

testStakingMaturityChecker().catch(console.error);
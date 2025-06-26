import { API } from "../api";

export const stakingService = {
  async claimStake(id: string) {
    const response = await API.post(`/staking/claim/${id}`);
    return response.data;
  },

  async getMyStakes() {
    const response = await API.get("/stakes");
    return response.data;
  },

  async getStakingTiers() {
    const response = await API.get("/staking/tiers");
    return response.data;
  }
};
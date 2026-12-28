import axios from 'axios';

// Configure your base target backend API gateway
const API_BASE_URL = 'https://newbkd-wcc-api.onrender.com';

export const FinancialApiService = {
  /**
   * Ledger Pipeline for Donations
   */
  async processDonation(payload: { amount: number; campaignId: string; donorEmail: string }) {
    try {
      const res = await axios.post(`${API_BASE_URL}/donations/contribute`, payload);
      return { success: true, data: res.data };
    } catch (err: any) {
      console.error("Donation pipeline connection failure:", err);
      return { success: false, error: err.response?.data?.message || "Server transaction error" };
    }
  },

  /**
   * Portfolio Allocation Engine for Investments & Brokerage
   */
  async fetchInvestmentPortfolio(userId: string) {
    try {
      const res = await axios.get(`${API_BASE_URL}/investments/portfolio/${userId}`);
      return { success: true, data: res.data };
    } catch (err) {
      return { success: false, data: null };
    }
  },

  /**
   * Affiliate & Referral Node Linker
   */
  async registerReferralClick(referralCode: string, targetUser: string) {
    try {
      const res = await axios.post(`${API_BASE_URL}/affiliates/track`, { referralCode, targetUser });
      return res.data;
    } catch (err) {
      console.error("Referral link parsing engine failure:", err);
    }
  }
};
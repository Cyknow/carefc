export interface ApplicationReceipt {
  id: string;
  position: string;
  submittedAt: string;
  status: string;
  statusColor: string;
  files: string[];
}

const CAREERS_KEY = "weren_user_applications";
const ONBOARDING_KEY = "weren_profile_completed";
const PROFILE_META_KEY = "weren_user_profile_meta";

export const LocalStorageService = {
  /**
   * Pipeline Operations for Careers & Applications Node
   */
  async getApplications(): Promise<ApplicationReceipt[]> {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem(CAREERS_KEY) || "[]");
    } catch {
      return [];
    }
  },

  async commitApplication(position: string, fileNames: string[]): Promise<ApplicationReceipt> {
    const receipt: ApplicationReceipt = {
      id: `APP-${Math.floor(1000 + Math.random() * 9000)}`,
      position,
      submittedAt: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      status: "Under Review",
      statusColor: "text-blue-400 bg-blue-500/10 border-blue-500/20",
      files: fileNames
    };

    const existing = await this.getApplications();
    existing.unshift(receipt);
    localStorage.setItem(CAREERS_KEY, JSON.stringify(existing));
    return receipt;
  },

  /**
   * Compliance & Identity Onboarding Vector
   */
  async getProfileStatus(): Promise<{ completed: boolean; meta: any }> {
    if (typeof window === "undefined") return { completed: false, meta: null };
    const completed = localStorage.getItem(ONBOARDING_KEY) === "true";
    let meta = null;
    try {
      meta = JSON.parse(localStorage.getItem(PROFILE_META_KEY) || "null");
    } catch {}
    return { completed, meta };
  },

  async finalizeProfile(metaData: any): Promise<void> {
    localStorage.setItem(PROFILE_META_KEY, JSON.stringify(metaData));
    localStorage.setItem(ONBOARDING_KEY, "true");
  }
};
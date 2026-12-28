export interface ApplicationReceipt {
  id: string;
  position: string;
  submittedAt: string;
  status: string;
  statusColor: string;
  files: string[];
}

export const LocalAuthCareersService = {
  // Pure client-side login simulator
  simulateLogin(email: string): void {
    localStorage.setItem("weren_user_session", "active_client_token_xyz");
    localStorage.setItem("weren_user_email", email);
  },

  isUserLoggedIn(): boolean {
    if (typeof window === "undefined") return false;
    return !!localStorage.getItem("weren_user_session");
  },

  logoutUser(): void {
    localStorage.removeItem("weren_user_session");
    localStorage.removeItem("weren_user_email");
  },

  // Pure client-side career persistence
  getApplications(): ApplicationReceipt[] {
    if (typeof window === "undefined") return [];
    return JSON.parse(localStorage.getItem("weren_user_applications") || "[]");
  },

  commitLocalApplication(position: string, fileNames: string[]): ApplicationReceipt[] {
    const receipt: ApplicationReceipt = {
      id: `APP-${Math.floor(1000 + Math.random() * 9000)}`,
      position,
      submittedAt: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      status: "Verified (Local Node)",
      statusColor: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
      files: fileNames
    };

    const current = this.getApplications();
    current.unshift(receipt);
    localStorage.setItem("weren_user_applications", JSON.stringify(current));
    return current;
  }
};
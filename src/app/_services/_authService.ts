// export type AuthMode = "login" | "signup";
// export type UserRole = "regularUser" | "affiliate";

// export interface AuthUser {
//   id: string;
//   email: string;
//   name: string;
//   role: UserRole;
//   provider: "credentials" | "google";
// }

// const STORAGE_KEYS = {
//   user: "weren_user",
//   profileCompleted: "weren_profile_completed",
//   pendingRole: "weren_pending_role",
//   pendingOtp: "pending_user_otp",
//   postAuthRedirect: "post_auth_redirect",
//   knownEmails: "weren_known_emails",
// } as const;

// export const OTP_EXPIRY_SECONDS = 600; // 10 minutes
// export const RESEND_COOLDOWN_SECONDS = 300; // 5 minutes

// export const authService = {
//   validatePassword(password: string): boolean {
//     return /^[a-zA-Z0-9]{1,6}$/.test(password);
//   },

//   generateOtp(): string {
//     return Math.floor(100000 + Math.random() * 900000).toString();
//   },

//   formatCountdown(seconds: number): string {
//     const safe = Math.max(0, seconds);
//     const m = Math.floor(safe / 60);
//     const s = safe % 60;
//     return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
//   },

//   getStoredUser(): AuthUser | null {
//     if (typeof window === "undefined") return null;
//     const raw = localStorage.getItem(STORAGE_KEYS.user);
//     if (!raw) return null;
//     try {
//       return JSON.parse(raw) as AuthUser;
//     } catch {
//       return null;
//     }
//   },

//   saveSession(user: AuthUser, profileCompleted: boolean): void {
//     localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
//     localStorage.setItem(STORAGE_KEYS.profileCompleted, String(profileCompleted));
//     this.rememberEmail(user.email);
//   },

//   clearSession(): void {
//     localStorage.removeItem(STORAGE_KEYS.user);
//     localStorage.removeItem(STORAGE_KEYS.profileCompleted);
//     sessionStorage.removeItem(STORAGE_KEYS.pendingOtp);
//   },

//   rememberEmail(email: string): void {
//     const normalized = email.trim().toLowerCase();
//     if (!normalized) return;
//     const existing = this.getKnownEmails();
//     if (!existing.includes(normalized)) {
//       localStorage.setItem(
//         STORAGE_KEYS.knownEmails,
//         JSON.stringify([...existing, normalized])
//       );
//     }
//   },

//   getKnownEmails(): string[] {
//     if (typeof window === "undefined") return [];
//     try {
//       const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.knownEmails) || "[]");
//       return Array.isArray(parsed) ? parsed : [];
//     } catch {
//       return [];
//     }
//   },

//   /**
//    * Replace this body with `POST /api/auth/check-user` in production so
//    * existence checks are authoritative rather than purely local.
//    */
//   async isExistingUser(email: string): Promise<boolean> {
//     const normalized = email.trim().toLowerCase();
//     if (!normalized.includes("@")) return false;
//     return this.getKnownEmails().includes(normalized);
//   },

//   setPendingOtp(otp: string): void {
//     sessionStorage.setItem(STORAGE_KEYS.pendingOtp, otp);
//   },

//   getPendingOtp(): string | null {
//     if (typeof window === "undefined") return null;
//     return sessionStorage.getItem(STORAGE_KEYS.pendingOtp);
//   },

//   setPendingRole(role: UserRole): void {
//     localStorage.setItem(STORAGE_KEYS.pendingRole, role);
//   },

//   consumeRedirect(fallback: string): string {
//     const target = localStorage.getItem(STORAGE_KEYS.postAuthRedirect) || fallback;
//     localStorage.removeItem(STORAGE_KEYS.postAuthRedirect);
//     return target;
//   },
// };
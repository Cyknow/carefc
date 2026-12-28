// // src/lib/auth/sessionStorage.ts
// import type { User } from "../../_constantsTypes/Auth";

// const USER_KEY = "weren_user";
// const PROFILE_KEY = "weren_profile_completed";
// const REDIRECT_KEY = "post_auth_redirect";
// const ROLE_KEY = "weren_pending_role";

// export function readStoredUser(): User | null {
//   if (typeof window === "undefined") return null;
//   const raw = localStorage.getItem(USER_KEY);
//   if (!raw) return null;
//   try {
//     return JSON.parse(raw) as User;
//   } catch {
//     return null;
//   }
// }

// export function writeStoredUser(user: User, profileCompleted: boolean) {
//   localStorage.setItem(USER_KEY, JSON.stringify(user));
//   localStorage.setItem(PROFILE_KEY, String(profileCompleted));
// }

// export function clearStoredUser() {
//   localStorage.removeItem(USER_KEY);
//   localStorage.removeItem(PROFILE_KEY);
// }

// export function consumePostAuthRedirect(fallback: string): string {
//   const target = localStorage.getItem(REDIRECT_KEY) || fallback;
//   localStorage.removeItem(REDIRECT_KEY);
//   return target;
// }

// export function setPendingRole(role: string) {
//   localStorage.setItem(ROLE_KEY, role);
// }
"use client";

import { useEffect } from "react";

export default function TokenSyncClient({ user }: { user: any }) {
  useEffect(() => {
    // 1. Retrieve the role they selected before leaving for Google
    const savedRole = localStorage.getItem("weren_pending_role") || "regularUser";
    localStorage.removeItem("weren_pending_role"); // Clean up

    // 2. Create the unified user profile object
    const completeUser = {
      ...user,
      role: savedRole,
      provider: "google",
    };

    // 3. Save to localStorage to keep your app database-free
    localStorage.setItem("weren_user", JSON.stringify(completeUser));

    // 4. Check onboarding status
    const isProfileCompleted = localStorage.getItem(`weren_profile_done_${user.id}`);

    if (isProfileCompleted === "true") {
      // Returning user -> Send straight to dashboard
      window.location.href = "/dashboard";
    } else {
      // Brand new user -> Flag profile as uncompleted and force setup
      localStorage.setItem(`weren_profile_done_${user.id}`, "false");
      window.location.href = "/auth/update-profile";
    }
  }, [user]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <p className="mt-4 text-sm text-gray-500 font-medium animate-pulse">
        Syncing secure Google profile parameters...
      </p>
    </div>
  );
}
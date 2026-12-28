"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { sendFormToInbox } from "@/app/_actions/email";
import { CareersService } from "@/app/_services/careersService";

type UserRole = "regularUser" | "affiliate";

interface StoredUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  provider?: string;
  phone?: string;
  location?: string;
  bio?: string;
  linkedinUrl?: string;
  skills?: string;
}

export default function UpdateProfilePage() {
  const router = useRouter();

  // Auth & Hydration State
  const [currentUser, setCurrentUser] = useState<StoredUser | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Form Fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("regularUser");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [skills, setSkills] = useState("");
  const [bio, setBio] = useState("");

  // UI States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // 1. Hydrate user from localStorage & pre-fill from CareersService cache
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("weren_user");
      if (stored) {
        try {
          const parsed: StoredUser = JSON.parse(stored);
          setCurrentUser(parsed);
          setFullName(parsed.name || "");
          setEmail(parsed.email || "");
          setRole(parsed.role || "regularUser");
          setPhone(parsed.phone || "");
          setLocation(parsed.location || "");
          setLinkedinUrl(parsed.linkedinUrl || "");
          setSkills(parsed.skills || "");
          setBio(parsed.bio || "");
        } catch {
          setCurrentUser(null);
        }
      } else {
        // Redirect unauthenticated users back to auth gateway
        router.replace("/auth/signup");
      }

      // Pre-fill any missing fields from pending application cache
      const cachedApp = CareersService.getCachedPendingApplication();
      if (cachedApp?.formData) {
        setFullName((prev) => prev || cachedApp.formData.fullName || "");
        setEmail((prev) => prev || cachedApp.formData.email || "");
        setPhone((prev) => prev || cachedApp.formData.phone || "");
        setLinkedinUrl((prev) => prev || cachedApp.formData.linkedinUrl || "");
      }

      setHydrated(true);
    }
  }, [router]);

  // Calculate live profile completion percentage
  const calculateCompletion = () => {
    const fields = [fullName, email, phone, location, bio];
    if (role === "regularUser") fields.push(skills);
    const filled = fields.filter((f) => f && f.trim().length > 0).length;
    return Math.round((filled / fields.length) * 100);
  };

  const completionPercent = calculateCompletion();

  // 2. Save Profile & Trigger Welcome Email
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    if (!fullName.trim() || !email.trim()) {
      setError("Full name and email address are required to complete your profile.");
      setLoading(false);
      return;
    }

    if (!phone.trim()) {
      setError("Please provide a valid phone number so our team can reach you.");
      setLoading(false);
      return;
    }

    try {
      const updatedUser: StoredUser = {
        ...(currentUser || { id: `usr_${Math.random().toString(36).substring(2, 11)}` }),
        name: fullName.trim(),
        email: email.trim(),
        role,
        phone: phone.trim(),
        location: location.trim(),
        linkedinUrl: linkedinUrl.trim(),
        skills: skills.trim(),
        bio: bio.trim(),
      };

      // Check if this is the first time completing the profile
      const wasCompleted = localStorage.getItem("weren_profile_completed") === "true";

      // Save updated profile locally
      localStorage.setItem("weren_user", JSON.stringify(updatedUser));
      localStorage.setItem("weren_profile_completed", "true");
      setCurrentUser(updatedUser);

      let welcomeStatus: "sent" | "skipped" | "failed" = "skipped";

      if (!wasCompleted) {
        const mailResult = await sendFormToInbox({
          formType: "WELCOME",
          senderEmail: updatedUser.email,
          subject: "🎉 Welcome to Weren Care!",
          submissionData: {
            fullName: updatedUser.name,
            role: updatedUser.role,
            phone: updatedUser.phone,
            location: updatedUser.location,
          },
        });

        if (mailResult.success) {
          welcomeStatus = "sent";
        } else {
          welcomeStatus = "failed";
          console.error("Welcome email dispatch failed:", mailResult.error);
        }
      }

      setSuccessMessage(
        welcomeStatus === "sent"
          ? "Profile completed! A welcome email has been dispatched to your inbox."
          : welcomeStatus === "failed"
            ? "Profile completed, but the welcome email could not be sent."
            : "Profile updated successfully!"
      );

      // Dispatch WELCOME email on completion (non-blocking so slow mail doesn't stall UX)
      // if (!wasCompleted) {
      //   await sendFormToInbox({
      //     formType: "WELCOME",
      //     senderEmail: updatedUser.email,
      //     subject: "🎉 Welcome to Weren Care!",
      //     submissionData: {
      //       fullName: updatedUser.name,
      //       role: updatedUser.role,
      //       // phone: updatedUser.phone,
      //       // location: updatedUser.location,
      //       // message: `Hello ${updatedUser.name}, welcome to Weren Care! Your profile is now complete. You can now submit job applications and track updates seamlessly.`,
      //     },
      //   }).catch((mailErr) => {
      //     console.error("Welcome email dispatch failed:", mailErr);
      //   });
      // }

      // setSuccessMessage(
      //   !wasCompleted
      //     ? "Profile completed! A welcome email has been dispatched to your inbox."
      //     : "Profile updated successfully!"
      // );

      // Redirect after short visual confirmation
      const targetRedirect = localStorage.getItem("post_auth_redirect") || "/userDb";
      if (localStorage.getItem("post_auth_redirect")) {
        localStorage.removeItem("post_auth_redirect");
      }

      setTimeout(() => {
        router.push(targetRedirect);
      }, 1500);
    } catch (err) {
      console.error("Error saving profile:", err);
      setError("An unexpected error occurred while saving your profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-4 border-blue-900 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Loading Profile Workspace...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="sm:mx-auto w-full sm:max-w-2xl text-center">
        <span className="inline-block px-3 py-1 bg-blue-50 text-blue-900 border border-blue-200 rounded-full text-[11px] font-bold uppercase tracking-wider mb-3">
          Account Onboarding
        </span>
        <h2 className="text-3xl font-black text-blue-950 tracking-tight">
          COMPLETE YOUR PROFILE
        </h2>
        <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mt-1">
          Please carefully fill in your details to unlock full access
        </p>

        {/* Progress Bar */}
        <div className="mt-6 max-w-md mx-auto">
          <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider mb-1.5">
            <span className="text-gray-500">Profile Completion</span>
            <span className={completionPercent === 100 ? "text-emerald-600" : "text-blue-900"}>
              {completionPercent}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className={`h-2 rounded-full transition-all duration-500 ${
                completionPercent === 100 ? "bg-emerald-600" : "bg-blue-900"
              }`}
              style={{ width: `${completionPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div className="mt-8 sm:mx-auto w-full sm:max-w-2xl">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-sm border border-gray-100 rounded-2xl">
          {/* Active Identity Pill */}
          <div className="mb-6 p-4 bg-blue-50/70 border border-blue-100 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-blue-900">
                Active Account
              </p>
              <p className="text-sm font-black text-blue-950">{email || currentUser?.email}</p>
            </div>
            <span className="inline-flex items-center self-start sm:self-center px-3 py-1 rounded-lg text-xs font-bold bg-blue-950 text-white">
              {role === "affiliate" ? "🤝 Affiliate" : "👤 Regular User"}
            </span>
          </div>

          {/* Alerts */}
          {error && (
            <div className="mb-5 p-3.5 rounded-xl text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="mb-5 p-3.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
              ✅ {successMessage} Redirecting you now...
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-5">
            {/* Account Role Switcher */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                Account Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("regularUser")}
                  className={`p-3 rounded-xl border text-center text-sm transition ${
                    role === "regularUser"
                      ? "border-blue-900 bg-blue-50/60 text-blue-950 font-bold shadow-sm"
                      : "border-gray-200 text-gray-500 hover:bg-gray-50"
                  }`}
                >
                  👤 Regular User
                </button>
                <button
                  type="button"
                  onClick={() => setRole("affiliate")}
                  className={`p-3 rounded-xl border text-center text-sm transition ${
                    role === "affiliate"
                      ? "border-blue-900 bg-blue-50/60 text-blue-950 font-bold shadow-sm"
                      : "border-gray-200 text-gray-500 hover:bg-gray-50"
                  }`}
                >
                  🤝 Affiliate
                </button>
              </div>
            </div>

            {/* Name & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-black focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-blue-900 transition"
                  placeholder="Enoch Jason"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  disabled
                  value={email}
                  className="w-full px-4 py-2.5 border border-gray-200 bg-gray-100 rounded-xl text-sm text-gray-600 cursor-not-allowed"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            {/* Phone & Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-black focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-blue-900 transition"
                  placeholder="+234 800 000 0000"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Location / City *
                </label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-black focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-blue-900 transition"
                  placeholder="Abuja, Nigeria"
                />
              </div>
            </div>

            {/* LinkedIn / Portfolio */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                LinkedIn or Portfolio URL
              </label>
              <input
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-black focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-blue-900 transition"
                placeholder="https://linkedin.com/in/your-profile"
              />
            </div>

            {/* Skills (Shown for Regular Users) */}
            {role === "regularUser" && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Core Skills / Expertise
                </label>
                <input
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-black focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-blue-900 transition"
                  placeholder="e.g. Patient Care, First Aid, Administration"
                />
              </div>
            )}

            {/* Bio */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                Short Bio / Professional Summary *
              </label>
              <textarea
                rows={3}
                required
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-black focus:outline-none focus:ring-2 focus:ring-blue-900 focus:border-blue-900 transition resize-none"
                placeholder="Tell us briefly about your background and experience..."
              />
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => router.back()}
                disabled={loading}
                className="sm:w-1/3 py-3 bg-gray-100 text-gray-700 font-bold text-sm rounded-xl hover:bg-gray-200 transition disabled:opacity-50"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="sm:w-2/3 py-3 bg-blue-950 hover:bg-blue-900 text-white font-bold text-sm rounded-xl transition shadow disabled:bg-gray-400"
              >
                {loading ? "Saving & Sending Welcome Mail..." : "Complete Profile & Continue"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}



// "use client";

// import React, { useState } from "react";
// import { useRouter } from "next/navigation";
// import { sendFormToInbox } from "../_actions/email";

// export default function ProfileUpgradePortal() {
//   const router = useRouter();
//   const [phone, setPhone] = useState("");
//   const [bio, setBio] = useState("");
//   const [skills, setSkills] = useState("");

//   const handleProfileComplete = (e: React.FormEvent) => {
//     e.preventDefault();

//     // Pull current user payload template context out of client storage logs
//     const existingUser = localStorage.getItem("weren_user");
    
//     // Fallback template container generation if user object hasn't been instantiated yet
//     const baseUser = existingUser ? JSON.parse(existingUser) : { email: "verified_user@domain.com", id: "user_98765" };
    
//     baseUser.phone = phone;
//     baseUser.bio = bio;
//     baseUser.skills = skills;
    
//     // Update local storage models
//     localStorage.setItem("weren_user", JSON.stringify(baseUser));
//     localStorage.setItem("weren_profile_completed", "true");

//     // Flag for your Google OAuth users (linked directly to their specific ID)
//     if (baseUser.id) {
//       localStorage.setItem(`weren_profile_done_${baseUser.id}`, "true");
//     }

//     alert("⚙️ Account configurations finalized successfully. Resuming application verification pipeline...");



//     // // SMART ROUTING CHECK: Check if they were pulled away mid-application submission
//     // const pendingJobDraft = localStorage.getItem("pending_job_application_draft");
    
//     // if (pendingJobDraft) {
//     //   // Direct them cleanly back to the careers interface so the auto-submit lifecycle hook triggers
//     //   router.push("/careers");
//     // } else {
//     //   // Default dashboard navigation route fallback
//     //   router.push("/userDb");
//     // }

//     async function handleProfileUpdateSubmit(updatedData: any) {
//   // 1. Update local user state / database
//   const currentUser = JSON.parse(localStorage.getItem("weren_user") || "{}");
//   const fullProfile = { ...currentUser, ...updatedData };
//   localStorage.setItem("weren_user", JSON.stringify(fullProfile));
//   localStorage.setItem("weren_profile_completed", "true");

//   // 2. Dispatch Updated Profile Details to ADMIN EMAIL
//     await sendFormToInbox({
//       formType: "ENQUIRY",
//       senderEmail: currentUser.email,
//       subject: `📋 Updated Profile Details: ${currentUser.name || currentUser.email}`,
//       submissionData: {
//         fullName: currentUser.name,
//         email: currentUser.email,
//         role: currentUser.role,
//         ...updatedData,
//       },
//     });

//     // 3. Check if there is a pending Job Application redirecting back to Careers Page
//     const pendingApp = localStorage.getItem("weren_pending_application");
//     if (pendingApp) {
//       router.push("/careers?action=submit_pending");
//     } else {
//       router.push("/userDb");
//     }
//   }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-6">
//       <div className="max-w-md w-full mx-auto bg-white p-8 border border-gray-200 rounded-2xl shadow-sm">
//         <h3 className="text-2xl font-black text-blue-950 mb-1">Complete your Identity Profile</h3>
//         <p className="text-sm text-gray-500 mb-6">Weren Care demands structural verification profile points before opening resource pipelines.</p>
        
//         <form onSubmit={handleProfileComplete} className="space-y-4">
//           <div>
//             <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Contact Phone Number</label>
//             <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm" placeholder="+234..." />
//           </div>
//           <div>
//             <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Ecosystem Skills / Focus Area</label>
//             <input type="text" required value={skills} onChange={(e) => setSkills(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm" placeholder="Project Lead, Operations, etc." />
//           </div>
//           <div>
//             <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Short Professional Brief</label>
//             <textarea required value={bio} onChange={(e) => setBio(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm h-24" placeholder="Brief statement regarding alignment goals..." />
//           </div>

//           <button type="submit" className="w-full py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold text-sm rounded-xl transition">
//             Finalize Profile Matrix & Continue
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// }


// "use client";

// import React, { useState } from "react";

// export default function ProfileUpgradePortal() {
//   const [phone, setPhone] = useState("");
//   const [bio, setBio] = useState("");
//   const [skills, setSkills] = useState("");

//   const handleProfileComplete = (e: React.FormEvent) => {
//     e.preventDefault();

//     // Pull current user payload template context out of client storage logs
//     const existingUser = localStorage.getItem("weren_user");
//     if (existingUser) {
//       const parsed = JSON.parse(existingUser);
//       parsed.phone = phone;
//       parsed.bio = bio;
//       parsed.skills = skills;
      
//       // Update local storage models
//       localStorage.setItem("weren_user", JSON.stringify(parsed));
//       localStorage.setItem("weren_profile_completed", "true");

//       // 2. Flag for your Google OAuth users (linked directly to their specific ID)
//       if (parsed.id) {
//         localStorage.setItem(`weren_profile_done_${parsed.id}`, "true");
//       }

//       // Check if they were pulled away from a specific page sequence
//       const redirectTarget = localStorage.getItem("post_auth_redirect");
//       if (redirectTarget) {
//         localStorage.removeItem("post_auth_redirect");
//         window.location.href = redirectTarget;
//       } else {
//         window.location.href = "/userDb";
//       }
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-6">
//       <div className="max-w-md w-full mx-auto bg-white p-8 border border-gray-200 rounded-2xl shadow-sm">
//         <h3 className="text-2xl font-black text-blue-950 mb-1">Complete your Identity Profile</h3>
//         <p className="text-sm text-gray-500 mb-6">Weren Care demands structural verification profile points before opening resource pipelines.</p>
        
//         <form onSubmit={handleProfileComplete} className="space-y-4">
//           <div>
//             <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Contact Phone Number</label>
//             <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm" placeholder="+234..." />
//           </div>
//           <div>
//             <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Ecosystem Skills / Focus Area</label>
//             <input type="text" required value={skills} onChange={(e) => setSkills(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm" placeholder="Project Lead, Operations, etc." />
//           </div>
//           <div>
//             <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Short Professional Brief</label>
//             <textarea required value={bio} onChange={(e) => setBio(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm h-24" placeholder="Brief statement regarding alignment goals..." />
//           </div>

//           <button type="submit" className="w-full py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold text-sm rounded-xl transition">
//             Finalize Profile Matrix & Continue
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// }
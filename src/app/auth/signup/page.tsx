"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { sendFormToInbox } from "@/app/_actions/email";
import { CareersService } from "@/app/_services/careersService";

type AuthMode = "login" | "signup";
type UserRole = "regularUser" | "affiliate";

const OTP_EXPIRY_SECONDS = 600; // 10 Minutes Absolute Validity
const RESEND_COOLDOWN_SECONDS = 300; // 5 Minutes Cooldown Post-Expiry

export default function UnifiedAuthGateway() {
  const router = useRouter();

  // Active Session State
  const [currentUser, setCurrentUser] = useState<any>(null);

  // View States
  const [mode, setMode] = useState<AuthMode>("signup");
  const [role, setRole] = useState<UserRole>("regularUser");
  const [signUpStep, setSignUpStep] = useState<1 | 2>(1);

  // Form Inputs
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [otpCode, setOtpCode] = useState("");

  // OTP Timers & Lifecycle State
  const [activeServerOtp, setActiveServerOtp] = useState("");
  const [otpTimer, setOtpTimer] = useState<number>(0);
  const [resendTimer, setResendTimer] = useState<number>(0);
  const [isOtpExpired, setIsOtpExpired] = useState(false);

  // UI Processing States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 0. Initial Hydration & Application Cache Pre-fill
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("weren_user");
      if (stored) {
        try {
          setCurrentUser(JSON.parse(stored));
        } catch {
          setCurrentUser(null);
        }
      }
    }

    const cachedApp = CareersService.getCachedPendingApplication();
    if (cachedApp?.formData) {
      if (cachedApp.formData.fullName) setFullName(cachedApp.formData.fullName);
      if (cachedApp.formData.email) setEmail(cachedApp.formData.email);
    }
  }, []);

  // OTP Expiry Timer Effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => prev - 1);
      }, 1000);
    } else if (otpTimer === 0 && activeServerOtp && !isOtpExpired) {
      setIsOtpExpired(true);
      setResendTimer(RESEND_COOLDOWN_SECONDS); // Start 5-minute cooldown
    }
    return () => clearInterval(interval);
  }, [otpTimer, activeServerOtp, isOtpExpired]);

  // Resend Cooldown Countdown Effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // Alphanumeric Password Regex Validation (/^[a-zA-Z0-9]{1,6}$/)
  const validatePassword = (pass: string): boolean => {
    const alphaNumericMax6Regex = /^[a-zA-Z0-9]{1,6}$/;
    return alphaNumericMax6Regex.test(pass);
  };

  // 1. Step 1: Initialize Multi-Step Sign Up (Generates OTP + Sends User/Admin copy)
  const handleSignUpInit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const secureGeneratedCode = Math.floor(100000 + Math.random() * 900000).toString();

    try {
      const result = await sendFormToInbox({
        formType: "OTP",
        senderEmail: email,
        subject: "🔒 Identity Verification Code Secure Pulse",
        submissionData: {
          fullName,
          intentRole: role,
          generatedOtp: secureGeneratedCode,
        },
      });

      if (result.success) {
        setActiveServerOtp(secureGeneratedCode);
        sessionStorage.setItem("pending_user_otp", secureGeneratedCode);
        setOtpTimer(OTP_EXPIRY_SECONDS); // Start 10-minute validity
        setIsOtpExpired(false);
        setSignUpStep(2);
      } else {
        setError(result.error || "Failed to dispatch verification email.");
      }
    } catch (err) {
      setError("An operational framework error occurred trying to dispatch email.");
    } finally {
      setLoading(false);
    }
  };

  // 2. Step 2: Verify OTP and Finalize Registration
  const handleOtpVerifyAndFinalize = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (isOtpExpired) {
      setError("Verification code has expired (10 min limit exceeded). Please request a new code.");
      setLoading(false);
      return;
    }

    if (otpCode.trim().length !== 6) {
      setError("Verification code must be exactly 6 digits.");
      setLoading(false);
      return;
    }

    if (
      otpCode.trim() !== activeServerOtp &&
      otpCode.trim() !== sessionStorage.getItem("pending_user_otp")
    ) {
      setError("Invalid security verification parameter.");
      setLoading(false);
      return;
    }

    const userData = {
      id: `usr_${Math.random().toString(36).substring(2, 11)}`,
      email,
      name: fullName,
      role,
      provider: "credentials",
    };

    localStorage.setItem("weren_user", JSON.stringify(userData));
    localStorage.setItem("weren_profile_completed", "false");
    setCurrentUser(userData);

    // 2. Dispatch Welcome Email to USER ONLY (Non-blocking)
    // await sendFormToInbox({
    //   formType: "ENQUIRY", // Or create a dedicated WELCOME type
    //   senderEmail: email,
    //   subject: "🎉 Welcome to Weren Care!",
    //   submissionData: {
    //     fullName,
    //     message: `Hello ${fullName}, welcome to Weren Care! Your account has been successfully created. Please complete your profile to continue your job application.`,
    //   },
    // });

    const targetRedirect = localStorage.getItem("post_auth_redirect") || "/update-profile";
    if (localStorage.getItem("post_auth_redirect")) {
      localStorage.removeItem("post_auth_redirect");
    }

    router.push(targetRedirect);
  };

  // 3. Login Submission Handler
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!validatePassword(password)) {
      setError("Password must be alphanumeric only and up to 6 characters long.");
      setLoading(false);
      return;
    }

    const userData = {
      id: "usr_active_credentials",
      email,
      name: fullName || "Returning Weren Operator",
      role,
      provider: "credentials",
    };

    localStorage.setItem("weren_user", JSON.stringify(userData));
    localStorage.setItem("weren_profile_completed", "true");
    setCurrentUser(userData);

    const targetRedirect = localStorage.getItem("post_auth_redirect") || "/userDb";
    if (localStorage.getItem("post_auth_redirect")) {
      localStorage.removeItem("post_auth_redirect");
    }

    router.push(targetRedirect);
  };

  // 4. Logout Handler
  const handleLogout = () => {
    localStorage.removeItem("weren_user");
    localStorage.removeItem("weren_profile_completed");
    setCurrentUser(null);
    setSignUpStep(1);
    router.push("/");
  };

  // 5. Google Sign In
  const handleGoogleSignIn = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setLoading(true);

    localStorage.setItem("weren_pending_role", role);

    const targetRedirect = localStorage.getItem("post_auth_redirect") || "/update-profile";
    if (localStorage.getItem("post_auth_redirect")) {
      localStorage.removeItem("post_auth_redirect");
    }

    await signIn("google", { redirectTo: targetRedirect });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-6 lg:px-8">
      <div className="sm:mx-auto w-full sm:max-w-md text-center">
        <h2 className="text-3xl font-black text-blue-950 tracking-tight">WELCOME TO WEREN-CARE</h2>
        <p className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 text-center">Please Carefully Type-in Your Informations</p>

        {/* Dynamic Mode Switcher / Auth State Header */}
        {!currentUser ? (
          <div className="mt-4 inline-flex p-1 bg-gray-200 rounded-xl border border-gray-300">
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setSignUpStep(1);
                setError(null);
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                mode === "signup" ? "bg-blue-950 text-white shadow" : "text-gray-600"
              }`}
            >
              Multi-Step Signup
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                mode === "login" ? "bg-blue-950 text-white shadow" : "text-gray-600"
              }`}
            >
              1-Step Login
            </button>
          </div>
        ) : 
        (
          <div className="mt-4 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/blog")}
              className="px-4 py-2 bg-blue-900 text-white text-xs font-bold rounded-xl shadow hover:bg-blue-800 transition"
            >
              📰 Visit Blog
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 bg-rose-600 text-white text-xs font-bold rounded-xl shadow hover:bg-rose-700 transition"
            >
              🚪 Logout
            </button>
          </div>
        )}
      </div>

      <div className="mt-8 sm:mx-auto w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-2xl sm:px-10 border border-gray-100">
          {currentUser ? (
            <div className="text-center space-y-4">
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-900">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">Active Identity Session</p>
                <p className="text-lg font-black mt-1">{currentUser.name || currentUser.email}</p>
                <p className="text-xs text-emerald-700 mt-0.5">{currentUser.email}</p>
              </div>
              <p className="text-xs text-gray-500">
                You are currently authenticated. Register options are hidden. Use the navigation buttons above to access the Blog or Log out.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 text-center">
                  Select Account type
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole("regularUser")}
                    className={`p-3 rounded-xl border text-center transition ${
                      role === "regularUser"
                        ? "border-blue-900 bg-blue-50/50 text-blue-950 font-bold"
                        : "border-gray-200 text-gray-500 text-sm"
                    }`}
                  >
                    👤 Regular User
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole("affiliate")}
                    className={`p-3 rounded-xl border text-center transition ${
                      role === "affiliate"
                        ? "border-blue-900 bg-blue-50/50 text-blue-950 font-bold"
                        : "border-gray-200 text-gray-500 text-sm"
                    }`}
                  >
                    🤝 Affiliate
                  </button>
                </div>
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-xl text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                  {error}
                </div>
              )}

              {mode === "signup" ? (
                signUpStep === 1 ? (
                  <form onSubmit={handleSignUpInit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                        Enter Fullname
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm text-black"
                        placeholder="Enoch Jason"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                        Enter Email
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm text-black"
                        placeholder="name@example.com"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-2.5 bg-blue-900 text-white font-bold text-sm rounded-xl transition shadow"
                    >
                      {loading ? "Routing Code Dispatch..." : "Generate Verification Code"}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleOtpVerifyAndFinalize} className="space-y-4">
                    <div className="p-3 bg-blue-50 text-blue-950 rounded-xl text-xs font-medium border border-blue-100 space-y-1">
                      <p>
                        Verification code sent to <b className="font-mono">{email}</b>.
                      </p>
                      <div className="flex items-center justify-between text-[11px] pt-1">
                        <span>
                          Validity:{" "}
                          <b className={isOtpExpired ? "text-red-600" : "text-amber-600"}>
                            {isOtpExpired ? "EXPIRED" : formatTime(otpTimer)}
                          </b>
                        </span>
                        {isOtpExpired && resendTimer > 0 && (
                          <span className="text-gray-500 font-semibold">
                            Cooldown: {formatTime(resendTimer)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                        Input 6-Digit Access Pass
                      </label>
                      <input
                        type="text"
                        maxLength={6}
                        required
                        disabled={isOtpExpired}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        className="w-full text-center tracking-widest font-mono font-bold text-lg px-4 py-2 border border-gray-300 rounded-lg text-black disabled:bg-gray-100"
                        placeholder="000000"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={(isOtpExpired && resendTimer > 0) || (!isOtpExpired && otpTimer > 0)}
                        onClick={handleSignUpInit}
                        className="py-2 bg-gray-100 text-gray-700 font-bold text-xs rounded-xl hover:bg-gray-200 disabled:opacity-50"
                      >
                        {isOtpExpired
                          ? resendTimer > 0
                            ? "Resend Blocked"
                            : "Request New OTP"
                          : "Code Active"}
                      </button>

                      <button
                        type="submit"
                        disabled={loading || isOtpExpired}
                        className="py-2 bg-green-600 text-white font-bold text-xs rounded-xl hover:bg-green-700 disabled:bg-gray-400"
                      >
                        {loading ? "Verifying..." : "Verify & Continue"}
                      </button>
                    </div>
                  </form>
                )
              ) : (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Email Access Route
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm text-black"
                      placeholder="name@example.com"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Security Password Token
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        maxLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm text-black pr-10"
                        placeholder="••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 text-xs font-bold"
                      >
                        {showPassword ? "🙈 Hide" : "👁️ Show"}
                      </button>
                    </div>
                    <p className="text-[10px] text-gray-400 mt-1">
                      Alphanumeric characters only, maximum 6 characters long.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 bg-blue-950 text-white font-bold text-sm rounded-xl transition shadow"
                  >
                    {loading ? "Authenticating..." : "Validate Open Session"}
                  </button>
                </form>
              )}

              {!currentUser && (
                <div className="mt-6">
                  <div className="relative mb-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-200" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-white px-3 text-gray-400 font-bold tracking-wider">
                        Or Secure Direct Connect
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={loading}
                    className="flex items-center justify-center py-2.5 px-4 border border-gray-200 rounded-xl hover:bg-gray-50 text-sm font-bold text-gray-700 w-full transition shadow-sm gap-2"
                  >
                    <span>🌐</span> {loading ? "Connecting..." : "Continue with Google"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}




// "use client";

// import React, { useState, useEffect } from "react";
// import { useRouter } from "next/navigation";
// import { signIn } from "next-auth/react";
// import { sendFormToInbox } from "@/app/_actions/email";
// import { CareersService } from "@/app/_services/careersService";

// type AuthMode = "login" | "signup";
// type UserRole = "regularUser" | "affiliate";

// const OTP_EXPIRY_SECONDS = 600; // 10 minutes
// const RESEND_COOLDOWN_SECONDS = 300; // 5 minutes

// export default function UnifiedAuthGateway() {
//   const router = useRouter();

//   // Active Session State
//   const [currentUser, setCurrentUser] = useState<any>(null);

//   // View States
//   const [mode, setMode] = useState<AuthMode>("signup");
//   const [role, setRole] = useState<UserRole>("regularUser");
//   const [signUpStep, setSignUpStep] = useState<1 | 2>(1);

//   // Form Inputs
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [fullName, setFullName] = useState("");
//   const [otpCode, setOtpCode] = useState("");

//   // OTP Timers & State
//   const [activeServerOtp, setActiveServerOtp] = useState("");
//   const [otpTimer, setOtpTimer] = useState<number>(0);
//   const [resendTimer, setResendTimer] = useState<number>(0);
//   const [isOtpExpired, setIsOtpExpired] = useState(false);

//   // UI Processing States
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   // 0. Initial Hydration & State Pre-filling
//   useEffect(() => {
//     // Check local logged in state
//     if (typeof window !== "undefined") {
//       const stored = localStorage.getItem("weren_user");
//       if (stored) {
//         try {
//           setCurrentUser(JSON.parse(stored));
//         } catch {
//           setCurrentUser(null);
//         }
//       }
//     }

//     // Auto-fill from application cache if available
//     const cachedApp = CareersService.getCachedPendingApplication();
//     if (cachedApp?.formData) {
//       if (cachedApp.formData.name) setFullName(cachedApp.formData.name);
//       if (cachedApp.formData.email) setEmail(cachedApp.formData.email);
//     }
//   }, []);

//   // OTP Expiry & Resend Countdown Effects
//   useEffect(() => {
//     let interval: NodeJS.Timeout;
//     if (otpTimer > 0) {
//       interval = setInterval(() => {
//         setOtpTimer((prev) => prev - 1);
//       }, 1000);
//     } else if (otpTimer === 0 && activeServerOtp && !isOtpExpired) {
//       setIsOtpExpired(true);
//       setResendTimer(RESEND_COOLDOWN_SECONDS); // Start 5-min cooldown
//     }
//     return () => clearInterval(interval);
//   }, [otpTimer, activeServerOtp, isOtpExpired]);

//   useEffect(() => {
//     let interval: NodeJS.Timeout;
//     if (resendTimer > 0) {
//       interval = setInterval(() => {
//         setResendTimer((prev) => prev - 1);
//       }, 1000);
//     }
//     return () => clearInterval(interval);
//   }, [resendTimer]);

//   const formatTime = (seconds: number) => {
//     const m = Math.floor(seconds / 60);
//     const s = seconds % 60;
//     return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
//   };

//   // Helper: Password format checker (Alpha-numeric, >= 6 chars)
//   const validatePassword = (pass: string): boolean => {
//     const alphaNumericRegex = /^[a-zA-Z0-9]{6,}$/;
//     return alphaNumericRegex.test(pass);
//   };

//   // 1. Step 1: Initialize Multi-Step Sign Up
//   const handleSignUpInit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
//     setError(null);

//     const secureGeneratedCode = Math.floor(100000 + Math.random() * 900000).toString();

//     try {
//       const result = await sendFormToInbox({
//         formType: "OTP",
//         senderEmail: email,
//         subject: "🔒 Identity Verification Code Secure Pulse",
//         submissionData: {
//           fullName,
//           intentRole: role,
//           generatedOtp: secureGeneratedCode,
//         },
//       });

//       if (result.success) {
//         setActiveServerOtp(secureGeneratedCode);
//         sessionStorage.setItem("pending_user_otp", secureGeneratedCode);
//         setOtpTimer(OTP_EXPIRY_SECONDS); // 10 minutes
//         setIsOtpExpired(false);
//         setSignUpStep(2);
//       } else {
//         setError(result.error || "Failed to dispatch verification email.");
//       }
//     } catch (err) {
//       setError("An operational framework error occurred trying to dispatch email.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // 2. Step 2: Verify OTP and Finalize
//   const handleOtpVerifyAndFinalize = (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
//     setError(null);

//     if (isOtpExpired) {
//       setError("Verification code has expired (10 min limit exceeded). Please request a new code.");
//       setLoading(false);
//       return;
//     }

//     if (otpCode.trim().length !== 6) {
//       setError("Verification code must be exactly 6 digits.");
//       setLoading(false);
//       return;
//     }

//     if (
//       otpCode.trim() !== activeServerOtp &&
//       otpCode.trim() !== sessionStorage.getItem("pending_user_otp")
//     ) {
//       setError("Invalid security verification parameter.");
//       setLoading(false);
//       return;
//     }

//     const userData = {
//       id: `usr_${Math.random().toString(36).substring(2, 11)}`,
//       email,
//       name: fullName,
//       role,
//       provider: "credentials",
//     };

//     localStorage.setItem("weren_user", JSON.stringify(userData));
//     localStorage.setItem("weren_profile_completed", "false");
//     setCurrentUser(userData);

//     const targetRedirect = localStorage.getItem("post_auth_redirect") || "/update-profile";
//     if (localStorage.getItem("post_auth_redirect")) {
//       localStorage.removeItem("post_auth_redirect");
//     }

//     router.push(targetRedirect);
//   };

//   // 3. Login Handler
//   const handleLoginSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
//     setError(null);

//     if (!validatePassword(password)) {
//       setError("Password must be at least 6 characters long and contain only letters and numbers.");
//       setLoading(false);
//       return;
//     }

//     const userData = {
//       id: "usr_active_credentials",
//       email,
//       name: fullName || "Returning Weren Operator",
//       role,
//       provider: "credentials",
//     };

//     localStorage.setItem("weren_user", JSON.stringify(userData));
//     localStorage.setItem("weren_profile_completed", "true");
//     setCurrentUser(userData);

//     const targetRedirect = localStorage.getItem("post_auth_redirect") || "/userDb";
//     if (localStorage.getItem("post_auth_redirect")) {
//       localStorage.removeItem("post_auth_redirect");
//     }

//     router.push(targetRedirect);
//   };

//   // 4. Logout Handler
//   const handleLogout = () => {
//     localStorage.removeItem("weren_user");
//     localStorage.removeItem("weren_profile_completed");
//     setCurrentUser(null);
//     setSignUpStep(1);
//     router.push("/");
//   };

//   // 5. Google Sign In
//   const handleGoogleSignIn = async (e: React.MouseEvent) => {
//     e.preventDefault();
//     e.stopPropagation();
//     setLoading(true);

//     localStorage.setItem("weren_pending_role", role);

//     const targetRedirect = localStorage.getItem("post_auth_redirect") || "/update-profile";
//     if (localStorage.getItem("post_auth_redirect")) {
//       localStorage.removeItem("post_auth_redirect");
//     }

//     await signIn("google", { redirectTo: targetRedirect });
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-6 lg:px-8">
//       <div className="sm:mx-auto w-full sm:max-w-md text-center">
//         <h2 className="text-3xl font-black text-blue-950 tracking-tight">WEREN CARE SECURITY HUB</h2>

//         {/* Dynamic Mode Switcher or Logged In Navigation */}
//         {!currentUser ? (
//           <div className="mt-4 inline-flex p-1 bg-gray-200 rounded-xl border border-gray-300">
//             <button
//               type="button"
//               onClick={() => {
//                 setMode("signup");
//                 setSignUpStep(1);
//                 setError(null);
//               }}
//               className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
//                 mode === "signup" ? "bg-blue-950 text-white shadow" : "text-gray-600"
//               }`}
//             >
//               Multi-Step Signup
//             </button>
//             <button
//               type="button"
//               onClick={() => {
//                 setMode("login");
//                 setError(null);
//               }}
//               className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
//                 mode === "login" ? "bg-blue-950 text-white shadow" : "text-gray-600"
//               }`}
//             >
//               1-Step Login
//             </button>
//           </div>
//         ) : (
//           <div className="mt-4 flex justify-center gap-3">
//             <button
//               onClick={() => router.push("/blog")}
//               className="px-4 py-2 bg-blue-900 text-white text-xs font-bold rounded-xl shadow hover:bg-blue-800 transition"
//             >
//               📰 Visit Blog
//             </button>
//             <button
//               onClick={handleLogout}
//               className="px-4 py-2 bg-rose-600 text-white text-xs font-bold rounded-xl shadow hover:bg-rose-700 transition"
//             >
//               🚪 Logout
//             </button>
//           </div>
//         )}
//       </div>

//       <div className="mt-8 sm:mx-auto w-full sm:max-w-md">
//         <div className="bg-white py-8 px-4 shadow sm:rounded-2xl sm:px-10 border border-gray-100">
//           {currentUser ? (
//             <div className="text-center space-y-4">
//               <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-900">
//                 <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">Active Identity Session</p>
//                 <p className="text-lg font-black mt-1">{currentUser.name || currentUser.email}</p>
//                 <p className="text-xs text-emerald-700 mt-0.5">{currentUser.email}</p>
//               </div>
//               <p className="text-xs text-gray-500">
//                 You are currently authenticated in the system node. Use the buttons above to navigate to the blog or log out.
//               </p>
//             </div>
//           ) : (
//             <>
//               <div className="mb-6">
//                 <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 text-center">
//                   Select Account Ecosystem Node
//                 </label>
//                 <div className="grid grid-cols-2 gap-3">
//                   <button
//                     type="button"
//                     onClick={() => setRole("regularUser")}
//                     className={`p-3 rounded-xl border text-center transition ${
//                       role === "regularUser"
//                         ? "border-blue-900 bg-blue-50/50 text-blue-950 font-bold"
//                         : "border-gray-200 text-gray-500 text-sm"
//                     }`}
//                   >
//                     👤 Regular User
//                   </button>
//                   <button
//                     type="button"
//                     onClick={() => setRole("affiliate")}
//                     className={`p-3 rounded-xl border text-center transition ${
//                       role === "affiliate"
//                         ? "border-blue-900 bg-blue-50/50 text-blue-950 font-bold"
//                         : "border-gray-200 text-gray-500 text-sm"
//                     }`}
//                   >
//                     🤝 Affiliate Node
//                   </button>
//                 </div>
//               </div>

//               {error && (
//                 <div className="mb-4 p-3 rounded-xl text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
//                   {error}
//                 </div>
//               )}

//               {mode === "signup" ? (
//                 signUpStep === 1 ? (
//                   <form onSubmit={handleSignUpInit} className="space-y-4">
//                     <div>
//                       <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
//                         Full Legal Name
//                       </label>
//                       <input
//                         type="text"
//                         required
//                         value={fullName}
//                         onChange={(e) => setFullName(e.target.value)}
//                         className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm text-black"
//                         placeholder="Enoch Jason"
//                       />
//                     </div>
//                     <div>
//                       <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
//                         Email Vector
//                       </label>
//                       <input
//                         type="email"
//                         required
//                         value={email}
//                         onChange={(e) => setEmail(e.target.value)}
//                         className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm text-black"
//                         placeholder="name@example.com"
//                       />
//                     </div>
//                     <button
//                       type="submit"
//                       disabled={loading}
//                       className="w-full py-2.5 bg-blue-900 text-white font-bold text-sm rounded-xl transition shadow"
//                     >
//                       {loading ? "Routing Code Dispatch..." : "Generate Verification Code"}
//                     </button>
//                   </form>
//                 ) : (
//                   <form onSubmit={handleOtpVerifyAndFinalize} className="space-y-4">
//                     <div className="p-3 bg-blue-50 text-blue-950 rounded-xl text-xs font-medium border border-blue-100 space-y-1">
//                       <p>
//                         A unique verification code was dispatched to <b className="font-mono">{email}</b>.
//                       </p>
//                       <div className="flex items-center justify-between text-[11px] pt-1">
//                         <span>
//                           Validity:{" "}
//                           <b className={isOtpExpired ? "text-red-600" : "text-amber-600"}>
//                             {isOtpExpired ? "EXPIRED" : formatTime(otpTimer)}
//                           </b>
//                         </span>
//                         {isOtpExpired && resendTimer > 0 && (
//                           <span className="text-gray-500">Resend in: {formatTime(resendTimer)}</span>
//                         )}
//                       </div>
//                     </div>

//                     <div>
//                       <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
//                         Input 6-Digit Access Pass
//                       </label>
//                       <input
//                         type="text"
//                         maxLength={6}
//                         required
//                         disabled={isOtpExpired}
//                         value={otpCode}
//                         onChange={(e) => setOtpCode(e.target.value)}
//                         className="w-full text-center tracking-widest font-mono font-bold text-lg px-4 py-2 border border-gray-300 rounded-lg text-black disabled:bg-gray-100"
//                         placeholder="000000"
//                       />
//                     </div>

//                     <div className="grid grid-cols-2 gap-2">
//                       <button
//                         type="button"
//                         disabled={isOtpExpired && resendTimer > 0}
//                         onClick={handleSignUpInit}
//                         className="py-2 bg-gray-100 text-gray-700 font-bold text-xs rounded-xl hover:bg-gray-200 disabled:opacity-50"
//                       >
//                         {isOtpExpired ? (resendTimer > 0 ? "Resend Blocked" : "Request New OTP") : "Resend Code"}
//                       </button>

//                       <button
//                         type="submit"
//                         disabled={loading || isOtpExpired}
//                         className="py-2 bg-green-600 text-white font-bold text-xs rounded-xl hover:bg-green-700 disabled:bg-gray-400"
//                       >
//                         {loading ? "Verifying..." : "Verify & Continue"}
//                       </button>
//                     </div>
//                   </form>
//                 )
//               ) : (
//                 <form onSubmit={handleLoginSubmit} className="space-y-4">
//                   <div>
//                     <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
//                       Email Access Route
//                     </label>
//                     <input
//                       type="email"
//                       required
//                       value={email}
//                       onChange={(e) => setEmail(e.target.value)}
//                       className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm text-black"
//                       placeholder="name@example.com"
//                     />
//                   </div>

//                   <div>
//                     <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">
//                       Security Password Token
//                     </label>
//                     <div className="relative">
//                       <input
//                         type={showPassword ? "text" : "password"}
//                         required
//                         value={password}
//                         onChange={(e) => setPassword(e.target.value)}
//                         className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm text-black pr-10"
//                         placeholder="••••••••"
//                       />
//                       <button
//                         type="button"
//                         onClick={() => setShowPassword(!showPassword)}
//                         className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 text-xs font-bold"
//                       >
//                         {showPassword ? "🙈 Hide" : "👁️ Show"}
//                       </button>
//                     </div>
//                     <p className="text-[10px] text-gray-400 mt-1">
//                       Must be at least 6 characters (letters and numbers only).
//                     </p>
//                   </div>

//                   <button
//                     type="submit"
//                     disabled={loading}
//                     className="w-full py-2.5 bg-blue-950 text-white font-bold text-sm rounded-xl transition shadow"
//                   >
//                     {loading ? "Authenticating..." : "Validate Open Session"}
//                   </button>
//                 </form>
//               )}

//               {!currentUser && (
//                 <div className="mt-6">
//                   <div className="relative mb-6">
//                     <div className="absolute inset-0 flex items-center">
//                       <div className="w-full border-t border-gray-200" />
//                     </div>
//                     <div className="relative flex justify-center text-xs uppercase">
//                       <span className="bg-white px-3 text-gray-400 font-bold tracking-wider">
//                         Or Secure Direct Connect
//                       </span>
//                     </div>
//                   </div>

//                   <button
//                     type="button"
//                     onClick={handleGoogleSignIn}
//                     disabled={loading}
//                     className="flex items-center justify-center py-2.5 px-4 border border-gray-200 rounded-xl hover:bg-gray-50 text-sm font-bold text-gray-700 w-full transition shadow-sm gap-2"
//                   >
//                     <span>🌐</span> {loading ? "Connecting..." : "Continue with Google"}
//                   </button>
//                 </div>
//               )}
//             </>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }


// "use client";

// import React, { useState } from "react";
// import { useRouter } from "next/navigation";
// import { signIn } from "next-auth/react";
// import { sendFormToInbox } from "@/app/_actions/email";

// type AuthMode = "login" | "signup";
// type UserRole = "regularUser" | "affiliate";

// export default function UnifiedAuthGateway() {
//   const router = useRouter();

//   // View States
//   const [mode, setMode] = useState<AuthMode>("signup");
//   const [role, setRole] = useState<UserRole>("regularUser");
//   const [signUpStep, setSignUpStep] = useState<1 | 2>(1);

//   // Form Inputs
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [fullName, setFullName] = useState("");
//   const [otpCode, setOtpCode] = useState("");

//   // Sent OTP verification cache
//   const [activeServerOtp, setActiveServerOtp] = useState("");

//   // UI Processing States
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   // 1. Step 1: Initialize Multi-Step Sign Up (Sends OTP to User + Admin Copy)
//   const handleSignUpInit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
//     setError(null);

//     const secureGeneratedCode = Math.floor(100000 + Math.random() * 900000).toString();

//     try {
//       // Dispatches OTP to user AND copy to Admin without database writes
//       const result = await sendFormToInbox({
//         formType: "OTP",
//         senderEmail: email,
//         subject: "🔒 Identity Verification Code Secure Pulse",
//         submissionData: { 
//           fullName, 
//           intentRole: role,
//           generatedOtp: secureGeneratedCode
//         }
//       });

//       if (result.success) {
//         setActiveServerOtp(secureGeneratedCode);
//         sessionStorage.setItem("pending_user_otp", secureGeneratedCode);
//         setSignUpStep(2);
//       } else {
//         setError(result.error || "Failed to dispatch verification email.");
//       }
//     } catch (err) {
//       setError("An operational framework error occurred trying to dispatch email.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // 2. Step 2: Verify OTP and Create Pure Local Session (No Database)
//   const handleOtpVerifyAndFinalize = (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);

//     if (otpCode.trim().length !== 6) {
//       setError("Verification code must be exactly 6 digits.");
//       setLoading(false);
//       return;
//     }

//     if (otpCode.trim() !== activeServerOtp && otpCode.trim() !== sessionStorage.getItem("pending_user_otp")) {
//       setError("Invalid security verification parameter.");
//       setLoading(false);
//       return;
//     }

//     const userData = {
//       id: `usr_${Math.random().toString(36).substring(2, 11)}`,
//       email,
//       name: fullName,
//       role,
//       provider: "credentials"
//     };

//     localStorage.setItem("weren_user", JSON.stringify(userData));
//     localStorage.setItem("weren_profile_completed", "false");

//     // Check if user came from submitting an application
//     const targetRedirect = localStorage.getItem("post_auth_redirect") || "/update-profile";
//     if (localStorage.getItem("post_auth_redirect")) {
//       localStorage.removeItem("post_auth_redirect");
//     }

//     router.push(targetRedirect);
//   };

//   // 3. Clean 1-Step Login Handler for Existing Users
//   const handleLoginSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
//     setError(null);

//     if (password !== "password123") {
//       setError("Invalid credential configurations. Use secret token 'password123'.");
//       setLoading(false);
//       return;
//     }

//     const userData = {
//       id: "usr_active_credentials",
//       email,
//       name: fullName || "Returning Weren Operator",
//       role,
//       provider: "credentials"
//     };

//     localStorage.setItem("weren_user", JSON.stringify(userData));
//     localStorage.setItem("weren_profile_completed", "true");

//     const targetRedirect = localStorage.getItem("post_auth_redirect") || "/userDb";
//     if (localStorage.getItem("post_auth_redirect")) {
//       localStorage.removeItem("post_auth_redirect");
//     }

//     router.push(targetRedirect);
//   };

//   // 4. Native Auth.js Google Handler
//   const handleGoogleSignIn = async (e: React.MouseEvent) => {
//     e.preventDefault();
//     e.stopPropagation();
//     setLoading(true);
    
//     localStorage.setItem("weren_pending_role", role);
    
//     const targetRedirect = localStorage.getItem("post_auth_redirect") || "/update-profile";
//     if (localStorage.getItem("post_auth_redirect")) {
//       localStorage.removeItem("post_auth_redirect");
//     }

//     await signIn("google", { redirectTo: targetRedirect });
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-6 lg:px-8">
//       <div className="sm:mx-auto w-full sm:max-w-md text-center">
//         <h2 className="text-3xl font-black text-blue-950 tracking-tight">WEREN CARE SECURITY HUB</h2>
        
//         <div className="mt-4 inline-flex p-1 bg-gray-200 rounded-xl border border-gray-300">
//           <button 
//             type="button"
//             onClick={() => { setMode("signup"); setSignUpStep(1); setError(null); }} 
//             className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${mode === "signup" ? "bg-blue-950 text-white shadow" : "text-gray-600"}`}
//           >
//             Multi-Step Signup
//           </button>
//           <button 
//             type="button"
//             onClick={() => { setMode("login"); setError(null); }} 
//             className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${mode === "login" ? "bg-blue-950 text-white shadow" : "text-gray-600"}`}
//           >
//             1-Step Login
//           </button>
//         </div>
//       </div>

//       <div className="mt-8 sm:mx-auto w-full sm:max-w-md">
//         <div className="bg-white py-8 px-4 shadow sm:rounded-2xl sm:px-10 border border-gray-100">
          
//           <div className="mb-6">
//             <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 text-center">Select Account Ecosystem Node</label>
//             <div className="grid grid-cols-2 gap-3">
//               <button
//                 type="button"
//                 onClick={() => setRole("regularUser")}
//                 className={`p-3 rounded-xl border text-center transition ${role === "regularUser" ? "border-blue-900 bg-blue-50/50 text-blue-950 font-bold" : "border-gray-200 text-gray-500 text-sm"}`}
//               >
//                 👤 Regular User
//               </button>
//               <button
//                 type="button"
//                 onClick={() => setRole("affiliate")}
//                 className={`p-3 rounded-xl border text-center transition ${role === "affiliate" ? "border-blue-900 bg-blue-50/50 text-blue-950 font-bold" : "border-gray-200 text-gray-500 text-sm"}`}
//               >
//                 🤝 Affiliate Node
//               </button>
//             </div>
//           </div>

//           {error && <div className="mb-4 p-3 rounded-xl text-xs font-semibold bg-red-50 text-red-700 border border-red-200">{error}</div>}

//           {mode === "signup" ? (
//             signUpStep === 1 ? (
//               <form onSubmit={handleSignUpInit} className="space-y-4">
//                 <div>
//                   <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Full Legal Name</label>
//                   <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm text-black" placeholder="Enoch Jason" />
//                 </div>
//                 <div>
//                   <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Email Vector</label>
//                   <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm text-black" placeholder="name@example.com" />
//                 </div>
//                 <button type="submit" disabled={loading} className="w-full py-2.5 bg-blue-900 text-white font-bold text-sm rounded-xl transition shadow">
//                   {loading ? "Routing Code Dispatch..." : "Generate Verification Code"}
//                 </button>
//               </form>
//             ) : (
//               <form onSubmit={handleOtpVerifyAndFinalize} className="space-y-4">
//                 <div className="p-3 bg-blue-50 text-blue-950 rounded-xl text-xs font-medium border border-blue-100">
//                   A unique security verification parameter code package has been dispatched directly to <b className="font-mono">{email}</b>.
//                 </div>
//                 <div>
//                   <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Input 6-Digit Access Pass</label>
//                   <input type="text" maxLength={6} required value={otpCode} onChange={(e) => setOtpCode(e.target.value)} className="w-full text-center tracking-widest font-mono font-bold text-lg px-4 py-2 border border-gray-300 rounded-lg text-black" placeholder="000000" />
//                 </div>
//                 <div className="grid grid-cols-2 gap-2">
//                   <button type="button" onClick={() => setSignUpStep(1)} className="py-2 bg-gray-100 text-gray-700 font-bold text-xs rounded-xl hover:bg-gray-200">Modify Email</button>
//                   <button type="submit" disabled={loading} className="py-2 bg-green-600 text-white font-bold text-xs rounded-xl hover:bg-green-700">
//                     {loading ? "Verifying..." : "Verify & Continue"}
//                   </button>
//                 </div>
//               </form>
//             )
//           ) : (
//             <form onSubmit={handleLoginSubmit} className="space-y-4">
//               <div>
//                 <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Email Access Route</label>
//                 <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm text-black" placeholder="name@example.com" />
//               </div>
//               <div>
//                 <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Security Password Token</label>
//                 <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm text-black" placeholder="••••••••" />
//               </div>
//               <button type="submit" disabled={loading} className="w-full py-2.5 bg-blue-950 text-white font-bold text-sm rounded-xl transition shadow">
//                 {loading ? "Authenticating..." : "Validate Open Session"}
//               </button>
//             </form>
//           )}

//           <div className="mt-6">
//             <div className="relative mb-6">
//               <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
//               <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-3 text-gray-400 font-bold tracking-wider">Or Secure Direct Connect</span></div>
//             </div>

//             <button 
//               type="button" 
//               onClick={handleGoogleSignIn} 
//               disabled={loading}
//               className="flex items-center justify-center py-2.5 px-4 border border-gray-200 rounded-xl hover:bg-gray-50 text-sm font-bold text-gray-700 w-full transition shadow-sm gap-2"
//             >
//               <span>🌐</span> {loading ? "Connecting..." : "Continue with Google"}
//             </button>
//           </div>

//         </div>
//       </div>
//     </div>
//   );
// }


// "use client";

// import React, { useState, useEffect } from "react";
// import { useRouter } from "next/navigation";
// import { signIn } from "next-auth/react";
// import { sendFormToInbox } from "@/app/_actions/email";

// type AuthMode = "login" | "signup";
// type UserRole = "regularUser" | "affiliate";

// export default function UnifiedAuthGateway() {
//   const router = useRouter();

//   // View States
//   const [mode, setMode] = useState<AuthMode>("signup");
//   const [role, setRole] = useState<UserRole>("regularUser");
//   const [signUpStep, setSignUpStep] = useState<1 | 2>(1);

//   // Form Inputs
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [fullName, setFullName] = useState("");
//   const [otpCode, setOtpCode] = useState("");

//   // Sent OTP verification cache
//   const [activeServerOtp, setActiveServerOtp] = useState("");

//   // UI Processing States
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   // 1. Step 1: Initialize Multi-Step Sign Up (Triggers OTP Email)
//   const handleSignUpInit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
//     setError(null);

//     const secureGeneratedCode = Math.floor(100000 + Math.random() * 900000).toString();
//     // Store in sessionStorage or state (No DB)
//   // sessionStorage.setItem("pending_otp", secureGeneratedCode);

//     try {
//       const result = await sendFormToInbox({
//         formType: "OTP",
//         senderEmail: email,
//         subject: "🔒 Identity Verification Code Secure Pulse",
//         submissionData: { 
//           fullName, 
//           intentRole: role,
//           generatedOtp: secureGeneratedCode
//         }
//       });

//       if (result.success) {
//         setActiveServerOtp(secureGeneratedCode);
//         setSignUpStep(2);
//       } else {
//         setError(result.error || "Failed to dispatch verification transmission email.");
//       }
//     } catch (err) {
//       setError("An operational framework error occurred trying to dispatch email.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // 2. Step 2: Verify OTP and Create Client Session
//   const handleOtpVerifyAndFinalize = (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);

//     if (otpCode.trim().length !== 6) {
//       setError("Verification strings must be exactly 6 digits.");
//       setLoading(false);
//       return;
//     }

//     if (otpCode.trim() !== activeServerOtp) {
//       setError("Invalid security verification parameter.");
//       setLoading(false);
//       return;
//     }

//     const userData = {
//       id: `usr_${Math.random().toString(36).substring(2, 11)}`,
//       email,
//       name: fullName,
//       role,
//       provider: "credentials"
//     };

//     localStorage.setItem("weren_user", JSON.stringify(userData));
//     localStorage.setItem("weren_profile_completed", "false");

//     router.push("/update-profile");
//   };

//   // 3. Clean 1-Step Login Handler for Existing Users with Redirect Check
//   const handleLoginSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
//     setError(null);

//     if (password !== "password123") {
//       setError("Invalid credential configurations. Use secret token 'password123'.");
//       setLoading(false);
//       return;
//     }

//     const userData = {
//       id: "usr_active_credentials",
//       email,
//       name: "Returning Weren Operator",
//       role,
//       provider: "credentials"
//     };

//     localStorage.setItem("weren_user", JSON.stringify(userData));
//     localStorage.setItem("weren_profile_completed", "true");

//     // Dynamic, lightweight client-side redirection checks
//     const targetRedirect = localStorage.getItem("post_auth_redirect");
//     if (targetRedirect) {
//       localStorage.removeItem("post_auth_redirect");
//       router.push(targetRedirect);
//     } else {
//       router.push("/userDb");
//     }
//   };

//   // 4. Native Auth.js Google Handler (Handles dynamic redirect fallback routing)
//   const handleGoogleSignIn = async (e: React.MouseEvent) => {
//     e.preventDefault();
//     e.stopPropagation();
//     setLoading(true);
    
//     localStorage.setItem("weren_pending_role", role);
    
//     // Check if there's a cached landing page intent, otherwise default to userDb
//     const targetRedirect = localStorage.getItem("post_auth_redirect") || "/update-profile";
//     if (localStorage.getItem("post_auth_redirect")) {
//       localStorage.removeItem("post_auth_redirect");
//     }

//     await signIn("google", { redirectTo: targetRedirect });
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-6 lg:px-8">
//       <div className="sm:mx-auto w-full sm:max-w-md text-center">
//         <h2 className="text-3xl font-black text-blue-950 tracking-tight">WEREN CARE SECURITY HUB</h2>
        
//         <div className="mt-4 inline-flex p-1 bg-gray-200 rounded-xl border border-gray-300">
//           <button 
//             type="button"
//             onClick={() => { setMode("signup"); setSignUpStep(1); setError(null); }} 
//             className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${mode === "signup" ? "bg-blue-950 text-white shadow" : "text-gray-600"}`}
//           >
//             Multi-Step Signup
//           </button>
//           <button 
//             type="button"
//             onClick={() => { setMode("login"); setError(null); }} 
//             className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${mode === "login" ? "bg-blue-950 text-white shadow" : "text-gray-600"}`}
//           >
//             1-Step Login
//           </button>
//         </div>
//       </div>

//       <div className="mt-8 sm:mx-auto w-full sm:max-w-md">
//         <div className="bg-white py-8 px-4 shadow sm:rounded-2xl sm:px-10 border border-gray-100">
          
//           <div className="mb-6">
//             <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 text-center">Select Account Ecosystem Node</label>
//             <div className="grid grid-cols-2 gap-3">
//               <button
//                 type="button"
//                 onClick={() => setRole("regularUser")}
//                 className={`p-3 rounded-xl border text-center transition ${role === "regularUser" ? "border-blue-900 bg-blue-50/50 text-blue-950 font-bold" : "border-gray-200 text-gray-500 text-sm"}`}
//               >
//                 👤 Regular User
//               </button>
//               <button
//                 type="button"
//                 onClick={() => setRole("affiliate")}
//                 className={`p-3 rounded-xl border text-center transition ${role === "affiliate" ? "border-blue-900 bg-blue-50/50 text-blue-950 font-bold" : "border-gray-200 text-gray-500 text-sm"}`}
//               >
//                 🤝 Affiliate Node
//               </button>
//             </div>
//           </div>

//           {error && <div className="mb-4 p-3 rounded-xl text-xs font-semibold bg-red-50 text-red-700 border border-red-200">{error}</div>}

//           {mode === "signup" ? (
//             signUpStep === 1 ? (
//               <form onSubmit={handleSignUpInit} className="space-y-4">
//                 <div>
//                   <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Full Legal Name</label>
//                   <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm" placeholder="Enoch Jason" />
//                 </div>
//                 <div>
//                   <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Email Vector</label>
//                   <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm" placeholder="name@example.com" />
//                 </div>
//                 <button type="submit" disabled={loading} className="w-full py-2.5 bg-blue-900 text-white font-bold text-sm rounded-xl transition shadow">
//                   {loading ? "Routing Code Dispatch..." : "Generate Verification Code"}
//                 </button>
//               </form>
//             ) : (
//               <form onSubmit={handleOtpVerifyAndFinalize} className="space-y-4">
//                 <div className="p-3 bg-blue-50 text-blue-950 rounded-xl text-xs font-medium border border-blue-100">
//                   A unique security verification parameter code package has been dispatched directly to <b className="font-mono">{email}</b>.
//                 </div>
//                 <div>
//                   <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Input 6-Digit Access Pass</label>
//                   <input type="text" maxLength={6} required value={otpCode} onChange={(e) => setOtpCode(e.target.value)} className="w-full text-center tracking-widest font-mono font-bold text-lg px-4 py-2 border border-gray-300 rounded-lg" placeholder="000000" />
//                 </div>
//                 <div className="grid grid-cols-2 gap-2">
//                   <button type="button" onClick={() => setSignUpStep(1)} className="py-2 bg-gray-100 text-gray-700 font-bold text-xs rounded-xl hover:bg-gray-200">Modify Email</button>
//                   <button type="submit" disabled={loading} className="py-2 bg-green-600 text-white font-bold text-xs rounded-xl hover:bg-green-700">
//                     {loading ? "Verifying..." : "Verify & Continue"}
//                   </button>
//                 </div>
//               </form>
//             )
//           ) : (
//             <form onSubmit={handleLoginSubmit} className="space-y-4">
//               <div>
//                 <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Email Access Route</label>
//                 <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm" placeholder="name@example.com" />
//               </div>
//               <div>
//                 <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Security Password Token</label>
//                 <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm" placeholder="••••••••" />
//               </div>
//               <button type="submit" disabled={loading} className="w-full py-2.5 bg-blue-950 text-white font-bold text-sm rounded-xl transition shadow">
//                 {loading ? "Authenticating..." : "Validate Open Session"}
//               </button>
//             </form>
//           )}

//           <div className="mt-6">
//             <div className="relative mb-6">
//               <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
//               <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-3 text-gray-400 font-bold tracking-wider">Or Secure Direct Connect</span></div>
//             </div>

//             <button 
//               type="button" 
//               onClick={handleGoogleSignIn} 
//               disabled={loading}
//               className="flex items-center justify-center py-2.5 px-4 border border-gray-200 rounded-xl hover:bg-gray-50 text-sm font-bold text-gray-700 w-full transition shadow-sm gap-2"
//             >
//               <span>🌐</span> {loading ? "Connecting..." : "Continue with Google"}
//             </button>
//           </div>

//         </div>
//       </div>
//     </div>
//   );
// }
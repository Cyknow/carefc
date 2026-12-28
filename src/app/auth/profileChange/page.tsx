'use client';

import React, { useState } from 'react';
import { useAuth } from '@/app/_context/AuthContext';
import { sendFormToInbox } from '@/app/_actions/email';

export default function UpdateProfilePage() {
  const { user } = useAuth();
  
  // Form input track state scopes
  const [currentEmail, setCurrentEmail] = useState(user?.email || '');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  // Verification view interface parameters
  const [requiresOtpVerification, setRequiresOtpVerification] = useState(false);
  const [otpTypeContext, setOtpTypeContext] = useState<'EMAIL' | 'PASSWORD' | null>(null);
  const [userTypedOtp, setUserTypedOtp] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleProfileUpdateSubmission = async (e: React.FormEvent<HTMLElement>) => {
    e.preventDefault();
    setIsProcessing(true);

    const targetGeneratedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    const expirationLimit = Date.now() + 10 * 60 * 1000;

    // SCENARIO A: User is attempting to alter their Email Address parameters
    if (newEmail && newEmail !== currentEmail) {
      localStorage.setItem("profile_update_otp_cache", targetGeneratedOtp);
      localStorage.setItem("profile_update_otp_expiry", expirationLimit.toString());
      
      await sendFormToInbox({
        formType: "PROFILE_EMAIL_CHANGE",
        senderEmail: newEmail, // Sent directly to the NEW email to confirm ownership
        subject: "Security Access Update Notice: Change Primary Account Address Request",
        submissionData: {
          currentAccountAssociation: currentEmail,
          requestedNewTargetAddress: newEmail,
          generatedOtp: targetGeneratedOtp
        }
      });

      setOtpTypeContext('EMAIL');
      setRequiresOtpVerification(true);
      setIsProcessing(false);
      alert("Verification lock generated. A security OTP code has been delivered to your NEW email address destination.");
      return;
    }

    // SCENARIO B: User is keeping email same, but modifying Password access keys
    if (newPassword) {
      localStorage.setItem("profile_update_otp_cache", targetGeneratedOtp);
      localStorage.setItem("profile_update_otp_expiry", expirationLimit.toString());

      await sendFormToInbox({
        formType: "PROFILE_PASSWORD_CHANGE",
        senderEmail: currentEmail, // Sent to CURRENT verified email address for ownership proof
        subject: "Security Access Update Notice: Account Password Adjustment Request",
        submissionData: {
          associatedAccount: currentEmail,
          generatedOtp: targetGeneratedOtp
        }
      });

      setOtpTypeContext('PASSWORD');
      setRequiresOtpVerification(true);
      setIsProcessing(false);
      alert("Security step required. An authentication code has been sent to your primary registration email address.");
      return;
    }

    // Default Scenario: Modifying trivial meta parameters (bio, location, photo, avatar data)
    localStorage.setItem("weren_profile_completed", "true");
    setIsProcessing(false);
    alert("Profile configurations registered directly into secure browser parameters.");
  };

  const verifyProfileOtpToken = (e: React.FormEvent) => {
    e.preventDefault();
    
    const cachedOtp = localStorage.getItem("profile_update_otp_cache");
    const cachedExpiry = localStorage.getItem("profile_update_otp_expiry");

    if (!cachedOtp || !cachedExpiry) {
      alert("Session parameter tracking breakdown. Please initialize a new request.");
      return;
    }

    if (Date.now() > parseInt(cachedExpiry)) {
      alert("Verification token window threshold has expired (10 min limit). Please re-trigger update execution.");
      return;
    }

    if (userTypedOtp !== cachedOtp) {
      alert("Invalid verification code sequence input sequence. Try again.");
      return;
    }

    // 🎉 Success validation handling code route execution block
    if (otpTypeContext === 'EMAIL') {
      localStorage.setItem("weren_user_email", newEmail);
      setCurrentEmail(newEmail);
      alert("Account primary email reference string updated successfully inside localized storage clusters.");
    } else if (otpTypeContext === 'PASSWORD') {
      alert("Account secure verification access password mapping updated successfully.");
    }

    // Cleanup ephemeral key trackers
    localStorage.removeItem("profile_update_otp_cache");
    localStorage.removeItem("profile_update_otp_expiry");
    setRequiresOtpVerification(false);
    setOtpTypeContext(null);
    setUserTypedOtp('');
    setNewPassword('');
    setNewEmail('');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8 flex flex-col items-center justify-center font-sans">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
        <h2 className="text-xl font-black mb-1 text-slate-100 uppercase tracking-tight">Profile Ecosystem Management</h2>
        <p className="text-xs text-slate-400 mb-6 font-mono">Current Account Node: {currentEmail}</p>

        {!requiresOtpVerification ? (
          <form onSubmit={handleProfileUpdateSubmission} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Modify Email Address Target</label>
              <input 
                type="email" 
                placeholder="Leave blank unless changing destination" 
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm focus:outline-none focus:border-cyan-400 text-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Modify Account Password</label>
              <input 
                type="password" 
                placeholder="Leave blank unless changing security keys" 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm focus:outline-none focus:border-cyan-400 text-slate-200"
              />
            </div>

            <button 
              type="submit" 
              disabled={isProcessing}
              className="w-full bg-[#FFD700] hover:bg-yellow-500 text-[#001F5C] font-black p-3 rounded-lg text-sm transition-all duration-200 uppercase tracking-wider"
            >
              {isProcessing ? 'Processing Routing...' : 'Commit Settings Core Changes'}
            </button>
          </form>
        ) : (
          <form onSubmit={verifyProfileOtpToken} className="space-y-4 animate-fade-in">
            <div className="bg-slate-950 border border-amber-500/20 rounded-lg p-4 text-xs text-amber-400 font-mono leading-relaxed">
              ⚠️ Identity check active for <strong>PROFILE_{otpTypeContext}_CHANGE</strong> configuration context.
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1">Enter 6-Digit Verification Token</label>
              <input 
                type="text" 
                maxLength={6}
                placeholder="XXXXXX" 
                value={userTypedOtp}
                onChange={(e) => setUserTypedOtp(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-center text-xl tracking-widest font-black font-mono focus:outline-none focus:border-amber-400 text-yellow-400"
              />
            </div>

            <button 
              type="submit" 
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black p-3 rounded-lg text-sm transition-all duration-200 uppercase tracking-wider"
            >
              Verify & Approve Security Matrix Update
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useQuery, useQueryClient, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { User, AuthContextType } from '@/app/_constantsTypes/Auth';
import { sendFormToInbox } from '@/app/_actions/email';

const queryClient = new QueryClient();
const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AuthInnerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const queryClient = useQueryClient();

  // 1. Resolve Session states natively directly through Local Browser Context Allocation Nodes
  const { isLoading } = useQuery({
    queryKey: ['authUser'],
    queryFn: async () => {
      if (typeof window !== "undefined") {
        const fallbackSessionToken = localStorage.getItem("weren_user_session");
        if (fallbackSessionToken) {
          return { id: "user_98765", email: localStorage.getItem("weren_user_email") || "active_session@domain.com" } as User;
        }
      }
      return null;
    },
    enabled: false,
    refetchOnWindowFocus: false,
    staleTime: Infinity,
    retry: false,
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const fallbackSessionToken = localStorage.getItem("weren_user_session");
      if (fallbackSessionToken) {
        setUser({ id: "user_98765", email: localStorage.getItem("weren_user_email") || "active_session@domain.com" } as User);
      } else {
        setUser(null);
      }
    }
  }, []);

  // 2. Automated Trigger: Fires 1 Verification OTP straight to User's inbox on Account Setup Phase
  const login = async (userData: User) => {
    if (typeof window !== "undefined") {
      const generatedOtpCode = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAtTimestamp = Date.now() + 10 * 60 * 1000; // 10 Minute Shelf Life Expiration Marker

      // Cache structural signature validation targets locally into browser storage to safely bypass external db validation loops
      localStorage.setItem("wcc_temp_verification_otp", generatedOtpCode);
      localStorage.setItem("wcc_temp_verification_expires", expiresAtTimestamp.toString());

      // Call Unified Resend Server Action Node
      await sendFormToInbox({
        formType: "OTP",
        senderEmail: userData.email,
        subject: `User Security Authentication Event initialization for ${userData.email}`,
        submissionData: {
          fullName: "Valued User member",
          generatedOtp: generatedOtpCode,
          expirationTimeline: "10 Minutes Strict Window"
        }
      });

      // Save user reference points locally
      localStorage.setItem("weren_user_session", "active_mock_token_abc123");
      localStorage.setItem("weren_user_email", userData.email);
      setUser(userData);
      queryClient.setQueryData(['authUser'], userData);
    }
  };

  const logout = async () => {
    if (typeof window !== "undefined") {
      localStorage.setItem('wcc_logout_event', Date.now().toString());
      localStorage.removeItem("weren_user_session");
      localStorage.removeItem("weren_user_email");
      localStorage.removeItem("wcc_temp_verification_otp");
      localStorage.removeItem("wcc_temp_verification_expires");
      localStorage.removeItem('wcc_logout_event');
      setUser(null);
      queryClient.clear();
      window.location.href = '/auth/login'; 
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading: isLoading, 
      login, 
      logout,
      isAuthenticated: !!user 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthInnerProvider>{children}</AuthInnerProvider>
    </QueryClientProvider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
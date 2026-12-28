export type AuthMode = "login" | "signup";
export type UserRole = "regularUser" | "affiliate" | "admin" | "seniorAdmin";

export interface AffiliateProfile {
  code: string;                 // e.g., "Ada-20"
  commissionRateBps: number;    // basis points, e.g. 1000 = 10%
  status: "pending" | "active" | "suspended";
  payoutEmail?: string;
  aabalanceCents: number;         // store money in minor units
  lifetimeEarningsCents: number;
  payoutMethod?: "bank" | "paypal" | "stripe";
  joinedAt: string;

}

export interface Product {
  id: string;
  slug: string;
  title: string;
  priceCents: number;
  currency: "USD" | "NGN" | "EUR";
  imageUrl: string;
  affiliateEligible: boolean;
  customCommissionRateBps?: number;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface Attribution {
  referralCode: string | null;
  capturedAt: string;           // ISO timestamp
  source: "query" | "cookie" | "manual";
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  provider: "credentials" | "google";
  avatarUrl?: string;
  phone?: string;
  location?: string;
  bio?: string;
  linkedinUrl?: string;
  fbUrl?: string;
  tiktokUrl?: string;
  youtubeUrl?: string;
  igUrl?: string;
  skills?: string;
  totalDonated?: number;
  affiliate?: AffiliateProfile; // Replaces ambiguous isAffiliate boolean
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (userData: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  provider: "credentials" | "google";
}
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

// export type UserRole = 'regularUser' | 'admin' | 'seniorAdmin';

// export interface User {
//   id: string;
//   name: string;
//   email: string;
//   role: UserRole;
//   totalDonated?: number;
//   isAffiliate?: boolean; // Added based on your previous requirements
//   avatarUrl?: string; // The '?' means it's optional
// }

// export interface AuthContextType {
//   user: User | null;
//   loading: boolean;
//   login: (userData: User) => void;
//   logout: () => void;
//   isAuthenticated: boolean;
// }
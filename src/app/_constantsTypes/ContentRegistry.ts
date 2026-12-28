import { Variants } from "framer-motion";
export type UserRole = 'regularUser' | 'affiliate' | 'admin' | 'seniorAdmin' | null;
import { 
  ShieldCheck, 
  Zap, 
  Globe, 
  ShieldAlert, 
  Accessibility,
  TrendingUp, 
  LucideIcon, 
  Leaf, 
  GraduationCap,
  Coins 
} from 'lucide-react';

// ==========================================
// --- Part 1: Unified Structural Types ---
// ==========================================

export const AUTH_LINKS = {
  guest: [
    { label: 'BLOG', path: '/blog', style: 'text-white hover:bg-white/10' },
    { label: 'REGISTER', path: '/auth/signup', style: 'bg-[#FFD700] text-[#001F5C] font-black my-1' },
    { label: 'LOGIN', path: '/auth/signup', style: 'text-white hover:bg-white/10' },
  ],
  authenticated: (role: UserRole) => [
    ...(role === 'regularUser' ? [{ label: 'My Impact', path: '/dashboard/userDb' }] : []),
    ...(role === 'affiliate' ? [{ label: 'My Impact', path: '/dashboard/userDb' }] : []),
    ...(role === 'admin' || role === 'seniorAdmin' ? [{ label: 'Admin Hub', path: '/admin' }] : []),
    ...(role === 'seniorAdmin' ? [{ label: 'System Command', path: '/seniorAdmin', extraStyle: 'text-purple-400 hover:bg-purple-400/10' }] : []),
  ]
};

/** For "Pillars" or "Trust" cards */
export interface Pillar {
  icon: LucideIcon;
  title: string;
  desc: string;
}

/** For "Programs" or "Features" sections */
export interface ProgramItem {
  title: string;
  desc: string;
  slug: string;
  link: string;
  external: boolean;
  icon?: LucideIcon;
}

/** For dynamic background effects */
export interface Star {
  id: number;
  size: number;
  x: number;
  y: number;
  moveX: number;
  moveY: number;
  duration: number;
  twinkleDuration: number;
}

export interface CareerRole {
  title: string;
  desc: string;
}

export interface ThemeColors {
  primary: string;
  accent: string;
  label: string;
}

export const SITE_THEME = {
  blue: "#001F5C",
  gold: "#FFD700",
  white: "#F0F8FF",
  slate: "#0f172a",
  accent: "#00f2ff", // Night Ops Cyan
};

export interface ProgramFeature {
  h: string;
  p: string;
  link: string;
}

export interface ProgramStat {
  label: string;
  value: string;
  baseValue?: number;
  suffix?: string;
}

export interface ProgramProps {
  title: string;
  href: string;
  subtitle: string;
  description: string;
  features: ProgramFeature[];
  stats: ProgramStat[];
  accentColor: 'blue' | 'emerald' | 'red' | 'amber';
  isLoggedIn?: boolean; 
}
export const COLOR_MAPS = {
  bg: {
    blue: 'bg-blue-600',
    emerald: 'bg-emerald-600',
    red: 'bg-red-600',
    amber: 'bg-amber-600',
  },
  text: {
    blue: 'text-blue-500',
    emerald: 'text-emerald-500',
    red: 'text-red-500',
    amber: 'text-amber-500',
  }
};

// Add to your Registry file
export interface VasertileItem {
  id: string;
  title: string;
  desc: string;
  stats: string;
  color: string;
}

export interface FAQItem {
  q: string;
  a: string;
}
// ==========================================
// --- Part 2: Media Asset Registry ---
// ==========================================

/** * Since these files are in /public, we reference them as strings.
 * Next.js serves /public/Cyknow_MockUp.png at "/Cyknow_MockUp.png"
 */
export const MEDIA_REGISTRY = {
  commercials: "/VID-20251211-WA0026.mp4",
  mockup: "/Cyknow_MockUp.png",
};

// ==========================================
// --- Part 3: Animation Variants ---
// ==========================================

export const GLOBAL_VARIANTS: Record<string, Variants> = {
  container: {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { staggerChildren: 0.15 } 
      
    },
  },
  itemFadeUp: {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } 
    },
  },
  simpleFade: {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  }
};

// ==========================================
// --- Part 4: Section Data ---
// ==========================================

export const PILLARS: Pillar[] = [
  {
    icon: ShieldCheck,
    title: "Radical Transparency",
    desc: "We provide audited financial reports and live project tracking. You see exactly where every cent goes."
  },
  {
    icon: TrendingUp,
    title: "Proven Impact",
    desc: "Over 90% of our beneficiaries reach economic self-sufficiency within 24 months."
  },
  {
    icon: Zap,
    title: "Efficiency First",
    desc: "We maintain a 92% efficiency rating, minimizing administrative costs through technology."
  },
  {
    icon: Globe,
    title: "Community-Led",
    desc: "Our projects are designed by the people who live in them, empowering local leaders."
  }
];


export const HOME_PROGRAMS: ProgramItem[] = [
  {
    title: "Crisis Response & Humanitarian Aid",
    desc: "Providing urgent tactical relief, immediate food security, and essential survival resources to vulnerable individuals and families displaced or structurally affected by sudden conflict, natural disasters, and emergencies.",
    slug: "humanitarian",
    link: "",
    external: false,
    icon: ShieldAlert
  },
  {
    title: "Inclusive Education & Youth Development",
    desc: "Future-proofing the workforce and advancing underserved children through academic scholarship funds, structured institutional internships, corporate job placements, and rigorous vocational mastery.",
    slug: "scholarships",
    link: "", // Updated to match the dynamic layout context if necessary, change to '/blog' if intended
    external: false,
    icon: GraduationCap
  },
  {
    title: "Healthcare Advocacy & Life-Saving Support",
    desc: "Ensuring individuals facing severe, acute, and verified medical complexities gain unhindered access to critical clinical services, life-saving surgeries, specialized treatments, and essential mobile healthcare units.",
    slug: "greenhouse", // Retained map association matching your current registry key lookup mapping
    link: "",
    external: false,
    icon: Leaf
  },
  {
    title: "Economic Empowerment & Grassroots Grants",
    desc: "We provide strategic financial fuel, vocational structures, and non-repayable seed grants to help enterprising local youth launch, scale, and sustain their dream businesses while breaking generational cycles of poverty.",
    slug: "grants",
    link: "",
    external: false,
    icon: Coins
  },
  {
    title: "Disability Inclusion & Support Services",
    desc: "Dedicated to restoring absolute social equity and independence for individuals living with physical or cognitive challenges by providing customized assistive technologies, mobility aids, and inclusion resources.",
    slug: "inclusion", // 👈 Now maps perfectly to programData.inclusion
    link: "",
    external: false,
    icon: Accessibility
  },
  {
    title: "Strategic Growth Programs",
    desc: "A centralized framework built to handle sophisticated collaborative fundraising and capacity-building workflows for grassroot individuals, verified NGO circles, and responsible corporate firms.",
    slug: "growth", // 👈 Now maps perfectly to programData.growth
    link: "",
    external: false,
    icon: TrendingUp
  }
];



// export const HOME_PROGRAMS = [
//   {
//     title: "Grant & Empowerment",
//     desc: "Micro-grants, business coaching and mentorship for sustainable livelihoods.",
//     link: "/grants",
//   },
//   {
//     title: "Internships & Scholarships",
//     desc: "Education access, paid internships and vocational placements.",
//     link: "/scholarships",
//   },
//   {
//     title: "Green World & Agro Farming",
//     desc: "Climate-smart agriculture and food security initiatives.",
//     link: "/greenhouse",
//   },
//   {
//     title: "Medical & Humanitarian Aid",
//     desc: "Rapid response, clinics, and long-term healthcare support.",
//     link: "/humanitarian",
//   },
// ];

export const STATS = [
  { 
    val: 5000, 
    label: "Beneficiaries", 
    suf: "+",
    decimals: 0 
  },
  { 
    val: 1.2, 
    label: "Grants Issued", 
    suf: "M", 
    decimals: 1 // This will show as 1.2M
  },
  { 
    val: 300, 
    label: "Scholarships", 
    suf: "",
    decimals: 0
  },
  { 
    val: 100, 
    label: "Success Rate", 
    suf: "%",
    decimals: 0
  },
];

export const REDEFINING_AID_POINTS = [
  "Direct funding with no middle-man delays.",
  "Blockchain-verified resource allocation.",
  "Focus on sustainable business, not just relief.",
  "24/7 Digital impact dashboard for partners."
];


export const VASERTILE_DATA: VasertileItem[] = [
  {
    id: "01",
    title: "Global Reach",
    desc: "Deploying resources across 4 continents with real-time tracking.",
    stats: "14+ Countries",
    color: "#FFD700", // Gold
  },
  {
    id: "02",
    title: "Direct Impact",
    desc: "Bypassing traditional bureaucracy to fund local leaders directly.",
    stats: "92% Efficiency",
    color: "#00f2ff", // Cyan
  },
  {
    id: "03",
    title: "Future Ready",
    desc: "Using blockchain and AI to predict and prevent humanitarian crises.",
    stats: "24/7 Monitoring",
    color: "#a855f7", // Purple
  }
];

export const CAREER_ROLES: CareerRole[] = [
  { title: "Frontend Developer", desc: "React, UI/UX, performance-focused." },
  { title: "Backend Developer", desc: "Node.js, APIs, scalable systems." },
  { title: "Product Manager", desc: "Strategy, leadership, execution." },
];

export const FAQ_DATA: FAQItem[] = [
  { q: "How do I track my donation's impact?", a: "Once your donation is processed, you will receive a unique tracking ID to view real-time updates on the specific project you supported in your dashboard." },
  { q: "Is my donation tax-deductible?", a: "Yes, we are a registered non-profit. A tax-deductible receipt will be sent to your email immediately after every transaction." },
  { q: "Can I volunteer remotely?", a: "Absolutely! We have several digital initiatives including mentorship, social media advocacy, and technical support roles." },
];

export const CONTACT_METHODS = [
  { 
    icon: 'Mail', 
    title: "Email Us", 
    detail: "support@charity.org", 
    sub: "Response within 24hrs",
    link: "mailto:support@charity.org" // Triggers Email Client
  },
  { 
    icon: 'Phone', 
    title: "Call Us", 
    detail: "+234 (0) 810-032-4398", 
    sub: "Mon-Fri, 9am - 5pm",
    link: "tel:+2348100324398" // Triggers Phone Dialer
  },
  { 
    icon: 'MapPin', 
    title: "Visit Us", 
    detail: "123 Impact Plaza, Lagos", 
    sub: "Headquarters",
    link: "https://www.google.com/maps/search/?api=1&query=123+Impact+Plaza+Lagos" // Triggers Maps
  }
];


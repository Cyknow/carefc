import { z } from "zod";

// 1. Define the literal values for the Select field
export const PARTNER_VALUES = [
  "Institutional",
  "individual", 
  "ngo", 
  "grant",
  "corporate" 
  ] as const;

// 2. Define the Schema
export const PartnerSchema = z.object({
  orgName: z.string()
    .min(1, "Individual or Organization name is required")
    .max(100, "Name is too long"),
  
  email: z.string()
    .min(1, "Email is required")
    .email("Invalid email address"),
  
  // Using .refine or .min(1) is cleaner for <select> elements than z.enum 
  // when handling the initial empty "" state.
  partnerType: z.string().min(1, "Please select a partnership type"),
  
  message: z.string()
    .min(20, "Message must be at least 20 characters")
    .max(1000, "Message is too long"),
});

// 3. Infer the Type for your Form
export type PartnerFormValues = z.infer<typeof PartnerSchema>;

// 4. Data for the UI
export const PARTNER_TYPES = [
  { value: "individual", label: "Individual Volunteering" },
  { value: "Institutional", label: "Institutional Volunteering" },
  { value: "ngo", label: "NGO Collaboration" },
  { value: "grant", label: "Grant Funding" },
  { value: "corporate", label: "Corporate CSR" },
  
] as const;

export interface Partner {
  name: string;
  logo: string;
}

export const PARTNERS: Partner[] = [
  { name: "Global Giving", logo: "/download (1).jpg" },
  { name: "Eco Alliance", logo: "/download (1).jpg" },
  { name: "Humanity First", logo: "/download (1).jpg" },
  { name: "Green Future", logo: "/download (1).jpg" },
  { name: "Empower Trust", logo: "/download (1).jpg" },
  { name: "Community Link", logo: "/download (1).jpg" },
];
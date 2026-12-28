import { ProgramProps } from "./ContentRegistry";

export const programData: Record<string, Omit<ProgramProps, 'isLoggedIn' | 'href'>>  = {
  grants: {
    title: "Economic Empowerment & Grassroots Grants",
    subtitle: "Nurturing Next-Gen Business Leaders",
    description: "We provide strategic financial fuel, vocational structures, and non-repayable seed grants to help enterprising local youth launch, scale, and sustain their dream businesses while breaking generational cycles of poverty.",
    features: [
      { h: "The WCC Seed Fund", p: "Monthly micro-grants for structural startups in underserved communities.", link: "/blog/seed-fund-success" },
      { h: "Youth in Tech", p: "Targeted structural and financial support for developers and digital creators.", link: "/signup" },
      { h: "Empowerment Workshops", p: "Comprehensive business management, legal scaling, and financial literacy training.", link: "/signup" }
    ],
    stats: [
      { label: "Disbursed", value: "$250k+", baseValue: 250000, suffix: "$" },
      { label: "Businesses Scaled", value: "120", baseValue: 120 },
      { label: "Local Communities", value: "15" },
      { label: "Success Rate", value: "94%" }
    ],
    accentColor: "blue"
  },
  greenhouse: {
    title: "Healthcare Advocacy & Life-Saving Support",
    subtitle: "Healthcare Equity for Vulnerable Lives",
    description: "Ensuring individuals facing severe, acute, and verified medical complexities gain unhindered access to critical clinical services, life-saving surgeries, specialized treatments, and essential mobile healthcare units.",
    features: [
      { h: "WCC Health Kits", p: "Equipping mobile clinical units providing essential diagnostics and medicine.", link: "/signup" },
      { h: "Life-Saver Operations", p: "Direct surgical sponsorship funds for critical emergency medical cases.", link: "/signup" },
      { h: "Maternal Care Networks", p: "Delivering vital postnatal support and healthcare resources to new mothers.", link: "/signup" }
    ],
    stats: [
      { label: "Clinical Consults", value: "10k+", baseValue: 10000 },
      { label: "Surgeries Funded", value: "150", baseValue: 150 },
      { label: "Medical Partners", value: "45" },
      { label: "Lives Impacted", value: "12k", baseValue: 12000 }
    ],
    accentColor: "emerald"
  },
  humanitarian: {
    title: "Crisis Response & Humanitarian Aid",
    subtitle: "Rapid Response, Dignified Relief",
    description: "Providing urgent tactical relief, immediate food security, and essential survival resources to vulnerable individuals and families displaced or structurally affected by sudden conflict, natural disasters, and emergencies.",
    features: [
      { h: "Clean Water Access", p: "Building solar-powered localized boreholes in remote regional sectors.", link: "/signup" },
      { h: "Emergency Base Supplies", p: "Deploying essential temporary shelters, clothes, and nutritional support packages.", link: "/signup" },
      { h: "Rapid Response Logistics", p: "Immediate resource mobilization pipelines into high-impact disaster areas.", link: "/signup" }
    ],
    stats: [
      { label: "Clean Water Access", value: "200k", baseValue: 200000 },
      { label: "Medical Units", value: "30", baseValue: 30 },
      { label: "Response Rate", value: "24/7" },
      { label: "Lives Relieved", value: "500k", baseValue: 500000 }
    ],
    accentColor: "red"
  },
  scholarships: {
    title: "Inclusive Education & Youth Development",
    subtitle: "Bridging the Generational Opportunity Gap",
    description: "Future-proofing the workforce and advancing underserved children through academic scholarship funds, structured institutional internships, corporate job placements, and rigorous vocational mastery.",
    features: [
      { h: "Legacy Scholarships", p: "Full-tuition coverage for high-achieving youth entering STEM fields.", link: "/signup" },
      { h: "WCC Skills Academy", p: "Hands-on vocational certification in renewable energy systems and digital UI/UX.", link: "/signup" },
      { h: "Mentorship Bridge", p: "Direct placement pipelines linking certified graduates with modern industry leaders.", link: "/signup" }
    ],
    stats: [
      { label: "Graduates Launched", value: "1,200", baseValue: 1200 },
      { label: "Employment Rate", value: "92%" },
      { label: "Partner Unis", value: "45" },
      { label: "Skill Tracks", value: "12" }
    ],
    accentColor: "amber"
  },
  inclusion: {
    title: "Disability Inclusion & Support Services",
    subtitle: "Empowering Abilities, Removing Barriers",
    description: "Dedicated to restoring absolute social equity and independence for individuals living with physical or cognitive challenges by providing customized assistive technologies, mobility aids, and inclusion resources.",
    features: [
      { h: "Assistive Mobility Hub", p: "Distribution of custom wheelchairs, prosthetic gear, and learning tools.", link: "/signup" },
      { h: "Adaptive Workspace", p: "Training corporate environments to adapt and successfully hire disabled personnel.", link: "/signup" },
      { h: "Equity Advocacy", p: "Legal and community infrastructure lobbying for accessible public spaces.", link: "/signup" }
    ],
    stats: [
      { label: "Aids Distributed", value: "5k+", baseValue: 5000 },
      { label: "Workplace Hires", value: "340", baseValue: 340 },
      { label: "Centers Supported", value: "18" },
      { label: "Inclusion Rate", value: "88%" }
    ],
    accentColor: "blue" // Maps cleanly to your COLOR_MAPS setup
  },
  growth: {
    title: "Strategic Growth Programs",
    subtitle: "Amplifying Collective Institutional Impact",
    description: "A centralized framework built to handle sophisticated collaborative fundraising and capacity-building workflows for grassroot individuals, verified NGO circles, and responsible corporate firms.",
    features: [
      { h: "Syndicated Crowdfunding", p: "Aggregated crowdfunding platforms for hyper-vetted regional needs.", link: "/signup" },
      { h: "Corporate Alliances", p: "Custom CSR program strategies matching tech brands with impactful operations.", link: "/signup" },
      { h: "NGO Capacity Incubator", p: "Training small civic teams on global donor transparency guidelines.", link: "/signup" }
    ],
    stats: [
      { label: "Capital Raised", value: "$1.5M+", baseValue: 1500000, suffix: "$" },
      { label: "Affiliated NGOs", value: "80", baseValue: 80 },
      { label: "Corporate Partners", value: "25" },
      { label: "Deployment Velocity", value: "99%" }
    ],
    accentColor: "emerald" // Clean layout contrast
  }
};




// import { ProgramProps } from "./ContentRegistry";

// export const programData: Record<string, Omit<ProgramProps, 'isLoggedIn'>> = {
//   grants: {
//     title: "Grants & Empowerment",
//     subtitle: "Capital for the Visionaries",
//     description: "We provide the financial fuel for local innovators to transform their communities. Our mission is to eliminate barriers to entry for entrepreneurs with the vision to change the world.",
//     features: [
//       { h: "The WCC Seed Fund", p: "Monthly micro-grants for startups in underserved areas.", link: "/blog/seed-fund-success" },
//       { h: "Women in Tech", p: "Targeted financial support for female developers and digital creators.", link: "https://x.com/wcc" },
//       { h: "Empowerment Workshops", p: "Business management and financial literacy training.", link: "/blog/seed-fund-success" }
//     ],
//     stats: [
//       { label: "Disbursed", value: "$250k+", baseValue: 250000, suffix: "$" }, // Grows 2% monthly
//       { label: "Businesses Scaled", value: "120", baseValue: 120 },
//       { label: "Communities", value: "15" }, // Manual input (no baseValue)
//       { label: "Success Rate", value: "94%" }
//     ],
//     accentColor: "blue"
//   },
//   greenhouse: {
//     title: "Agrotech / Greenhouse Initiative",
//     subtitle: "Sustaining the Soil, Feeding the Soul",
//     description: "Utilizing climate-smart technology, we are building a network of high-tech greenhouses that provide year-round food security.",
//     features: [
//       { h: "Hydroponic Labs", p: "Teaching high-yield, low-water farming techniques.", link: "/blog/seed-fund-success" },
//       { h: "Zero-Hunger Logistics", p: "Connecting harvests directly to local food banks.", link: "/blog/seed-fund-success" },
//       { h: "Eco-Guardians", p: "Youth programs teaching the science of sustainable soil health.", link: "/blog/seed-fund-success" }
//     ],
//     stats: [
//       { label: "Organic Produce", value: "10k+ Tons", baseValue: 10000, suffix: " Tons" },
//       { label: "Water Saved", value: "80%" },
//       { label: "Greenhouses", value: "50", baseValue: 50 },
//       { label: "Active Farmers", value: "1.2k", baseValue: 1200 }
//     ],
//     accentColor: "emerald"
//   },
//   humanitarian: {
//     title: "Humanitarian Aid",
//     subtitle: "Rapid Response, Lasting Impact",
//     description: "Providing immediate relief and long-term infrastructure to ensure every human has access to basic necessities.",
//     features: [
//       { h: "Clean Water Access", p: "Building solar-powered boreholes in remote villages.", link: "/blog/seed-fund-success" },
//       { h: "WCC Health Kits", p: "Mobile clinics providing essential checkups and medicine.", link: "/blog/seed-fund-success" },
//       { h: "Crisis Response", p: "Emergency supplies for areas hit by natural disasters.", link: "/blog/seed-fund-success" }
//     ],
//     stats: [
//       { label: "Clean Water Access", value: "200k", baseValue: 200000 },
//       { label: "Medical Units", value: "30", baseValue: 30 },
//       { label: "Response Time", value: "24/7" },
//       { label: "Lives Impacted", value: "500k", baseValue: 500000 }
//     ],
//     accentColor: "red"
//   },
//   scholarships: {
//     title: "Scholarships & Skills",
//     subtitle: "The Architecture of Tomorrow",
//     description: "Future-proofing the workforce through rigorous education and vocational mastery in modern trades.",
//     features: [
//       { h: "Legacy Scholarships", p: "Full tuition for high-achieving students in STEM and Arts.", link: "/blog/seed-fund-success" },
//       { h: "WCC Academy", p: "Hands-on training in carpentry, renewable energy, and UI/UX.", link: "/blog/seed-fund-success" },
//       { h: "Mentorship Bridge", p: "Pairing students with industry leaders for job placement.", link: "/blog/seed-fund-success" }
//     ],
//     stats: [
//       { label: "Graduates", value: "1,200", baseValue: 1200 },
//       { label: "Employment Rate", value: "92%" },
//       { label: "Partner Unis", value: "45" },
//       { label: "Skill Tracks", value: "12" }
//     ],
//     accentColor: "amber"
//   }
// };
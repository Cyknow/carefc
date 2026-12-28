import { useRouter } from 'next/navigation';

export function useProgramNavigation() {
  const router = useRouter();

  const smartNavigate = (feature: { slug?: string; link?: string; external?: boolean }) => {
    // 1. PRIORITIZE THE SLUG: If a program slug exists, go straight to the dynamic template page
    if (feature.slug && feature.slug !== "") {
      router.push(`${feature.slug}`);
      // router.push(`/programs/${feature.slug}`);
      return;
    }

    // 2. FALLBACK TO EXTERNAL LINKS
    if (feature.external && feature.link && feature.link.startsWith('http')) {
      window.open(feature.link, '_blank', 'noopener,noreferrer');
      return;
    }

    // 3. FALLBACK TO STATIC LOCAL LINKS (only if link is not empty)
    if (feature.link && feature.link !== "") {
      router.push(feature.link);
    } else {
      // Emergency fallback if both slug and link are missing/empty
      console.warn("No valid slug or link provided for feature:", feature);
      router.push('/auth/signup'); 
    }
  };
/**
//    * Quick utility for the Donate button
//    */
  const goToDonate = () => router.push("/donate");

  return { smartNavigate, goToDonate };
}





// 'use client';

// import { useRouter } from "next/navigation";
// import { ProgramItem } from "../_constantsTypes/ContentRegistry";

// export const useProgramNavigation = () => {
//   const router = useRouter();

//   /**
//    * Smart redirect: 
//    * Handles both internal Next.js routing and external tab opening.
//    */
//   const smartNavigate = (item: ProgramItem) => {
//     if (item.external) {
//       window.open(item.link, "_blank", "noopener,noreferrer");
//     } else {
//       // In Next.js, we use .push() instead of calling the function directly
//       router.push(item.link);
//     }
//   };

//   /**
//    * Quick utility for the Donate button
//    */
//   const goToDonate = () => router.push("/donate");

//   return { smartNavigate, goToDonate };
// };











// import { useNavigate } from "react-router-dom";
// import { ProgramItem } from "../_constantsTypes/ContentRegistry";

// export const useProgramNavigation = () => {
//   const navigate = useNavigate();

//   /**
//    * Smart redirect: 
//    * If the link is external, opens a new tab.
//    * If the link is internal, uses React Router to navigate.
//    */
//   const handleRedirect = (item: ProgramItem) => {
//     if (item.external) {
//       window.open(item.link, "_blank", "noopener,noreferrer");
//     } else {
//       navigate(item.link);
//     }
//   };

//   /**
//    * Quick utility for the Donate button
//    */
//   const goToDonate = () => navigate("/donate");

//   return { handleRedirect, goToDonate };
// };
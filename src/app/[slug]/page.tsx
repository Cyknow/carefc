'use client';

import { useAuth } from "@/app/_context/AuthContext";
import { programData } from "@/app/_constantsTypes/ProgramData";
import ProgramTemplate from "@/app/_components/templates/ProgramTemplate";
import { useRouter } from "next/navigation"; // 👈 Swapped for programmatic redirect safety
import { use, useEffect } from "react"; 

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function ProgramPage({ params }: PageProps) {
  const router = useRouter();
  
  // 1. Correctly unwrap the Next.js 15 async routing parameter chunk
  const resolvedParams = use(params);
  const slug = resolvedParams?.slug;

  // 1. Unwrap params safely
  // const { slug } = use(params);
  
  // 2. Auth state from context (monitoring hooks)
  const { isAuthenticated, loading } = useAuth();
  
  // 3. Lookup data  (Lookup your exact dictionary match)
  // const data = slug ? programData[slug] : undefined;

  // 🚀 To this:
const data = slug ? (programData[slug] || programData[slug.toLowerCase()]) : undefined;
  console.log("The program lookup key is:", slug, "Data found:", data);

  // 4. Clean client fallback safely managing bad slugs
  useEffect(() => {
  // 🛡️ Guard: Ignore system/auth paths if they accidentally slip into the slug router
  if (slug === 'signup' || slug === 'login' || slug === 'auth') {
    router.replace('/auth/signup'); // Send them to the real page instead of home
    return;
  }

  // Your existing registry lookup logic:
    if (slug && !programData[slug]) {
      console.error(`Slug "${slug}" was not found inside your programData registry keys.`);
      router.replace('/'); // Falls back seamlessly back to safety
    }
  }, [slug, data, router]);

  // If the lookup is currently missing or resolving, return a loading buffer
  if (!data) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        <span className="w-8 h-8 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  // 4. Handle invalid URLs gracefully using a client effect
  // useEffect(() => {
  //   if (!data) {
  //     router.replace('/404'); // Or redirect to home page '/'
  //   }
  // }, [data, router]);

  // Prevent flash of empty template while redirecting
  // if (!data) return null;


  // 5. Explicitly pass down the configuration values instead of using the spreading tool
  return (
    <ProgramTemplate 
      title={data.title}
      subtitle={data.subtitle}
      description={data.description}
      features={data.features || []}
      stats={data.stats || []}
      accentColor={data.accentColor || "blue"}
      href={`${slug}`} // 👈 Ensures the component interface gets a real path layout string
      isLoggedIn={isAuthenticated}
      isAuthLoading={loading} 
    />
  );

  // return (
  //   <ProgramTemplate 
  //     title={data.title}
  //     subtitle={data.subtitle}
  //     description={data.description}
  //     features={data.features}
  //     stats={data.stats}
  //     accentColor={data.accentColor}
  //     href={`/programs/${slug}`} // 👈 Explicitly passing the active route context string!
  //     isLoggedIn={isAuthenticated}
  //     isAuthLoading={loading} 
  //   />
  // );
}





// 'use client';

// import { useAuth } from "@/app/_context/AuthContext";
// import { programData } from "@/app/_constantsTypes/ProgramData";
// import ProgramTemplate from "@/app/_components/templates/ProgramTemplate";
// import { notFound } from "next/navigation";
// import { use } from "react"; // Required to unwrap params in Client Components

// export default function ProgramPage({ params }: { params: Promise<{ slug: string }> }) {
//   // 1. Unwrap params (Next.js 15+ requirement)
//   const { slug } = use(params);
  
//   // 2. Auth state from your context
//   const { isAuthenticated, loading } = useAuth();
  
//   // 3. Lookup the data based on the URL slug
//   const data = programData[slug];
//   console.log("The program is:", data)

//   // 4. Handle invalid URLs
//   if (!data) {
//     notFound();
//   }

//   return (
//     <ProgramTemplate 
//       {...data} 
//       isLoggedIn={isAuthenticated}
//       isAuthLoading={loading} 
//     />
//   );
// }




// 'use client';

// import { useAuth } from "@/app/_context/AuthContext";
// import { programData } from "@/app/_constantsTypes/ProgramData";
// import ProgramTemplate from "@/app/_components/templates/ProgramTemplate";

// export default function ProgramPage({ params }: { params: { slug: string } }) {
//   const { isAuthenticated, loading } = useAuth();
//   const data = programData[params.slug];

//   // Logic is now "Non-blocking"
//   return (
//     <ProgramTemplate 
//       {...data} 
//       isLoggedIn={isAuthenticated}
//       isAuthLoading={loading} // Pass loading state down
//     />
//   );
// }






// 'use client'; // Must be client-side to use useAuth

// import { notFound } from "next/navigation";
// import ProgramTemplate from "@/app/_components/templates/ProgramTemplate";
// import { programData } from "@/app/_constantsTypes/programData";
// import { useAuth } from "@/app/_context/AuthProvider"; // Adjust path as needed

// export default function ProgramPage({ params }: { params: { slug: string } }) {
//   const { isAuthenticated, loading } = useAuth();
//   const data = programData[params.slug];

//   if (!data) notFound();

//   // Handle the loading state from your AuthProvider
//   if (loading) {
//     return (
//       <div className="h-screen w-screen bg-slate-950 flex items-center justify-center text-yellow-400 font-black italic">
//         VERIFYING CREDENTIALS...
//       </div>
//     );
//   }

//   return (
//     <ProgramTemplate 
//       {...data} 
//       isLoggedIn={isAuthenticated}
//       isAuthLoading={loading} // Pass loading state down
//     //   isLoggedIn={isAuthenticated} 
//     />
//   );
// }
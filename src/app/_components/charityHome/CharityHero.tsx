'use client';

import React from "react";
import { motion } from "framer-motion";

// import { HeroSlider } from "./HeroSlider";

const CharityHero: React.FC = () => {
  return (
    <section className="relative w-full h-screen flex items-center justify-center overflow-hidden bg-black">
      {/* 🎬 VIDEO BACKGROUND - Optimized */}
      <video
        autoPlay
        muted
        loop
        preload="auto" 
        // playsInline
        poster="/hero-poster.jpg" // Vital for SEO/LCP
        className="absolute inset-0 w-full h-full object-cover z-0 opacity-60"
      >
        <source 
        src="/VID-20251211-WA0026.mp4" 
        type="video/mp4" />
      </video>

      {/* Cinematic Overlays */}
      <div className="absolute inset-0 z-[1] bg-black/50 backdrop-blur-[2px]" />
      <div className="absolute inset-0 z-[1] bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.15),transparent_80%)]" />

      <div className="relative z-[2] text-center max-w-[85rem] px-6 w-full">
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        >
          <h1 className="text-4xl md:text-8xl font-black text-white italic uppercase tracking-tighter leading-[0.9]">
            Building a <br />
            <span className="text-blue-500 drop-shadow-[0_0_25px_rgba(59,130,246,0.4)]">Brighter</span> Future
          </h1>

          {/* Optimized Marquee */}
          <div className="overflow-hidden w-full mt-8 [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]">
            <motion.p 
              animate={{ x: ["100%", "-100%"] }} 
              transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
              className="whitespace-nowrap text-xs md:text-sm text-slate-400 tracking-[0.4em] uppercase font-black"
            >
              Empowering communities through sustainability • Education for all • Transparency in giving • Weren Care Impact • 
            </motion.p>
          </div>
        </motion.div>
{/* use this heroslider to display various businesses e.g investment, brockerage/crypto, Digital Services/freelancing/blog, hospitality/travel/real Estate, */}
        {/* <HeroSlider /> */}
      </div>

      {/* Tailwind Custom Animation Injection */}
      <style jsx global>{`
        @keyframes infinite-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .animate-infinite-scroll {
          animation: infinite-scroll 50s linear infinite;
        }
      `}</style>
    </section>
  );
};

export default CharityHero;





// 'use client';

// import React from "react";
// import { useRouter } from "next/navigation";
// import { motion } from "framer-motion";
// import Image from "next/image";
// // import { HERO_SLIDES } from "../_constantsTypes/Hero";
// import { HERO_SLIDES } from "@/app/_constantsTypes/Hero";

// const CharityHero: React.FC = () => {
//   const router = useRouter();

//   return (
//     <section className="relative w-full h-screen flex items-center justify-center overflow-hidden bg-black">
//       {/* 🎬 VIDEO BACKGROUND - Optimized with Preload */}
//       <video
//         autoPlay
//         muted
//         loop
//         playsInline
//         preload="auto"                // <--- Add this
//         poster="/hero-placeholder.jpg" // <--- Add this (save a screenshot of the video in /public)
//         className="absolute inset-0 w-full h-full object-cover z-0 opacity-60"
//       >
//         <source 
//         src="/VID-20251211-WA0026.mp4" 
//         type="video/mp4" />
//       </video>

//       {/* Cinematic Overlays */}
//       <div className="absolute inset-0 z-[1] bg-black/40 backdrop-blur-[1px]" />
//       <div className="absolute inset-0 z-[1] bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.15),transparent_70%)]" />

//       <div className="relative z-[2] text-center w-full max-w-[90rem] px-6">
//         <motion.div
//           initial={{ y: 30, opacity: 0 }}
//           animate={{ y: 0, opacity: 1 }}
//           transition={{ duration: 1.2, ease: "easeOut" }}
//         >
//           <h1 className="text-4xl md:text-8xl font-black text-white italic uppercase tracking-tighter leading-none">
//             Building a <span className="text-blue-500 drop-shadow-[0_0_25px_rgba(59,130,246,0.4)]">Brighter</span> Future
//           </h1>

//           {/* Sliding Marquee Text */}
//           <div className="overflow-hidden w-full mt-6 [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]">
//             <motion.p 
//               animate={{ x: ["100%", "-100%"] }} 
//               transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
//               className="whitespace-nowrap text-xs md:text-sm text-slate-300 tracking-[0.5em] uppercase font-black"
//             >
//               Empowering communities through sustainability • Education for all • Transparency in giving • Global reach • Weren Care Impact
//             </motion.p>
//           </div>
//         </motion.div>

//         {/* INFINITE INTERACTIVE SLIDER */}
//         <div className="relative w-full overflow-hidden mt-12 group">
//           <div className="flex w-max gap-6 animate-scroll group-hover:[animation-play-state:paused] py-10">
//             {[...HERO_SLIDES, ...HERO_SLIDES].map((slide, index) => (
//               <motion.div
//                 key={index}
//                 whileHover={{ scale: 1.02, y: -10 }}
//                 onClick={() => router.push(slide.path)}
//                 className="relative flex-none w-[280px] h-[380px] md:w-[350px] md:h-[450px] rounded-[2.5rem] overflow-hidden cursor-pointer border border-white/10 shadow-2xl group/card"
//               >
//                 <Image
//                   src={slide.img}
//                   alt={slide.title}
//                   fill
//                   className="object-cover transition-transform duration-1000 group-hover/card:scale-110"
//                   sizes="(max-width: 768px) 280px, 350px"
//                 />
//                 <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                
//                 <div className="absolute bottom-0 w-full p-8 text-left">
//                   <p className="text-yellow-400 text-[10px] font-black tracking-[0.2em] uppercase mb-2">Impact Sector</p>
//                   <h3 className="text-white font-bold text-2xl leading-tight tracking-tight">
//                     {slide.title}
//                   </h3>
//                   <motion.div 
//                     className="mt-4 h-1 bg-yellow-400 rounded-full"
//                     initial={{ width: 40 }}
//                     whileHover={{ width: 80 }}
//                   />
//                 </div>
//               </motion.div>
//             ))}
//           </div>
//         </div>
//       </div>

//       <style jsx>{`
//         .animate-scroll {
//           animation: scroll 60s linear infinite;
//         }
//         @keyframes scroll {
//           0% { transform: translateX(0); }
//           100% { transform: translateX(-50%); }
//         }
//       `}</style>
//     </section>
//   );
// };

// export default CharityHero;
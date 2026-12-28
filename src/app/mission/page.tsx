'use client';

import { LazyMotion, domMax, m } from "framer-motion";
import Link from "next/link"; // ✅ Correct Next.js import
import { useProgramNavigation } from "@/app/_hooks/useProgramNavigation";
import { 
  HOME_PROGRAMS, 
  MEDIA_REGISTRY, 
  GLOBAL_VARIANTS 
} from "@/app/_constantsTypes/ContentRegistry";
// import ProgramTemplate from "../_components/templates/ProgramTemplate";
// import MissionCard from "@/app/_components/charityHome/MissionCard";
import Vasertile from "../_components/charityHome/Vasertile";
import MissionPage from "../_components/templates/Mission1";
// import BlogHome from "@/app/blog/page";


export default function Features() {
  // Use the smartNavigate function from our refactored hook
  const { smartNavigate } = useProgramNavigation();
console.log(HOME_PROGRAMS)
  return (
    <LazyMotion  features={domMax}>
      <MissionPage/>
      <m.section 
        // initial="hidden" 
        whileInView="visible" 
        viewport={{ once: true, amount: 0.01, margin: "200px" }}
        className="bg-slate-950 text-white min-h-screen selection:bg-yellow-400 selection:text-black"
      >
        {/* Sub-section integration */}
        {/* <Vasertile /> */}

        {/* --- FEATURES GRID --- */}
        <m.div 
        className="container mx-auto py-24 px-6" 
        variants={GLOBAL_VARIANTS.container}
        animate={{ opacity: 1 }}
        >
          <m.h2 
            className="text-4xl md:text-5xl font-black text-blue-600/75 text-center uppercase italic tracking-tighter"
            variants={GLOBAL_VARIANTS.itemFadeUp}
          >
            Core Features
          </m.h2>
          <m.div 
            className="w-20 h-1.5 bg-yellow-400 mx-auto mt-4 rounded-full" 
            variants={GLOBAL_VARIANTS.itemFadeUp} 
          />
          
          <m.div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12" variants={GLOBAL_VARIANTS.container}>
          {HOME_PROGRAMS.map((feature) => (
          <m.div
            key={feature.title}
            variants={GLOBAL_VARIANTS.itemFadeUp}
            whileHover={{ scale: 1.015, y: -4 }}
            whileTap={{ scale: 0.985 }}
            onClick={() => smartNavigate(feature)}
            className="group cursor-pointer flex flex-col justify-between p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md transition-colors hover:bg-white/10 hover:border-yellow-400/50"
          >
        <div>
        {/* Subtle Accent Tag line */}
        <span 
        className="text-[10px] font-black uppercase tracking-widest text-yellow-400 opacity-80">
          Support This Project
        </span>
        
        {/* Title shifted to a clean, readable text size */}
        <h3 className="text-xl font-bold uppercase italic tracking-tight text-white mt-1 group-hover:text-yellow-400 transition-colors">
          {feature.title}
        </h3>
        
        {/* Trimmed, legible body description text */}
        <p className="text-sm text-slate-400 leading-relaxed mt-3 line-clamp-3">
          {feature.desc}
        </p>
      </div>

      {/* Small Action Indicator Footer */}
      <div 
      className="border-3 p-3 px-4 w-fit rounded-full border-white animate-pulse shadow-[0_0_25px_rgba(255, 255, 255, 0.8)] text-yellow-400 font-black text-xs uppercase tracking-widest flex items-center gap-2">
      Explore Program <span>→</span>
      </div>
      {/* <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400 group-hover:text-white transition-colors">
        <span>Explore Program</span>
        <span className="transform translate-x-0 group-hover:translate-x-1 transition-transform">→</span>
      </div> */}
    </m.div>
  ))}
</m.div>
          {/* <m.div className="grid md:grid-cols-2 gap-8 mt-16" variants={GLOBAL_VARIANTS.container}>
            {HOME_PROGRAMS.map((feature) => (
              <m.div
                key={feature.title}
                variants={GLOBAL_VARIANTS.itemFadeUp}
                whileHover={{ scale: 1.02, y: -5 }}
                whileTap={{ scale: 0.98 }}
                // ✅ Use the smartNavigate instead of handleRedirect
                onClick={() => smartNavigate(feature)}
                className="cursor-pointer"
              >
                <ProgramTemplate
                  title={feature.title}
                  description={feature.desc}
                  href={feature.link}
                />
              </m.div>
            ))}
          </m.div> */}
        </m.div>
            <Vasertile />
        {/* --- CORPORATE / PARTNERS SECTION --- */}
        <m.div className="py-24 bg-slate-950 text-white">
          <div className="container mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
            <m.div 
              variants={GLOBAL_VARIANTS.simpleFade}
              className="relative z-10"
            > 
              <h2 className="text-4xl md:text-5xl font-black text-yellow-400 uppercase italic tracking-tighter leading-none">
                Partners & <br /> Corporate Engagement
              </h2>
              <p className="mt-6 text-slate-400 text-lg font-medium leading-relaxed max-w-lg">
                We work with corporates, NGOs, and institutions through CSR programs and transparent impact reporting to scale change.
              </p>
              {/* ✅ Link to="/partner" becomes href="/partner" */}
              <Link
                href="/partner"
                className="inline-block mt-10 px-10 py-4 rounded-full border-2 border-yellow-400/50 hover:bg-yellow-400 text-yellow-400 hover:text-slate-950 font-black uppercase tracking-widest transition-all duration-300"
              >
                Partner With Us
              </Link>
            </m.div>

            {/* VIDEO PLAYER CONTAINER */}
            <m.div 
              variants={GLOBAL_VARIANTS.simpleFade}
              className="relative rounded-[3rem] overflow-hidden bg-slate-900 border border-white/10 shadow-2xl group"
            >
              <video
                className="w-full aspect-video object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-700"
                controls
                autoPlay
                muted
                loop
                playsInline // ✅ Important for mobile autoplay
                poster={MEDIA_REGISTRY.mockup}
              >
                <source src={MEDIA_REGISTRY.commercials} type="video/mp4"/>
              </video>
              <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-slate-950/40 to-transparent" />
            </m.div>
          </div>
        </m.div>
      </m.section>
    </LazyMotion>
  );
}



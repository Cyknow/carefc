'use client';

import { motion, AnimatePresence } from "framer-motion";
// import { Link } from "react-router-dom";
import Link from "next/link";
import { 
  CAREER_ROLES, 
  MEDIA_REGISTRY, 
  GLOBAL_VARIANTS 
} from "@/app/_constantsTypes/ContentRegistry";
import { useCareers } from "@/app/_hooks/useCareers";
import BlogHome from "../blog/page";
import { Suspense, useState } from "react";
import AdvancedApplicationForm from "./Apply";

// import Vasertile from "../charityPage/Vasertile";

// type ApplicationFormProps ={
//   jobDetails: string
  
// }
export default function CareersPage() {

//   const currentJob = [
//     {
//     id: "job_101",
//     title: "Registered Nurse / Healthcare Specialist",
//     department: "Clinical Operations",
//   },
//   (

//   )
 
// ],

  const { timeTheme, stars, isNight } = useCareers();

  // const [applyState, setApplyState] = useState({ name: '', email: '', loading: false });

// const handleApplySubmit = async (e: React.FormEvent) => {
//   e.preventDefault();
//   if (!applyState.name || !applyState.email) return;
//   setApplyState(p => ({ ...p, loading: true }));
  
//   try {
//     const res = await fetch("/api/apply", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ name: applyState.name, email: applyState.email })
//     });
//     if (res.ok) {
//       alert("Application successfully initialized!");
//       setApplyState({ name: '', email: '', loading: false });
//     } else {
//       alert("Submission error. Please check parameter entries.");
//       setApplyState(p => ({ ...p, loading: false }));
//     }
//   } catch (err) {
//     setApplyState(p => ({ ...p, loading: false }));
//   }
// };

  return (
    <div 
      className="relative min-h-screen w-full overflow-hidden transition-colors duration-1000" 
      style={{ backgroundColor: timeTheme.primary }}
    >
      <BlogHome/>
      {/* 1. BACKGROUND LAYER: VIDEO */}
      <div className="absolute inset-0 z-0">
        <video
          autoPlay loop muted playsInline
          className="h-full w-full object-cover opacity-20 grayscale"
          poster={MEDIA_REGISTRY.mockup}
        >
          <source src={MEDIA_REGISTRY.commercials} type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/80" />
      </div>

      {/* 2. CONDITIONAL STAR LAYER */}
      <AnimatePresence>
        {isNight && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-1 pointer-events-none"
          >
            {stars.map((star) => (
              <motion.div
                key={star.id}
                className="absolute rounded-full bg-white"
                style={{
                  width: star.size, height: star.size,
                  left: `${star.x}%`, top: `${star.y}%`,
                  boxShadow: `0 0 8px ${timeTheme.accent}`,
                }}
                animate={{ opacity: [0.2, 0.8, 0.2], scale: [1, 1.3, 1] }}
                transition={{ duration: star.duration, repeat: Infinity, ease: "easeInOut" }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. CONTENT LAYER */}
      <motion.div 
        className="relative z-10 container mx-auto px-6 py-20"
        variants={GLOBAL_VARIANTS.container}
        initial="hidden"
        animate="visible"
      >
        <div className="text-center mb-16">
          <motion.div 
            variants={GLOBAL_VARIANTS.itemFadeUp}
            className="inline-block mb-6 px-4 py-1 rounded-full border text-[10px] font-black tracking-widest uppercase backdrop-blur-md" 
            style={{ color: timeTheme.accent, borderColor: `${timeTheme.accent}44` }}
          >
            {isNight ? "✨ Galactic Recruitment Active" : "☀️ Standard Operations"}
          </motion.div>
          
          <motion.h1 
            variants={GLOBAL_VARIANTS.itemFadeUp}
            className="text-6xl md:text-8xl font-black text-white mb-6 tracking-tighter"
          >
            JOIN THE <span style={{ color: timeTheme.accent }}>LEADING-EDGE</span>
          </motion.h1>
        </div>

        {/* ROLES GRID */}
        <div className="grid md:grid-cols-3 gap-8 mb-24">
          {CAREER_ROLES.map((role) => (
            <motion.div
              key={role.title}
              variants={GLOBAL_VARIANTS.itemFadeUp}
              className="group relative p-[1px] rounded-[2rem] overflow-hidden"
            >
              {/* Spinning Border Light */}
              <motion.div
                className="absolute inset-0 z-0"
                style={{ background: `conic-gradient(from 0deg, transparent 60%, ${timeTheme.accent} 100%)` }}
                animate={{ rotate: 360 }}
                transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
              />

              <div className="relative z-10 bg-black/80 backdrop-blur-3xl p-8 rounded-[calc(2rem-1px)] h-full border border-white/5">
                <h3 className="text-2xl font-bold text-white mb-2">{role.title}</h3>
                <div className="w-10 h-1 mb-6 rounded-full" style={{ backgroundColor: timeTheme.accent }} />
                <p className="text-gray-400 mb-8 text-sm leading-relaxed">{role.desc}</p>
                
                <Link href ="/signup">
                  <motion.button
                    whileHover={{ scale: 1.05, boxShadow: `0 0 25px ${timeTheme.accent}44` }}
                    className="w-full py-4 font-black rounded-2xl uppercase tracking-widest text-[10px] transition-all"
                    style={{ backgroundColor: timeTheme.accent, color: "#000" }}
                  >
                    Initiate Application
                  </motion.button>
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

        {/* APPLICATION FORM */}
        <Suspense
          fallback={
            <div className="max-w-3xl mx-auto p-8 rounded-2xl border border-white/10 bg-slate-950 text-slate-400 text-center my-8">
              Loading application form...
            </div>
          }
        >
          <AdvancedApplicationForm />
        </Suspense>

        {/* <motion.div 
  variants={GLOBAL_VARIANTS.itemFadeUp}
  className="max-w-2xl mx-auto bg-white/5 border border-white/10 backdrop-blur-md rounded-[3rem] p-8 md:p-12"
>
  <h2 className="text-3xl font-bold mb-2 text-white">Direct Application</h2>
  <form className="space-y-4 mt-8" onSubmit={handleApplySubmit}>
    <input 
      type="text" 
      required
      placeholder="Full Name" 
      value={applyState.name}
      onChange={e => setApplyState(p => ({ ...p, name: e.target.value }))}
      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-white outline-none transition-all" 
    />
    <input 
      type="email" 
      required
      placeholder="Email" 
      value={applyState.email}
      onChange={e => setApplyState(p => ({ ...p, email: e.target.value }))}
      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-white outline-none transition-all" 
    />
    <motion.button 
      type="submit"
      disabled={applyState.loading}
      whileHover={!applyState.loading ? { scale: 1.05, boxShadow: `0 0 25px ${timeTheme.accent}44` } : {}}
      className="w-full py-4 font-black rounded-2xl uppercase tracking-widest text-[10px] text-center transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      style={{ backgroundColor: timeTheme.accent, color: "#000" }}
    >
      {applyState.loading ? "Processing Transmission..." : "Submit Application"}
    </motion.button>
  </form>
</motion.div> */}

        {/* <motion.div 
          variants={GLOBAL_VARIANTS.itemFadeUp}
          className="max-w-2xl mx-auto bg-white/5 border border-white/10 backdrop-blur-md rounded-[3rem] p-8 md:p-12"
        >
          <h2 className="text-3xl font-bold mb-2 text-white">Direct Application</h2>
          <form className="space-y-4 mt-8">
            <input type="text" placeholder="Full Name" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-white outline-none transition-all" />
            <input type="email" placeholder="Email" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-white outline-none transition-all" />
            <motion.button 
                    whileHover={{ scale: 1.05, boxShadow: `0 0 25px ${timeTheme.accent}44` }}
                    className="w-full py-4 font-black rounded-2xl uppercase tracking-widest text-[10px] text-center transition-all"
                    style={{ backgroundColor: timeTheme.accent, color: "#000" }}
              >
                Submit Application
            </motion.button>
          </form>
        </motion.div> */}
      </motion.div>

      {/* <Vasertile /> */}
    </div>
  );
}
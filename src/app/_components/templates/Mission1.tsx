'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

// Simple fade-up animation configurations for staggered text loading
const fadeUpVariant = {
  hidden: { opacity: 0, y: 40 },
  visible: (custom: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, delay: custom * 0.2, ease: [0.215, 0.61, 0.355, 1]  as const }
  })
};

export default function MissionPage() {
  return (
    <main className="bg-slate-950 text-slate-100 min-h-screen font-sans selection:bg-blue-500 selection:text-white overflow-hidden relative">
      
      {/* 🌌 Cinematic Background Elements */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-yellow-500/5 rounded-full blur-[150px] pointer-events-none" />

      {/* ─── HERO SECTION ─── */}
      <section className="relative max-w-7xl mx-auto px-6 pt-32 pb-20 lg:pt-40 lg:pb-28 text-center border-b border-slate-900">
        <motion.span 
          variants={fadeUpVariant} initial="hidden" animate="visible" custom={1}
          className="text-blue-500 tracking-[0.3em] uppercase font-black text-xs md:text-sm block mb-4"
        >
          Weren Care Impact
        </motion.span>
        
        <motion.h1 
          variants={fadeUpVariant} initial="hidden" animate="visible" custom={2}
          className="text-4xl md:text-7xl lg:text-8xl font-black italic tracking-tighter uppercase text-white leading-none mb-8"
        >
          Turning Hardship <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-200 to-yellow-200 drop-shadow-[0_0_35px_rgba(59,130,246,0.2)]">into Hope</span>
        </motion.h1>

        <motion.p 
          variants={fadeUpVariant} initial="hidden" animate="visible" custom={3}
          className="text-lg md:text-2xl text-slate-400 max-w-3xl mx-auto font-medium leading-relaxed tracking-wide"
        >
          Every day, millions face circumstances entirely out of their control—from sudden humanitarian crises to deep structural barriers. We look past the hardship to see the incredible potential waiting to be unlocked.
        </motion.p>
      </section>

      {/* ─── CORE MANIFESTO SECTION (THE MISSION & VISION) ─── */}
      <section className="max-w-7xl mx-auto px-6 py-20 lg:py-32 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 relative z-10">
        
        {/* OUR MISSION BLOCK */}
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="bg-gradient-to-br from-slate-900/60 to-slate-900/20 border border-slate-800/60 p-8 md:p-12 rounded-3xl backdrop-blur-md flex flex-col justify-between hover:border-blue-500/30 transition-all duration-500 group"
        >
          <div>
            <div className="flex items-center gap-4 mb-6">
              <span className="w-12 h-[2px] bg-blue-500 block" />
              <h2 className="text-sm font-black tracking-widest uppercase text-blue-400">Our Mission</h2>
            </div>
            <p className="text-2xl md:text-3xl font-bold tracking-tight text-white leading-snug italic">
              "To restore dignity, protect lives, and ignite sustainable progress by providing immediate humanitarian relief, life-saving healthcare access, and inclusive socio-economic opportunities to vulnerable communities worldwide."
            </p>
          </div>
          <div className="mt-12 text-xs font-mono text-slate-500 tracking-wider uppercase group-hover:text-blue-400 transition-colors">
            [ Core Directive 01 // Global Relief ]
          </div>
        </motion.div>

        {/* OUR VISION BLOCK */}
        <motion.div 
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="bg-gradient-to-br from-slate-900/60 to-slate-900/20 border border-slate-800/60 p-8 md:p-12 rounded-3xl backdrop-blur-md flex flex-col justify-between hover:border-yellow-500/30 transition-all duration-500 group"
        >
          <div>
            <div className="flex items-center gap-4 mb-6">
              <span className="w-12 h-[2px] bg-yellow-500 block" />
              <h2 className="text-sm font-black tracking-widest uppercase text-yellow-400">Our Vision</h2>
            </div>
            <p className="text-2xl md:text-3xl font-bold tracking-tight text-white leading-snug italic">
              "A world where crisis does not define a person’s future, where health and ability are not barriers to survival, and where every child and young adult has the resources to build their dreams."
            </p>
          </div>
          <div className="mt-12 text-xs font-mono text-slate-500 tracking-wider uppercase group-hover:text-yellow-400 transition-colors">
            [ Future Target 02 // Generational Power ]
          </div>
        </motion.div>

      </section>

      {/* ─── INTERSECTIONAL STRATEGY (HOW WE OPERATE) ─── */}
      <section className="max-w-5xl mx-auto px-6 py-16 lg:py-24 text-center border-t border-slate-900">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="inline-block px-4 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono uppercase tracking-widest text-slate-400 mb-6"
        >
          The Paradigm Shift
        </motion.div>
        
        <motion.h3
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-3xl md:text-5xl font-black text-white tracking-tight uppercase italic mb-8"
        >
          Moving People from <span className="text-yellow-400">Survival to Success</span>
        </motion.h3>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="text-base md:text-xl text-slate-400 leading-relaxed max-w-4xl mx-auto mb-16 text-left md:text-center"
        >
          We operate at the intersection of immediate relief and long-term empowerment. Whether we are delivering life-saving medical aid to a child, providing assistive tools to a disabled individual, or funding a young entrepreneur's first business venture, our goal remains uniform: to turn potential into power.
        </motion.p>

        {/* 🛠️ Dynamic Pillars Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          {[
            { num: "01", title: "Immediate Relief", desc: "Emergency medical responses and direct asset dispatchments during structural breakdowns." },
            { num: "02", title: "Adaptive Access", desc: "Providing tools, digital systems, and assistance to completely eradicate physical and health boundaries." },
            { num: "03", title: "Socio-Economic Ignition", desc: "Direct seed capital and structural training environments for emerging generational leaders." }
          ].map((pillar, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-6 rounded-2xl bg-slate-900/30 border border-slate-900 hover:bg-slate-900/50 transition-colors"
            >
              <div className="text-xs font-mono font-black text-blue-500 mb-2">{pillar.num}</div>
              <h4 className="text-lg font-bold text-white mb-2">{pillar.title}</h4>
              <p className="text-sm text-slate-400 leading-relaxed">{pillar.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── CALL TO ACTION (ACTION ZONE) ─── */}
      <section className="relative py-24 lg:py-36 bg-gradient-to-t from-blue-950/30 to-transparent border-t border-slate-900 overflow-hidden">
        <div className="max-w-4xl mx-auto text-center px-6 relative z-10">
          <motion.h2 
            initial={{ scale: 0.95, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            className="text-4xl md:text-6xl font-black text-white uppercase italic tracking-tighter mb-6"
          >
            Ready to Make an <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-yellow-400">Enduring Impact?</span>
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-slate-400 text-base md:text-lg max-w-xl mx-auto mb-10 leading-relaxed"
          >
            Join forces with Weren Care today. Your presence, backing, and leverage directly power structural pathways across vulnerable environments global-wide.
          </motion.p>

          <motion.div
            initial={{ y: 15, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <Link 
              href="/donate" // Adjust destination link placeholder to fit your project setup
              className="inline-flex items-center gap-3 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-black uppercase italic tracking-wider text-sm py-4 px-8 rounded-full shadow-[0_0_30px_rgba(59,130,246,0.3)] hover:shadow-[0_0_40px_rgba(59,130,246,0.5)] transition-all duration-300 transform hover:-translate-y-0.5"
            >
              Support Our Mission Today
              <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </motion.div>
        </div>

        {/* Floating grid aesthetics behind the CTA */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_100%,#000_40%,transparent_100%)] opacity-40 pointer-events-none bottom-0" />
      </section>

    </main>
  );
}
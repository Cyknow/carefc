'use client';

import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";

// Components
// import CharityHero from "@/app/_components/charityHome/CharityHero";
import Counter from "@/app/_components/shared/Counter";
import { StarField } from "@/app/_components/charityHome/StarField";

// Data & Hooks
import { HOME_PROGRAMS, STATS } from "@/app/_constantsTypes/ContentRegistry";
import { useNightOps } from "@/app/_hooks/useNightOps";
import { FADE_UP_ANIMATION } from "@/app/_constantsTypes/Animations";
import { useEffect, useState } from 'react';
import WhyChooseUs from './_components/charityHome/WhyChooseUs';
import { useProgramNavigation } from './_hooks/useProgramNavigation';

// Dynamic Imports (Defined OUTSIDE to prevent re-creation on render)
const PartnerForm = dynamic(() => import('@/app/_components/charityHome/PartnerForm'), {
  loading: () => <div className="h-96 bg-white/5 animate-pulse rounded-3xl" />,
  ssr: false 
});

const PartnerLogo = dynamic(() => import('@/app/_components/charityHome/PartnerLogo'), {
  ssr: true // Good for SEO
});

// Force the CharityHero component to load only on the client, turning off server pre-rendering hashes
const CharityHero = dynamic(
  () => import('@/app/_components/charityHome/CharityHero'),
  { ssr: false }
);

export default function Home() {
  const { isNightOps, stars } = useNightOps();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
  setMounted(true);
  }, []);

  // 🚀 Initialize your custom smart navigation engine hook
  const { smartNavigate } = useProgramNavigation();

  return (
    <main className="bg-slate-950 text-white overflow-hidden relative min-h-screen">
      
      {/* --- NIGHT OPS LAYER --- */}
      <AnimatePresence mode="popLayout">
        {mounted && isNightOps && <StarField key="stars" stars={stars} />}
        // {isNightOps && <StarField key="star-layer" stars={stars} />}
      </AnimatePresence>

      <div className="relative z-10">
        <CharityHero />
        
        {/* --- HERO TEXT --- */}
        <section className="relative min-h-[90vh] flex items-center pt-20 md:pt-0">
          <div className="container mx-auto px-[5%] grid md:grid-cols-2 gap-16 items-center">
            <motion.div initial="hidden" animate="visible" variants={FADE_UP_ANIMATION}>
              {isNightOps && (
                <span className="inline-block mb-6 px-4 py-1.5 rounded-full border border-yellow-400/20 text-yellow-400 text-[10px] font-black tracking-widest uppercase bg-yellow-400/5 backdrop-blur-xl">
                  ✨ Night Ops Protocol Active
                </span>
              )}
              
              <h1 className="text-5xl md:text-8xl font-black leading-[0.9] tracking-tighter">
                Building <br/>
                <span className="text-yellow-400">Resilient</span> <br/>
                Communities
              </h1>
              
              <p className="mt-8 text-lg text-slate-400 max-w-lg leading-relaxed">
                Empowering through humanitarian aid, education, and sustainable agriculture. 
                Join our multidimensional mission for global impact.
              </p>
              
              <div className="mt-10 flex flex-wrap gap-5">
                <Link href="/donate" className="px-10 py-4 rounded-2xl font-black text-slate-900 bg-yellow-400 hover:scale-105 transition-all">
                  Donate Now
                </Link>
                <Link href="/mission" className="px-10 py-4 rounded-2xl border border-white/10 hover:bg-white/5 transition-all font-bold">
                  Learn More
                </Link>
              </div>
            </motion.div>

            <div className="hidden md:flex justify-center relative">
              <div className="absolute -inset-20 bg-blue-600/10 rounded-full blur-[120px] animate-pulse" />
              <div className="relative p-4 rounded-full border border-white/5 bg-white/5 backdrop-blur-2xl">
                <Image 
                  src="/download (1).jpg" 
                  alt="Weren Care Impact" 
                  className="rounded-full object-cover shadow-2xl" 
                  width={550}
                  height={550}
                  priority
                />
              </div>
            </div>
          </div>
        </section>

        {/* --- STATS SECTION --- */}
        <section className="py-24 border-y border-white/5 bg-slate-950/50 backdrop-blur-md">
          <div className="container mx-auto px-[5%] grid grid-cols-2 lg:grid-cols-4 gap-12 text-center">
            {STATS.map((item) => (
              <motion.div key={item.label} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={FADE_UP_ANIMATION}>
                <h3 className="text-5xl font-black text-yellow-400 tabular-nums">
                  <Counter value={item.val} suffix={item.suf} decimals={item.decimals || 0} />
                </h3>
                <p className="text-slate-500 text-[10px] uppercase tracking-[0.3em] font-bold mt-3">{item.label}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* --- PROGRAMS SECTION --- */}
        <section className="py-32">
          <div className="container mx-auto px-[5%]">
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-20">What We <span className="text-yellow-400">Do</span></h2>
            <div className="grid md:grid-cols-2 gap-10">
              {HOME_PROGRAMS.map((p, index) => (
                <motion.div key={p.title} whileHover={{ y: -10 }} className="group p-12 rounded-[3rem] bg-white/5 border border-white/10 hover:border-yellow-400/30 transition-all relative overflow-hidden">
                  <span className="absolute top-8 right-12 text-8xl font-black text-white/[0.02] italic">{String(index + 1).padStart(2, '0')}</span>
                  <h3 className="text-3xl font-bold mb-6">{p.title}</h3>
                  <p className="text-slate-400 text-lg mb-10 leading-relaxed">{p.desc}</p>
                  {/* 🚀 FIXED: Swapped <Link> for a semantic click button attached to your smart handler */}
              <button 
                type="button"
                onClick={() => smartNavigate(p)}
                className="border-3 p-3 px-4 w-fit rounded-full border-white animate-pulse shadow-[0_0_25px_rgba(255,255,255,0.2)] text-yellow-400 font-black text-xs uppercase tracking-widest flex items-center gap-2 cursor-pointer hover:bg-white/10 transition-colors"
              >
                Explore Program <span>→</span>
              </button>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* --- PARTNER SECTION --- */}
        <div className="space-y-0">
          <PartnerLogo />
          <WhyChooseUs/>
          <PartnerForm /> 
                   
        </div>
      </div>
    </main>
  );
}
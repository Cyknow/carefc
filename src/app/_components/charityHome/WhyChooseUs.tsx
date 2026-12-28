'use client';

import { LazyMotion, domMax, m, AnimatePresence } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import { useNightOps } from '@/app/_hooks/useNightOps';
import { PILLARS, REDEFINING_AID_POINTS } from '@/app/_constantsTypes/ContentRegistry';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
};

const WhyChooseUs = () => {
  const { isNightOps, stars } = useNightOps(45);

  return (
    <LazyMotion features={domMax}>
      <div className="relative bg-slate-950 text-white min-h-screen overflow-hidden selection:bg-yellow-400 selection:text-black">
        
        {/* --- DYNAMIC STAR LAYER --- */}
        <AnimatePresence>
          {isNightOps && (
            <m.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-0 pointer-events-none"
            >
              {stars.map((star) => (
                <m.div
                  key={star.id}
                  className="absolute rounded-full bg-white/80"
                  style={{
                    width: star.size,
                    height: star.size,
                    left: `${star.x}%`,
                    top: `${star.y}%`,
                    boxShadow: `0 0 ${star.size * 2}px white`,
                  }}
                  animate={{
                    opacity: [0.2, 1, 0.2],
                    x: [0, star.moveX],
                    y: [0, star.moveY],
                  }}
                  transition={{
                    duration: star.duration,
                    repeat: Infinity,
                    ease: "linear",
                    opacity: { duration: star.twinkleDuration, repeat: Infinity }
                  }}
                />
              ))}
            </m.div>
          )}
        </AnimatePresence>

        <div className="relative z-10">
          {/* --- HERO SECTION --- */}
          <section className="relative py-24 text-center">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.1),transparent_70%)] -z-10" />
            <div className="container mx-auto px-6">
              {isNightOps && (
                <m.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="inline-block mb-6 px-4 py-1.5 rounded-full border border-yellow-400/30 text-yellow-400 text-[10px] font-black tracking-[0.2em] bg-yellow-400/10 backdrop-blur-xl uppercase"
                >
                  ✨ Night-Vision protocol Active
                </m.div>
              )}
              <m.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-5xl md:text-8xl font-black mb-6 italic uppercase tracking-tighter"
              >
                Why Your Trust <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-400 to-slate-700">
                  Is Well Placed
                </span>
              </m.h1>
            </div>
          </section>

          {/* --- PILLARS GRID --- */}
          <section className="py-20">
            <div className="container mx-auto px-6 grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {PILLARS.map((pillar, index) => {
                const Icon = pillar.icon; 
                return (
                  <m.div
                    key={index}
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    whileHover={{ y: -12, backgroundColor: "rgba(255,255,255,0.08)" }}
                    className="p-10 rounded-[2.5rem] bg-white/5 border border-white/10 backdrop-blur-2xl transition-all duration-500 group"
                  >
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-8 bg-yellow-400/10 text-yellow-400 group-hover:bg-yellow-400 group-hover:text-black transition-all duration-500 shadow-xl">
                      <Icon className="w-8 h-8" />
                    </div>
                    <h3 className="text-2xl font-black mb-4 group-hover:text-yellow-400 transition-colors uppercase italic leading-none">
                      {pillar.title}
                    </h3>
                    <p className="text-slate-400 leading-relaxed text-sm font-bold opacity-80 group-hover:opacity-100">
                      {pillar.desc}
                    </p>
                  </m.div>
                );
              })}
            </div>
          </section>

          {/* --- THE COMPARISON CARD --- */}
          <section className="py-20 pb-32">
            <div className="container mx-auto px-6">
              <div className="bg-slate-900/40 backdrop-blur-3xl rounded-[4rem] p-10 md:p-20 border border-white/5 shadow-3xl relative overflow-hidden">
                <div className="grid lg:grid-cols-2 gap-16 items-center">
                  <div>
                    <h2 className="text-4xl md:text-5xl font-black mb-10 text-white italic uppercase tracking-tighter leading-none">
                      Redefining <br/> Humanitarian Aid
                    </h2>
                    <div className="space-y-8">
                      {REDEFINING_AID_POINTS.map((text, i) => (
                        <div key={i} className="flex items-start gap-5 group">
                          <div className="mt-1 bg-yellow-400 rounded-full p-1.5 text-slate-950 shadow-[0_0_20px_rgba(250,204,21,0.5)] transition-transform group-hover:rotate-12">
                            <ShieldCheck className="w-5 h-5" />
                          </div>
                          <p className="text-slate-200 text-lg font-black tracking-tight uppercase italic">{text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="relative flex items-center justify-center">
                     <m.div 
                       animate={{ 
                         scale: [1, 1.03, 1],
                         boxShadow: ["0 0 40px rgba(250,204,21,0.05)", "0 0 70px rgba(250,204,21,0.2)", "0 0 40px rgba(250,204,21,0.05)"] 
                       }}
                       transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                       className="text-center p-16 bg-black/40 backdrop-blur-md rounded-[4rem] border border-white/10"
                     >
                        <span className="text-yellow-400 text-8xl font-black italic tracking-tighter leading-none block">92%</span>
                        <p className="text-white/60 font-black mt-4 uppercase tracking-[0.4em] text-[10px]">Efficiency Rating</p>
                     </m.div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </LazyMotion>
  );
};

export default WhyChooseUs;
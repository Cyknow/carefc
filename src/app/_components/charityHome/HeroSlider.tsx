'use client';

import { useEffect, useState } from "react";
import { m, LazyMotion, domMax } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { HERO_SLIDES } from "@/app/_constantsTypes/Hero";

export const HeroSlider = () => {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="h-[420px] bg-slate-900/20 animate-pulse" />;

  return (
    <LazyMotion features={domMax}>
      <div className="relative w-full overflow-hidden mt-16 group">
        <m.div 
          className="flex w-max gap-6 py-10"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 40, ease: "linear", repeat: Infinity }}
          // Pause logic handled by Framer Motion for better performance
          style={{ cursor: 'grab' }}
        >
          {[...HERO_SLIDES, ...HERO_SLIDES].map((slide, index) => (
            <m.div
              key={`${slide.title}-${index}`}
              whileHover={{ scale: 1.02, y: -10 }}
              onClick={() => router.push(slide.path)}
              className="relative flex-none w-[260px] h-[360px] md:w-[320px] md:h-[420px] rounded-[2.5rem] overflow-hidden cursor-pointer border border-white/10 shadow-2xl group/card"
            >
              <Image
                src={slide.img}
                alt={slide.title}
                fill
                priority // <--- Add this property
                className="object-cover"
                sizes="(max-width: 768px) 260px, 320px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
              <div className="absolute bottom-0 w-full p-8 text-left">
                <p className="text-yellow-400 text-[10px] font-black tracking-widest uppercase mb-2">Impact Sector</p>
                <h3 className="text-white font-bold text-xl leading-tight">{slide.title}</h3>
                <div className="mt-4 w-10 h-1 bg-yellow-400 group-hover/card:w-20 transition-all duration-500" />
              </div>
            </m.div>
          ))}
        </m.div>
      </div>
    </LazyMotion>
  );
};
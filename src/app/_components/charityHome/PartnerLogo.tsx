'use client';

import { LazyMotion, domMax, m } from "framer-motion";
import Image from "next/image";
import { PARTNERS } from "@/app/_constantsTypes/Partner";
import { useEffect, useState } from "react";

const PartnerLogo = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Triple the list to ensure no gaps on 4k monitors
  // Duplicate list for seamless infinite loop
  const displayPartners = [...PARTNERS, ...PARTNERS, ...PARTNERS];

  if (!mounted) return <div className="h-32 bg-slate-950" />;
  return (
    <div className="relative w-full overflow-hidden py-16 bg-slate-950/50 border-t border-white/5">
      {/* Cinematic Edge Fades - Using CSS for performance */}
      <div className="absolute inset-y-0 left-0 w-24 md:w-48 bg-gradient-to-r from-slate-950 to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-24 md:w-48 bg-gradient-to-l from-slate-950 to-transparent z-10 pointer-events-none" />

      {/* LazyMotion reduces bundle size significantly */}
      <LazyMotion features={domMax}>
        <m.div
          className="flex items-center w-max"
          animate={{ x: ["0%", "-33.33%"] }} // Adjusted to match triple-duplication for ultra-wide screens
          transition={{
            duration: 35,
            ease: "linear",
            repeat: Infinity,
          }}
        >
          {displayPartners.map((partner, i) => (
            <div
              key={`${partner.name}-${i}`}
              className="flex-none px-10 md:px-16 grayscale opacity-30 hover:grayscale-0 hover:opacity-100 transition-all duration-700 ease-out group"
            >
              <div className="relative h-10 w-28 md:h-12 md:w-40 transition-transform group-hover:scale-110">
                <Image
                  src={partner.logo}
                  alt={`${partner.name} logo`}
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 112px, 160px"
                  loading="lazy"
                />
              </div>
            </div>
          ))}
        </m.div>
      </LazyMotion>
    </div>
  );
};

export default PartnerLogo;
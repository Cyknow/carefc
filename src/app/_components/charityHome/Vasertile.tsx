'use client';

import { m } from "framer-motion";
import { 
  VASERTILE_DATA, 
  GLOBAL_VARIANTS 
} from "@/app/_constantsTypes/ContentRegistry";

export default function Vasertile() {
  return (
    <section className="relative py-24 bg-transparent overflow-hidden">
      <m.div 
        className="container mx-auto px-6"
        variants={GLOBAL_VARIANTS.container}
        // initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
      >
        {/* SECTION HEADER */}
        <div className="mb-16">
          <m.h2 
            variants={GLOBAL_VARIANTS.itemFadeUp}
            className="text-4xl md:text-6xl font-black text-white uppercase tracking-tighter"
          >
            Our <span className="text-gray-500">Versatile</span> <br /> 
            Infrastructure
          </m.h2>
          <m.div 
            variants={GLOBAL_VARIANTS.itemFadeUp}
            className="w-24 h-1 bg-gradient-to-r from-white to-transparent mt-6"
          />
        </div>

        {/* GRID LAYOUT */}
        <div className="grid lg:grid-cols-3 gap-12">
          {VASERTILE_DATA.map((item) => (
            <m.div
              key={item.id}
              variants={GLOBAL_VARIANTS.itemFadeUp}
              whileHover={{ y: -10 }}
              className="relative group"
            >
              {/* Background Glow Effect */}
              <div 
                className="absolute -inset-4 rounded-[2rem] opacity-0 group-hover:opacity-10 transition-opacity duration-500 blur-2xl"
                style={{ backgroundColor: item.color }}
              />

              <div className="relative border-t border-white/10 pt-8">
                <span 
                  className="text-5xl font-black opacity-20 mb-4 block transition-opacity group-hover:opacity-100"
                  style={{ color: item.color }}
                >
                  {item.id}
                </span>
                
                <h3 className="text-2xl font-bold text-white mb-4 group-hover:translate-x-2 transition-transform duration-300">
                  {item.title}
                </h3>
                
                <p className="text-gray-400 text-sm leading-relaxed mb-6">
                  {item.desc}
                </p>

                <div className="flex items-center gap-3">
                  <div className="h-px w-8 bg-white/20" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-white/60">
                    {item.stats}
                  </span>
                </div>
              </div>
            </m.div>
          ))}
        </div>
      </m.div>

      {/* LIGHTER DECORATIVE ELEMENT */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-full h-px bg-gradient-to-r from-transparent via-white/5 to-transparent pointer-events-none" />
    </section>
  );
}
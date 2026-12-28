'use client';

import { LazyMotion, domMax, m } from 'framer-motion';
import { useProgramLogic } from '@/app/_hooks/useProgramLogic';
import { ProgramProps, COLOR_MAPS } from '@/app/_constantsTypes/ContentRegistry';
import { useRouter } from 'next/navigation';

// Extended props to include the non-blocking auth loading state
// interface ExtendedProgramProps extends ProgramProps {
//   isAuthLoading?: boolean;
//   href: string; // 👈
  
// }

// We add 'href' to the Omit list so we can redefine it safely below
interface ExtendedProgramProps extends Omit<ProgramProps, 'subtitle' | 'features' | 'stats' | 'accentColor' | 'href'> {
  isAuthLoading?: boolean;
  href?: string; // 👈 Now this '?' optional flag works perfectly!
  isLoggedIn?: boolean;
  subtitle?: string;
  features?: Array<{ h: string; p: string; link: string }>;
  stats?: Array<{ label: string; value?: string; baseValue?: number; suffix?: string }>;
  accentColor?: keyof typeof COLOR_MAPS.bg; 
}

// 1. We map over ProgramProps to make specific fields optional so TypeScript stops blocking renders when they aren't provided.
// interface ExtendedProgramProps extends Omit<ProgramProps, 'subtitle' | 'features' | 'stats' | 'accentColor'> {
//   isAuthLoading?: boolean;
//   href?: string; 
//   isLoggedIn?: boolean;
//   // Overriding them here with '?' makes them completely optional safely
//   subtitle?: string;
//   features?: Array<{ h: string; p: string; link: string }>;
//   stats?: Array<{ label: string; value?: string; baseValue?: number; suffix?: string }>;
//   accentColor?: keyof typeof COLOR_MAPS.bg; 
// }

const ProgramTemplate = ({ 
  title, 
  subtitle="", 
  description, 
  features=[], 
  stats=[], 
  accentColor="blue", 
  isLoggedIn = false,
  isAuthLoading = false 
}: ExtendedProgramProps) => {
  
  const { calculateGrowth, handlePrint } = useProgramLogic(isLoggedIn);
  const router = useRouter();

  const handleNavigation = (link: string) => {
    if (link.startsWith('http')) {
      window.open(link, '_blank', 'noopener,noreferrer');
    } else {
      router.push(link);
    }
  };

  return (
    <LazyMotion features={domMax}>
      <div className="min-h-screen bg-slate-950 text-white selection:bg-yellow-400 selection:text-black">
        
        {/* --- WEB VIEW --- */}
        <div className="print:hidden">
          {/* Hero Section */}
          <section className="h-[60vh] md:h-[70vh] relative flex items-center justify-center overflow-hidden">
            <div className={`absolute inset-0 opacity-20 blur-[120px] rounded-full ${COLOR_MAPS.bg[accentColor]}`} />
            <div className="relative z-10 text-center px-6">
              <m.h1 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-5xl md:text-8xl font-black uppercase italic tracking-tighter leading-[0.85]"
              >
                {title}
              </m.h1>
              <m.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="mt-6 tracking-[0.6em] text-yellow-400 font-black uppercase text-xs md:text-sm"
              >
                {subtitle}
              </m.p>
            </div>
          </section>

          {/* Stats Grid */}
          <section className="max-w-7xl mx-auto px-6 -mt-24 relative z-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <m.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white/5 backdrop-blur-2xl border border-white/10 p-10 rounded-[2.5rem] shadow-2xl"
              >
                <h4 
                suppressHydrationWarning
                className={`text-4xl font-black tabular-nums ${COLOR_MAPS.text[accentColor]}`}>
                {stat.baseValue 
                  ? `${stat.suffix || ''}${Number(calculateGrowth(stat.baseValue)).toLocaleString('en-US')}` 
                  : stat.value
                } 
              </h4>
                {/* <h4 className={`text-4xl font-black tabular-nums ${COLOR_MAPS.text[accentColor]}`}>
                  {stat.baseValue ? `${stat.suffix || ''}${calculateGrowth(stat.baseValue)}` : stat.value} 
                </h4> */}
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mt-2 font-bold">{stat.label}</p>
              </m.div>
            ))}
          </section>

          {/* Content Section */}
          <section className="max-w-6xl mx-auto px-6 py-32 grid lg:grid-cols-2 gap-20 items-start">
            <m.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <h2 className="text-4xl font-black uppercase italic mb-8">Our Mission</h2>
              <p className="text-slate-400 leading-relaxed text-xl mb-10">{description}</p>
              
              <div className="relative group inline-block">
                <button 
                  onClick={handlePrint}
                  disabled={isAuthLoading}
                  className={`px-12 py-5 rounded-2xl font-black text-white transition-all shadow-xl hover:scale-105 active:scale-95 flex items-center gap-3 ${COLOR_MAPS.bg[accentColor]} ${(!isLoggedIn && !isAuthLoading) ? 'opacity-60 grayscale' : ''} disabled:opacity-50`}
                >
                  {isAuthLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      VERIFYING...
                    </span>
                  ) : isLoggedIn ? (
                    'DOWNLOAD BRIEFING PDF'
                  ) : (
                    '🔒 SIGN IN TO ACCESS PDF'
                  )}
                </button>
                
                {!isLoggedIn && !isAuthLoading && (
                  <p className="mt-4 text-[10px] text-yellow-400 font-black tracking-widest uppercase animate-pulse">
                    * Restricted to Authorized Personnel Only
                  </p>
                )}
              </div>
            </m.div>

            {/* Initiatives Column */}
            <div className="space-y-6">
              <h2 className="text-2xl font-black uppercase tracking-widest text-yellow-400 mb-8 underline decoration-4 underline-offset-8">Key Initiatives</h2>
              {features.map((item, idx) => (
                <m.div 
                  key={idx} 
                  whileHover={{ x: 10 }}
                  onClick={() => handleNavigation(item.link)}
                  className="border-l-2 border-white/5 pl-8 py-4 cursor-pointer group hover:border-yellow-400 transition-all"
                >
                  <h3 className="text-white font-black uppercase text-lg mb-2 italic group-hover:text-yellow-400 transition-colors flex items-center gap-2">
                    {item.h}
                    <span className="text-xs opacity-0 group-hover:opacity-100 transition-all">→</span>
                  </h3>
                  <p className="text-slate-500 text-sm leading-relaxed group-hover:text-slate-300 transition-colors">{item.p}</p>
                </m.div>
              ))}
            </div>
          </section>
        </div>

        {/* --- PRINT-ONLY BRIEFING LAYOUT --- */}
        {isLoggedIn && (
          <div className="hidden print:block p-12 text-black bg-white min-h-screen relative font-serif">
            <div className="absolute inset-0 flex items-center justify-center opacity-[0.04] pointer-events-none -rotate-45 overflow-hidden">
              <h1 className="text-[150px] font-black whitespace-nowrap">WCC CLASSIFIED</h1>
            </div>

            <div className="relative z-10 border-4 border-black p-8 h-full">
              <div className="border-b-4 border-black pb-4 mb-8 flex justify-between items-end">
                <div>
                  <h1 className="text-4xl font-black uppercase tracking-tighter">Weren-Care Charity</h1>
                  <p className="text-sm font-bold uppercase tracking-widest text-gray-600">Official Operations Briefing</p>
                </div>
                <p className="text-xs font-mono">CODE: {title.substring(0,3).toUpperCase()}-2026</p>
              </div>

              <h2 className="text-5xl font-black mb-2 uppercase italic">{title}</h2>
              <p className="text-blue-600 font-bold uppercase tracking-[0.3em] mb-12">{subtitle}</p>

              <div className="grid grid-cols-3 gap-8 mb-12">
                {stats.map((s, i) => (
                  <div key={i} className="border-l-2 border-black pl-4">
                    <span className="text-[9px] uppercase block text-gray-500">{s.label}</span>
                    <span className="text-2xl font-black">
                      {s.baseValue ? `${s.suffix || ''}${calculateGrowth(s.baseValue)}` : s.value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mb-12">
                <h3 className="text-xl font-black uppercase bg-black text-white px-4 py-1 inline-block mb-4">Strategic Summary</h3>
                <p className="text-gray-800 leading-relaxed text-lg">{description}</p>
              </div>

              <div className="mt-auto pt-20 text-[10px] text-gray-400 font-mono text-center">
                <p>DIGITAL SIGNATURE VERIFIED: WCC-GLOBAL-OPS-{new Date().getFullYear()}</p>
                <p className="mt-1">CONFIDENTIAL — DO NOT DISTRIBUTE</p>
              </div>
            </div>
          </div>
        )}

        <style>{`
          @media print {
            @page { size: A4; margin: 0; }
            body { background: white !important; -webkit-print-color-adjust: exact; }
            .print\\:hidden { display: none !important; }
            .print\\:block { display: block !important; }
          }
        `}</style>
      </div>
    </LazyMotion>
  );
};

export default ProgramTemplate;





// 'use client';

// import { LazyMotion, domMax, m } from 'framer-motion';
// import { useProgramLogic } from '@/app/_hooks/useProgramLogic';
// import { ProgramProps, COLOR_MAPS } from '@/app/_constantsTypes/Programs';

// const ProgramTemplate = ({ 
//   title, subtitle, description, features, stats, accentColor, isLoggedIn = false 
// }: ProgramProps) => {
  
//   const { calculateGrowth, handlePrint } = useProgramLogic(isLoggedIn);

//   return (
//     <LazyMotion features={domMax}>
//       <div className="min-h-screen bg-slate-950 text-white selection:bg-yellow-400 selection:text-black">
        
//         {/* --- WEB VIEW --- */}
//         <div className="print:hidden">
//           {/* Hero Section */}
//           <section className="h-[60vh] md:h-[70vh] relative flex items-center justify-center overflow-hidden">
//             <div className={`absolute inset-0 opacity-20 blur-[120px] rounded-full ${COLOR_MAPS.bg[accentColor]}`} />
//             <div className="relative z-10 text-center px-6">
//               <m.h1 
//                 initial={{ opacity: 0, scale: 0.9 }}
//                 animate={{ opacity: 1, scale: 1 }}
//                 className="text-5xl md:text-8xl font-black uppercase italic tracking-tighter leading-[0.85]"
//               >
//                 {title}
//               </m.h1>
//               <m.p 
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: 1 }}
//                 transition={{ delay: 0.3 }}
//                 className="mt-6 tracking-[0.6em] text-yellow-400 font-black uppercase text-xs md:text-sm"
//               >
//                 {subtitle}
//               </m.p>
//             </div>
//           </section>

//           {/* Stats Grid */}
//           <section className="max-w-7xl mx-auto px-6 -mt-24 relative z-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
//             {stats.map((stat, i) => (
//               <m.div 
//                 key={i}
//                 initial={{ opacity: 0, y: 20 }}
//                 whileInView={{ opacity: 1, y: 0 }}
//                 viewport={{ once: true }}
//                 transition={{ delay: i * 0.1 }}
//                 className="bg-white/5 backdrop-blur-2xl border border-white/10 p-10 rounded-[2.5rem] shadow-2xl"
//               >
//                 <h4 className={`text-4xl font-black tabular-nums ${COLOR_MAPS.text[accentColor]}`}>
//                   {stat.baseValue ? `${stat.suffix || ''}${calculateGrowth(stat.baseValue)}` : stat.value}
//                 </h4>
//                 <p className="text-[10px] uppercase tracking-[0.2em] text-slate-500 mt-2 font-bold">{stat.label}</p>
//               </m.div>
//             ))}
//           </section>

//           {/* Content Section */}
//           <section className="max-w-6xl mx-auto px-6 py-32 grid lg:grid-cols-2 gap-20 items-start">
//             <m.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
//               <h2 className="text-4xl font-black uppercase italic mb-8">Our Mission</h2>
//               <p className="text-slate-400 leading-relaxed text-xl mb-10">{description}</p>
              
//               <div className="relative group inline-block">
//                 <button 
//                   onClick={handlePrint}
//                   className={`px-12 py-5 rounded-2xl font-black text-white transition-all shadow-xl hover:scale-105 active:scale-95 flex items-center gap-3 ${COLOR_MAPS.bg[accentColor]} ${!isLoggedIn ? 'opacity-60 grayscale' : ''}`}
//                 >
//                   {!isLoggedIn ? '🔒 SIGN IN TO ACCESS PDF' : 'DOWNLOAD BRIEFING PDF'}
//                 </button>
//                 {!isLoggedIn && (
//                   <p className="mt-4 text-[10px] text-yellow-400 font-black tracking-widest uppercase animate-pulse">
//                     * Restricted to Authorized Personnel Only
//                   </p>
//                 )}
//               </div>
//             </m.div>

//             {/* Initiatives Column */}
//             <div className="space-y-6">
//               <h2 className="text-2xl font-black uppercase tracking-widest text-yellow-400 mb-8 underline decoration-4 underline-offset-8">Key Initiatives</h2>
//               {features.map((item, idx) => (
//                 <m.div 
//                   key={idx} 
//                   whileHover={{ x: 10 }}
//                   className="border-l-2 border-white/5 pl-8 py-4 cursor-pointer group hover:border-yellow-400 transition-all"
//                 >
//                   <h3 className="text-white font-black uppercase text-lg mb-2 italic group-hover:text-yellow-400 transition-colors">
//                     {item.h}
//                   </h3>
//                   <p className="text-slate-500 text-sm leading-relaxed group-hover:text-slate-300 transition-colors">{item.p}</p>
//                 </m.div>
//               ))}
//             </div>
//           </section>
//         </div>

//         {/* --- PRINT-ONLY BRIEFING LAYOUT --- */}
//         {isLoggedIn && (
//           <div className="hidden print:block p-12 text-black bg-white min-h-screen relative font-serif">
//              {/* Security Watermark */}
//             <div className="absolute inset-0 flex items-center justify-center opacity-[0.04] pointer-events-none -rotate-45 overflow-hidden">
//               <h1 className="text-[150px] font-black whitespace-nowrap">WCC CLASSIFIED</h1>
//             </div>

//             <div className="relative z-10 border-4 border-black p-8 h-full">
//               <div className="border-b-4 border-black pb-4 mb-8 flex justify-between items-end">
//                 <div>
//                   <h1 className="text-4xl font-black uppercase tracking-tighter">Weren-Care Charity</h1>
//                   <p className="text-sm font-bold uppercase tracking-widest text-gray-600">Official Operations Briefing</p>
//                 </div>
//                 <p className="text-xs font-mono">CODE: {title.substring(0,3).toUpperCase()}-2026</p>
//               </div>

//               <h2 className="text-5xl font-black mb-2 uppercase italic">{title}</h2>
//               <p className="text-blue-600 font-bold uppercase tracking-[0.3em] mb-12">{subtitle}</p>

//               <div className="grid grid-cols-3 gap-8 mb-12">
//                 {stats.map((s, i) => (
//                   <div key={i} className="border-l-2 border-black pl-4">
//                     <span className="text-[9px] uppercase block text-gray-500">{s.label}</span>
//                     <span className="text-2xl font-black">
//                       {s.baseValue ? calculateGrowth(s.baseValue) : s.value}
//                     </span>
//                   </div>
//                 ))}
//               </div>

//               <div className="mb-12">
//                 <h3 className="text-xl font-black uppercase bg-black text-white px-4 py-1 inline-block mb-4">Strategic Summary</h3>
//                 <p className="text-gray-800 leading-relaxed text-lg">{description}</p>
//               </div>

//               <div className="mt-auto pt-20 text-[10px] text-gray-400 font-mono text-center">
//                 <p>DIGITAL SIGNATURE VERIFIED: WCC-GLOBAL-OPS-{new Date().getFullYear()}</p>
//               </div>
//             </div>
//           </div>
//         )}

//         <style>{`
//           @media print {
//             @page { size: A4; margin: 0; }
//             body { background: white !important; -webkit-print-color-adjust: exact; }
//             .print\\:hidden { display: none !important; }
//             .print\\:block { display: block !important; }
//           }
//         `}</style>
//       </div>
//     </LazyMotion>
//   );
// };

// export default ProgramTemplate;
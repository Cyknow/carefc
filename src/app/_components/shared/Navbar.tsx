'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ChevronDown, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '@/app/_context/AuthContext'; // Check your path
import { useNavbar } from '@/app/_hooks/useNavbar';
import { NAV_ITEMS, NavPath } from '@/app/_constantsTypes/Navigation';
import { ActionHub } from './ActionHub';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const pathname = usePathname();
  const nav = useNavbar();

  const getLinkStyle = (path: string) => 
    `relative transition-all duration-300 hover:text-[#FFD700] rounded-md border-3 p-1.5 border-white flex flex-col items-center  ${
      pathname === path ? 'text-[#FFD700] font-extrabold ' : 'text-white animate-bounce shadow-[0_0_25px_rgba(255, 255, 255, 0.8)]'
      
    }`;

  return (
    <div className="sticky top-0 z-50">
      
      {/* --- TOP BAR --- */}
      <div className={`bg-[#001F5C] text-[#F0F8FF] px-[5%] flex justify-between items-center text-[10px] md:text-xs transition-all duration-500 relative ${
          nav.isScrolled ? 'lg:max-h-0 lg:py-0 lg:opacity-0 lg:pointer-events-none py-2' : 'max-h-12 py-2 opacity-100'
        }`}>
        
        <div className="flex gap-4 items-center">
          <Link href="/" className={getLinkStyle('/')}>CHARITY</Link>
          {/* <span className='relative inline-flex items-center justify-center px-2 text-white font-bold rounded-md border-2 border-white'>
            ❤️
            <span className='absolute inset-0 rounded-md border-2 border-white animate-ping shadow-[0_0_25px_rgba(255, 255, 255, 0.8)]'></span>
            </span> */}
          <Link href="/portfolio" className={getLinkStyle('/portfolio')}>💖ECOSYSTEM</Link>
        </div>

        {/* <div className="relative">
          <motion.button
            onClick={() => nav.setIsActionOpen(!nav.isActionOpen)}
            className="flex items-center gap-2 bg-[#FFD700] text-[#001F5C] font-black px-3 py-1 rounded-full relative active:scale-95"
          >
            <Heart size={12} fill="currentColor" />
            <span className="tracking-tighter uppercase font-black text-[9px] md:text-[10px]">
              {isAuthenticated ? `CMD: ${user?.role}` : "JOIN MISSION"}
            </span>
            <ChevronDown size={12} className={`transition-transform ${nav.isActionOpen ? 'rotate-180' : ''}`} />
          </motion.button>
        </div> */}
        
        <ActionHub 
          isOpen={nav.isActionOpen} 
          setIsOpen={nav.setIsActionOpen} 
        />

      </div>

      {/* --- MAIN NAV --- */}
      <nav className={`bg-[#F0F8FF]/95 backdrop-blur-md px-[5%] flex justify-between items-center shadow-md transition-all duration-300 ${nav.isScrolled ? 'py-2' : 'py-4'}`}>
        <div className="flex items-center gap-4">
          <button onClick={() => nav.setIsMobileMenuOpen(true)} className="lg:hidden text-[#001F5C]">
            <Menu size={24} />
          </button>
          
          <Link href="/" className="hover:scale-105 transition-transform">
             <Image src="/CYKNOW LOGO.jpg" 
             alt="Logo" 
             width={150} 
             height={50} 
             priority // 👈 This tells Next.js to render the main logo instantly above the fold
             className="h-8 md:h-10 w-auto rounded-xl" 
             />
          </Link>

          <div className="hidden lg:flex gap-2">
            {(Object.keys(NAV_ITEMS) as NavPath[]).map((key) => {
              const item = NAV_ITEMS[key];
              const isActive = pathname === item.path;
              return (
                <div key={key} className="relative group" onMouseMove={nav.handleMouseMove}>
                  <Link href={item.path} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${isActive ? "bg-[#001F5C] text-white" : "text-[#001F5C] hover:bg-blue-50"}`}>
                    {item.label}
                  </Link>

                  {/* TOOLTIP: pointer-events-none prevents overlap flickering */}
                  <motion.div style={{ position: 'fixed', left: nav.tooltipX, top: nav.tooltipY, pointerEvents: 'none' }} className="hidden group-hover:block z-[100]">
                    <motion.div 
                    className="bg-[#001F5C] text-white text-[10px] py-1.5 px-3 rounded-md shadow-2xl border border-white/20 backdrop-blur-md"
                    // className="bg-[#001F5C] text-white text-[9px] py-1 px-2 rounded shadow-xl border border-white/20"
                    >
                      {item.tooltip}
                    </motion.div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </nav>

      {/* --- MOBILE OVERLAY (Matches nav.png) --- */}
      <AnimatePresence>
        {nav.isMobileMenuOpen && (
          <>
          <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          exit={{ opacity: 0 }}
          onClick={(e) => {
        if (e.target === e.currentTarget) nav.setIsMobileMenuOpen(false);
      }}
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"/>
          {/* // className="fixed inset-0 bg-[#F0F8FF] z-[100] flex flex-col p-8 pt-24" */}
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} 
          className="fixed left-0 right-0 top-16 lg:hidden bg-[#F0F8FF] border-t border-gray-200 flex flex-col p-6 space-y-3 shadow-2xl z-50"
          >
            {/* <div className="flex flex-col space-y-8"> */}
              {(Object.keys(NAV_ITEMS) as NavPath[]).map((key) => (
                <Link key={key} href={NAV_ITEMS[key].path} onClick={() => nav.setIsMobileMenuOpen(false)} 
                className="text-[#001F5C] font-bold border-b border-gray-100 pb-2 capitalize"
                // className="text-[#001F5C] text-3xl font-black text-left"
                >
                  {NAV_ITEMS[key].label}
                </Link>
              ))}
            {/* </div> */}
            <button onClick={() => nav.setIsMobileMenuOpen(false)}
            className="mt-4 text-[10px] text-gray-400 uppercase font-black tracking-widest">
              Close Menu ✕
              {/* <X size={14} /> */}
            </button>
          </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Navbar;
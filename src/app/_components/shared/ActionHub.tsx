'use client';

import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ChevronDown, LogOut } from 'lucide-react';
import { useAuth } from '@/app/_context/AuthContext';

interface ActionHubProps {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
}

export const ActionHub = ({ isOpen, setIsOpen }: ActionHubProps) => {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <div className="relative">
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        animate={{ 
          boxShadow: isOpen 
            ? "0px 0px 0px transparent" 
            : ["0px 0px 8px #FFD700", "0px 0px 18px #FFD700", "0px 0px 8px #FFD700"] 
        }}
        transition={{ repeat: Infinity, duration: 2.5 }}
        className="flex items-center gap-2 bg-[#FFD700] text-[#001F5C] font-black px-4 py-1.5 rounded-full z-[70] relative active:scale-95"
      >
        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}>
          <Heart size={14} fill="currentColor" />
        </motion.div>
        <span className="tracking-tighter text-[10px] md:text-xs">
          {isAuthenticated ? `COMMAND: ${user?.role?.toUpperCase()}` : "JOIN THE MISSION"}
        </span>
        <ChevronDown size={14} className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop to close on click outside */}
            <div className="fixed inset-0 z-[60]" onClick={() => setIsOpen(false)} />
            
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 10 }} 
              exit={{ opacity: 0, y: -10 }} 
              className="absolute right-0 top-full w-56 bg-[#001F5C] border border-white/10 rounded-2xl shadow-2xl z-[70] backdrop-blur-xl p-2"
            >
              {isAuthenticated ? (
                <div className="flex flex-col text-sm">
                  <div className="px-4 py-2 text-[9px] text-white/40 uppercase tracking-widest border-b border-white/5 mb-1">
                    Authenticated Access
                  </div>
                  {user?.role === 'regularUser' && <Link href="/dasboard/userDb" className="px-4 py-2 hover:bg-white/10 rounded-lg text-white">My Impact</Link>}
                  {(user?.role === 'admin' || user?.role === 'seniorAdmin') && <Link href="/dasboard/admin" className="px-4 py-2 hover:bg-white/10 rounded-lg text-white">Admin Hub</Link>}
                  {user?.role === 'seniorAdmin' && <Link href="/dasboard/seniorAdmin" className="px-4 py-2 text-purple-400 hover:bg-purple-400/10 rounded-lg">System Command</Link>}
                  
                  <button onClick={logout} className="flex items-center gap-2 px-4 py-3 text-red-400 hover:bg-red-400/10 rounded-lg mt-2 font-bold">
                    <LogOut size={14} /> LOGOUT
                  </button>
                </div>
              ) : (
                <div className="flex flex-col text-sm">
                  <Link href="/blog" onClick={() => setIsOpen(false)} className="px-4 py-2 text-white hover:bg-white/10 rounded-lg font-bold">BLOG</Link>
                  <Link href="/auth/signup" onClick={() => setIsOpen(false)} className="px-4 py-2 bg-[#FFD700] text-[#001F5C] rounded-lg font-black my-1 text-center">REGISTER</Link>
                  <Link href="/auth/signup" onClick={() => setIsOpen(false)} className="px-4 py-2 text-white hover:bg-white/10 rounded-lg font-bold">LOGIN</Link>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
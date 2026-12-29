'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useFooter } from '@/app/_hooks/useFooter';
import { FOOTER_LINKS } from '@/app/_constantsTypes/Footer';

export function Footer() {
  const { getLinkClass, currentYear } = useFooter();

  return (
    <footer 
    className="bg-slate-950 text-white min-h-full selection:bg-yellow-400 selection:text-black"
    >
      <div className="container mx-auto px-[5%] py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        
        {/* Brand Section */}
        <div className="space-y-4">
          <h4 className="font-black text-[#FFD700] text-xl tracking-tighter">WEREN CARE</h4>
          <p className="text-sm text-white/70 leading-relaxed max-w-xs">
            Empowering communities through education, grants, sustainable agriculture, and multidimensional humanitarian care.
          </p>
        </div>

        {/* Programs Column */}
        <div>
          <h5 className="font-bold mb-6 text-[#FFD700] uppercase text-xs tracking-widest opacity-100">Programs</h5>
          <ul className="space-y-4 text-sm">
            {FOOTER_LINKS.programs.map((link) => (
              <li key={link.path}>
                <Link href={link.path} className={getLinkClass(link.path)}>
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Org Column */}
        <div>
          <h5 className="font-bold mb-6 text-[#FFD700] uppercase text-xs tracking-widest opacity-100">Organisation</h5>
          <ul className="space-y-4 text-sm">
            {FOOTER_LINKS.organization.map((link) => (
              <li key={link.path}>
                <Link href={link.path} className={getLinkClass(link.path)}>
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* CTA Column */}
        <div className="flex flex-col gap-4">
          <h5 className="font-bold mb-2 text-[#FFD700] uppercase text-xs tracking-widest opacity-100">Take Action Now</h5>
          
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link href="/signup" className="block text-center rounded-xl bg-white/10 border border-white/20 py-3 text-sm font-bold text-white hover:bg-white hover:text-[#001F5C] transition-all">
              Join as Affiliate
            </Link>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link href="/donate" className="block text-center rounded-xl bg-[#FFD700] py-3 text-sm font-black text-[#001F5C] shadow-xl hover:shadow-[#FFD700]/20 transition-all">
              DONATE NOW
            </Link>
          </motion.div>
          
          <p className="text-[10px] text-white/70 italic mt-2 text-center">
            Support our mission to scale global impact.
          </p>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/5 py-8">
        <div className="container mx-auto px-[5%] flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] text-white/40 tracking-[0.2em] uppercase">
          <p>© {currentYear} WEREN CARE FOUNDATION. ALL RIGHTS RESERVED.</p>
          <div className="flex gap-6">
            <Link href="/terms" className="hover:text-[#FFD700] transition-colors">Terms</Link>
            <Link href="/privacy" className="hover:text-[#FFD700] transition-colors">Privacy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
'use client';

import { usePathname } from 'next/navigation';

export const useFooter = () => {
  const pathname = usePathname();
  const currentYear = new Date().getFullYear();

  const getLinkClass = (path: string) => `
    relative block w-fit transition-all duration-300 hover:text-[#FFD700]
    after:content-[''] after:absolute after:w-0 after:h-[2px] after:bg-[#FFD700] 
    after:left-0 after:-bottom-1 after:transition-all after:duration-300
    hover:after:w-full
    ${pathname === path ? 'text-[#FFD700] after:w-full font-bold' : 'text-white/80'}
  `;

  return { getLinkClass, currentYear };
};
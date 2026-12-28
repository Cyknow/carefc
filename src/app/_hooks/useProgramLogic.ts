import { useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';

export const useProgramLogic = (isLoggedIn: boolean) => {
  const router = useRouter();
  const pathname = usePathname();

  // Growth Calculation Logic
  const calculateGrowth = useCallback((baseValue: number) => {
    const startDate = new Date('2024-01-01');
    const today = new Date();
    const months = (today.getFullYear() - startDate.getFullYear()) * 12 + (today.getMonth() - startDate.getMonth());
    return Math.floor(baseValue * Math.pow(1.02, months)).toLocaleString();
  }, []);

  // Handle auto-print intent after login
  useEffect(() => {
    const savedIntent = sessionStorage.getItem('redirect_intent');
    if (isLoggedIn && savedIntent === pathname) {
      sessionStorage.removeItem('redirect_intent');
      window.print();
      // Delay navigation to allow print dialog to initialize
      const timer = setTimeout(() => router.push('/userdb'), 2000);
      return () => clearTimeout(timer);
    }
  }, [isLoggedIn, pathname, router]);

  const handlePrint = () => {
    if (!isLoggedIn) {
      sessionStorage.setItem('redirect_intent', pathname);
      router.push('/signup');
      return;
    }
    window.print();
  };

  return { calculateGrowth, handlePrint };
};
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useMotionValue, useSpring } from 'framer-motion';

export const useNavbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isActionOpen, setIsActionOpen] = useState(false);

  // Mouse Tracking
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { damping: 20, stiffness: 150 };
  const tooltipX = useSpring(mouseX, springConfig);
  const tooltipY = useSpring(mouseY, springConfig);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    // Offset +15 ensures it never overlaps the cursor itself
    mouseX.set(e.clientX + 20);
    mouseY.set(e.clientY + 20);
  }, [mouseX, mouseY]);

  useEffect(() => {
    const handleScroll = () => {
      window.requestAnimationFrame(() => {
        setIsScrolled(window.scrollY > 40);
      });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return { 
    isScrolled, isMobileMenuOpen, setIsMobileMenuOpen, 
    isActionOpen, setIsActionOpen, tooltipX, tooltipY, handleMouseMove 
  };
};
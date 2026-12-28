'use client';

import { useState, useEffect, useMemo } from 'react';
import { Star, ThemeColors } from '../_constantsTypes/ContentRegistry';

export const useCareers = () => {
  const [timeTheme, setTimeTheme] = useState<ThemeColors>({
    primary: "#001F5C",
    accent: "#FFD700",
    label: "Daylight"
  });

  // Calculate stars only once using useMemo to avoid performance hits
  const stars = useMemo<Star[]>(() => 
    Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      size: Math.random() * 2 + 1,
      x: Math.random() * 100,
      y: Math.random() * 100,
      moveX: 0, moveY: 0, // Placeholder for Star interface
      duration: Math.random() * 3 + 2,
      twinkleDuration: 0
    })), []);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 18 || hour < 6) {
      setTimeTheme({
        primary: "#0a001a", // Deep Galactic Purple
        accent: "#00f2ff",  // Cyber Cyan
        label: "Night Ops"
      });
    }
  }, []);

  const isNight = timeTheme.label === "Night Ops";

  return { timeTheme, stars, isNight };
};
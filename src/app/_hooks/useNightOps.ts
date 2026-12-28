// import { useState, useEffect, useMemo } from 'react';

import { useEffect, useState } from "react";

// Define a proper interface for type safety
export interface Star {
  id: number;
  size: number;
  x: number;
  y: number;
  moveX: number;
  moveY: number;
  duration: number;
  twinkleDuration: number; 
}

export const useNightOps = (starCount: number = 50) => {
  const [isNightOps, setIsNightOps] = useState(false);
  const [stars, setStars] = useState<Star[]>([]);

  useEffect(() => {
    // 1. Logic to check the time
    const checkTime = () => {
      const hour = new Date().getHours();
      // Returns true if between 6:00 PM (18) and 6:00 AM
      setIsNightOps(hour >= 18 || hour < 6);
    };

    // 2. Generate stars only once on the client to avoid hydration mismatch
    const generatedStars = Array.from({ length: starCount }).map((_, i) => ({
      id: i,
      size: Math.random() * 4 + 1,
      x: Math.random() * 100,
      y: Math.random() * 100,
      moveX: (Math.random() - 0.5) * 50,
      moveY: (Math.random() - 0.5) * 50,
      duration: Math.random() * 15 + 15,
      twinkleDuration: Math.random() * 3 + 2,
    }));

    // Initial execution
    checkTime();
    setStars(generatedStars);

    // 3. Set up interval to check time every minute
    const interval = setInterval(checkTime, 60000);

    // Clean up interval on unmount
    return () => clearInterval(interval);
  }, [starCount]);

  return { isNightOps, stars };
};




// import { useState, useEffect, useMemo } from 'react';
// import { Star } from '../_constantsTypes/Trust';

// export const UseNitOpst = (starCount: number = 40) => {
//   const [isNightOps, setIsNightOps] = useState(false);

//   // useMemo ensures stars aren't re-generated on every re-render
//   const stars = useMemo<Star[]>(() => {
//     return Array.from({ length: starCount }).map((_, i) => ({
//       id: i,
//       size: Math.random() * 4 + 1,
//       x: Math.random() * 100,
//       y: Math.random() * 100,
//       moveX: (Math.random() - 0.5) * 50,
//       moveY: (Math.random() - 0.5) * 50,
//       duration: Math.random() * 15 + 15,
//       twinkleDuration: Math.random() * 3 + 2,
//     }));
//   }, [starCount]);

//   useEffect(() => {
//     const checkTime = () => {
//       const hour = new Date().getHours();
//       setIsNightOps(hour >= 18 || hour < 6);
//     };
//     checkTime();
//     const interval = setInterval(checkTime, 60000); 
//     return () => clearInterval(interval);
//   }, []);

//   return { isNightOps, stars };
// };
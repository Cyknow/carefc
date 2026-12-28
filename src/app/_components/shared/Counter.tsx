'use client';

import React, { useEffect, useRef, useState } from "react";
import { 
  motion, 
  useSpring, 
  useInView,
  // useMotionValue,
  // useOnChange // or useRender (depending on your Framer version)
} from "framer-motion";
import { CounterProps } from "@/app/_constantsTypes/Counter";
import { COUNTER_SPRING_CONFIG } from "@/app/_constantsTypes/Animations";

const Counter: React.FC<CounterProps> = ({ value, suffix = "", decimals = 0 }) => {
  const ref = useRef<HTMLSpanElement>(null);
  
  // 1. Prevent Hydration Mismatch: Only start logic after mount
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);

  const isInView = useInView(ref, { once: true, amount: 0.5 });
  
  // 2. Using a Spring for the "weighty" feel
  const springValue = useSpring(0, COUNTER_SPRING_CONFIG);

  // 3. Formatter: Force 'en-US' to ensure 0.0 instead of 0,0 everywhere
  const formatter = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  useEffect(() => {
    if (isMounted && isInView) {
      springValue.set(value);
    }
  }, [isInView, value, springValue, isMounted]);

  // 4. Manual DOM update: This is the highest performance way 
  // to animate text numbers in Framer Motion without re-rendering the whole component
  useEffect(() => {
    return springValue.on("change", (latest) => {
      if (ref.current) {
        ref.current.textContent = `${formatter.format(latest)}${suffix}`;
      }
    });
  }, [springValue, formatter, suffix]);

  if (!isMounted) {
    // Initial server-side and pre-mount render:
    // We render the "0" in the exact format the client expects
    return (
      <span className="tabular-nums">
        {formatter.format(0)}{suffix}
      </span>
    );
  }

  return (
    <motion.span 
      ref={ref}
      className="tabular-nums transition-colors duration-300"
    >
      {/* The useEffect above handles the text updates */}
      {formatter.format(0)}{suffix}
    </motion.span>
  );
};

export default Counter;




// 'use client';

// import React, { useEffect, useRef } from "react";
// import { 
//   motion, 
//   useSpring, 
//   useTransform, 
//   useInView 
// } from "framer-motion";
// import { CounterProps } from "@/app/_constantsTypes/Counter";
// import { COUNTER_SPRING_CONFIG } from "@/app/_constantsTypes/Animations";

// /**
//  * A professional, high-performance counter component.
//  * Uses Framer Motion's spring physics for a "weighty" feel.
//  */
// const Counter: React.FC<CounterProps> = ({ value, suffix = "", decimals = 0 }) => {
//   const ref = useRef<HTMLSpanElement>(null);
  
//   // Triggers when 50% of the component is visible
//   const isInView = useInView(ref, { once: true, amount: 0.5 });
  
//   const springValue = useSpring(0, COUNTER_SPRING_CONFIG);

//   // Transform the raw number into a formatted string
//   const displayValue = useTransform(springValue, (current) => {
//     const fixedValue = current.toFixed(decimals);
//     const formatted = Number(fixedValue).toLocaleString(undefined, {
//       minimumFractionDigits: decimals,
//       maximumFractionDigits: decimals,
//     });
//     return `${formatted}${suffix}`;
//   });

//   useEffect(() => {
//     if (isInView) {
//       springValue.set(value);
//     }
//   }, [isInView, value, springValue]);

//   return (
//     <motion.span 
//       ref={ref}
//       className="tabular-nums transition-colors duration-300"
//     >
//       {displayValue}
//     </motion.span>
//   );
// };

// export default Counter;
// src/app/_components/home/StarField.tsx
'use client';
import { motion } from "framer-motion";

export const StarField = ({ stars }: { stars: any[] }) => {
  // If stars is empty, return null so we don't try to render an empty array
  if (stars.length === 0) return null;

  return (
    <div className="absolute inset-0 z-0 pointer-events-none">
      {stars.map((star) => (
        <motion.div
          key={star.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.2, 0.8, 0.2] }}
          transition={{ duration: Math.random() * 3 + 2, repeat: Infinity }}
          className="absolute bg-white rounded-full"
          style={{
            top: star.top,
            left: star.left,
            width: star.size,
            height: star.size,
          }}
        />
      ))}
    </div>
  );
};










// // src/app/_components/home/StarField.tsx
// 'use client';
// import { motion } from "framer-motion";

// interface StarFieldProps {
//   stars: any[];
// }

// export const StarField = ({ stars }: StarFieldProps) => (
//   <motion.div 
//     initial={{ opacity: 0 }}
//     animate={{ opacity: 1 }}
//     exit={{ opacity: 0 }}
//     className="absolute inset-0 z-0 pointer-events-none"
//   >
//     {stars.map((star) => (
//       <motion.div
//         key={star.id}
//         className="absolute rounded-full bg-white"
//         style={{
//           width: star.size,
//           height: star.size,
//           left: `${star.x}%`,
//           top: `${star.y}%`,
//           boxShadow: `0 0 8px rgba(255, 255, 255, 0.6)`,
//         }}
//         animate={{ opacity: [0.2, 0.8, 0.2], scale: [1, 1.2, 1] }}
//         transition={{ duration: star.duration, repeat: Infinity, delay: star.delay }}
//       />
//     ))}
//   </motion.div>
// );
import { Variants } from "framer-motion";

export const COUNTER_SPRING_CONFIG = {
  stiffness: 100,
  damping: 30,
  restDelta: 0.001
};

export const FADE_UP_VARIANTS = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.6, ease: "easeOut" } 
  }
};

export const FADE_UP_ANIMATION: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
  },
};

export const STAR_ANIMATION = {
  animate: { opacity: [0.2, 0.8, 0.2], scale: [1, 1.2, 1] },
};
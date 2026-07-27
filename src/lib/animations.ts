import { Variants, Transition } from "framer-motion";

// Helper to determine if user prefers reduced motion
export const getTransition = (preset: Transition, reduceMotion: boolean = false): Transition => {
  if (reduceMotion) {
    return { duration: 0 };
  }
  return preset;
};

// 1. Fade In
export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: (custom?: Transition) => ({
    opacity: 1,
    transition: custom || { duration: 0.3, ease: "easeOut" }
  })
};

// 2. Fade Up
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 15 },
  visible: (custom?: Transition) => ({
    opacity: 1,
    y: 0,
    transition: custom || { duration: 0.4, ease: "easeOut" }
  })
};

// 3. Fade Down
export const fadeDown: Variants = {
  hidden: { opacity: 0, y: -15 },
  visible: (custom?: Transition) => ({
    opacity: 1,
    y: 0,
    transition: custom || { duration: 0.4, ease: "easeOut" }
  })
};

// 4. Fade Left
export const fadeLeft: Variants = {
  hidden: { opacity: 0, x: 15 },
  visible: (custom?: Transition) => ({
    opacity: 1,
    x: 0,
    transition: custom || { duration: 0.4, ease: "easeOut" }
  })
};

// 5. Fade Right
export const fadeRight: Variants = {
  hidden: { opacity: 0, x: -15 },
  visible: (custom?: Transition) => ({
    opacity: 1,
    x: 0,
    transition: custom || { duration: 0.4, ease: "easeOut" }
  })
};

// 6. Scale In
export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: (custom?: Transition) => ({
    opacity: 1,
    scale: 1,
    transition: custom || { duration: 0.3, ease: "easeOut" }
  })
};

// 7. Zoom In
export const zoomIn: Variants = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: (custom?: Transition) => ({
    opacity: 1,
    scale: 1,
    transition: custom || { duration: 0.4, ease: "easeOut" }
  })
};

// 8. Rotate In
export const rotateIn: Variants = {
  hidden: { opacity: 0, rotate: -5, scale: 0.95 },
  visible: (custom?: Transition) => ({
    opacity: 1,
    rotate: 0,
    scale: 1,
    transition: custom || { duration: 0.4, ease: "easeOut" }
  })
};

// 9. Stagger Container
export const staggerContainer = (staggerChildren = 0.08, delayChildren = 0): Variants => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren,
      delayChildren
    }
  }
});

// 10. Hover Scale
export const hoverScale = {
  scale: 1.02,
  transition: { duration: 0.2, ease: "easeInOut" }
};

// 11. Hover Lift
export const hoverLift = {
  y: -4,
  transition: { duration: 0.2, ease: "easeOut" }
};

// 12. Button Tap Animation
export const buttonTap = {
  scale: 0.97,
  transition: { duration: 0.1, ease: "easeInOut" }
};

// 13. Card Hover Animation
export const cardHover: Variants = {
  initial: { y: 0, boxShadow: "0 0 0 0 rgba(0,0,0,0)" },
  hover: {
    y: -4,
    boxShadow: "0 10px 20px -10px rgba(62, 39, 36, 0.08)",
    transition: { duration: 0.25, ease: "easeOut" }
  }
};

// 14. Modal Animation (scale/fade)
export const modalVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95, y: 10 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] }
  },
  exit: {
    opacity: 0,
    scale: 0.98,
    y: 8,
    transition: { duration: 0.2, ease: "easeInOut" }
  }
};

// 15. Drawer Animation (slide-in from right/left/bottom)
export const drawerVariants = (side: "left" | "right" | "bottom" = "right"): Variants => {
  const getHidden = () => {
    switch (side) {
      case "left": return { x: "-100%" };
      case "right": return { x: "100%" };
      case "bottom": return { y: "100%" };
    }
  };
  return {
    hidden: getHidden(),
    visible: {
      x: 0,
      y: 0,
      transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] }
    },
    exit: {
      ...getHidden(),
      transition: { duration: 0.25, ease: "easeInOut" }
    }
  };
};

// 16. Page Transition
export const pageTransitionVariants: Variants = {
  initial: { opacity: 0, y: 8 },
  enter: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: "easeOut" }
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.25, ease: "easeIn" }
  }
};

// 17. Loading Animation (rotation loop)
export const loadingRotateTransition: Transition = {
  repeat: Infinity,
  duration: 1,
  ease: "linear"
};

// 18. Scroll Reveal Animation
export const scrollRevealVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" }
  }
};

// 19. Infinite Floating Animation
export const floatTransition: Transition = {
  y: {
    duration: 2.5,
    repeat: Infinity,
    repeatType: "reverse",
    ease: "easeInOut"
  }
};
export const floatVariants: Variants = {
  animate: {
    y: [0, -6, 0]
  }
};

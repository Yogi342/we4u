"use client";

import React, { ElementType } from "react";
import { motion, HTMLMotionProps, Variants } from "framer-motion";
import { fadeIn, fadeUp, fadeDown, fadeLeft, fadeRight, scaleIn, zoomIn, rotateIn } from "@/lib/animations";

export type AnimationType =
  | "fadeIn"
  | "fadeUp"
  | "fadeDown"
  | "fadeLeft"
  | "fadeRight"
  | "scaleIn"
  | "zoomIn"
  | "rotateIn";

const variantMap: Record<AnimationType, Variants> = {
  fadeIn,
  fadeUp,
  fadeDown,
  fadeLeft,
  fadeRight,
  scaleIn,
  zoomIn,
  rotateIn,
};

interface AnimatedProps extends HTMLMotionProps<"div"> {
  animation?: AnimationType;
  delay?: number;
  duration?: number;
  triggerOnce?: boolean;
  as?: ElementType;
}

export function Animated({
  children,
  animation = "fadeIn",
  delay = 0,
  duration,
  triggerOnce = true,
  as = "div",
  ...props
}: AnimatedProps) {
  const Component = (motion as any)[as as string] || motion.div;
  const variants = variantMap[animation];

  const customTransition = duration !== undefined 
    ? { duration, ease: "easeOut", delay } 
    : { ease: "easeOut", delay };

  return (
    <Component
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: triggerOnce, margin: "-10px" }}
      custom={customTransition}
      {...props}
    >
      {children}
    </Component>
  );
}

interface StaggerProps extends HTMLMotionProps<"div"> {
  staggerChildren?: number;
  delayChildren?: number;
  as?: ElementType;
}

export function Stagger({
  children,
  staggerChildren = 0.08,
  delayChildren = 0,
  as = "div",
  ...props
}: StaggerProps) {
  const Component = (motion as any)[as as string] || motion.div;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren,
        delayChildren,
      },
    },
  };

  return (
    <Component
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-10px" }}
      {...props}
    >
      {children}
    </Component>
  );
}

interface InteractiveProps extends HTMLMotionProps<"div"> {
  hover?: "scale" | "lift" | "card";
  tap?: boolean;
  as?: ElementType;
}

export function Interactive({
  children,
  hover,
  tap = true,
  as = "div",
  ...props
}: InteractiveProps) {
  const Component = (motion as any)[as as string] || motion.div;
  
  let hoverAnimation = undefined;
  if (hover === "scale") {
    hoverAnimation = { scale: 1.02, transition: { duration: 0.2, ease: "easeInOut" } };
  } else if (hover === "lift") {
    hoverAnimation = { y: -4, transition: { duration: 0.2, ease: "easeOut" } };
  } else if (hover === "card") {
    hoverAnimation = { y: -4, boxShadow: "0 10px 20px -10px rgba(62, 39, 36, 0.08)" };
  }

  const tapAnimation = tap ? { scale: 0.97, transition: { duration: 0.1 } } : undefined;

  return (
    <Component
      whileHover={hoverAnimation}
      whileTap={tapAnimation}
      {...props}
    >
      {children}
    </Component>
  );
}

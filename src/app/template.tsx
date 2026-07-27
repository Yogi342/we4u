"use client";

import { motion } from "framer-motion";
import { pageTransitionVariants } from "@/lib/animations";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="enter"
      className="flex-grow flex flex-col"
    >
      {children}
    </motion.div>
  );
}

"use client";

import { motion } from "framer-motion";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Cream curtain wipe on every route change. The markup is identical on server
 * and client; reduced-motion users never see the curtain (CSS-hidden).
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[105] flex items-center justify-center bg-cream-50 motion-reduce:hidden"
        initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
        animate={{ clipPath: "inset(0% 0% 100% 0%)" }}
        transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1], delay: 0.05 }}
      >
        <motion.span
          className="font-display text-4xl text-cocoa-950"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          Namsewal<span className="text-cherry-500">.</span>
        </motion.span>
      </motion.div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
        onAnimationComplete={() => ScrollTrigger.refresh()}
      >
        {children}
      </motion.div>
    </>
  );
}

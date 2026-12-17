// eslint-disable-next-line next-recommended/unnecessarily-client-declaration -- framer-motion needs a client boundary
"use client";

import { motion } from "framer-motion";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Soft fade-in of each new page (opacity only: transforms here would break
 * fixed dialogs and GSAP pins). The covering curtain itself is
 * components/providers/PageTransition.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
      onAnimationComplete={() => ScrollTrigger.refresh()}
    >
      {children}
    </motion.div>
  );
}

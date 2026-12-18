"use client";

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";

/**
 * Runs for every page (a template remounts on each navigation). The new page
 * appears straight away, with no fade or covering screen; navigation
 * feedback is the thin top bar in components/providers/PageTransition.
 * Recalculates GSAP scroll triggers once the new page is in place.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, []);
  return <>{children}</>;
}

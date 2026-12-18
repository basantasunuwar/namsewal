"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAchievements } from "@/lib/store/achievements";
import { isMidnightNepal } from "@/lib/time";
import Cursor from "./Cursor";
import LiveText from "./LiveText";
import OrderList from "../product/OrderList";
import MusicPlayer from "./MusicPlayer";
import PageTransition from "./PageTransition";
import AchievementToasts from "./AchievementToasts";

gsap.registerPlugin(ScrollTrigger);

const LenisContext = createContext<Lenis | null>(null);
export const useLenis = () => useContext(LenisContext);

/** Stop smooth scroll (e.g. while a modal is open). */
export function useScrollLock(locked: boolean) {
  const lenis = useLenis();
  useEffect(() => {
    if (!locked) return;
    lenis?.stop();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      lenis?.start();
      document.body.style.overflow = prev;
    };
  }, [locked, lenis]);
}

export default function Providers({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Ignore the mobile address-bar resize so pinned sections don't jump.
    ScrollTrigger.config({ ignoreMobileResize: true });
    const l = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });
    l.on("scroll", ScrollTrigger.update);
    const raf = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    setLenis(l);
    return () => {
      gsap.ticker.remove(raf);
      l.destroy();
      setLenis(null);
    };
  }, []);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    lenis?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 400);
    return () => window.clearTimeout(id);
  }, [pathname, lenis]);

  useEffect(() => {
    if (isMidnightNepal())
      useAchievements.getState().unlock("midnight-snacker");
  }, []);

  return (
    <LenisContext.Provider value={lenis}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
      <Cursor />
      <PageTransition />
      <MusicPlayer />
      <OrderList />
      <LiveText />
      <AchievementToasts />
      <div
        aria-hidden
        className="grain pointer-events-none fixed inset-0 z-[90] opacity-[0.07] mix-blend-overlay"
      />
    </LenisContext.Provider>
  );
}

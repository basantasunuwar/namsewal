"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAchievements } from "@/lib/store/achievements";
import { isMidnightNepal } from "@/lib/time";
import LiveText from "./LiveText";
import Checkout from "../order/Checkout";
import OrderList from "../product/OrderList";
import MusicPlayer from "./MusicPlayer";
import PageTransition from "./PageTransition";
import PendingOrder from "../order/PendingOrder";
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
  const lenisRef = useRef<Lenis | null>(null);
  lenisRef.current = lenis;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Ignore the mobile address-bar resize so pinned sections don't jump.
    ScrollTrigger.config({ ignoreMobileResize: true });
    // One smooth scroll for the whole site: a quick, light glide, and the
    // same glide inside scrolling panels (Studio panel, checkout, order
    // list, printed menu) via allowNestedScroll, so every screen feels alike.
    // Touch keeps the phone's native scrolling.
    const l = new Lenis({
      lerp: 0.14,
      smoothWheel: true,
      wheelMultiplier: 1.25,
      allowNestedScroll: "smooth",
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

  // Scroll memory, like a native app: a link to a new page starts at the
  // top, Back/Forward returns to exactly where you were on that page.
  const memory = useRef<{
    saved: Record<string, number>;
    key: string;
    frozen: boolean;
    back: boolean;
  }>({
    saved: {},
    key: "",
    frozen: false,
    back: false,
  });
  useEffect(() => {
    const m = memory.current;
    try {
      m.saved = JSON.parse(sessionStorage.getItem("namsewal-scroll") ?? "{}");
    } catch {
      /* private mode */
    }
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    m.key = location.pathname + location.search;
    const keep = () => {
      m.saved[m.key] = Math.round(window.scrollY);
      try {
        sessionStorage.setItem("namsewal-scroll", JSON.stringify(m.saved));
      } catch {
        /* quota / private mode */
      }
    };
    let t = 0;
    const onScroll = () => {
      if (m.frozen) return;
      window.clearTimeout(t);
      t = window.setTimeout(keep, 120);
    };
    // Leaving the page: remember the spot before the next page moves it.
    const leave = () => {
      window.clearTimeout(t);
      if (!m.frozen) keep();
      m.frozen = true;
      // if the navigation never happens (cancelled, same page), resume
      window.setTimeout(() => {
        if (m.key === location.pathname + location.search) m.frozen = false;
      }, 1500);
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey)
        return;
      const url = new URL((a as HTMLAnchorElement).href, location.href);
      if (
        url.origin === location.origin &&
        url.pathname + url.search !== m.key
      ) {
        leave();
        m.back = false;
      }
    };
    const onPop = () => {
      leave();
      m.back = true;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    window.addEventListener("pagehide", keep);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("pagehide", keep);
    };
  }, []);

  useEffect(() => {
    const m = memory.current;
    if (first.current) {
      first.current = false;
      return;
    }
    m.key = location.pathname + location.search;
    const target = m.back ? (m.saved[m.key] ?? 0) : 0;
    m.back = false;
    const go = (y: number) => {
      lenisRef.current?.scrollTo(y, { immediate: true, force: true });
      window.scrollTo(0, y);
    };
    if (!target) {
      if (!location.hash) go(0);
      const id = window.setTimeout(() => {
        ScrollTrigger.refresh();
        m.frozen = false;
      }, 400);
      return () => window.clearTimeout(id);
    }
    // Going back: pinned chapters add their scroll length only once GSAP has
    // set them up, so measure first, then jump, and settle again once images
    // and late sections have grown the page.
    const timers: number[] = [];
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        go(target);
      });
    });
    [250, 700, 1400].forEach((ms, i, all) =>
      timers.push(
        window.setTimeout(() => {
          ScrollTrigger.refresh();
          if (Math.abs(window.scrollY - target) > 4) go(target);
          if (i === all.length - 1) m.frozen = false;
        }, ms),
      ),
    );
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach((id) => window.clearTimeout(id));
      m.frozen = false;
    };
  }, [pathname]);

  useEffect(() => {
    if (isMidnightNepal())
      useAchievements.getState().unlock("midnight-snacker");
  }, []);

  return (
    <LenisContext.Provider value={lenis}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
      <PageTransition />
      <MusicPlayer />
      <OrderList />
      <Checkout />
      <PendingOrder />
      <LiveText />
      <AchievementToasts />
      <div
        aria-hidden
        className="grain pointer-events-none fixed inset-0 z-[90] opacity-[0.035] [contain:strict] [transform:translateZ(0)]"
      />
    </LenisContext.Provider>
  );
}

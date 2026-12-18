"use client";

import { animate, motion, useMotionValue } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Navigation feedback: a thin caramel bar along the top of the window.
 * When an internal link is clicked it starts filling (slowing as it goes),
 * and when the new page has rendered it completes and fades out. Nothing
 * covers the page: the new page simply appears (see app/template.tsx).
 * New-tab clicks, downloads, external and same-page links are ignored.
 */
export default function PageTransition() {
  const pathname = usePathname();
  const progress = useMotionValue(0);
  const [visible, setVisible] = useState(false);
  const loading = useRef(false);
  const run = useRef<ReturnType<typeof animate> | null>(null);
  const safety = useRef<number>();

  const done = () => {
    if (!loading.current) return;
    loading.current = false;
    window.clearTimeout(safety.current);
    run.current?.stop();
    run.current = animate(progress, 1, {
      duration: 0.25,
      ease: "easeOut",
      onComplete: () => setVisible(false),
    });
  };

  // Start the bar on internal link clicks (Next's <Link> still navigates).
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      )
        return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href) return;
      if ((a.target && a.target !== "_self") || a.hasAttribute("download"))
        return;
      if (a.hasAttribute("data-no-transition")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;

      loading.current = true;
      run.current?.stop();
      progress.set(0);
      setVisible(true);
      run.current = animate(progress, 0.85, { duration: 2.5, ease: "easeOut" });
      // Never leave the bar stuck if a navigation stalls.
      window.clearTimeout(safety.current);
      safety.current = window.setTimeout(done, 8000);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progress]);

  // The new route rendered: finish the bar.
  useEffect(() => {
    done();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[150] h-0.5"
      initial={false}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: visible ? 0.1 : 0.35 }}
    >
      <motion.div
        className="h-full origin-left bg-caramel-400 shadow-[0_0_10px_rgba(212,163,115,0.7)]"
        style={{ scaleX: progress }}
      />
    </motion.div>
  );
}

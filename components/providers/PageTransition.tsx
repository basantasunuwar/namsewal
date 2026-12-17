"use client";

import { gsap } from "gsap";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import JoinedHands from "../ui/JoinedHands";

const COLS = 5;

const NAMES: Record<string, string> = {
  "/": "Home",
  "/menu": "Our menu",
  "/build": "Cake Studio",
  "/branches": "Our branches",
  "/achievements": "Achievements",
};

function nameFor(path: string) {
  if (NAMES[path]) return NAMES[path];
  const slug = path.split("/").filter(Boolean).pop() ?? "";
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/**
 * Page transition: internal link clicks are intercepted, a two-layer
 * column curtain (caramel, then cocoa) rises to cover the page while the
 * joined hands greet you with the destination's name, the route changes
 * underneath, and the curtain lifts away once the new page has rendered.
 * Back/forward, new-tab clicks, same-page links and reduced motion are
 * left to the browser.
 */
export default function PageTransition() {
  const router = useRouter();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const coverDone = useRef(false);
  const routeDone = useRef(false);
  const safety = useRef<number>();
  const [label, setLabel] = useState("");
  const [joined, setJoined] = useState(false);
  const [run, setRun] = useState<{ href: string; id: number } | null>(null);

  const reveal = () => {
    if (!coverDone.current || !routeDone.current) return;
    coverDone.current = routeDone.current = false;
    window.clearTimeout(safety.current);
    const el = root.current!;
    const q = gsap.utils.selector(el);
    gsap
      .timeline({
        delay: 0.15,
        onComplete: () => {
          gsap.set(el, { visibility: "hidden" });
          busy.current = false;
          setJoined(false);
        },
      })
      .to(q("[data-pt-content]"), {
        autoAlpha: 0,
        y: -24,
        duration: 0.35,
        ease: "power2.in",
      })
      .set(q("[data-pt-col]"), { transformOrigin: "50% 0%" })
      .to(
        q("[data-pt-main]"),
        { scaleY: 0, duration: 0.7, ease: "power4.inOut", stagger: 0.05 },
        0.2,
      )
      .to(
        q("[data-pt-accent]"),
        { scaleY: 0, duration: 0.7, ease: "power4.inOut", stagger: 0.05 },
        0.32,
      );
  };

  // Intercept internal link clicks.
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
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      if (busy.current) return;
      busy.current = true;
      const href = url.pathname + url.search + url.hash;
      router.prefetch(href);
      setLabel(nameFor(url.pathname));
      setRun({ href, id: Date.now() });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  // Cover, then navigate.
  useEffect(() => {
    if (!run) return;
    const el = root.current!;
    const q = gsap.utils.selector(el);
    coverDone.current = routeDone.current = false;
    gsap.set(el, { visibility: "visible" });
    gsap.set(q("[data-pt-col]"), { transformOrigin: "50% 100%", scaleY: 0 });
    gsap.set(q("[data-pt-content]"), { autoAlpha: 0, y: 24 });
    gsap.set(q("[data-pt-char]"), { yPercent: 110 });
    const tl = gsap
      .timeline()
      .to(q("[data-pt-accent]"), {
        scaleY: 1,
        duration: 0.6,
        ease: "power4.inOut",
        stagger: 0.05,
      })
      .to(
        q("[data-pt-main]"),
        { scaleY: 1, duration: 0.6, ease: "power4.inOut", stagger: 0.05 },
        0.12,
      )
      .call(() => router.push(run.href), undefined, 0.6)
      .to(
        q("[data-pt-content]"),
        { autoAlpha: 1, y: 0, duration: 0.45, ease: "power3.out" },
        0.5,
      )
      .call(() => setJoined(true), undefined, 0.55)
      .to(
        q("[data-pt-char]"),
        { yPercent: 0, duration: 0.6, ease: "power3.out", stagger: 0.03 },
        0.55,
      )
      .call(
        () => {
          coverDone.current = true;
          reveal();
        },
        undefined,
        1.05,
      );
    // Never leave the curtain down if navigation stalls.
    safety.current = window.setTimeout(() => {
      routeDone.current = true;
      coverDone.current = true;
      reveal();
    }, 6000);
    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  // The new route rendered: lift the curtain (after the cover finishes).
  useEffect(() => {
    if (!busy.current) return;
    const id = requestAnimationFrame(() => {
      routeDone.current = true;
      reveal();
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <div
      ref={root}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[105]"
      style={{ visibility: "hidden" }}
    >
      <div className="absolute inset-0 flex">
        {Array.from({ length: COLS }, (_, i) => (
          <div
            key={i}
            data-pt-col
            data-pt-accent
            className="h-full flex-1 scale-y-0 bg-caramel-400"
          />
        ))}
      </div>
      <div className="absolute inset-0 flex">
        {Array.from({ length: COLS }, (_, i) => (
          <div
            key={i}
            data-pt-col
            data-pt-main
            className="-mx-px h-full flex-1 scale-y-0 bg-cocoa-950"
          />
        ))}
      </div>
      <div
        data-pt-content
        className="invisible absolute inset-0 flex flex-col items-center justify-center gap-5 text-center"
      >
        <JoinedHands joined={joined} className="size-20 sm:size-24" />
        <p className="eyebrow !text-cream-50/50">Namsewal · welcome to</p>
        <p className="overflow-hidden pb-[0.12em] font-display text-5xl italic text-cream-50 sm:text-7xl">
          {Array.from(label).map((ch, i) => (
            <span key={i} data-pt-char className="inline-block">
              {ch === " " ? "\u00A0" : ch}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}

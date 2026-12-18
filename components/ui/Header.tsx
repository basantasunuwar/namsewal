"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  IconMenu2,
  IconTrophy,
  IconVolume,
  IconVolumeOff,
  IconX,
} from "@tabler/icons-react";
import { ACHIEVEMENTS } from "@/data/achievements";
import { useAchievements } from "@/lib/store/achievements";
import { useUI } from "@/lib/store/ui";
import { useMounted } from "@/lib/hooks";
import { useScrollLock } from "../providers/Providers";
import { cn } from "@/lib/utils";
import { branches } from "@/data/branches";

export const links = [
  { href: "/", name: "Home" },
  { href: "/menu", name: "Menu" },
  { href: "/build", name: "Cake Studio" },
  { href: "/branches", name: "Branches" },
];

export default function Header() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const mounted = useMounted();
  const count = useAchievements((s) => Object.keys(s.unlocked).length);
  const sound = useUI((s) => s.sound);
  const toggleSound = useUI((s) => s.toggleSound);

  useScrollLock(open);
  useEffect(() => setOpen(false), [pathname]);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 160 && !open);
    setSolid(y > 40);
  });

  return (
    <>
      <motion.header
        animate={{ y: hidden ? "-110%" : "0%" }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "fixed inset-x-0 top-0 z-[100] transition-colors duration-500",
          solid || open ? "bg-cocoa-950/80 backdrop-blur-xl" : "bg-transparent",
        )}
      >
        <a
          href="#main"
          className="sr-only rounded-full bg-caramel-400 px-4 py-2 text-cocoa-950 focus:not-sr-only focus:absolute focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <nav
          className="container-x flex h-20 items-center justify-between gap-6"
          aria-label="Main"
        >
          <Link
            href="/"
            className="group flex items-center gap-3"
            aria-label="Namsewal Bakery home"
          >
            <Image
              src="/brand/logo.jpg"
              alt=""
              width={96}
              height={96}
              priority
              className="size-11 rounded-full ring-1 ring-caramel-400/40 transition-transform duration-700 group-hover:rotate-[360deg]"
            />
            <span className="font-display text-xl tracking-tight">
              Namsewal<span className="text-caramel-400">.</span>
            </span>
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            {links.map((l) => {
              const active =
                l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className="relative block px-4 py-2 text-sm font-medium tracking-wide text-cream-50/80 transition-colors hover:text-cream-50"
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 -z-10 rounded-full bg-cream-50/10"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                      />
                    )}
                    {l.name}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={mounted ? sound : false}
              aria-label="Sound effects"
              title={mounted && sound ? "Sound on" : "Sound off"}
              className="grid size-10 place-items-center rounded-full text-cream-50/70 transition-colors hover:bg-cream-50/10 hover:text-cream-50"
            >
              {mounted && sound ? (
                <IconVolume size={20} />
              ) : (
                <IconVolumeOff size={20} />
              )}
            </button>
            <Link
              href="/achievements"
              aria-label={`Achievements: ${mounted ? count : 0} of ${ACHIEVEMENTS.length} unlocked`}
              className="flex h-10 items-center gap-1.5 rounded-full border border-caramel-400/30 px-3 text-sm text-caramel-300 transition-colors hover:bg-caramel-400 hover:text-cocoa-950"
            >
              <IconTrophy size={18} />
              <span className="tabular-nums">
                {mounted ? count : 0}/{ACHIEVEMENTS.length}
              </span>
            </Link>
            <Link
              href="/build"
              className="btn-primary hidden !py-2.5 lg:inline-flex"
            >
              Design your cake
            </Link>
            <button
              type="button"
              className="grid size-10 place-items-center rounded-full md:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <IconX /> : <IconMenu2 />}
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ clipPath: "circle(0% at 92% 40px)" }}
            animate={{ clipPath: "circle(150% at 92% 40px)" }}
            exit={{ clipPath: "circle(0% at 92% 40px)" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[95] flex flex-col justify-center bg-cocoa-900 px-8 md:hidden"
          >
            <ul className="space-y-2">
              {[...links, { href: "/achievements", name: "Achievements" }].map(
                (l, i) => (
                  <motion.li
                    key={l.href}
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: 0.15 + i * 0.06,
                      duration: 0.5,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <Link
                      href={l.href}
                      className="font-display text-5xl leading-tight"
                    >
                      {l.name}
                    </Link>
                  </motion.li>
                ),
              )}
            </ul>
            <p className="mt-12 text-sm text-cream-50/50">
              {branches.map((b) => b.city).join(" · ")}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

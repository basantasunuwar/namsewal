"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  IconBrandWhatsapp,
  IconClock,
  IconMail,
  IconMapPin,
  IconPhone,
  IconRoute,
  IconTruckDelivery,
} from "@tabler/icons-react";
import { telHref, type Branch, type Hours } from "@/data/branches";
import { haptic, sfx } from "@/lib/fx";
import { useAchievements } from "@/lib/store/achievements";
import { formatHours, isOpenNow, nepalNow } from "@/lib/time";
import { cn } from "@/lib/utils";
import PrintedMenu from "../product/PrintedMenu";
import { JoinedHandsIcon } from "../ui/JoinedHands";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const toMin = (s: string) => {
  const [h, m] = s.split(":").map(Number);
  return h * 60 + m;
};
const span = (min: number) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}h ${m.toString().padStart(2, "0")}m` : `${m} min`;
};

/** Live open state + "closes in…" / "opens at…" (client only). */
function useStatus(hours?: Hours) {
  const [s, setS] = useState<{ open: boolean; note: string } | null>(null);
  useEffect(() => {
    if (!hours) return;
    const tick = () => {
      const open = isOpenNow(hours);
      const now = nepalNow().totalMinutes;
      const day = 24 * 60;
      const note = open
        ? `closes in ${span((toMin(hours.close) - now + day) % day)}`
        : `opens at ${formatHours(hours).split("–")[0].trim()}`;
      setS({ open, note });
    };
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, [hours]);
  return s;
}

// Hover choreography, passed down from the card through variants.
const awning: Variants = {
  rest: { scaleY: 1 },
  hover: {
    scaleY: [1, 1.06, 0.98, 1.03, 1],
    transition: { duration: 1.2, ease: "easeInOut" },
  },
};
const sign: Variants = {
  rest: { rotate: 0 },
  hover: {
    rotate: [0, 9, -7, 4, -2, 0],
    transition: { duration: 1.4, ease: "easeInOut" },
  },
};
const glow: Variants = {
  rest: { opacity: 0.55 },
  hover: { opacity: 1, transition: { duration: 0.6 } },
};

/** Scalloped, striped shop awning with the branch name. */
function Awning({ label }: { label: string }) {
  const stripes = 12;
  const sw = 120 / stripes;
  return (
    <motion.div
      variants={awning}
      className="relative z-10 origin-top"
      aria-hidden
    >
      <svg
        viewBox="0 0 120 22"
        preserveAspectRatio="none"
        className="block h-14 w-full drop-shadow-[0_6px_8px_rgba(0,0,0,0.35)] sm:h-16"
      >
        {Array.from({ length: stripes }, (_, i) => (
          <path
            key={i}
            d={`M${(i * sw).toFixed(2)} 0 h${sw.toFixed(2)} v14 a${(sw / 2).toFixed(2)} ${(sw / 2).toFixed(2)} 0 0 1 -${sw.toFixed(2)} 0z`}
            fill={i % 2 ? "#FFF8F0" : "#B3261E"}
          />
        ))}
        <rect width="120" height="3" fill="#3A2418" opacity="0.35" />
      </svg>
      <span className="absolute inset-x-0 top-2.5 text-center text-[10px] font-bold uppercase tracking-[0.35em] text-cocoa-950 sm:top-3">
        <span className="rounded-full bg-cream-50/90 px-3 py-0.5">{label}</span>
      </span>
    </motion.div>
  );
}

export default function BranchCard({
  branch,
  index,
  showMap = false,
}: {
  branch: Branch;
  index: number;
  showMap?: boolean;
}) {
  const seeBranch = useAchievements((s) => s.seeBranch);
  const main = branch.phones[0];
  const status = useStatus(branch.hours);
  const hasMap = !!branch.mapEmbedUrl;
  const [view, setView] = useState<"inside" | "map">(
    showMap && hasMap ? "map" : "inside",
  );
  const [ring, setRing] = useState(0);

  // Pointer tilt for the shop window only (a transform on the whole card
  // would break the printed-menu viewer's position: fixed).
  const windowRef = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotY = useSpring(useTransform(px, [0, 1], [-7, 7]), {
    stiffness: 150,
    damping: 18,
  });
  const rotX = useSpring(useTransform(py, [0, 1], [6, -6]), {
    stiffness: 150,
    damping: 18,
  });
  const onMove = (e: React.PointerEvent) => {
    const el = windowRef.current;
    if (!el || e.pointerType !== "mouse" || view === "map") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    px.set(x);
    py.set(y);
    el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  const ringBell = () => {
    setRing((n) => n + 1);
    sfx("shopbell");
    haptic(15);
  };

  const rows: { Icon: typeof IconMapPin; body: React.ReactNode }[] = [
    {
      Icon: IconMapPin,
      body: branch.address ?? (
        <span>
          {branch.city}, Nepal.{" "}
          {branch.mapUrl && (
            <a
              href={branch.mapUrl}
              target="_blank"
              rel="noreferrer"
              className="text-caramel-300 underline-offset-2 hover:underline"
            >
              See exact location on Google Maps
            </a>
          )}
        </span>
      ),
    },
  ];
  if (branch.phones.length > 0)
    rows.push({
      Icon: IconPhone,
      body: (
        <span className="flex flex-wrap gap-x-2">
          {branch.phones.map((p, i) => (
            <span key={p}>
              <a href={telHref(p)} className="hover:text-cream-50">
                {p}
              </a>
              {i < branch.phones.length - 1 && (
                <span className="text-cream-50/30"> /</span>
              )}
            </span>
          ))}
        </span>
      ),
    });
  if (branch.email)
    rows.push({
      Icon: IconMail,
      body: (
        <a
          href={`mailto:${branch.email}`}
          className="break-all hover:text-cream-50"
        >
          {branch.email}
        </a>
      ),
    });
  rows.push({
    Icon: IconClock,
    body: branch.hours
      ? `Open every day, ${formatHours(branch.hours)}`
      : "Call us for today's opening hours",
  });
  if (branch.delivery)
    rows.push({
      Icon: IconTruckDelivery,
      body: `Home delivery available${
        branch.deliveryNote ? ` (${branch.deliveryNote.toLowerCase()})` : ""
      }. Call or WhatsApp to arrange.`,
    });

  return (
    <motion.article
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover="hover"
      animate="rest"
      viewport={{ once: true, amount: 0.3 }}
      onViewportEnter={() => seeBranch(branch.id)}
      transition={{ duration: 0.9, delay: index * 0.12, ease: EASE }}
      className="group relative flex flex-col overflow-hidden rounded-[2rem] border border-cream-50/10 bg-gradient-to-b from-cocoa-800 to-cocoa-900 shadow-2xl shadow-black/30"
      aria-labelledby={`branch-${branch.id}`}
    >
      <Awning label={`Namsewal · ${branch.city}`} />

      {/* Shopfront: arched window with warm light, and the hanging sign */}
      <div className="relative px-6 pt-4 sm:px-9">
        <div className="[perspective:1200px]">
          <motion.div
            ref={windowRef}
            onPointerMove={onMove}
            onPointerLeave={onLeave}
            style={{ rotateX: rotX, rotateY: rotY }}
            className="relative aspect-[16/11] overflow-hidden rounded-b-2xl rounded-t-[999px] border-[6px] border-[#6B4130] bg-cocoa-950 shadow-[inset_0_0_40px_rgba(0,0,0,0.6)]"
          >
            <AnimatePresence initial={false} mode="wait">
              {view === "map" && hasMap ? (
                <motion.iframe
                  key="map"
                  src={branch.mapEmbedUrl}
                  title={`Map of ${branch.name}`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="absolute inset-0 size-full grayscale-[30%] sepia-[25%]"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                  data-cursor="hide"
                />
              ) : (
                <motion.div
                  key="inside"
                  className="absolute inset-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <Image
                    src={branch.image}
                    alt={`Cakes at our ${branch.city} branch`}
                    fill
                    sizes="(min-width:1024px) 45vw, 100vw"
                    className="object-cover transition-transform duration-1000 ease-out-expo group-hover:scale-110"
                  />
                  {/* Warm interior light that follows the pointer */}
                  <motion.div
                    variants={glow}
                    className="absolute inset-0 mix-blend-soft-light"
                    style={{
                      background:
                        "radial-gradient(circle at var(--mx,50%) var(--my,40%), rgba(255,200,120,0.8), transparent 55%)",
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />
                  {/* Window panes and glass reflection */}
                  <div className="pointer-events-none absolute inset-0">
                    <span className="absolute inset-y-0 left-[calc(50%-3px)] w-1.5 bg-[#6B4130]/90" />
                    <span className="absolute inset-x-0 top-[42%] h-1.5 bg-[#6B4130]/90" />
                    <span className="absolute -left-1/4 top-0 h-full w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Photo / map switch */}
            {hasMap && (
              <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center">
                <div className="flex rounded-full bg-cocoa-950/80 p-1 text-xs font-semibold backdrop-blur-md">
                  {(
                    [
                      ["inside", "Peek inside"],
                      ["map", "Find us"],
                    ] as const
                  ).map(([v, label]) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setView(v)}
                      aria-pressed={view === v}
                      className={cn(
                        "relative rounded-full px-3.5 py-1.5 transition-colors",
                        view === v
                          ? "text-cocoa-950"
                          : "text-cream-50/70 hover:text-cream-50",
                      )}
                    >
                      {view === v && (
                        <motion.span
                          layoutId={`view-${branch.id}`}
                          className="absolute inset-0 rounded-full bg-caramel-400"
                          transition={{ duration: 0.35, ease: EASE }}
                        />
                      )}
                      <span className="relative">{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>

        {/* Hanging OPEN / CLOSED sign: tap to ring the shop bell */}
        {status && (
          <motion.button
            key={ring}
            type="button"
            onClick={ringBell}
            variants={ring ? undefined : sign}
            animate={ring ? { rotate: [0, 14, -11, 7, -3, 0] } : undefined}
            transition={{ duration: 1.1, ease: "easeInOut" }}
            style={{ originX: 0.5, originY: 0 }}
            className="absolute right-10 top-0 z-20 flex flex-col items-center sm:right-14"
            aria-label={`${status.open ? "Open" : "Closed"} now, ${status.note}. Ring the shop bell`}
          >
            <span className="h-5 w-px bg-cream-50/50" />
            <span
              className={cn(
                "rounded-lg border-2 px-3 py-1.5 font-display text-sm uppercase tracking-widest shadow-lg",
                status.open
                  ? "border-pistachio-300 bg-cream-50 text-cocoa-950"
                  : "border-cherry-400 bg-cocoa-950 text-cherry-400",
              )}
            >
              {status.open ? "Open" : "Closed"}
            </span>
          </motion.button>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-5 p-6 pt-7 sm:p-9 sm:pt-8">
        <div>
          <h3 id={`branch-${branch.id}`} className="font-display text-4xl">
            {branch.city}
          </h3>
          {status && (
            <p
              className={cn(
                "mt-1 flex items-center gap-2 text-sm",
                status.open ? "text-pistachio-300" : "text-cherry-400",
              )}
            >
              <span
                className={cn(
                  "size-2 rounded-full",
                  status.open
                    ? "animate-pulse bg-pistachio-300"
                    : "bg-cherry-400",
                )}
              />
              {status.open ? "Open now" : "Closed now"} · {status.note}
            </p>
          )}
        </div>

        <ul className="grid gap-1 text-sm text-cream-50/75 sm:text-base">
          {rows.map(({ Icon, body }, i) => (
            <li
              key={i}
              className="-mx-2 flex gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-cream-50/5"
            >
              <Icon size={20} className="mt-0.5 shrink-0 text-caramel-400" />
              {body}
            </li>
          ))}
        </ul>

        <div className="mt-auto flex flex-wrap gap-3 pt-2">
          {branch.directionsUrl && (
            <a
              href={branch.directionsUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-primary"
            >
              <IconRoute size={18} /> Get directions
            </a>
          )}
          {main && (
            <a href={telHref(main)} className="btn-ghost">
              <IconPhone size={18} /> Call
            </a>
          )}
          {branch.whatsapp && (
            <a
              href={`https://wa.me/${branch.whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost"
            >
              <IconBrandWhatsapp size={18} /> WhatsApp
            </a>
          )}
          {branch.menuImage && (
            <PrintedMenu src={branch.menuImage} title={`${branch.city} menu`} />
          )}
        </div>
      </div>

      {/* Welcome mat */}
      <div className="mx-6 mb-6 flex items-center justify-center gap-3 rounded-xl border-2 border-dashed border-caramel-400/30 bg-[repeating-linear-gradient(45deg,rgba(212,163,115,0.08)_0_6px,transparent_6px_12px)] py-3 text-xs font-semibold uppercase tracking-[0.3em] text-caramel-300 sm:mx-9 sm:mb-9">
        <JoinedHandsIcon size={22} className="text-caramel-300" />
        Namsewal · welcome home
      </div>
    </motion.article>
  );
}

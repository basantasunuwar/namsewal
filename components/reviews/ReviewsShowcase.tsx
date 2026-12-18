"use client";

import { animate, motion, useInView } from "framer-motion";
import {
  IconArrowUpRight,
  IconMapPin,
  IconPencil,
  IconQuote,
  IconStar,
  IconStarFilled,
} from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";
import type { BranchRating, GoogleReview } from "@/lib/reviews";
import { cn } from "@/lib/utils";
import { RevealText, TiltCard } from "../ui/motion";

export type ShowcaseBranch = {
  id: string;
  city: string;
  mapUrl?: string;
  data: BranchRating | null;
};

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Google's multicolour "G", required-style attribution for Google content. */
function GoogleG({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}

/** Five stars whose gold fill sweeps in to the exact rating. */
function Stars({
  value,
  size = 18,
  animateIn = true,
  className,
}: {
  value: number;
  size?: number;
  animateIn?: boolean;
  className?: string;
}) {
  const pct = `${Math.max(0, Math.min(5, value)) * 20}%`;
  const row = (cls: string) => (
    <span className={cn("flex gap-0.5", cls)}>
      {Array.from({ length: 5 }, (_, i) => (
        <IconStarFilled key={i} size={size} className="shrink-0" />
      ))}
    </span>
  );
  return (
    <span
      className={cn("relative inline-flex", className)}
      role="img"
      aria-label={`${value.toFixed(1)} out of 5 stars`}
    >
      {row("text-cream-50/15")}
      <motion.span
        className="absolute inset-y-0 left-0 overflow-hidden"
        initial={{ width: animateIn ? "0%" : pct }}
        whileInView={{ width: pct }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: EASE, delay: 0.2 }}
      >
        {row("text-[#FBBC04]")}
      </motion.span>
    </span>
  );
}

function RatingNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(value);
  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = animate(0, value, {
      duration: 1.6,
      ease: EASE,
      onUpdate: setV,
    });
    return () => c.stop();
  }, [inView, value]);
  return (
    <span ref={ref} className="tabular-nums">
      {v.toFixed(1)}
    </span>
  );
}

function BranchRatingCard({ b, index }: { b: ShowcaseBranch; index: number }) {
  const d = b.data;
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.9, ease: EASE, delay: index * 0.12 }}
      className="group/rc"
    >
      <TiltCard
        max={5}
        className="relative h-full overflow-hidden rounded-[2rem] border border-cream-50/10 bg-gradient-to-br from-cocoa-900 to-cocoa-950 p-7 transition-colors duration-500 hover:border-caramel-400/40 sm:p-9"
      >
        <span
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-caramel-400/10 blur-3xl transition-opacity duration-700 group-hover/rc:opacity-100 sm:opacity-60"
        />
        <div className="relative flex items-center justify-between gap-4">
          <span className="flex items-center gap-2 text-sm text-cream-50/70">
            <IconMapPin size={16} className="text-caramel-400" />
            Namsewal Bakery · {b.city}
          </span>
          <GoogleG className="size-6" />
        </div>

        {d ? (
          <>
            <div className="relative mt-8 flex items-end gap-4">
              <p className="font-display text-7xl leading-none sm:text-8xl">
                <RatingNumber value={d.rating} />
              </p>
              <div className="pb-2">
                <Stars value={d.rating} size={20} />
                <p className="mt-1.5 text-sm text-cream-50/60">
                  {d.count.toLocaleString("en-US")} Google reviews
                </p>
              </div>
            </div>
            <div className="relative mt-8 flex flex-wrap gap-3">
              {d.mapsUri && (
                <a
                  href={d.mapsUri}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost !py-2.5"
                >
                  Read all reviews <IconArrowUpRight size={16} />
                </a>
              )}
              {d.writeReviewUri && (
                <a
                  href={d.writeReviewUri}
                  target="_blank"
                  rel="noreferrer"
                  className="btn !py-2.5 text-caramel-300 hover:text-caramel-200"
                >
                  <IconPencil size={16} /> Write a review
                </a>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="relative mt-8">
              {/* Empty stars that fill on hover: an invitation, not a rating. */}
              <span className="flex gap-1" aria-hidden>
                {Array.from({ length: 5 }, (_, i) => (
                  <span key={i} className="relative size-[26px]">
                    <IconStar
                      size={26}
                      className="absolute inset-0 text-cream-50/25"
                    />
                    <IconStarFilled
                      size={26}
                      style={{ transitionDelay: `${i * 70}ms` }}
                      className="absolute inset-0 scale-50 text-[#FBBC04] opacity-0 transition-all duration-300 group-hover/rc:scale-100 group-hover/rc:opacity-100"
                    />
                  </span>
                ))}
              </span>
              <p className="mt-5 max-w-sm font-display text-2xl leading-snug">
                Loved your cake from our {b.city} kitchen?
              </p>
              <p className="mt-2 max-w-sm text-sm text-cream-50/60">
                A few words on Google Maps help other families find us. It takes
                less than a minute.
              </p>
            </div>
            {b.mapUrl && (
              <a
                href={b.mapUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-primary relative mt-8 !py-2.5"
              >
                <IconPencil size={16} /> Review us on Google
              </a>
            )}
          </>
        )}
      </TiltCard>
    </motion.div>
  );
}

function ReviewCard({ r }: { r: GoogleReview }) {
  const [broken, setBroken] = useState(false);
  return (
    <article className="group/rv relative flex h-full w-[min(84vw,380px)] shrink-0 flex-col rounded-3xl border border-cream-50/10 bg-cocoa-900/80 p-6 transition-[border-color,transform,box-shadow] duration-500 hover:-translate-y-1 hover:border-caramel-400/40 hover:shadow-[0_24px_60px_-28px_rgba(212,163,115,0.5)]">
      <IconQuote
        size={36}
        className="absolute right-5 top-5 text-cream-50/[0.06] transition-colors duration-500 group-hover/rv:text-caramel-400/20"
      />
      <Stars value={r.rating} size={15} animateIn={false} />
      <p className="mt-4 line-clamp-5 text-[15px] leading-relaxed text-cream-50/80">
        {r.text}
      </p>
      {r.uri && (
        <a
          href={r.uri}
          target="_blank"
          rel="noreferrer"
          className="mt-2 text-xs text-caramel-300/80 hover:text-caramel-200"
        >
          Read on Google
        </a>
      )}
      <div className="mt-auto flex items-center gap-3 pt-6">
        {r.authorPhoto && !broken ? (
          // eslint-disable-next-line @next/next/no-img-element -- Google-hosted avatar, shown as provided
          <img
            src={r.authorPhoto}
            alt=""
            width={40}
            height={40}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setBroken(true)}
            className="size-10 rounded-full object-cover"
          />
        ) : (
          <span className="grid size-10 place-items-center rounded-full bg-caramel-400/20 font-display text-caramel-200">
            {r.author.charAt(0)}
          </span>
        )}
        <div className="min-w-0 flex-1">
          {r.authorUri ? (
            <a
              href={r.authorUri}
              target="_blank"
              rel="noreferrer"
              className="block truncate text-sm font-semibold hover:text-caramel-200"
            >
              {r.author}
            </a>
          ) : (
            <p className="truncate text-sm font-semibold">{r.author}</p>
          )}
          <p className="text-xs text-cream-50/50">{r.when}</p>
        </div>
        <span className="shrink-0 rounded-full border border-cream-50/15 px-2.5 py-1 text-[11px] text-cream-50/60">
          {r.city}
        </span>
      </div>
    </article>
  );
}

function Row({
  items,
  reverse = false,
  seconds,
}: {
  items: GoogleReview[];
  reverse?: boolean;
  seconds: number;
}) {
  return (
    <div className="marquee-wrap group/mq relative">
      <div
        className={cn("marquee py-3", reverse && "marquee-reverse")}
        style={{ "--marquee-d": `${seconds}s` } as React.CSSProperties}
      >
        {[0, 1].map((copy) => (
          <div
            key={copy}
            className="flex gap-5 pr-5"
            aria-hidden={copy === 1 || undefined}
          >
            {items.map((r, i) => (
              <ReviewCard key={`${copy}-${i}`} r={r} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ReviewsShowcase({
  branches,
  className,
}: {
  branches: ShowcaseBranch[];
  className?: string;
}) {
  const rated = branches.filter((b) => b.data);
  const total = rated.reduce((n, b) => n + b.data!.count, 0);
  const avg = total
    ? rated.reduce((n, b) => n + b.data!.rating * b.data!.count, 0) / total
    : 0;
  // Top raters first: 5★ before 4★, then the newest; lower ratings are left
  // out (the full rating and count above always stay Google's real numbers).
  const reviews = rated
    .flatMap((b) => b.data!.reviews)
    .filter((r) => r.rating >= 4)
    .sort(
      (a, b) =>
        b.rating - a.rating ||
        (b.publishTime ?? "").localeCompare(a.publishTime ?? ""),
    );
  const half = Math.ceil(reviews.length / 2);

  return (
    <section
      aria-labelledby="reviews-title"
      className={cn("relative overflow-hidden py-24 md:py-32", className)}
    >
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Word from our neighbours</p>
            <RevealText
              as="h2"
              text={
                total
                  ? "Rated by real customers on Google."
                  : "Tell the world about your cake."
              }
              className="mt-4 max-w-4xl font-display text-fluid-xl"
            />
          </div>
          {total > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.3 }}
              className="flex items-center gap-4 self-start rounded-full border border-cream-50/10 bg-cocoa-900/70 py-2.5 pl-3 pr-5 md:self-auto"
            >
              <GoogleG className="size-8" />
              <div>
                <p className="flex items-center gap-2 font-display text-xl leading-none">
                  {avg.toFixed(1)}
                  <Stars value={avg} size={14} />
                </p>
                <p className="mt-1 text-xs text-cream-50/60">
                  {total.toLocaleString("en-US")} reviews across{" "}
                  {rated.length === 1
                    ? rated[0].city
                    : rated.length === 2
                      ? "both branches"
                      : `${rated.length} branches`}
                </p>
              </div>
            </motion.div>
          )}
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {branches.map((b, i) => (
            <BranchRatingCard key={b.id} b={b} index={i} />
          ))}
        </div>
      </div>

      {reviews.length > 0 && (
        <div className="mt-14 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
          {reviews.length >= 6 ? (
            <>
              <Row items={reviews.slice(0, half)} seconds={half * 9} />
              <Row
                items={reviews.slice(half)}
                reverse
                seconds={(reviews.length - half) * 9}
              />
            </>
          ) : (
            <Row items={reviews} seconds={Math.max(30, reviews.length * 10)} />
          )}
        </div>
      )}

      {reviews.length > 0 && (
        <p className="container-x mt-8 flex items-center gap-2 text-xs text-cream-50/45">
          <GoogleG className="size-3.5" />
          Top-rated reviews from Google. Ratings and reviews are loaded from
          Google Maps and belong to their authors.
        </p>
      )}
    </section>
  );
}

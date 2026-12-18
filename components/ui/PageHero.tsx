"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import type { Img } from "@/data/catalog";
import { FlourDust } from "../illustrations";
import { RevealText } from "./motion";

/** Photos narrower than this are framed instead of stretched full-bleed. */
const SHARP = 1300;

/** Full-bleed page header; with an image it zooms out and parallaxes on scroll. */
export default function PageHero({
  eyebrow,
  title,
  intro,
  image,
  credit,
  compact,
  children,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  image?: Img;
  /** Photographer credit for licensed cover photos. */
  credit?: { name: string; url: string };
  /** Shorter header for pages whose content should start high up. */
  compact?: boolean;
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1.25, 1]);
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const framed = !!image && image.w < SHARP;

  return (
    <section
      ref={ref}
      className={
        image
          ? "relative flex min-h-[88svh] items-end overflow-hidden pb-16 pt-32"
          : compact
            ? "relative overflow-hidden pb-8 pt-32 sm:pt-36"
            : "relative overflow-hidden pb-16 pt-36 sm:pt-44"
      }
    >
      {image && image.w >= SHARP ? (
        <>
          <motion.div className="absolute inset-0" style={{ scale, y }}>
            <Image
              src={image.src}
              alt={image.alt}
              fill
              priority
              sizes="100vw"
              placeholder={image.blur ? "blur" : "empty"}
              blurDataURL={image.blur}
              className="object-cover"
            />
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-cocoa-950 via-cocoa-950/55 to-cocoa-950/20" />
        </>
      ) : image ? (
        <>
          {/* Too small to fill the screen: blurred backdrop + framed photo. */}
          <Image
            src={image.src}
            alt=""
            fill
            sizes="64px"
            aria-hidden
            className="scale-110 object-cover opacity-50 blur-3xl"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-cocoa-950 via-cocoa-950/70 to-cocoa-950/40" />
          <motion.div
            className="absolute right-[6%] top-[20%] hidden w-[32vw] max-w-[500px] lg:block"
            style={{ y }}
            initial={{ opacity: 0, rotate: 6, scale: 0.9 }}
            animate={{ opacity: 1, rotate: 2, scale: 1 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
          >
            <Image
              src={image.src}
              alt={image.alt}
              width={image.w}
              height={image.h}
              priority
              sizes="520px"
              placeholder={image.blur ? "blur" : "empty"}
              blurDataURL={image.blur}
              className="h-auto w-full rounded-[2rem] shadow-2xl shadow-black/60 ring-1 ring-cream-50/10"
              style={{ maxWidth: image.w }}
            />
          </motion.div>
        </>
      ) : (
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(50% 70% at 80% 0%, rgba(122,82,54,0.5), transparent 70%)",
          }}
        />
      )}
      <FlourDust className="absolute inset-0 size-full" density={35} />
      <motion.div
        className={`container-x relative ${framed ? "lg:pr-[42%]" : ""}`}
        style={{ opacity: fade }}
      >
        <motion.p
          className="eyebrow"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          {eyebrow}
        </motion.p>
        <RevealText
          as="h1"
          text={title}
          immediate
          delay={0.35}
          className="mt-4 max-w-5xl font-display text-fluid-hero"
        />
        {intro && (
          <motion.p
            className="mt-6 max-w-2xl text-lg text-cream-50/75"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.7 }}
          >
            {intro}
          </motion.p>
        )}
        {children && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.85 }}
            className="mt-8"
          >
            {children}
          </motion.div>
        )}
      </motion.div>
      {credit && (
        <a
          href={credit.url}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-4 right-5 z-10 rounded-full bg-cocoa-950/50 px-3 py-1 text-[11px] text-cream-50/55 backdrop-blur transition-colors hover:text-cream-50"
        >
          Photo: {credit.name} / Pexels
        </a>
      )}
    </section>
  );
}

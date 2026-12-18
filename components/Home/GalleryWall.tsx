"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { IconBrandInstagram, IconPlayerPlay, IconX } from "@tabler/icons-react";
import type { Img } from "@/data/catalog";
import { SOCIAL } from "@/data/branches";
import { useScrollLock } from "../providers/Providers";
import { RevealText } from "../ui/motion";

function BehindTheScenes() {
  const [open, setOpen] = useState(false);
  const close = useRef<HTMLButtonElement>(null);
  useScrollLock(open);
  useEffect(() => {
    if (open) close.current?.focus();
  }, [open]);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn-ghost">
        <IconPlayerPlay size={18} /> Behind the scenes
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[115] flex items-center justify-center bg-black/85 p-4 backdrop-blur"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Behind the scenes video"
            onClick={() => setOpen(false)}
            onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              className="relative w-full max-w-4xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* eslint-disable-next-line jsx-a11y/media-has-caption -- no speech in this clip */}
              <video
                src="/video.mp4"
                controls
                autoPlay
                playsInline
                preload="none"
                className="w-full rounded-2xl"
              />
              <button
                type="button"
                ref={close}
                onClick={() => setOpen(false)}
                aria-label="Close video"
                className="absolute -top-12 right-0 grid size-10 place-items-center rounded-full bg-cream-50 text-cocoa-950"
              >
                <IconX size={20} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default function GalleryWall({ images }: { images: Img[] }) {
  return (
    <section
      className="border-t border-cream-50/10 bg-cocoa-950 py-28 sm:py-36"
      aria-labelledby="gallery-title"
    >
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">From our kitchen</p>
            <RevealText
              text="A little taste of what we bake."
              className="mt-4 max-w-2xl font-display text-fluid-xl"
            />
            <span id="gallery-title" className="sr-only">
              Gallery
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            <BehindTheScenes />
            <a
              href={SOCIAL.instagram}
              target="_blank"
              rel="noreferrer"
              className="btn-primary"
            >
              <IconBrandInstagram size={18} /> Follow on Instagram
            </a>
          </div>
        </div>

        <div className="mt-14 columns-2 gap-4 md:columns-3 lg:columns-4">
          {images.map((img, i) => (
            <motion.a
              key={img.src}
              href={SOCIAL.instagram}
              target="_blank"
              rel="noreferrer"
              className="group relative mb-4 block break-inside-avoid overflow-hidden rounded-2xl"
              initial={{ opacity: 0, y: 60, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-5% 0px" }}
              transition={{
                duration: 0.9,
                delay: (i % 4) * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <Image
                src={img.src}
                alt={img.alt}
                width={img.w}
                height={img.h}
                sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw"
                placeholder={img.blur ? "blur" : "empty"}
                blurDataURL={img.blur}
                className="h-auto w-full transition-transform duration-700 ease-out-expo group-hover:scale-105"
              />
              <span className="absolute inset-0 flex items-center justify-center bg-cocoa-950/50 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <IconBrandInstagram size={32} />
              </span>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}

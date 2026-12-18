"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { IconDownload, IconFileText, IconX } from "@tabler/icons-react";
import { useMounted } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { useScrollLock } from "../providers/Providers";

/**
 * "View menu" button that opens a branch's printed menu in a full-screen
 * viewer (scrollable, with a download link). Used on the menu page, the
 * branch cards and the footer.
 */
export default function PrintedMenu({
  src,
  title,
  className,
  variant = "ghost",
}: {
  src: string;
  title: string;
  className?: string;
  variant?: "ghost" | "link";
}) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const mounted = useMounted();
  useScrollLock(open);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          variant === "ghost"
            ? "btn-ghost"
            : "flex items-center gap-1.5 text-caramel-300 hover:underline",
          className,
        )}
      >
        <IconFileText size={variant === "ghost" ? 18 : 16} /> View {title}
      </button>
      {/* Portalled to <body>: inside a transformed / stacking section the
          fixed viewer would sit under the site header. */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                data-cursor="hide"
                className="fixed inset-0 z-[1000] flex flex-col bg-black/85 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpen(false)}
                role="dialog"
                aria-modal="true"
                aria-label={title}
              >
                <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
                  <p className="font-display text-xl capitalize">{title}</p>
                  <div className="flex gap-2">
                    <a
                      href={src}
                      download
                      onClick={(e) => e.stopPropagation()}
                      className="btn-ghost px-4 py-2 text-sm"
                    >
                      <IconDownload size={16} /> Download
                    </a>
                    <button
                      ref={closeRef}
                      type="button"
                      onClick={() => setOpen(false)}
                      aria-label="Close menu"
                      className="grid size-10 place-items-center rounded-full bg-cream-50 text-cocoa-950"
                    >
                      <IconX size={18} />
                    </button>
                  </div>
                </div>
                <div
                  className="flex-1 overflow-y-auto px-4 pb-6"
                  data-lenis-prevent
                >
                  <motion.div
                    className="mx-auto max-w-3xl"
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 30, opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Image
                      src={src}
                      alt={title}
                      width={832}
                      height={1248}
                      sizes="(min-width:768px) 768px, 100vw"
                      className="h-auto w-full rounded-2xl shadow-2xl"
                    />
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}

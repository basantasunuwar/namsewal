"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import {
  IconBrandMessenger,
  IconBrandWhatsapp,
  IconCheck,
  IconX,
} from "@tabler/icons-react";
import { getBranch } from "@/data/branches";
import { haptic, sfx } from "@/lib/fx";
import { useMounted } from "@/lib/hooks";
import { messengerLink, whatsappLink } from "@/lib/order";
import { PENDING_TTL, usePending } from "@/lib/store/pending";

/**
 * Site-wide safety net: an order whose chat was opened but never confirmed
 * as sent (the visitor pressed Back, closed the checkout or reloaded).
 * Offers to place it again, straight into the bakery's chat.
 */
export default function PendingOrder() {
  const mounted = useMounted();
  const order = usePending((s) => s.order);
  const panels = usePending((s) => s.panels);
  const clear = usePending((s) => s.clear);
  const [copied, setCopied] = useState(false);

  const show =
    mounted && !!order && panels === 0 && Date.now() - order.at < PENDING_TTL;

  const again = () => {
    if (!order) return;
    haptic(12);
    sfx("tick");
    if (order.app === "whatsapp") {
      const wa = whatsappLink(order.branch, order.message);
      if (wa) window.open(wa, "_blank", "noopener,noreferrer");
    } else {
      window.open(messengerLink(), "_blank", "noopener,noreferrer");
      void navigator.clipboard
        ?.writeText(order.message)
        .then(() => setCopied(true))
        .catch(() => {});
    }
  };
  const done = () => {
    sfx("pop");
    clear();
  };

  const Icon =
    order?.app === "messenger" ? IconBrandMessenger : IconBrandWhatsapp;

  return (
    <AnimatePresence>
      {show && order && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: -16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, transition: { duration: 0.2 } }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
          className="fixed inset-x-3 top-20 z-[105] mx-auto max-w-md rounded-2xl bg-cocoa-900/95 p-4 shadow-2xl shadow-black/50 ring-1 ring-caramel-400/35 backdrop-blur-md sm:top-24"
        >
          <button
            type="button"
            onClick={clear}
            aria-label="Dismiss"
            className="absolute right-2.5 top-2.5 grid size-8 place-items-center rounded-full text-cream-50/50 hover:bg-cream-50/10 hover:text-cream-50"
          >
            <IconX size={16} />
          </button>
          <div className="flex items-start gap-3 pr-8">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-caramel-400/15 text-caramel-300">
              <Icon size={20} />
            </span>
            <div className="min-w-0">
              <p className="font-semibold">Did your order send?</p>
              <p className="mt-0.5 text-sm text-cream-50/60">
                Order{" "}
                <span className="font-mono text-cream-50/80">{order.ref}</span>{" "}
                to our {getBranch(order.branch).city} branch isn&apos;t
                confirmed yet. If you didn&apos;t press send, place it again.
              </p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={again}
              className="btn-primary py-2.5 text-sm"
            >
              <Icon size={16} />{" "}
              {copied ? "Copied, paste it" : "Place order again"}
            </button>
            <button
              type="button"
              onClick={done}
              className="btn-ghost py-2.5 text-sm"
            >
              <IconCheck size={16} /> It&apos;s sent
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

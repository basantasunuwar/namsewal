"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  IconBrandWhatsapp,
  IconClock,
  IconMail,
  IconMapPin,
  IconPhone,
  IconRoute,
  IconTruckDelivery,
} from "@tabler/icons-react";
import { telHref, type Branch } from "@/data/branches";
import { useAchievements } from "@/lib/store/achievements";
import { formatHours, isOpenNow } from "@/lib/time";
import { cn } from "@/lib/utils";

function OpenBadge({ branch }: { branch: Branch }) {
  const [open, setOpen] = useState<boolean | null>(null);
  useEffect(() => {
    if (!branch.hours) return;
    const tick = () => setOpen(isOpenNow(branch.hours!));
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, [branch.hours]);
  if (!branch.hours || open === null) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold",
        open
          ? "bg-pistachio-300/20 text-pistachio-300"
          : "bg-cherry-500/20 text-cherry-400",
      )}
    >
      <span
        className={cn(
          "size-2 rounded-full",
          open ? "animate-pulse bg-pistachio-300" : "bg-cherry-400",
        )}
      />
      {open ? "Open now" : "Closed now"}
    </span>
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

  return (
    <motion.article
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      onViewportEnter={() => seeBranch(branch.id)}
      transition={{
        duration: 0.9,
        delay: index * 0.12,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative flex flex-col overflow-hidden rounded-[2rem] border border-cream-50/10 bg-cocoa-900"
      aria-labelledby={`branch-${branch.id}`}
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        {showMap && branch.mapEmbedUrl ? (
          <iframe
            src={branch.mapEmbedUrl}
            title={`Map of ${branch.name}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 size-full grayscale-[40%] sepia-[25%]"
          />
        ) : (
          <>
            <Image
              src={branch.image}
              alt=""
              fill
              priority={showMap}
              sizes="(min-width:1024px) 50vw, 100vw"
              className="object-cover transition-transform duration-1000 ease-out-expo group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-cocoa-900 via-cocoa-900/40 to-cocoa-900/10" />
            <motion.span
              className="absolute left-1/2 top-1/2 grid size-16 place-items-center rounded-full bg-cherry-500 text-cream-50 shadow-xl"
              style={{ x: "-50%", y: "-50%" }}
              animate={{ y: ["-50%", "-70%", "-50%"] }}
              transition={{
                duration: 1.6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              aria-hidden
            >
              <IconMapPin size={28} />
            </motion.span>
          </>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-5 p-7 sm:p-9">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id={`branch-${branch.id}`} className="font-display text-4xl">
            {branch.city}
          </h3>
          <OpenBadge branch={branch} />
        </div>

        <ul className="space-y-3 text-cream-50/75">
          <li className="flex gap-3">
            <IconMapPin
              size={20}
              className="mt-0.5 shrink-0 text-caramel-400"
            />
            {branch.address ?? (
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
            )}
          </li>
          {branch.phones.length > 0 && (
            <li className="flex gap-3">
              <IconPhone
                size={20}
                className="mt-0.5 shrink-0 text-caramel-400"
              />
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
            </li>
          )}
          {branch.email && (
            <li className="flex gap-3">
              <IconMail size={20} className="shrink-0 text-caramel-400" />
              <a
                href={`mailto:${branch.email}`}
                className="break-all hover:text-cream-50"
              >
                {branch.email}
              </a>
            </li>
          )}
          <li className="flex gap-3">
            <IconClock size={20} className="shrink-0 text-caramel-400" />
            {branch.hours
              ? `Open every day, ${formatHours(branch.hours)}`
              : "Call us for today's opening hours"}
          </li>
          {branch.delivery && (
            <li className="flex gap-3">
              <IconTruckDelivery
                size={20}
                className="shrink-0 text-caramel-400"
              />
              Home delivery available. Call or WhatsApp to arrange.
            </li>
          )}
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
        </div>
      </div>
    </motion.article>
  );
}

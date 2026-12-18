"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import {
  IconAward,
  IconBuildingStore,
  IconClock,
  IconDeviceMobileMessage,
  IconMoodHeart,
  IconTruckDelivery,
} from "@tabler/icons-react";
import { useRef } from "react";
import { MILESTONES, plus } from "@/data/brand";
import { cn } from "@/lib/utils";
import JoinedHands from "../ui/JoinedHands";
import { Odometer, TiltCard } from "../ui/motion";
import { branchCities, branchCountLabel, everyBranch } from "@/data/branches";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Ring that draws itself around a stat's icon. */
function Ring({ delay = 0 }: { delay?: number }) {
  return (
    <svg viewBox="0 0 64 64" className="absolute inset-0 size-full -rotate-90">
      <circle
        cx="32"
        cy="32"
        r="30"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="text-cream-50/10"
      />
      <motion.circle
        cx="32"
        cy="32"
        r="30"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        className="text-caramel-400"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.8, ease: EASE, delay }}
      />
    </svg>
  );
}

function StatCard({
  value,
  label,
  caption,
  icon: Icon,
  index,
}: {
  value: string;
  label: string;
  caption: string;
  icon: typeof IconMoodHeart;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.9, ease: EASE, delay: 0.15 + index * 0.15 }}
      className="group/st"
    >
      <TiltCard
        max={6}
        className="relative overflow-hidden rounded-[2rem] border border-cream-50/10 bg-gradient-to-br from-cocoa-900 to-cocoa-950 p-7 transition-colors duration-500 hover:border-caramel-400/40 sm:p-8"
      >
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-20 -right-16 size-56 rounded-full bg-caramel-400/10 blur-3xl transition-transform duration-700 group-hover/st:scale-150"
        />
        <div className="relative flex items-center gap-6">
          <span className="relative grid size-16 shrink-0 place-items-center text-caramel-300 sm:size-20">
            <Ring delay={0.3 + index * 0.15} />
            <Icon
              size={30}
              stroke={1.5}
              className="transition-transform duration-500 group-hover/st:scale-110"
            />
          </span>
          <div className="min-w-0">
            <Odometer
              value={value}
              delay={0.2 + index * 0.15}
              className="font-display text-6xl text-cream-50 sm:text-7xl"
            />
            <p className="mt-2 text-sm font-semibold uppercase tracking-[0.2em] text-caramel-300">
              {label}
            </p>
          </div>
        </div>
        <p className="relative mt-5 text-sm leading-relaxed text-cream-50/60">
          {caption}
        </p>
      </TiltCard>
    </motion.div>
  );
}

// One small, icon-appropriate gesture each: the award swings, the shop pops
// up, the truck drives in, the clock hand sweeps round.
const ICON_FROM = [
  { opacity: 0, rotate: -25, scale: 0.6 },
  { opacity: 0, y: 8, scale: 0.6 },
  { opacity: 0, x: -14 },
  { opacity: 0, rotate: -270, scale: 0.6 },
];
const ICON_TO = [
  { opacity: 1, rotate: [-25, 12, -6, 0], scale: 1 },
  { opacity: 1, y: 0, scale: 1 },
  { opacity: 1, x: [-14, 3, 0] },
  { opacity: 1, rotate: 0, scale: 1 },
];

const FACTS = [
  {
    icon: IconAward,
    title: `${plus(MILESTONES.years)} years`,
    text: "Baking happiness",
  },
  {
    icon: IconBuildingStore,
    title: branchCountLabel(),
    text: branchCities(),
  },
  {
    icon: IconTruckDelivery,
    title: "Home delivery",
    text: `From ${everyBranch()}`,
  },
  {
    icon: IconClock,
    title: "Open every day",
    text: "7 am – 8 pm",
  },
];

/**
 * "Our story in numbers": the years serving happiness as a giant rolling
 * number, two stat cards, and a quiet strip of key facts.
 */
export default function Milestones() {
  const root = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: root,
    offset: ["start end", "end start"],
  });
  const ghostX = useTransform(scrollYProgress, [0, 1], ["8%", "-28%"]);
  const glow = useTransform(scrollYProgress, [0.15, 0.45], [0, 1]);

  return (
    <section
      ref={root}
      aria-labelledby="milestones-title"
      className="relative overflow-hidden pb-24 pt-16 md:pb-32 md:pt-24"
    >
      {/* outlined ghost word drifting with scroll */}
      <motion.p
        aria-hidden
        style={{ x: ghostX, WebkitTextStroke: "1px rgba(226,189,148,0.07)" }}
        className="pointer-events-none absolute top-6 select-none whitespace-nowrap font-display text-[22vw] italic leading-none text-transparent"
      >
        happiness happiness
      </motion.p>

      <div className="container-x relative grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div>
          <p className="eyebrow">Our story in numbers</p>
          <h2 id="milestones-title" className="mt-6">
            <span className="sr-only">
              More than {MILESTONES.years} years of serving happiness
            </span>
            <span aria-hidden className="flex items-end gap-5">
              <span className="relative">
                <motion.span
                  aria-hidden
                  style={{ opacity: glow }}
                  className="absolute inset-0 -z-10 scale-125 rounded-full bg-caramel-400/25 blur-3xl"
                />
                <Odometer
                  value={plus(MILESTONES.years)}
                  className="font-display text-[clamp(7rem,20vw,15rem)] text-caramel-300"
                />
              </span>
              <span className="pb-[0.6em] font-display text-fluid-lg leading-tight">
                years of
                <br />
                <em className="text-shine text-caramel-200">
                  serving happiness.
                </em>
              </span>
            </span>
          </h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.4 }}
            className="mt-8 max-w-lg text-lg leading-relaxed text-cream-50/70"
          >
            Birthdays, weddings, festivals and the ordinary days in between: for
            more than {MILESTONES.years} years, Namsewal has baked for the
            moments that matter, and greeted every guest with joined hands.
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.7 }}
            className="mt-8 flex items-center gap-3 text-sm text-cream-50/50"
          >
            <JoinedHands className="size-9" />
            Thank you for every slice you have shared with us.
          </motion.div>
        </div>

        <div className="grid gap-5">
          <StatCard
            index={0}
            value={plus(MILESTONES.happyCustomers)}
            label="Happy customers"
            caption={`Families who have celebrated with a Namsewal cake at our ${branchCities()} branches.`}
            icon={IconMoodHeart}
          />
          <StatCard
            index={1}
            value={plus(MILESTONES.onlineCustomers)}
            label="Online customers"
            caption="People who order and chat with us online, on Messenger, WhatsApp and social media."
            icon={IconDeviceMobileMessage}
          />
        </div>
      </div>

      {/* fact strip */}
      <motion.div
        className="container-x relative mt-20 md:mt-28"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-10% 0px" }}
      >
        <div className="relative">
          <motion.div
            aria-hidden
            variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1 } }}
            transition={{ duration: 1.2, ease: EASE }}
            className="h-px origin-left bg-gradient-to-r from-transparent via-cream-50/20 to-transparent"
          />
          {/* a soft glint that runs along the line once it is drawn */}
          <motion.span
            aria-hidden
            variants={{
              hidden: { left: "0%", opacity: 0 },
              show: { left: "100%", opacity: [0, 1, 1, 0] },
            }}
            transition={{ duration: 1.6, ease: "easeInOut", delay: 0.9 }}
            className="absolute -top-px h-[3px] w-24 -translate-x-full rounded-full bg-gradient-to-r from-transparent via-caramel-300 to-transparent blur-[1px]"
          />
        </div>
        <ul className="grid grid-cols-2 lg:grid-cols-4">
          {FACTS.map((f, i) => (
            <motion.li
              key={f.title}
              variants={{
                hidden: { opacity: 0, y: 18, filter: "blur(6px)" },
                show: { opacity: 1, y: 0, filter: "blur(0px)" },
              }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.35 + i * 0.12 }}
              className="group/f relative flex flex-col items-start gap-3 px-4 py-6 sm:flex-row sm:items-center sm:gap-4 sm:px-6 sm:py-7"
            >
              {/* divider that grows from the middle */}
              <motion.span
                aria-hidden
                variants={{ hidden: { scaleY: 0 }, show: { scaleY: 1 } }}
                transition={{
                  duration: 0.8,
                  ease: EASE,
                  delay: 0.6 + i * 0.12,
                }}
                className={cn(
                  "absolute inset-y-[18%] right-0 w-px bg-cream-50/10",
                  i % 2 === 1 && "hidden lg:block",
                  i === FACTS.length - 1 && "lg:hidden",
                )}
              />
              <span className="relative grid size-11 shrink-0 place-items-center text-caramel-300 transition-colors duration-500 group-hover/f:text-cocoa-950">
                <span className="absolute inset-0 scale-50 rounded-full bg-caramel-400 opacity-0 transition-all duration-500 ease-out group-hover/f:scale-100 group-hover/f:opacity-100" />
                <svg
                  viewBox="0 0 44 44"
                  className="absolute inset-0 size-full -rotate-90"
                  aria-hidden
                >
                  <circle
                    cx="22"
                    cy="22"
                    r="21"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    className="text-cream-50/10"
                  />
                  <motion.circle
                    cx="22"
                    cy="22"
                    r="21"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    className="text-caramel-400/70"
                    variants={{
                      hidden: { pathLength: 0 },
                      show: { pathLength: 1 },
                    }}
                    transition={{
                      duration: 1.1,
                      ease: EASE,
                      delay: 0.45 + i * 0.12,
                    }}
                  />
                </svg>
                <motion.span
                  className="relative"
                  variants={{ hidden: ICON_FROM[i], show: ICON_TO[i] }}
                  transition={{
                    duration: 1.1,
                    ease: EASE,
                    delay: 0.7 + i * 0.12,
                  }}
                >
                  <f.icon
                    size={20}
                    stroke={1.6}
                    className="transition-transform duration-500 group-hover/f:scale-110"
                  />
                </motion.span>
              </span>
              <span>
                <span className="block font-display text-lg leading-tight sm:text-xl">
                  {f.title}
                </span>
                <span className="block text-xs text-cream-50/55 sm:text-sm">
                  {f.text}
                </span>
              </span>
            </motion.li>
          ))}
        </ul>
        <motion.div
          aria-hidden
          variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1 } }}
          transition={{ duration: 1.2, ease: EASE, delay: 0.1 }}
          className="h-px origin-right bg-gradient-to-r from-transparent via-cream-50/20 to-transparent"
        />
      </motion.div>
    </section>
  );
}

"use client";

import { AnimatePresence, motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useRef } from "react";
import {
  IconBuildingStore,
  IconCake,
  IconCalendar,
  IconClock,
  IconInfoCircle,
  IconCandle,
  IconCheck,
  IconCherry,
  IconCookie,
  IconLeaf,
  IconLemon,
  IconMapPin,
  IconPlus,
  IconSparkles,
  IconTruck,
  IconUsers,
  IconWand,
  IconX,
  type Icon,
} from "@tabler/icons-react";
import { branches, getBranch, type BranchId } from "@/data/branches";
import { lowest } from "@/data/prices";
import {
  FILLINGS,
  FROSTINGS,
  LEAD_DAYS,
  MESSAGE_MAX,
  SHAPES,
  SPONGES,
  TIERS,
  TIME_SLOTS,
  TOPPINGS,
  MINI_FACTOR,
  WEIGHTS,
  isMini,
  scatter,
  sizedPrice,
  type CakeConfig,
  type Shape,
  type OrderDetails,
  type ToppingKind,
  type Weight,
} from "@/data/builder";
import { haptic, sfx, type Sfx } from "@/lib/fx";
import { useAchievements } from "@/lib/store/achievements";
import { useUI } from "@/lib/store/ui";
import { clockLabel, formatHours, longDate, nepalDate, npr } from "@/lib/time";
import { cn } from "@/lib/utils";

// Leaflet needs the browser, so the map loads on the client only.
const LocationPicker = dynamic(() => import("./LocationPicker"), {
  ssr: false,
  loading: () => (
    <div className="h-64 animate-pulse rounded-2xl bg-cocoa-900 sm:h-72" />
  ),
});

type Update = (patch: Partial<CakeConfig>) => void;
type StepProps = { c: CakeConfig; update: Update };

const tap = (kind: Sfx = "tick") => {
  sfx(kind);
  haptic(8);
};

/** Small uppercase heading for a group of options. */
function Group({
  title,
  hint,
  children,
  field,
  required,
  done,
  error,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
  /** data-field id, used to scroll to a missing answer. */
  field?: string;
  required?: boolean;
  done?: boolean;
  /** Shown (in red) after the visitor tried to continue without it. */
  error?: string | false;
}) {
  return (
    <section
      data-field={field}
      className={cn(
        "scroll-mt-28 transition-colors",
        error &&
          "-mx-3 rounded-2xl bg-cherry-500/[0.07] px-3 py-3 ring-1 ring-cherry-400/60",
      )}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3
          className={cn(
            "text-[11px] font-semibold uppercase tracking-[0.2em]",
            error ? "text-cherry-400" : "text-cream-50/50",
          )}
        >
          {title}
        </h3>
        {required ? (
          done ? (
            <span className="flex items-center gap-1 text-xs font-semibold text-pistachio-300">
              <IconCheck size={13} /> Done
            </span>
          ) : (
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                error
                  ? "bg-cherry-500 text-cream-50"
                  : "bg-cream-50/10 text-cream-50/60",
              )}
            >
              Required
            </span>
          )
        ) : (
          hint && <p className="text-xs text-cream-50/40">{hint}</p>
        )}
      </div>
      {children}
      {error && (
        <p
          role="alert"
          className="mt-3 flex items-center gap-1.5 text-xs font-medium text-cherry-400"
        >
          <IconInfoCircle size={14} /> {error}
        </p>
      )}
    </section>
  );
}

function Choice({
  selected,
  onClick,
  children,
  className,
  disabled,
  label,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  label?: string;
}) {
  return (
    <motion.button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      whileHover={disabled ? undefined : { y: -2 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className={cn(
        "relative overflow-hidden rounded-2xl border p-4 text-left transition-[border-color,background-color,box-shadow] duration-300 disabled:cursor-not-allowed disabled:opacity-35",
        selected
          ? "border-caramel-400/80 bg-gradient-to-b from-caramel-400/15 to-caramel-400/5 shadow-[0_10px_30px_-12px_rgba(212,163,115,0.5)]"
          : "border-cream-50/10 bg-gradient-to-b from-cocoa-900 to-cocoa-900/50 hover:border-cream-50/25",
        className,
      )}
    >
      {children}
      <AnimatePresence>
        {selected && (
          <motion.span
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 600, damping: 25 }}
            className="absolute right-3 top-3 grid size-5 place-items-center rounded-full bg-caramel-400 text-cocoa-950"
          >
            <IconCheck size={12} stroke={3.2} />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

// ------------------------------------------------------------------- shape

const ShapeIcon = ({ shape }: { shape: Shape }) => (
  <svg viewBox="0 0 64 52" className="h-12 w-16" aria-hidden>
    <defs>
      <linearGradient id="sh-side" x1="0" x2="1">
        <stop offset="0" stopColor="#B98660" />
        <stop offset="0.5" stopColor="#E7C9A4" />
        <stop offset="1" stopColor="#9E6E4C" />
      </linearGradient>
    </defs>
    <ellipse cx="32" cy="47" rx="26" ry="4" fill="#000" opacity="0.25" />
    {shape === "round" && (
      <>
        <path
          d="M8 18v20c0 4.4 10.7 8 24 8s24-3.6 24-8V18Z"
          fill="url(#sh-side)"
        />
        <ellipse cx="32" cy="18" rx="24" ry="8" fill="#F6E6CF" />
        <ellipse cx="32" cy="17" rx="18" ry="5" fill="#FFF4E4" opacity="0.6" />
      </>
    )}
    {shape === "square" && (
      <>
        <path d="M6 20 32 12l26 8v18l-26 8-26-8Z" fill="#C9996F" />
        <path d="M32 28v18l26-8V20Z" fill="#9E6E4C" />
        <path d="M6 20 32 12l26 8-26 8Z" fill="#F6E6CF" />
      </>
    )}
    {shape === "heart" && (
      <>
        <path
          d="M32 46S10 35 10 23a10 10 0 0 1 22-4 10 10 0 0 1 22 4c0 12-22 23-22 23Z"
          fill="#C97A8E"
        />
        <path
          d="M32 41S10 30 10 18a10 10 0 0 1 22-4 10 10 0 0 1 22 4c0 12-22 23-22 23Z"
          fill="#F5C9D3"
        />
      </>
    )}
  </svg>
);

const TierIcon = ({ n }: { n: number }) => (
  <span className="flex h-11 flex-col items-center justify-end" aria-hidden>
    {Array.from({ length: n }, (_, i) => n - 1 - i).map((i) => (
      <span
        key={i}
        className="block rounded-t-[3px] border-b border-cocoa-950/30 bg-gradient-to-b from-cream-100 to-caramel-300"
        style={{ width: 40 - i * 11, height: 11 }}
      />
    ))}
  </span>
);

export function ShapeStep({ c, update }: StepProps) {
  const unlock = useAchievements((s) => s.unlock);
  return (
    <div className="space-y-8">
      <Group title="Shape">
        <div
          role="radiogroup"
          aria-label="Shape"
          className="grid grid-cols-3 gap-3"
        >
          {SHAPES.map((s) => (
            <Choice
              key={s.id}
              selected={c.shape === s.id}
              onClick={() => {
                update({ shape: s.id });
                tap("pop");
              }}
              className="flex flex-col items-center gap-2 pt-5 text-center"
            >
              <ShapeIcon shape={s.id} />
              <span className="text-sm font-semibold">{s.label}</span>
              <span className="text-[11px] leading-tight text-cream-50/45">
                {s.note}
              </span>
            </Choice>
          ))}
        </div>
      </Group>
      <Group title="Tiers" hint="More tiers need a bigger cake">
        <div
          role="radiogroup"
          aria-label="Tiers"
          className="grid grid-cols-3 gap-3"
        >
          {TIERS.map((t) => (
            <Choice
              key={t.id}
              selected={c.tiers === t.id}
              onClick={() => {
                update({
                  tiers: t.id,
                  weight: c.weight < t.minWeight ? t.minWeight : c.weight,
                });
                if (t.id === 3) unlock("tower-builder");
                tap("pop");
              }}
              className="flex flex-col items-center text-center"
            >
              <TierIcon n={t.id} />
              <span className="mt-2 block text-sm font-semibold">
                {t.label}
              </span>
              <span className="block text-[11px] text-cream-50/45">
                {t.minWeight > 1 ? `From ${t.minWeight} lb` : "Any size"}
              </span>
            </Choice>
          ))}
        </div>
      </Group>
    </div>
  );
}

// -------------------------------------------------------------------- size

export function SizeStep({ c, update }: StepProps) {
  const minW = TIERS.find((t) => t.id === c.tiers)?.minWeight ?? 1;
  const sponge = SPONGES.find((s) => s.id === c.sponge) ?? SPONGES[0];
  const perLb = sponge.prices[c.branch] ?? lowest(sponge.prices) ?? 0;
  const mini = WEIGHTS.find((w) => isMini(w.id));
  const full = WEIGHTS.filter((w) => !isMini(w.id));
  const pick = (w: Weight) => {
    update({ weight: w });
    tap("pop");
  };
  return (
    <div className="space-y-6">
      {mini && (
        <Group title="Mini cake" hint="Just for one or two">
          <div role="radiogroup" aria-label="Mini cake">
            <Choice
              selected={c.weight === mini.id}
              disabled={c.tiers > 1}
              onClick={() => pick(mini.id)}
              className="flex w-full items-center gap-4"
            >
              <span
                aria-hidden
                className="grid size-12 shrink-0 place-items-center rounded-xl bg-caramel-400/15 text-caramel-300"
              >
                <IconCake size={24} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className="font-display text-2xl">{mini.label}</span>
                  <span className="text-sm font-semibold">Mini cake</span>
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 text-xs text-cream-50/55">
                  <IconUsers size={14} /> {mini.serves} · about{" "}
                  {Math.round(MINI_FACTOR * 100)}% of a 1 lb cake
                </span>
              </span>
              <span className="mr-6 shrink-0 text-right text-sm font-semibold text-caramel-300">
                {npr(sizedPrice(perLb, mini.id))}
              </span>
            </Choice>
          </div>
          {c.tiers > 1 && (
            <p className="mt-2 text-xs text-cream-50/45">
              Mini cakes are single tier.
            </p>
          )}
        </Group>
      )}

      <Group title="Whole cakes">
        <div
          role="radiogroup"
          aria-label="Size"
          className="grid grid-cols-2 gap-3"
        >
          {full.map((w, i) => (
            <Choice
              key={w.id}
              selected={c.weight === w.id}
              disabled={w.id < minW}
              onClick={() => pick(w.id)}
              className={cn(
                full.length % 2 === 1 && i === full.length - 1 && "col-span-2",
              )}
            >
              <span className="flex items-end gap-1.5" aria-hidden>
                {Array.from({ length: full.length }, (_, k) => (
                  <span
                    key={k}
                    className={cn(
                      "block w-1.5 rounded-full transition-colors",
                      k <= i ? "bg-caramel-300" : "bg-cream-50/10",
                    )}
                    style={{ height: 6 + k * 3 }}
                  />
                ))}
              </span>
              <span className="mt-3 block font-display text-3xl">
                {w.label}
              </span>
              <span className="mt-1 flex items-center gap-1.5 text-xs text-cream-50/55">
                <IconUsers size={14} /> {w.serves}
              </span>
              <span className="mt-3 block border-t border-cream-50/10 pt-3 text-sm font-semibold text-caramel-300">
                {npr(sizedPrice(perLb, w.id))}
              </span>
            </Choice>
          ))}
        </div>
      </Group>

      {minW > 1 && (
        <p className="text-xs text-cream-50/50">
          A {c.tiers}-tier cake needs at least {minW} lb.
        </p>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ sponge

/** A little slice of sponge: crumb dots over the sponge colour. */
const Crumb = ({ color }: { color: string }) => (
  <span
    aria-hidden
    className="block h-14 rounded-xl shadow-inner ring-1 ring-inset ring-black/10"
    style={{
      backgroundColor: color,
      backgroundImage:
        "radial-gradient(circle at 20% 30%, rgba(255,255,255,.22) 0 1.5px, transparent 2px), radial-gradient(circle at 70% 60%, rgba(0,0,0,.18) 0 1.5px, transparent 2px), radial-gradient(circle at 45% 80%, rgba(255,255,255,.15) 0 1px, transparent 1.5px), linear-gradient(180deg, rgba(255,255,255,.12), rgba(0,0,0,.12))",
      backgroundSize: "9px 9px, 11px 11px, 7px 7px, 100% 100%",
    }}
  />
);

export function SpongeStep({ c, update }: StepProps) {
  return (
    <div className="space-y-3">
      <div
        role="radiogroup"
        aria-label="Sponge"
        className="grid grid-cols-2 gap-3"
      >
        {SPONGES.map((s) => (
          <Choice
            key={s.id}
            selected={c.sponge === s.id}
            onClick={() => {
              update({ sponge: s.id });
              tap("pop");
            }}
          >
            <Crumb color={s.color} />
            <span className="mt-3 block font-semibold">{s.label}</span>
            <span className="block text-xs text-cream-50/50">{s.note}</span>
            <span className="mt-2 block text-sm text-caramel-300">
              {npr(s.prices[c.branch] ?? lowest(s.prices) ?? 0)}
              <span className="text-cream-50/40"> / lb</span>
            </span>
          </Choice>
        ))}
      </div>
      <p className="text-xs text-cream-50/45">
        {getBranch(c.branch).city} prices (you pick the branch in the last
        step). We&apos;ve cut a slice so you can see inside.
      </p>
    </div>
  );
}

// ----------------------------------------------------------------- filling

export function FillingStep({ c, update }: StepProps) {
  const sponge = SPONGES.find((s) => s.id === c.sponge)?.color;
  return (
    <div role="radiogroup" aria-label="Filling" className="grid gap-3">
      {FILLINGS.map((f) => (
        <Choice
          key={f.id}
          selected={c.filling === f.id}
          onClick={() => {
            update({ filling: f.id });
            tap("pop");
          }}
          className="flex items-center gap-4"
        >
          {/* sponge / filling / sponge */}
          <span
            aria-hidden
            className="flex h-12 w-16 shrink-0 flex-col overflow-hidden rounded-lg ring-1 ring-black/20"
          >
            <span className="flex-1" style={{ background: sponge }} />
            <span className="h-2.5" style={{ background: f.color }} />
            <span className="flex-1" style={{ background: sponge }} />
          </span>
          <span>
            <span className="block font-semibold">{f.label}</span>
            <span className="block text-xs text-cream-50/50">{f.note}</span>
          </span>
        </Choice>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- frosting

const NAKED_BG =
  "repeating-linear-gradient(180deg,#EED7BC 0 8px,#FFF8F0 8px 11px)";
const SWATCH_SHADE =
  "shadow-[inset_0_-6px_12px_rgba(0,0,0,.22),inset_0_4px_8px_rgba(255,255,255,.3)]";

export function FrostingStep({ c, update }: StepProps) {
  const addColour = useAchievements((s) => s.addColour);
  const pick = (id: string) => {
    update({ frosting: id });
    addColour(id);
    tap("pipe");
  };
  const custom = !FROSTINGS.some((f) => f.id === c.frosting);
  const current =
    FROSTINGS.find((f) => f.id === c.frosting)?.label ?? "Your own colour";
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 rounded-2xl border border-cream-50/10 bg-cocoa-900/60 p-4">
        <span
          aria-hidden
          className={cn(
            "size-12 shrink-0 rounded-full ring-1 ring-cream-50/20",
            SWATCH_SHADE,
          )}
          style={{
            background: c.frosting === "naked" ? NAKED_BG : c.frosting,
          }}
        />
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-cream-50/45">
            Selected
          </p>
          <p className="font-display text-2xl">{current}</p>
        </div>
      </div>
      <Group title="Palette">
        <div
          role="radiogroup"
          aria-label="Frosting"
          className="grid grid-cols-5 gap-3"
        >
          {FROSTINGS.map((f) => (
            <motion.button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={c.frosting === f.id}
              aria-label={f.label}
              title={f.label}
              onClick={() => pick(f.id)}
              whileHover={{ scale: 1.08, y: -2 }}
              whileTap={{ scale: 0.92 }}
              className={cn(
                "relative aspect-square rounded-full ring-2 ring-offset-4 ring-offset-cocoa-950 transition-shadow",
                SWATCH_SHADE,
                c.frosting === f.id ? "ring-caramel-400" : "ring-transparent",
              )}
              style={{ background: f.id === "naked" ? NAKED_BG : f.id }}
            />
          ))}
        </div>
      </Group>
      <div
        className={cn(
          "relative flex items-center gap-4 rounded-2xl border p-4 transition-colors",
          custom
            ? "border-caramel-400/80 bg-caramel-400/10"
            : "border-cream-50/10 hover:border-cream-50/25",
        )}
      >
        {/* the native picker covers the whole card, so any tap opens it */}
        <input
          type="color"
          aria-label="Mix your own colour"
          value={custom ? c.frosting : "#F2C4D0"}
          onChange={(e) => pick(e.target.value.toUpperCase())}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
        />
        <span
          aria-hidden
          className="grid size-11 shrink-0 place-items-center rounded-full bg-[conic-gradient(#F2C4D0,#F5D76E,#B5C99A,#BFD8F0,#C8B6E2,#F2C4D0)]"
        >
          <IconWand size={18} className="text-cocoa-950" />
        </span>
        <span aria-hidden>
          <span className="block font-semibold">Mix your own colour</span>
          <span className="block text-xs text-cream-50/50">
            Edible colours, matched as closely as we can
          </span>
        </span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- toppings

const TOPPING_LOOK: Record<ToppingKind, { I: Icon; tint: string }> = {
  cherries: { I: IconCherry, tint: "#E0525A" },
  shavings: { I: IconLeaf, tint: "#C89670" },
  sprinkles: { I: IconSparkles, tint: "#C8B6E2" },
  fruits: { I: IconLemon, tint: "#9CCB5A" },
  macarons: { I: IconCookie, tint: "#F2C4D0" },
  candles: { I: IconCandle, tint: "#F5D76E" },
  collar: { I: IconCake, tint: "#D4A373" },
};

const AMOUNTS = [
  { n: 1, label: "Light" },
  { n: 2, label: "Regular" },
  { n: 3, label: "Lots" },
];

export function ToppingsStep({ c, update }: StepProps) {
  const counts = c.toppings.reduce<Partial<Record<ToppingKind, number>>>(
    (m, t) => {
      m[t.kind] = (m[t.kind] ?? 0) + 1;
      return m;
    },
    {},
  );
  const helpings = (kind: ToppingKind) => {
    const per = TOPPINGS.find((t) => t.id === kind)?.count ?? 1;
    return Math.ceil((counts[kind] ?? 0) / per);
  };

  /** Set how many helpings of a topping are on the cake (0 removes it). */
  const setHelpings = (kind: ToppingKind, n: number) => {
    const per = TOPPINGS.find((t) => t.id === kind)?.count ?? 1;
    const have = helpings(kind);
    if (n === have) return;
    if (n > have) {
      // Add only the extra helpings, so pieces already on the cake stay put.
      const extra = Array.from({ length: n - have }, () => scatter(kind));
      update({ toppings: [...c.toppings, ...extra.flat()] });
      tap(kind === "sprinkles" ? "sprinkle" : "pop");
    } else {
      const mine = c.toppings
        .map((t, i) => (t.kind === kind ? i : -1))
        .filter((i) => i >= 0);
      const drop = new Set(mine.slice(n * per));
      update({ toppings: c.toppings.filter((_, i) => !drop.has(i)) });
      tap("tick");
    }
  };

  const onCake = TOPPINGS.filter((t) => counts[t.id]);

  return (
    <div className="space-y-5">
      {/* what's on the cake now */}
      <div className="flex min-h-[44px] flex-wrap items-center gap-2 rounded-2xl border border-dashed border-cream-50/15 p-2">
        <AnimatePresence initial={false} mode="popLayout">
          {onCake.length === 0 ? (
            <motion.p
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="px-2 text-sm text-cream-50/40"
            >
              Nothing on top yet. Tap a topping below.
            </motion.p>
          ) : (
            onCake.map((t) => {
              const { I, tint } = TOPPING_LOOK[t.id];
              return (
                <motion.button
                  key={t.id}
                  layout
                  type="button"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ type: "spring", stiffness: 500, damping: 32 }}
                  onClick={() => setHelpings(t.id, 0)}
                  aria-label={`Remove ${t.label}`}
                  className="group flex items-center gap-1.5 rounded-full bg-cream-50/10 py-1 pl-2 pr-1.5 text-xs transition-colors hover:bg-cherry-500/20"
                >
                  <I size={14} style={{ color: tint }} />
                  {t.label}
                  <IconX
                    size={12}
                    className="text-cream-50/40 group-hover:text-cream-50"
                  />
                </motion.button>
              );
            })
          )}
        </AnimatePresence>
        {onCake.length > 1 && (
          <button
            type="button"
            onClick={() => {
              update({ toppings: [] });
              tap("tick");
            }}
            className="ml-auto px-2 text-xs text-cream-50/50 hover:text-cream-50"
          >
            Clear all
          </button>
        )}
      </div>

      <ul className="grid grid-cols-2 gap-3">
        {TOPPINGS.map((t) => {
          const { I, tint } = TOPPING_LOOK[t.id];
          const n = helpings(t.id);
          const on = n > 0;
          const single = t.id === "collar";
          return (
            <li
              key={t.id}
              className="flex"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData("text/topping", t.id);
                e.dataTransfer.effectAllowed = "copy";
              }}
            >
              <motion.div
                layout
                transition={{ type: "spring", stiffness: 400, damping: 34 }}
                className={cn(
                  "flex w-full flex-col overflow-hidden rounded-2xl border transition-[border-color,background-color,box-shadow] duration-300",
                  on
                    ? "border-caramel-400/80 bg-gradient-to-b from-caramel-400/15 to-caramel-400/5 shadow-[0_10px_30px_-14px_rgba(212,163,115,0.6)]"
                    : "border-cream-50/10 bg-gradient-to-b from-cocoa-900 to-cocoa-900/50 hover:border-cream-50/25",
                )}
              >
                <motion.button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setHelpings(t.id, on ? 0 : single ? 1 : 2)}
                  whileTap={{ scale: 0.97 }}
                  className="relative flex w-full flex-1 flex-col items-start p-3.5 text-left"
                >
                  <span
                    className="grid size-11 place-items-center rounded-xl transition-transform duration-300"
                    style={{ background: `${tint}24`, color: tint }}
                  >
                    <I size={22} />
                  </span>
                  <span className="mt-3 text-sm font-semibold leading-tight">
                    {t.label}
                  </span>
                  <span className="mt-0.5 text-[11px] leading-snug text-cream-50/45">
                    {t.note}
                  </span>
                  {/* add / added badge */}
                  <span
                    className={cn(
                      "absolute right-3 top-3 grid size-6 place-items-center rounded-full transition-colors duration-300",
                      on
                        ? "bg-caramel-400 text-cocoa-950"
                        : "border border-cream-50/20 text-cream-50/60",
                    )}
                    aria-hidden
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={on ? "on" : "off"}
                        initial={{ scale: 0, rotate: -90 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0, rotate: 90 }}
                        transition={{ duration: 0.18 }}
                      >
                        {on ? (
                          <IconCheck size={13} stroke={3} />
                        ) : (
                          <IconPlus size={13} stroke={2.4} />
                        )}
                      </motion.span>
                    </AnimatePresence>
                  </span>
                </motion.button>

                {/* amount, only once it's on the cake */}
                <AnimatePresence initial={false}>
                  {on && !single && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div
                        role="radiogroup"
                        aria-label={`How much ${t.label.toLowerCase()}`}
                        className="relative mx-2.5 mb-2.5 grid grid-cols-3 rounded-full bg-cocoa-950/70 p-0.5"
                      >
                        {AMOUNTS.map((a) => {
                          const sel = Math.min(n, 3) === a.n;
                          return (
                            <button
                              key={a.n}
                              type="button"
                              role="radio"
                              aria-checked={sel}
                              onClick={() => setHelpings(t.id, a.n)}
                              className={cn(
                                "relative z-10 rounded-full py-1.5 text-[11px] font-medium transition-colors",
                                sel
                                  ? "text-cocoa-950"
                                  : "text-cream-50/55 hover:text-cream-50",
                              )}
                            >
                              {sel && (
                                <motion.span
                                  layoutId={`amt-${t.id}`}
                                  className="absolute inset-0 -z-10 rounded-full bg-cream-50"
                                  transition={{
                                    type: "spring",
                                    stiffness: 500,
                                    damping: 38,
                                  }}
                                />
                              )}
                              {a.label}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </li>
          );
        })}
      </ul>
      <p className="flex items-center justify-center gap-1.5 text-xs text-cream-50/40">
        Tip: you can also drag a topping straight onto the cake.
      </p>
    </div>
  );
}

// ----------------------------------------------------------------- message

export function MessageStep({ c, update }: StepProps) {
  return (
    <div className="space-y-5">
      {/* live preview, in the piping script */}
      <div
        aria-hidden
        className="relative grid h-28 place-items-center overflow-hidden rounded-2xl bg-[radial-gradient(120%_120%_at_50%_0%,#3a2418,#1f120b)] ring-1 ring-cream-50/10"
      >
        <span className="absolute inset-x-6 top-3 text-center text-[10px] uppercase tracking-[0.3em] text-cream-50/30">
          Preview
        </span>
        <p className="px-6 text-center font-script text-3xl text-cream-100 drop-shadow-[0_2px_0_rgba(0,0,0,.4)] sm:text-4xl">
          {c.message.trim() || (
            <span className="text-cream-50/20">Your words here</span>
          )}
        </p>
      </div>
      <div>
        <label
          htmlFor="cake-message"
          className="mb-2 block text-sm text-cream-50/60"
        >
          What should we pipe on the cake? (optional)
        </label>
        <div className="relative">
          <input
            id="cake-message"
            value={c.message}
            maxLength={MESSAGE_MAX}
            onChange={(e) => update({ message: e.target.value })}
            placeholder="Happy Birthday Aama!"
            className="w-full rounded-2xl border border-cream-50/15 bg-cocoa-900 py-4 pl-5 pr-16 text-lg placeholder:text-cream-50/25 focus:border-caramel-400 focus:outline-none"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs tabular-nums text-cream-50/40">
            {c.message.length}/{MESSAGE_MAX}
          </span>
        </div>
      </div>
      <Group title="Ideas">
        <div className="flex flex-wrap gap-2">
          {[
            "Namsewal!",
            "Happy Birthday!",
            "Happy Anniversary",
            "Congratulations!",
            "Happy Dashain",
          ].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                update({ message: m });
                tap("pipe");
              }}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs transition-colors",
                c.message === m
                  ? "border-caramel-400 bg-caramel-400 text-cocoa-950"
                  : "border-cream-50/15 hover:border-caramel-400",
              )}
            >
              {m}
            </button>
          ))}
        </div>
      </Group>
    </div>
  );
}

// ------------------------------------------------------------------ pickup

export const dayLabel = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

const FIELD =
  "w-full rounded-2xl border border-cream-50/15 bg-cocoa-900 px-4 py-3 text-sm placeholder:text-cream-50/30 focus:border-caramel-400 focus:outline-none";

export function PickupStep({
  c,
  update,
  showErrors,
  priceFor,
  priceLabel = "This cake",
}: {
  c: OrderDetails;
  update: (patch: Partial<OrderDetails>) => void;
  showErrors?: boolean;
  /** Price of this order at a branch; null = not sold there,
   * undefined = the branch confirms the price. */
  priceFor: (b: BranchId) => number | null | undefined;
  priceLabel?: string;
}) {
  const setUIBranch = useUI((s) => s.setBranch);
  const dateInput = useRef<HTMLInputElement>(null);
  const openCalendar = () => {
    try {
      dateInput.current?.showPicker();
    } catch {
      /* older browsers open it on tap by themselves */
    }
  };
  const min = nepalDate(LEAD_DAYS);
  const quick = Array.from({ length: 4 }, (_, i) => nepalDate(LEAD_DAYS + i));
  const date = c.date && c.date >= min ? c.date : "";
  const totals = branches.map((b) => priceFor(b.id));
  const known = totals.filter((t): t is number => typeof t === "number");
  const cheapest = known.length ? Math.min(...known) : 0;
  const modes = [
    {
      v: false,
      t: "Pick up",
      d: "Collect it from the bakery",
      I: IconBuildingStore,
    },
    {
      v: true,
      t: "Home delivery",
      d: "Delivery charge added",
      I: IconTruck,
    },
  ];

  return (
    <div className="space-y-8">
      {/* pickup or delivery: one segmented choice */}
      <Group title="How would you like it?">
        <div
          role="radiogroup"
          aria-label="Pickup or delivery"
          className="grid grid-cols-2 gap-1 rounded-2xl border border-cream-50/10 bg-cocoa-900/60 p-1"
        >
          {modes.map((o) => {
            const on = !!c.delivery === o.v;
            return (
              <button
                key={o.t}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  if (!on) {
                    update({ delivery: o.v });
                    tap();
                  }
                }}
                className="relative flex items-center gap-3 rounded-xl p-3 text-left"
              >
                {on && (
                  <motion.span
                    layoutId="pickup-mode"
                    className="absolute inset-0 rounded-xl bg-gradient-to-b from-caramel-400/25 to-caramel-400/10 ring-1 ring-caramel-400/70"
                    transition={{ type: "spring", stiffness: 450, damping: 36 }}
                  />
                )}
                <span
                  className={cn(
                    "relative grid size-9 shrink-0 place-items-center rounded-lg transition-colors",
                    on
                      ? "bg-caramel-400 text-cocoa-950"
                      : "bg-cream-50/5 text-cream-50/60",
                  )}
                >
                  <o.I size={18} />
                </span>
                <span className="relative">
                  <span className="block text-sm font-semibold">{o.t}</span>
                  <span className="block text-[11px] text-cream-50/50">
                    {o.d}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </Group>

      {/* branch, with this cake's price at each */}
      <Group
        title={c.delivery ? "Deliver from" : "Pick up from"}
        hint="Prices differ a little by branch"
      >
        <div
          role="radiogroup"
          aria-label="Branch"
          className="grid grid-cols-2 gap-3"
        >
          {branches.map((b, i) => {
            const total = totals[i];
            const extra = typeof total === "number" ? total - cheapest : 0;
            const cannot = (!!c.delivery && !b.delivery) || total === null;
            return (
              <Choice
                key={b.id}
                selected={c.branch === b.id}
                disabled={cannot}
                onClick={() => {
                  update({ branch: b.id });
                  setUIBranch(b.id);
                  tap();
                }}
                className="flex flex-col"
              >
                <IconMapPin size={18} className="text-caramel-300" />
                <span className="mt-2 block font-display text-2xl">
                  {b.city}
                </span>
                <span className="block text-[11px] leading-snug text-cream-50/50">
                  {b.address?.split(",").slice(0, 2).join(",") ??
                    `${b.city}, Nepal`}
                </span>
                {b.hours && (
                  <span className="mt-2 flex items-center gap-1 text-[11px] text-cream-50/45">
                    <IconClock size={12} /> Daily {formatHours(b.hours)}
                  </span>
                )}
                {c.delivery && b.deliveryNote && (
                  <span className="mt-1 text-[11px] text-cream-50/45">
                    Delivery: {b.deliveryNote.toLowerCase()}
                  </span>
                )}
                <span className="mt-auto flex items-end justify-between gap-2 border-t border-cream-50/10 pt-3">
                  <span className="text-[10px] uppercase tracking-[0.18em] text-cream-50/40">
                    {priceLabel}
                  </span>
                  <span className="text-right">
                    <span className="block text-sm font-semibold text-caramel-300">
                      {total === null
                        ? "Not sold here"
                        : total === undefined
                          ? "Ask us"
                          : npr(total)}
                    </span>
                    {extra > 0 && (
                      <span className="block text-[10px] text-cream-50/45">
                        +{npr(extra)}
                      </span>
                    )}
                  </span>
                </span>
              </Choice>
            );
          })}
        </div>
      </Group>

      <AnimatePresence initial={false}>
        {c.delivery && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <Group
              title="Delivery location"
              field="location"
              required
              done={!!c.location || !!c.address?.trim()}
              error={
                showErrors &&
                !c.location &&
                !c.address?.trim() &&
                "Drop a pin on the map or type your address."
              }
            >
              <LocationPicker
                value={c.location}
                onChange={(location) => update({ location })}
                branch={getBranch(c.branch)}
              />
              <textarea
                id="delivery-address"
                aria-label="Delivery address"
                rows={2}
                value={c.address ?? ""}
                onChange={(e) => update({ address: e.target.value })}
                placeholder="House no., street, nearby landmark (helps our rider)"
                className={cn(FIELD, "mt-3 resize-none")}
              />
              <p className="mt-3 flex items-start gap-2 rounded-xl bg-caramel-400/10 px-3 py-2.5 text-xs leading-relaxed text-caramel-200 ring-1 ring-caramel-400/25">
                <IconInfoCircle size={14} className="mt-px shrink-0" />A
                delivery charge will be added to your total. It depends on the
                distance, and we confirm the amount with you on chat before
                baking.
              </p>
            </Group>
          </motion.div>
        )}
      </AnimatePresence>

      <Group
        title={c.delivery ? "Delivery date" : "Pickup date"}
        field="date"
        required
        done={!!date}
        error={
          showErrors &&
          !date &&
          `Choose a ${c.delivery ? "delivery" : "pickup"} date (at least ${LEAD_DAYS} ${LEAD_DAYS === 1 ? "day" : "days"} ahead).`
        }
      >
        <div
          role="radiogroup"
          aria-label="Quick dates"
          className="grid grid-cols-4 gap-2"
        >
          {quick.map((d, i) => {
            const [wd, ...rest] = dayLabel(d).split(" ");
            const on = date === d;
            return (
              <button
                key={d}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  update({ date: d });
                  tap();
                }}
                className={cn(
                  "rounded-xl border px-1 py-2 text-center transition-colors",
                  on
                    ? "border-caramel-400 bg-caramel-400 text-cocoa-950"
                    : "border-cream-50/15 hover:border-cream-50/40",
                )}
              >
                <span
                  className={cn(
                    "block text-[10px] uppercase tracking-wider",
                    on ? "text-cocoa-950/70" : "text-cream-50/45",
                  )}
                >
                  {i === 0 && LEAD_DAYS === 1 ? "Tomorrow" : wd}
                </span>
                <span className="block text-sm font-semibold">
                  {rest.join(" ")}
                </span>
              </button>
            );
          })}
        </div>
        {/* The real date input covers the whole row (invisible), so a tap
            anywhere opens the calendar; the row shows the date in words. */}
        <div className="relative mt-3 flex items-center gap-3 rounded-2xl border border-cream-50/15 bg-cocoa-900 px-4 py-3 transition-colors focus-within:border-caramel-400 hover:border-cream-50/30">
          <IconCalendar size={18} className="shrink-0 text-cream-50/50" />
          <span className="shrink-0 text-xs text-cream-50/50">Other date</span>
          <span
            className={cn(
              "ml-auto text-sm",
              date && !quick.includes(date)
                ? "font-semibold text-caramel-300"
                : date
                  ? "text-cream-50"
                  : "text-cream-50/45",
            )}
            aria-hidden
          >
            {date ? longDate(date) : "Choose from calendar"}
          </span>
          <input
            ref={dateInput}
            id="pickup-date"
            type="date"
            aria-label="Choose another date"
            min={min}
            value={date}
            onChange={(e) => update({ date: e.target.value })}
            onClick={openCalendar}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openCalendar();
              }
            }}
            className="absolute inset-0 size-full cursor-pointer opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:size-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
          />
        </div>
      </Group>

      <Group
        title={c.delivery ? "Delivery time (approx.)" : "Pickup time"}
        field="time"
        required
        done={!!c.time}
        error={
          showErrors &&
          !c.time &&
          `Choose a ${c.delivery ? "delivery" : "pickup"} time.`
        }
      >
        <div
          role="radiogroup"
          aria-label={c.delivery ? "Delivery time" : "Pickup time"}
          className="grid grid-cols-3 gap-2"
        >
          {TIME_SLOTS.map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={c.time === t}
              onClick={() => {
                update({ time: t });
                tap();
              }}
              className={cn(
                "rounded-xl border py-2.5 text-sm transition-colors",
                c.time === t
                  ? "border-caramel-400 bg-caramel-400 font-semibold text-cocoa-950"
                  : "border-cream-50/15 hover:border-cream-50/40",
              )}
            >
              {clockLabel(t)}
            </button>
          ))}
        </div>
      </Group>

      <Group title="Your details" hint="Optional">
        <div className="space-y-3">
          <input
            aria-label="Your name"
            autoComplete="name"
            value={c.name ?? ""}
            onChange={(e) => update({ name: e.target.value })}
            placeholder="Your name"
            className={FIELD}
          />
          <textarea
            aria-label="Notes for the bakery"
            rows={2}
            value={c.notes ?? ""}
            onChange={(e) => update({ notes: e.target.value })}
            placeholder="Anything else we should know? (occasion, allergies…)"
            className={cn(FIELD, "resize-none")}
          />
          <p className="text-[11px] text-cream-50/40">
            These details only go into your order message. They stay on this
            device and are never sent anywhere else.
          </p>
        </div>
      </Group>
    </div>
  );
}

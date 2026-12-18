"use client";

import { motion } from "framer-motion";
import { IconCheck, IconPlus, IconX } from "@tabler/icons-react";
import { branches, getBranch } from "@/data/branches";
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
  WEIGHTS,
  scatter,
  type CakeConfig,
  type Shape,
  type ToppingKind,
} from "@/data/builder";
import { haptic, sfx } from "@/lib/fx";
import { useAchievements } from "@/lib/store/achievements";
import { nepalDate, npr } from "@/lib/time";
import { cn } from "@/lib/utils";

type Update = (patch: Partial<CakeConfig>) => void;
type StepProps = { c: CakeConfig; update: Update };

const tap = (kind: "pop" | "tick" | "whisk" = "tick") => {
  sfx(kind);
  haptic(8);
};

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
      whileTap={{ scale: 0.95 }}
      className={cn(
        "relative rounded-2xl border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-35",
        selected
          ? "border-caramel-400 bg-caramel-400/10"
          : "border-cream-50/10 bg-cocoa-900 hover:border-cream-50/30",
        className,
      )}
    >
      {children}
      {selected && (
        <motion.span
          layoutId="choice-check"
          className="absolute right-3 top-3 grid size-6 place-items-center rounded-full bg-caramel-400 text-cocoa-950"
        >
          <IconCheck size={14} stroke={3} />
        </motion.span>
      )}
    </motion.button>
  );
}

const ShapeIcon = ({ shape }: { shape: Shape }) => (
  <svg viewBox="0 0 48 48" className="size-12" aria-hidden>
    {shape === "round" && (
      <>
        <ellipse cx="24" cy="34" rx="18" ry="6" fill="#94684A" />
        <rect x="6" y="16" width="36" height="18" fill="#D4A373" />
        <ellipse cx="24" cy="16" rx="18" ry="6" fill="#F3E0C7" />
      </>
    )}
    {shape === "square" && (
      <>
        <path d="M6 18 24 12l18 6v16l-18 6-18-6Z" fill="#D4A373" />
        <path d="M6 18 24 12l18 6-18 6Z" fill="#F3E0C7" />
        <path d="M24 24v16" stroke="#94684A" />
      </>
    )}
    {shape === "heart" && (
      <path
        d="M24 40S6 29 6 18a9 9 0 0 1 18-3 9 9 0 0 1 18 3c0 11-18 22-18 22Z"
        fill="#F2C4D0"
      />
    )}
  </svg>
);

export function ShapeStep({ c, update }: StepProps) {
  const unlock = useAchievements((s) => s.unlock);
  return (
    <div className="space-y-8">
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
            className="flex flex-col items-center gap-2 text-center"
          >
            <ShapeIcon shape={s.id} />
            <span className="text-sm font-semibold">{s.label}</span>
          </Choice>
        ))}
      </div>
      <div>
        <p className="mb-3 text-sm text-cream-50/60">Tiers</p>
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
              className="text-center"
            >
              <span
                className="flex h-10 items-end justify-center gap-0.5"
                aria-hidden
              >
                {Array.from({ length: t.id }, (_, i) => (
                  <span
                    key={i}
                    className="block rounded-sm bg-caramel-300"
                    style={{ width: 28 - i * 8, height: 10 }}
                  />
                )).reverse()}
              </span>
              <span className="mt-2 block text-sm font-semibold">
                {t.label}
              </span>
              {t.minWeight > 1 && (
                <span className="block text-xs text-cream-50/50">
                  {t.minWeight} lb+
                </span>
              )}
            </Choice>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SizeStep({ c, update }: StepProps) {
  const minW = TIERS.find((t) => t.id === c.tiers)?.minWeight ?? 1;
  const sponge = SPONGES.find((s) => s.id === c.sponge) ?? SPONGES[0];
  const perLb = sponge.prices[c.branch] ?? lowest(sponge.prices) ?? 0;
  return (
    <div role="radiogroup" aria-label="Size" className="grid grid-cols-2 gap-3">
      {WEIGHTS.map((w) => (
        <Choice
          key={w.id}
          selected={c.weight === w.id}
          disabled={w.id < minW}
          onClick={() => {
            update({ weight: w.id });
            tap("pop");
          }}
        >
          <span className="block font-display text-3xl">{w.label}</span>
          <span className="block text-sm text-cream-50/60">{w.serves}</span>
          <span className="mt-2 block text-sm text-caramel-300">
            {npr(perLb * w.id)}
          </span>
        </Choice>
      ))}
      {minW > 1 && (
        <p className="col-span-2 text-xs text-cream-50/50">
          A {c.tiers}-tier cake needs at least {minW} lb.
        </p>
      )}
    </div>
  );
}

export function SpongeStep({ c, update }: StepProps) {
  return (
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
            tap("whisk");
          }}
        >
          <span
            className="mb-3 block h-10 rounded-xl shadow-inner"
            style={{
              background: `linear-gradient(180deg, ${s.color}, ${s.color}cc)`,
            }}
          />
          <span className="block font-semibold">{s.label}</span>
          <span className="block text-sm text-caramel-300">
            {npr(s.prices[c.branch] ?? lowest(s.prices) ?? 0)} / lb
          </span>
        </Choice>
      ))}
      <p className="col-span-2 text-xs text-cream-50/50">
        {getBranch(c.branch).city} prices (you pick the branch in the last
        step). We&apos;ve opened up the cake so you can see inside.
      </p>
    </div>
  );
}

export function FillingStep({ c, update }: StepProps) {
  return (
    <div role="radiogroup" aria-label="Filling" className="grid gap-3">
      {FILLINGS.map((f) => (
        <Choice
          key={f.id}
          selected={c.filling === f.id}
          onClick={() => {
            update({ filling: f.id });
            tap("whisk");
          }}
          className="flex items-center gap-4"
        >
          <span
            className="size-10 shrink-0 rounded-full ring-1 ring-cream-50/20"
            style={{ background: f.color }}
          />
          <span className="font-semibold">{f.label}</span>
        </Choice>
      ))}
    </div>
  );
}

export function FrostingStep({ c, update }: StepProps) {
  const addColour = useAchievements((s) => s.addColour);
  const pick = (id: string) => {
    update({ frosting: id });
    addColour(id);
    tap("pop");
  };
  const custom = !FROSTINGS.some((f) => f.id === c.frosting);
  return (
    <div className="space-y-6">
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
            whileHover={{ scale: 1.1, y: -3 }}
            whileTap={{ scale: 0.9 }}
            className={cn(
              "relative aspect-square rounded-full ring-2 ring-offset-4 ring-offset-cocoa-950 transition-shadow",
              c.frosting === f.id ? "ring-caramel-400" : "ring-transparent",
            )}
            style={{
              background:
                f.id === "naked"
                  ? "repeating-linear-gradient(180deg,#EED7BC 0 8px,#FFF8F0 8px 11px)"
                  : f.id,
            }}
          />
        ))}
      </div>
      <p className="text-sm text-cream-50/70">
        {FROSTINGS.find((f) => f.id === c.frosting)?.label ?? "Custom colour"}
      </p>
      <div className="flex items-center gap-3 rounded-2xl border border-cream-50/10 p-4">
        <input
          id="custom-colour"
          type="color"
          value={custom ? c.frosting : "#F2C4D0"}
          onChange={(e) => pick(e.target.value.toUpperCase())}
          className="size-10 cursor-pointer rounded-full border-0 bg-transparent"
        />
        <div>
          <label htmlFor="custom-colour" className="block font-semibold">
            Mix your own colour
          </label>
          <p className="text-xs text-cream-50/50">
            Any colour you like (edible colours, matched as closely as we can)
          </p>
        </div>
      </div>
    </div>
  );
}

export function ToppingsStep({ c, update }: StepProps) {
  const counts = c.toppings.reduce<Record<string, number>>((m, t) => {
    m[t.kind] = (m[t.kind] ?? 0) + 1;
    return m;
  }, {});
  const add = (kind: ToppingKind) => {
    if (kind === "collar" && counts.collar) return;
    update({ toppings: [...c.toppings, ...scatter(kind)] });
    tap("pop");
  };
  const remove = (kind: ToppingKind) => {
    update({ toppings: c.toppings.filter((t) => t.kind !== kind) });
    tap("tick");
  };
  return (
    <div className="space-y-4">
      <p className="text-sm text-cream-50/60">
        Tap to add, or drag a topping onto the cake. Tap again for more.
      </p>
      <ul className="grid grid-cols-2 gap-3">
        {TOPPINGS.map((t) => (
          <li key={t.id} className="relative">
            <button
              type="button"
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData("text/topping", t.id);
                e.dataTransfer.effectAllowed = "copy";
              }}
              onClick={() => add(t.id)}
              className={cn(
                "flex w-full items-center justify-between gap-2 rounded-2xl border p-4 text-left transition-colors",
                counts[t.id]
                  ? "border-caramel-400 bg-caramel-400/10"
                  : "border-cream-50/10 bg-cocoa-900 hover:border-cream-50/30",
              )}
            >
              <span className="font-semibold">{t.label}</span>
              <span className="flex items-center gap-1 text-xs text-cream-50/60">
                {counts[t.id] ? `×${counts[t.id]}` : <IconPlus size={16} />}
              </span>
            </button>
            {counts[t.id] ? (
              <button
                type="button"
                onClick={() => remove(t.id)}
                aria-label={`Remove all ${t.label}`}
                className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-cream-50 text-cocoa-950"
              >
                <IconX size={12} stroke={3} />
              </button>
            ) : null}
          </li>
        ))}
      </ul>
      {c.toppings.length > 0 && (
        <button
          type="button"
          onClick={() => update({ toppings: [] })}
          className="text-sm text-caramel-300 hover:underline"
        >
          Clear all toppings
        </button>
      )}
    </div>
  );
}

export function MessageStep({ c, update }: StepProps) {
  return (
    <div className="space-y-3">
      <label htmlFor="cake-message" className="text-sm text-cream-50/60">
        What should we pipe on top? (optional)
      </label>
      <input
        id="cake-message"
        value={c.message}
        maxLength={MESSAGE_MAX}
        onChange={(e) => update({ message: e.target.value })}
        placeholder="Happy Birthday Aama!"
        className="w-full rounded-2xl border border-cream-50/15 bg-cocoa-900 px-5 py-4 font-display text-2xl placeholder:text-cream-50/25 focus:border-caramel-400 focus:outline-none"
      />
      <p className="text-right text-xs tabular-nums text-cream-50/50">
        {c.message.length}/{MESSAGE_MAX}
      </p>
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
            onClick={() => update({ message: m })}
            className="rounded-full border border-cream-50/15 px-3 py-1.5 text-xs hover:border-caramel-400"
          >
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}

export function PickupStep({ c, update }: StepProps) {
  const min = nepalDate(LEAD_DAYS);
  return (
    <div className="space-y-6">
      <div
        role="radiogroup"
        aria-label="Branch"
        className="grid grid-cols-2 gap-3"
      >
        {branches.map((b) => (
          <Choice
            key={b.id}
            selected={c.branch === b.id}
            onClick={() => {
              update({ branch: b.id });
              tap();
            }}
          >
            <span className="block font-display text-2xl">{b.city}</span>
            <span className="block text-xs text-cream-50/50">
              {b.address?.split(",").slice(0, 2).join(",") ??
                `${b.city}, Nepal`}
            </span>
          </Choice>
        ))}
      </div>
      <div
        role="radiogroup"
        aria-label="Pickup or delivery"
        className="grid grid-cols-2 gap-3"
      >
        {[
          { v: false, t: "Pick up", d: "Collect it from the bakery" },
          { v: true, t: "Home delivery", d: "We'll confirm address & charge" },
        ].map((o) => (
          <Choice
            key={o.t}
            selected={!!c.delivery === o.v}
            onClick={() => {
              update({ delivery: o.v });
              tap();
            }}
          >
            <span className="block font-semibold">{o.t}</span>
            <span className="block text-xs text-cream-50/50">{o.d}</span>
          </Choice>
        ))}
      </div>
      <div>
        <label
          htmlFor="pickup-date"
          className="mb-2 block text-sm text-cream-50/60"
        >
          {c.delivery ? "Delivery date" : "Pickup date"}
        </label>
        <input
          id="pickup-date"
          type="date"
          min={min}
          value={c.date && c.date >= min ? c.date : ""}
          onChange={(e) => update({ date: e.target.value })}
          className="w-full rounded-2xl border border-cream-50/15 bg-cocoa-900 px-5 py-3 focus:border-caramel-400 focus:outline-none"
        />
        <p className="mt-1 text-xs text-cream-50/40">
          Custom cakes need at least {LEAD_DAYS} day&apos;s notice.
        </p>
      </div>
      <div>
        <p className="mb-2 text-sm text-cream-50/60">
          {c.delivery ? "Delivery time (approx.)" : "Pickup time"}
        </p>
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
                "rounded-xl border py-2.5 text-sm tabular-nums transition-colors",
                c.time === t
                  ? "border-caramel-400 bg-caramel-400 text-cocoa-950"
                  : "border-cream-50/15 hover:border-cream-50/40",
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

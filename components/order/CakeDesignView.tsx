import Link from "next/link";
import { IconSparkles } from "@tabler/icons-react";
import { getBranch } from "@/data/branches";
import {
  FILLINGS,
  FROSTINGS,
  SHAPES,
  SPONGES,
  WEIGHTS,
  toppingList,
  type CakeConfig,
} from "@/data/builder";
import type { Design } from "@/lib/design";
import CakeStage from "../cake/CakeStage";

const label = <T extends { id: string | number; label: string }>(
  list: T[],
  id: string | number,
) => list.find((x) => x.id === id)?.label ?? String(id);

/**
 * The page behind the design link in an order message: the bakery (or the
 * customer) sees the exact cake, turns it around, and reads every choice.
 */
export default function CakeDesignView({ design: d }: { design: Design }) {
  const tops = toppingList(d as CakeConfig);
  const serves = WEIGHTS.find((w) => w.id === d.weight)?.serves;
  const rows: [string, string][] = [
    [
      "Size",
      `${d.weight === 0.5 ? "½ lb mini cake" : `${d.weight} lb`}${serves ? ` (${serves.toLowerCase()})` : ""}`,
    ],
    [
      "Shape",
      `${label(SHAPES, d.shape)}${d.tiers > 1 ? `, ${d.tiers} tiers` : ", single tier"}`,
    ],
    ["Sponge", label(SPONGES, d.sponge)],
    ["Filling", label(FILLINGS, d.filling)],
    [
      "Frosting",
      FROSTINGS.find((x) => x.id === d.frosting)?.label ??
        `Custom colour (${d.frosting})`,
    ],
    [
      "Toppings",
      tops.length
        ? tops
            .map((t) =>
              t.amount ? `${t.label} (${t.amount.toLowerCase()})` : t.label,
            )
            .join(", ")
        : "None",
    ],
    ["Message", d.message.trim() ? `“${d.message.trim()}”` : "None"],
  ];
  const again = `/build?${new URLSearchParams({
    sponge: d.sponge,
    filling: d.filling,
    frosting: d.frosting,
    toppings: Array.from(new Set(d.toppings.map((t) => t.kind))).join(","),
    weight: String(d.weight),
  })}`;

  return (
    <section className="container-x grid gap-8 pb-20 pt-28 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:pt-32">
      <div className="relative aspect-square w-full overflow-hidden rounded-3xl bg-[radial-gradient(circle_at_50%_60%,#603F26,#1A0F0A_70%)] ring-1 ring-cream-50/10">
        <CakeStage config={d} interactive autoRotate className="size-full" />
        <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-xs text-cream-50/45">
          Drag to turn the cake
        </p>
      </div>

      <div>
        <p className="eyebrow">Custom cake design</p>
        <h1 className="mt-3 font-display text-fluid-lg">
          {d.ref ? `Order ${d.ref}` : "A cake design"}
        </h1>
        <p className="mt-2 text-cream-50/60">
          Designed in the Cake Studio for Namsewal Bakery{" "}
          {getBranch(d.branch).city}.
        </p>

        <dl className="mt-6 divide-y divide-cream-50/10 rounded-2xl border border-cream-50/10 bg-cocoa-900/50">
          {rows.map(([k, v]) => (
            <div key={k} className="flex gap-4 px-5 py-3 text-sm">
              <dt className="w-24 shrink-0 text-caramel-300">{k}</dt>
              <dd className="text-cream-50/90">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-cream-50/45">
          Date, time, pickup or delivery and the price are in the order message
          this link came with.
        </p>

        <Link href={again} className="btn-primary mt-6">
          <IconSparkles size={17} /> Design a cake like this
        </Link>
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { IconChevronDown } from "@tabler/icons-react";
import { BRANCH_IDS, getBranch, type BranchId } from "@/data/branches";
import type { BoardRow, BoardSection } from "@/data/catalog";
import { PER_LABEL, pricedAt } from "@/data/prices";
import { npr } from "@/lib/time";
import { cn } from "@/lib/utils";
import { BranchToggle, Price, useBranch } from "./BranchPrice";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const cities = (ids: BranchId[]) =>
  ids.map((b) => getBranch(b).city).join(" & ");

/** Branches a whole section is limited to, when every row shares them. */
function sectionOnlyAt(s: BoardSection): BranchId[] | undefined {
  if (!s.rows.every((r) => r.exclusive)) return undefined;
  const sets = new Set(s.rows.map((r) => pricedAt(r.price).join()));
  if (sets.size !== 1) return undefined;
  const at = pricedAt(s.rows[0].price);
  return at.length < BRANCH_IDS.length ? at : undefined;
}

/** Lowest price in a section at one branch. */
function fromAt(s: BoardSection, branch: BranchId) {
  const values = s.rows
    .map((r) => r.price[branch])
    .filter((n): n is number => n !== undefined);
  return values.length ? Math.min(...values) : undefined;
}

function Row({
  row,
  branch,
  unit,
}: {
  row: BoardRow;
  branch: BranchId;
  unit: boolean;
}) {
  const soldHere = !row.exclusive || row.price[branch] !== undefined;
  const elsewhere = pricedAt(row.price);
  const body = (
    <>
      {row.image && (
        <Image
          src={row.image.src}
          alt=""
          width={44}
          height={44}
          sizes="44px"
          className="size-11 shrink-0 rounded-xl object-cover ring-1 ring-cream-50/10"
        />
      )}
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-3">
          <span className="font-medium text-cream-50 transition-colors group-hover:text-caramel-200">
            {row.name}
          </span>
          <span
            aria-hidden
            className="min-w-4 flex-1 -translate-y-1 border-b border-dotted border-cream-50/15"
          />
          <span className="shrink-0 tabular-nums">
            {soldHere ? (
              <>
                {row.from && row.price[branch] !== undefined && (
                  <span className="text-xs text-cream-50/45">from </span>
                )}
                <Price
                  prices={row.price}
                  className="font-semibold text-caramel-300"
                  missingClassName="text-xs text-cream-50/55"
                />
              </>
            ) : (
              <span className="text-cream-50/60">
                {npr(row.price[elsewhere[0]]!)}
              </span>
            )}
          </span>
        </span>
        {(row.note || unit || !soldHere) && (
          <span className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-cream-50/45">
            {row.note && <span>{row.note}</span>}
            {unit && <span>{PER_LABEL[row.per]}</span>}
            {!soldHere && (
              <span className="text-caramel-300/80">
                Only at {cities(elsewhere)}
              </span>
            )}
          </span>
        )}
      </span>
    </>
  );

  const cls = cn(
    "group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors",
    !soldHere && "opacity-60",
  );
  return (
    <li>
      {row.href ? (
        <Link href={row.href} className={cn(cls, "hover:bg-cream-50/5")}>
          {body}
        </Link>
      ) : (
        <div className={cls}>{body}</div>
      )}
    </li>
  );
}

function Section({
  s,
  index,
  open,
  onToggle,
  branch,
}: {
  s: BoardSection;
  index: number;
  open: boolean;
  onToggle: () => void;
  branch: BranchId;
}) {
  const only = sectionOnlyAt(s);
  const mixedUnits = new Set(s.rows.map((r) => r.per)).size > 1;
  const from = fromAt(s, branch);
  const panel = `menu-panel-${s.id}`;

  return (
    <li
      className={cn(
        "overflow-hidden rounded-2xl border transition-colors duration-300",
        open
          ? "border-caramel-400/30 bg-cocoa-900/60"
          : "border-cream-50/10 bg-cocoa-900/30 hover:border-cream-50/20",
      )}
    >
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panel}
          onClick={onToggle}
          className="flex w-full items-center gap-4 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-caramel-400 sm:px-6 sm:py-5"
        >
          <span className="w-6 shrink-0 text-xs tabular-nums text-caramel-400">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-display text-xl sm:text-2xl">
                {s.title}
              </span>
              {only && (
                <span className="rounded-full border border-caramel-400/40 bg-caramel-400/10 px-2.5 py-0.5 text-[11px] font-medium text-caramel-200">
                  {cities(only)} only
                </span>
              )}
            </span>
            <span className="mt-0.5 block text-xs text-cream-50/50">
              {s.rows.length} {s.rows.length === 1 ? "item" : "items"}
              {!mixedUnits && ` · ${PER_LABEL[s.per]}`}
            </span>
          </span>
          <span className="hidden shrink-0 text-right text-sm sm:block">
            {from !== undefined ? (
              <>
                <span className="text-cream-50/45">from </span>
                <span className="font-semibold tabular-nums text-caramel-300">
                  {npr(from)}
                </span>
              </>
            ) : (
              <span className="text-cream-50/45">
                {only ? `At ${cities(only)}` : "Ask the branch"}
              </span>
            )}
          </span>
          <motion.span
            aria-hidden
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="grid size-9 shrink-0 place-items-center rounded-full border border-cream-50/15 text-cream-50/70"
          >
            <IconChevronDown size={18} />
          </motion.span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panel}
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <ul className="grid gap-x-6 border-t border-cream-50/10 p-2 sm:p-3 md:grid-cols-2">
              {s.rows.map((r) => (
                <Row key={r.name} row={r} branch={branch} unit={mixedUnits} />
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

/**
 * The price list as collapsible sections: each closed section is one line
 * (name, item count, starting price), so the whole menu fits on a screen.
 * Prices follow the selected branch; items a branch doesn't sell stay
 * listed, dimmed, with the branch that does.
 */
export default function MenuBoard({ sections }: { sections: BoardSection[] }) {
  const branch = useBranch();
  const [open, setOpen] = useState<Set<string>>(
    () => new Set(sections[0] ? [sections[0].id] : []),
  );
  const allOpen = open.size === sections.length;

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <BranchToggle />
        <button
          type="button"
          onClick={() =>
            setOpen(allOpen ? new Set() : new Set(sections.map((s) => s.id)))
          }
          className="self-start text-sm text-caramel-300 hover:underline sm:self-auto"
        >
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>

      <ul className="space-y-3">
        {sections.map((s, i) => (
          <Section
            key={s.id}
            s={s}
            index={i}
            open={open.has(s.id)}
            onToggle={() => toggle(s.id)}
            branch={branch}
          />
        ))}
      </ul>

      <p className="mt-6 text-xs text-cream-50/45">
        Prices in Nepali rupees. Cakes are priced per pound (lb). Custom
        messages, colours and decorations may add a small charge; the bakery
        confirms the final price when you order.
      </p>
    </div>
  );
}

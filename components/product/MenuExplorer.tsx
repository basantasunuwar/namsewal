"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { IconSearch, IconSparkles, IconX } from "@tabler/icons-react";
import StudioPromo from "../studio/StudioPromo";
import { cn } from "@/lib/utils";
import { BranchToggle, useBranch } from "./BranchPrice";
import ProductCard from "./ProductCard";
import ProductDialog, { type DialogProduct } from "./ProductDialog";

type Cat = { slug: string; name: string };

const PRICES = [
  { id: "any", label: "Any price", test: () => true },
  { id: "lt600", label: "Under NRS 600", test: (n: number) => n < 600 },
  {
    id: "600-1000",
    label: "NRS 600 – 1,000",
    test: (n: number) => n >= 600 && n <= 1000,
  },
  { id: "gt1000", label: "Over NRS 1,000", test: (n: number) => n > 1000 },
];

const SORTS = [
  { id: "featured", label: "Featured" },
  { id: "asc", label: "Price: low to high" },
  { id: "desc", label: "Price: high to low" },
];

export default function MenuExplorer({
  categories,
  products,
}: {
  categories: Cat[];
  products: DialogProduct[];
}) {
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [unit, setUnit] = useState<"all" | "per_lb" | "per_piece">("all");
  const [price, setPrice] = useState("any");
  const [sort, setSort] = useState("featured");
  const [open, setOpen] = useState<DialogProduct | null>(null);
  const query = useDeferredValue(q.trim().toLowerCase());
  const branch = useBranch();

  const list = useMemo(() => {
    // Filter and sort by the selected branch's price; items without a price
    // there yet only show under "Any price" and sort last.
    const priceAt = (p: DialogProduct) => p.prices[branch];
    const test = PRICES.find((p) => p.id === price)!.test;
    const out = products.filter(
      (p) =>
        (cat === "all" || p.categorySlug === cat) &&
        (unit === "all" || p.unit === unit) &&
        (price === "any" || (priceAt(p) !== undefined && test(priceAt(p)!))) &&
        (!query ||
          p.name.toLowerCase().includes(query) ||
          p.categoryName.toLowerCase().includes(query)),
    );
    const key = (p: DialogProduct, dir: 1 | -1) =>
      priceAt(p) ?? (dir === 1 ? Infinity : -Infinity);
    if (sort === "asc") out.sort((a, b) => key(a, 1) - key(b, 1));
    if (sort === "desc") out.sort((a, b) => key(b, -1) - key(a, -1));
    return out;
  }, [products, cat, unit, price, sort, query, branch]);

  const tabs = [{ slug: "all", name: "All" }, ...categories];
  const filtered =
    q ||
    unit !== "all" ||
    price !== "any" ||
    cat !== "all" ||
    sort !== "featured";

  return (
    <LayoutGroup>
      <div className="sticky top-0 z-40 -mx-5 border-b border-cream-50/10 bg-cocoa-950/85 px-5 py-4 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
        <div
          className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1"
          role="tablist"
          aria-label="Categories"
        >
          {tabs.map((t) => (
            <button
              key={t.slug}
              type="button"
              role="tab"
              aria-selected={cat === t.slug}
              onClick={() => setCat(t.slug)}
              className={cn(
                "relative shrink-0 rounded-full px-4 py-2 text-sm transition-colors",
                cat === t.slug
                  ? "text-cocoa-950"
                  : "text-cream-50/70 hover:text-cream-50",
              )}
            >
              {cat === t.slug && (
                <motion.span
                  layoutId="menu-pill"
                  className="absolute inset-0 -z-10 rounded-full bg-caramel-400"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              {t.name}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-col gap-2 md:flex-row md:items-center md:gap-3">
          <label className="relative min-w-[200px] flex-1">
            <span className="sr-only">Search cakes</span>
            <IconSearch
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-cream-50/40"
            />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search cakes, e.g. chocolate"
              className="w-full rounded-full border border-cream-50/15 bg-cocoa-900 py-2.5 pl-11 pr-4 text-sm placeholder:text-cream-50/40 focus:border-caramel-400 focus:outline-none"
            />
          </label>
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
            <BranchToggle label={false} className="shrink-0" />
            <select
              aria-label="Unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value as typeof unit)}
              className="shrink-0 rounded-full border border-cream-50/15 bg-cocoa-900 px-4 py-2.5 text-sm"
            >
              <option value="all">All sizes</option>
              <option value="per_lb">Priced per lb</option>
              <option value="per_piece">Priced per piece</option>
            </select>
            <select
              aria-label="Price range"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="shrink-0 rounded-full border border-cream-50/15 bg-cocoa-900 px-4 py-2.5 text-sm"
            >
              {PRICES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            <select
              aria-label="Sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="shrink-0 rounded-full border border-cream-50/15 bg-cocoa-900 px-4 py-2.5 text-sm"
            >
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between py-6 text-sm text-cream-50/60">
        <p aria-live="polite">
          {list.length} {list.length === 1 ? "design" : "designs"}
        </p>
        {filtered && (
          <button
            type="button"
            onClick={() => {
              setCat("all");
              setQ("");
              setUnit("all");
              setPrice("any");
              setSort("featured");
            }}
            className="flex items-center gap-1 text-caramel-300 hover:underline"
          >
            <IconX size={14} /> Clear filters
          </button>
        )}
      </div>

      <motion.ul
        layout
        className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4"
      >
        <AnimatePresence mode="popLayout">
          {list.length > 0 && (
            <motion.li
              key="studio-tile"
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <StudioPromo variant="tile" />
            </motion.li>
          )}
          {list.map((p, i) => (
            <motion.li
              key={p.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <ProductCard p={p} index={i} onOpen={() => setOpen(p)} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {list.length === 0 && (
        <div className="py-24 text-center">
          <p className="font-display text-3xl">No cakes match that… yet.</p>
          <p className="mt-2 text-cream-50/60">
            Try another search, or design exactly what you want in the Cake
            Studio.
          </p>
          <Link href="/build" className="btn-primary mt-6">
            <IconSparkles size={18} /> Design your own cake
          </Link>
        </div>
      )}

      <ProductDialog product={open} onClose={() => setOpen(null)} />
    </LayoutGroup>
  );
}

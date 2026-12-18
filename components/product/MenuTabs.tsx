"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { IconList, IconPhoto } from "@tabler/icons-react";
import type { BoardSection } from "@/data/catalog";
import { cn } from "@/lib/utils";
import MenuBoard from "./MenuBoard";
import MenuExplorer from "./MenuExplorer";
import type { DialogProduct } from "./ProductDialog";

type View = "prices" | "designs";

/**
 * One menu, two ways to read it: a short price list (collapsible sections)
 * or the photographed cake designs. Only one shows at a time, so the page
 * never turns into a long scroll. `#designs` in the URL opens the photos.
 */
export default function MenuTabs({
  sections,
  categories,
  products,
}: {
  sections: BoardSection[];
  categories: { slug: string; name: string }[];
  products: DialogProduct[];
}) {
  const [view, setView] = useState<View>("prices");
  const items = sections.reduce((n, s) => n + s.rows.length, 0);

  useEffect(() => {
    if (window.location.hash === "#designs") setView("designs");
  }, []);

  const pick = (v: View) => {
    setView(v);
    window.history.replaceState(
      null,
      "",
      v === "designs" ? "#designs" : window.location.pathname,
    );
  };

  const tabs: {
    id: View;
    label: string;
    count: number;
    icon: typeof IconList;
  }[] = [
    { id: "prices", label: "Price list", count: items, icon: IconList },
    {
      id: "designs",
      label: "Cake designs",
      count: products.length,
      icon: IconPhoto,
    },
  ];

  return (
    <div>
      <div
        role="tablist"
        aria-label="Menu view"
        className="mb-8 inline-flex rounded-full border border-cream-50/15 bg-cocoa-900/70 p-1"
      >
        {tabs.map((t) => {
          const active = view === t.id;
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={active}
              aria-controls={`view-${t.id}`}
              onClick={() => pick(t.id)}
              className={cn(
                "relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-300 sm:px-5",
                active
                  ? "text-cocoa-950"
                  : "text-cream-50/70 hover:text-cream-50",
              )}
            >
              {active && (
                <motion.span
                  layoutId="menu-view-pill"
                  className="absolute inset-0 rounded-full bg-caramel-400"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <Icon size={16} className="relative" />
              <span className="relative">{t.label}</span>
              <span
                className={cn(
                  "relative rounded-full px-1.5 text-[11px] tabular-nums",
                  active ? "bg-cocoa-950/15" : "bg-cream-50/10",
                )}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={view}
          id={`view-${view}`}
          role="tabpanel"
          aria-labelledby={`tab-${view}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {view === "prices" ? (
            <MenuBoard sections={sections} products={products} />
          ) : (
            <MenuExplorer categories={categories} products={products} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

"use client";

import { LayoutGroup } from "framer-motion";
import { useCallback, useState } from "react";
import ProductCard from "./ProductCard";
import ProductDialog, { type DialogProduct } from "./ProductDialog";

/** Grid + swipeable lightbox for a single category page. */
export default function ProductGrid({
  products,
}: {
  products: DialogProduct[];
}) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const next = useCallback(
    () => setOpen((i) => (i === null ? i : (i + 1) % products.length)),
    [products.length],
  );
  const prev = useCallback(
    () =>
      setOpen((i) =>
        i === null ? i : (i - 1 + products.length) % products.length,
      ),
    [products.length],
  );

  return (
    <LayoutGroup>
      <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {products.map((p, i) => (
          <li key={p.id}>
            <ProductCard p={p} index={i} onOpen={() => setOpen(i)} />
          </li>
        ))}
      </ul>
      <ProductDialog
        product={open === null ? null : products[open]}
        onClose={close}
        onNext={products.length > 1 ? next : undefined}
        onPrev={products.length > 1 ? prev : undefined}
        position={
          open === null ? undefined : `${open + 1} of ${products.length}`
        }
      />
    </LayoutGroup>
  );
}

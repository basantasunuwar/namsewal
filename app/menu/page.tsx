import type { Metadata } from "next";
import MenuTabs from "@/components/product/MenuTabs";
import PrintedMenu from "@/components/product/PrintedMenu";
import { branches } from "@/data/branches";
import PageHero from "@/components/ui/PageHero";
import StudioPromo from "@/components/studio/StudioPromo";
import { allProducts, catalog, extraProducts, menuBoard } from "@/data/catalog";

export const metadata: Metadata = {
  title: "Menu",
  description:
    "The full Namsewal Bakery menu with prices for every branch: Black Forest, chocolate, red velvet, fruit, doll and designer cakes, cupcakes, pastries, bakery items, snacks and drinks.",
};

export default function MenuPage() {
  const sponge = Object.fromEntries(catalog.map((c) => [c.slug, c.sponge]));
  const extras = extraProducts();
  const products = [
    ...allProducts.map((p) => ({ ...p, sponge: sponge[p.categorySlug] })),
    ...extras,
  ];
  const categories = [
    ...catalog.map((c) => ({ slug: c.slug, name: c.name })),
    ...extras.map((p) => ({ slug: p.categorySlug, name: p.categoryName })),
  ];

  return (
    <>
      <PageHero
        compact
        eyebrow="The full menu"
        title="Our menu"
        intro="Prices for each branch at a glance. Open a section to see everything in it, or switch to photos of our cake designs."
      >
        <div className="flex flex-wrap gap-3">
          {branches
            .filter((b) => b.menuImage)
            .map((b) => (
              <PrintedMenu
                key={b.id}
                src={b.menuImage!}
                title={`${b.city} menu`}
              />
            ))}
        </div>
      </PageHero>
      <div className="container-x pb-16">
        <StudioPromo variant="strip" className="mb-8" />
        <MenuTabs
          sections={menuBoard()}
          categories={categories}
          products={products}
        />
      </div>
      <StudioPromo />
    </>
  );
}

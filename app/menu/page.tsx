import type { Metadata } from "next";
import { IconDownload } from "@tabler/icons-react";
import MenuExplorer from "@/components/product/MenuExplorer";
import PageHero from "@/components/ui/PageHero";
import { allProducts, catalog } from "@/data/catalog";

export const metadata: Metadata = {
  title: "Menu",
  description:
    "Browse every Namsewal Bakery cake, cupcake and pastry with prices: Black Forest, chocolate, red velvet, fruit, doll and premium designer cakes.",
};

export default function MenuPage() {
  const sponge = Object.fromEntries(catalog.map((c) => [c.slug, c.sponge]));
  const products = allProducts.map((p) => ({
    ...p,
    sponge: sponge[p.categorySlug],
  }));

  return (
    <>
      <PageHero
        eyebrow="The full menu"
        title="Everything fresh out of our oven."
        intro={`${products.length} designs across ${catalog.length} collections. Tap any cake for details, or customise it in the Cake Studio.`}
      >
        <div className="flex flex-wrap gap-3">
          <a href="/assets/menu.jpg" download className="btn-ghost">
            <IconDownload size={18} /> Printable menu
          </a>
          <a href="/assets/menu_2.jpg" download className="btn-ghost">
            <IconDownload size={18} /> Menu page 2
          </a>
        </div>
      </PageHero>
      <div className="container-x pb-32">
        <MenuExplorer
          categories={catalog.map((c) => ({ slug: c.slug, name: c.name }))}
          products={products}
        />
      </div>
    </>
  );
}

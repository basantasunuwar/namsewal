import {
  allProducts,
  catalog,
  featuredProducts,
  galleryImages,
  getCategory,
} from "@/data/catalog";
import BranchesSection from "./BranchesSection";
import ChapterBake from "./ChapterBake";
import ChapterCelebrate from "./ChapterCelebrate";
import ChapterDecorate from "./ChapterDecorate";
import ChapterIngredients from "./ChapterIngredients";
import ChapterMix from "./ChapterMix";
import GalleryWall from "./GalleryWall";
import Hero from "./Hero";
import Preloader from "./Preloader";

export default function HomeWrapper() {
  const signature = getCategory("black-forest")!;
  const featured = featuredProducts(900, 2).map((p) => ({
    id: p.id,
    name: p.name,
    categoryName: p.categoryName,
    categorySlug: p.categorySlug,
    price: p.price,
    unit: p.unit,
    image: p.image,
    sponge: getCategory(p.categorySlug)?.sponge ?? "vanilla",
  }));

  return (
    <>
      <Preloader />
      <Hero />
      <ChapterIngredients />
      <ChapterMix
        categories={catalog.length}
        designs={Math.floor(allProducts.length / 10) * 10}
        from={Math.min(...catalog.map((c) => c.price))}
      />
      <ChapterBake
        categories={catalog.map((c) => ({
          slug: c.slug,
          name: c.name,
          price: c.price,
          unit: c.unit,
          short: c.short,
          hero: c.hero,
          count: c.products.length,
        }))}
      />
      <ChapterDecorate
        featured={featured}
        signature={{
          name: signature.name,
          slug: signature.slug,
          hero: signature.hero,
          layers: signature.layers,
        }}
      />
      <ChapterCelebrate />
      <BranchesSection />
      <GalleryWall images={galleryImages(800, 12)} />
    </>
  );
}

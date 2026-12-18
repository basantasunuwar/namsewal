import {
  allProducts,
  catalog,
  featuredProducts,
  galleryImages,
  getCategory,
} from "@/data/catalog";
import GoogleReviews from "../reviews/GoogleReviews";
import BranchesSection from "./BranchesSection";
import ChapterBake from "./ChapterBake";
import ChapterCelebrate from "./ChapterCelebrate";
import ChapterDecorate from "./ChapterDecorate";
import ChapterIngredients from "./ChapterIngredients";
import ChapterMix from "./ChapterMix";
import GalleryWall from "./GalleryWall";
import Hero from "./Hero";
import Milestones from "./Milestones";
import OurName from "./OurName";
import Preloader from "./Preloader";
import StudioPromo from "../studio/StudioPromo";

export default async function HomeWrapper() {
  const signature = getCategory("black-forest")!;
  const featured = featuredProducts(900, 2).map((p) => ({
    id: p.id,
    name: p.name,
    categoryName: p.categoryName,
    categorySlug: p.categorySlug,
    price: p.price,
    prices: p.prices,
    unit: p.unit,
    image: p.image,
    sponge: getCategory(p.categorySlug)?.sponge ?? "vanilla",
  }));

  return (
    <>
      <Preloader />
      <Hero />
      <OurName />
      <Milestones />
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
          prices: c.prices,
          unit: c.unit,
          short: c.short,
          hero: c.hero,
          count: c.products.length,
          accent: c.accent,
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
      <StudioPromo />
      <BranchesSection />
      <GoogleReviews />
      <GalleryWall images={galleryImages(800, 12)} />
    </>
  );
}

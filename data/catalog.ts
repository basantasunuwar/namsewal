// Server-side catalogue built from categoryData.ts + generated image metadata.
// Import only from server components; pass the plain objects to clients.

import { PRICE_LIST, priceOfDesign, type BranchPrice } from "./prices";
import { categories } from "./categoryData";
import imageMeta from "./imageMeta.json";
import { STOCK, type Credit } from "./stock";

export type Unit = "per_lb" | "per_piece";

export type Img = {
  src: string;
  alt: string;
  w: number;
  h: number;
  blur?: string;
};

export type Product = {
  id: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  /** Itahari price (the lowest), used for sorting and "from" prices. */
  price: number;
  /** Price at each branch, from data/prices.ts. */
  prices: BranchPrice;
  unit: Unit;
  customizable: boolean;
  image: Img;
};

export type Category = {
  slug: string;
  name: string;
  price: number;
  prices: BranchPrice;
  unit: Unit;
  short: string;
  description: string;
  hero: Img;
  /** Set when the hero is licensed cover photography rather than our own photo. */
  credit?: Credit;
  /** Illustrative "what's inside" layers, top to bottom. */
  layers: { label: string; color: string }[];
  accent: string;
  sponge: SpongeHint;
  products: Product[];
};

export type SpongeHint = "vanilla" | "chocolate" | "red-velvet" | "fruit";

const meta = imageMeta as Record<
  string,
  { w: number; h: number; blur: string; poster?: boolean }
>;

/** Promo posters contain text and borders: never use them as hero imagery. */
const isPoster = (src: string) =>
  !!meta[src]?.poster || /price|menu|offer/i.test(src);

const EXTRAS: Record<
  string,
  {
    layers: Category["layers"];
    accent: string;
    sponge: SpongeHint;
    hero?: string;
  }
> = {
  "black-forest": {
    hero: "/category/blackForest/bf7.png",
    accent: "#B3261E",
    sponge: "chocolate",
    layers: [
      { label: "Cherries & chocolate shavings", color: "#B3261E" },
      { label: "Whipped cream", color: "#FFF8F0" },
      { label: "Chocolate sponge", color: "#3A2418" },
      { label: "Cherry & cream filling", color: "#E8C8C0" },
      { label: "Chocolate sponge", color: "#3A2418" },
    ],
  },
  chocolate: {
    accent: "#603F26",
    sponge: "chocolate",
    layers: [
      { label: "Chocolate ganache", color: "#24150E" },
      { label: "Chocolate sponge", color: "#3A2418" },
      { label: "Chocolate cream", color: "#7A5236" },
      { label: "Chocolate sponge", color: "#3A2418" },
    ],
  },
  "cup-cakes": {
    accent: "#E2BD94",
    sponge: "vanilla",
    layers: [
      { label: "Buttercream swirl", color: "#F3E0C7" },
      { label: "Soft sponge", color: "#E2BD94" },
      { label: "Paper case", color: "#94684A" },
    ],
  },
  "doll-cake": {
    accent: "#E8A0B4",
    sponge: "vanilla",
    layers: [
      { label: "Decorated cream gown", color: "#F2C4D0" },
      { label: "Vanilla sponge", color: "#EED7BC" },
      { label: "Cream filling", color: "#FFF8F0" },
      { label: "Vanilla sponge", color: "#EED7BC" },
    ],
  },
  "fruit-cake": {
    accent: "#7E9A5B",
    sponge: "fruit",
    layers: [
      { label: "Fresh fruit topping", color: "#D4473F" },
      { label: "Whipped cream", color: "#FFF8F0" },
      { label: "Fruit-studded sponge", color: "#E2BD94" },
      { label: "Fruit compote", color: "#C0504D" },
      { label: "Fruit-studded sponge", color: "#E2BD94" },
    ],
  },
  pastries: {
    accent: "#D4A373",
    sponge: "vanilla",
    layers: [
      { label: "Glaze & decoration", color: "#B3261E" },
      { label: "Cream layer", color: "#FFF8F0" },
      { label: "Sponge", color: "#E2BD94" },
    ],
  },
  "white-forest": {
    accent: "#F3E0C7",
    sponge: "vanilla",
    layers: [
      { label: "White chocolate shavings", color: "#FBEEDD" },
      { label: "Whipped cream", color: "#FFF8F0" },
      { label: "Vanilla sponge", color: "#EED7BC" },
      { label: "Cherry & cream filling", color: "#E8C8C0" },
      { label: "Vanilla sponge", color: "#EED7BC" },
    ],
  },
  "premium-cakes": {
    accent: "#D4A373",
    sponge: "vanilla",
    layers: [
      { label: "Hand-crafted design", color: "#D4A373" },
      { label: "Fondant or cream finish", color: "#FFF8F0" },
      { label: "Sponge of your choice", color: "#E2BD94" },
      { label: "Filling", color: "#C08552" },
      { label: "Sponge of your choice", color: "#E2BD94" },
    ],
  },
  "red-velvet": {
    accent: "#B3261E",
    sponge: "red-velvet",
    layers: [
      { label: "Cream cheese frosting", color: "#FFF8F0" },
      { label: "Red velvet sponge", color: "#8E1B15" },
      { label: "Cream cheese filling", color: "#FBEEDD" },
      { label: "Red velvet sponge", color: "#8E1B15" },
    ],
  },
  vanilla: {
    accent: "#EED7BC",
    sponge: "vanilla",
    layers: [
      { label: "Vanilla cream", color: "#FFF8F0" },
      { label: "Vanilla sponge", color: "#EED7BC" },
      { label: "Cream filling", color: "#FBEEDD" },
      { label: "Vanilla sponge", color: "#EED7BC" },
    ],
  },
};

const img = (src: string, alt: string): Img => {
  const m = meta[src];
  return { src, alt, w: m?.w ?? 800, h: m?.h ?? 800, blur: m?.blur };
};

const pad = (n: number) => String(n).padStart(2, "0");

export const catalog: Category[] = categories.map((c) => {
  const unit: Unit =
    PRICE_LIST[c.slug]?.per === "piece" ? "per_piece" : "per_lb";
  const catPrices = priceOfDesign(c.slug);
  const extra = EXTRAS[c.slug];
  const kind = /cake/i.test(c.name) ? c.name : `${c.name} cake`;

  const products: Product[] = (c.cakes ?? []).map((cake, i) => ({
    id: `${c.slug}-${pad(i + 1)}`,
    name: `${c.name} · Design ${pad(i + 1)}`,
    categorySlug: c.slug,
    categoryName: c.name,
    price: priceOfDesign(c.slug, i + 1).itahari,
    prices: priceOfDesign(c.slug, i + 1),
    unit,
    customizable: unit === "per_lb",
    image: img(cake.image, `${kind}, design ${i + 1}, from Namsewal Bakery`),
  }));

  // Best hero: curated, else the highest-resolution non-poster product photo.
  const candidates = [c.image, ...(c.cakes ?? []).map((k) => k.image)]
    .filter((s) => !isPoster(s))
    .sort((a, b) => (meta[b]?.w ?? 0) - (meta[a]?.w ?? 0));
  const stock = STOCK[c.slug];
  const heroSrc = stock?.src ?? extra?.hero ?? candidates[0] ?? c.image;

  return {
    slug: c.slug,
    name: c.name,
    price: catPrices.itahari,
    prices: catPrices,
    unit,
    short: c.metadescription,
    description: c.description ?? c.metadescription,
    hero: img(heroSrc, stock ? kind : `${kind} from Namsewal Bakery`),
    credit: stock?.credit,
    layers: extra?.layers ?? [],
    accent: extra?.accent ?? "#D4A373",
    sponge: extra?.sponge ?? "vanilla",
    products,
  };
});

export const allProducts = catalog.flatMap((c) => c.products);

export const getCategory = (slug: string) =>
  catalog.find((c) => c.slug === slug);

/** Products whose photo is sharp enough to be shown large. */
export const featuredProducts = (minWidth = 900, perCategory = 2) =>
  catalog.flatMap((c) =>
    c.products
      .filter((p) => p.image.w >= minWidth && !isPoster(p.image.src))
      .sort((a, b) => b.image.w - a.image.w)
      .slice(0, perCategory),
  );

/** Sharp gallery images across the catalogue (deduplicated). */
export const galleryImages = (minWidth = 800, limit = 14): Img[] => {
  const seen = new Set<string>();
  return catalog
    .flatMap((c) => c.products.map((p) => p.image))
    .filter((i) => {
      if (seen.has(i.src) || i.w < minWidth || isPoster(i.src)) return false;
      seen.add(i.src);
      return true;
    })
    .slice(0, limit);
};

export const unitLabel = (u: Unit) => (u === "per_lb" ? "per lb" : "per piece");

export { CUSTOMIZATION_FEE } from "./prices";

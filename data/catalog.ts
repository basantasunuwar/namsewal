// Server-side catalogue built from categoryData.ts + generated image metadata.
// Import only from server components; pass the plain objects to clients.

import { BRANCH_IDS, type BranchId } from "./branches";
import {
  MENU_BOARD,
  PRICE_LIST,
  lowest,
  pricedAt,
  priceOfDesign,
  type BranchPrice,
  type Per,
} from "./prices";
import { categories } from "./categoryData";
import imageMeta from "./imageMeta.json";
import { STOCK, STOCK_DESIGNS, type Credit } from "./stock";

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
  /** Lowest price at any branch, used for sorting and "from" prices. */
  price: number;
  /** Price at each branch, from data/prices.ts. */
  prices: BranchPrice;
  unit: Unit;
  customizable: boolean;
  image: Img;
  /** Sold only at these branches (menu-board flavour cakes). */
  onlyAt?: BranchId[];
  /** Set when the photo is licensed stock, shown as "for illustration". */
  credit?: Credit;
  /** Not one of the photographed collections: no collection page. */
  extra?: boolean;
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

  // Licensed photos replace our own design photos where listed (owner, 2026-12-18).
  const stockDesigns = STOCK_DESIGNS[c.slug]
    ? [STOCK[c.slug], ...STOCK_DESIGNS[c.slug]].filter(Boolean)
    : undefined;
  const products: Product[] = stockDesigns
    ? stockDesigns.map((d, i) => ({
        id: `${c.slug}-${pad(i + 1)}`,
        name: `${c.name} · Design ${pad(i + 1)}`,
        categorySlug: c.slug,
        categoryName: c.name,
        price: lowest(priceOfDesign(c.slug, i + 1)) ?? 0,
        prices: priceOfDesign(c.slug, i + 1),
        unit,
        customizable: unit === "per_lb",
        image: img(d.src, `${kind}, design ${i + 1}`),
        credit: d.credit,
      }))
    : (c.cakes ?? []).map((cake, i) => ({
        id: `${c.slug}-${pad(i + 1)}`,
        name: `${c.name} · Design ${pad(i + 1)}`,
        categorySlug: c.slug,
        categoryName: c.name,
        price: lowest(priceOfDesign(c.slug, i + 1)) ?? 0,
        prices: priceOfDesign(c.slug, i + 1),
        unit,
        customizable: unit === "per_lb",
        image: img(
          cake.image,
          `${kind}, design ${i + 1}, from Namsewal Bakery`,
        ),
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
    price: lowest(catPrices) ?? 0,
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

export type BoardRow = {
  name: string;
  note?: string;
  /** Collection page, for photographed collections. */
  href?: string;
  /** Small cover image, for photographed collections. */
  image?: Img;
  price: BranchPrice;
  per: Per;
  /** Some designs cost more: show "from". */
  from?: boolean;
  /** Not sold everywhere: only at the branches that have a price. */
  exclusive: boolean;
  /** Orderable menu item (MENU_BOARD rows): basket id, unit, thumbnail. */
  item?: { id: string; unit: Unit; image: string };
};

export type BoardSection = {
  id: string;
  title: string;
  per: Per;
  rows: BoardRow[];
  /** Served at the shop only: listed, but not ordered on the site. */
  inShop?: boolean;
};

/** The printed-style menu: photographed collections first, then MENU_BOARD. */
export function menuBoard(): BoardSection[] {
  const collectionRow = (c: Category): BoardRow => ({
    name: c.name,
    note: `${c.products.length} designs`,
    href: `/${c.slug}`,
    image: c.hero,
    price: c.prices,
    per: PRICE_LIST[c.slug]?.per ?? "lb",
    from: Object.keys(PRICE_LIST[c.slug]?.designs ?? {}).length > 0,
    exclusive: false,
  });
  const byUnit = (u: Unit) => catalog.filter((c) => c.unit === u);
  const sections: BoardSection[] = [
    {
      id: "cakes",
      title: "Signature cakes",
      per: "lb",
      rows: byUnit("per_lb").map(collectionRow),
    },
    {
      id: "pieces",
      title: "Cup cakes & pastries",
      per: "piece",
      rows: byUnit("per_piece").map(collectionRow),
    },
    ...MENU_BOARD.map((s) => ({
      id: s.id,
      title: s.title,
      per: s.per,
      inShop: s.orderable === false,
      rows: s.items.map((i) => ({
        name: i.name,
        note: i.note,
        price: i.price,
        per: i.per ?? s.per,
        image: extraImage(i),
        exclusive: soldAt(i).length < BRANCH_IDS.length,
        item:
          s.orderable === false
            ? undefined
            : {
                // the slug matches the photo card in "Cake designs"
                id:
                  i.slug ??
                  `${s.id}-${i.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
                unit: ((i.per ?? s.per) === "lb"
                  ? "per_lb"
                  : "per_piece") as Unit,
                image: extraImage(i)?.src ?? "/brand/namsewal-logo.jpg",
              },
      })),
    })),
  ];
  return sections.filter((s) => s.rows.length > 0);
}

/** Branches that sell a menu-board item. */
const soldAt = (i: (typeof MENU_BOARD)[number]["items"][number]) =>
  i.soldAt ?? pricedAt(i.price);

function extraImage(i: (typeof MENU_BOARD)[number]["items"][number]) {
  if (!i.slug) return undefined;
  const src = i.photo ?? STOCK[i.slug]?.src;
  return src ? img(src, `${i.name} cake`) : undefined;
}

/**
 * Menu-board cakes that have a photo, as cards for the "Cake designs" view:
 * one card per flavour, sold only where priced. Stock photos carry their
 * credit so the card can say the photo is for illustration.
 */
export const extraProducts = (): Product[] =>
  MENU_BOARD.flatMap((s) =>
    s.items.flatMap((i) => {
      const image = extraImage(i);
      if (!i.slug || !image) return [];
      const unit: Unit = (i.per ?? s.per) === "lb" ? "per_lb" : "per_piece";
      const name = /cake/i.test(i.name) ? i.name : `${i.name} cake`;
      return [
        {
          id: i.slug,
          name,
          categorySlug: i.slug,
          categoryName: i.name.replace(/ theme cake$/i, ""),
          price: lowest(i.price) ?? 0,
          prices: i.price,
          unit,
          customizable: unit === "per_lb",
          image: { ...image, alt: name },
          onlyAt: soldAt(i).length < BRANCH_IDS.length ? soldAt(i) : undefined,
          credit: i.photo ? undefined : STOCK[i.slug]?.credit,
          extra: true,
        },
      ];
    }),
  );

export { CUSTOMIZATION_FEE } from "./prices";

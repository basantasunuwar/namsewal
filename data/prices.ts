/**
 * ===========================================================================
 *  NAMSEWAL BAKERY · PRICE LIST (the ONLY place prices are set)
 * ===========================================================================
 *
 *  All prices are in Nepali Rupees (NRS).
 *
 *  Every line lists its price at each branch: { itahari: 550, kathmandu: 650 }.
 *  - To change a price, change the number and save. The menu, product cards,
 *    Cake Studio and WhatsApp order messages all read from this file.
 *  - NEW BRANCH: after adding it in data/branches.ts, add its price to the
 *    lines it sells, e.g. { itahari: 550, kathmandu: 650, pokhara: 600 }.
 *    A branch left out of a photo collection shows "Ask our … branch".
 *
 *  Two kinds of lines:
 *  1. PRICE_LIST: the photographed collections (Black Forest, Pastries…),
 *     sold at every branch. `designs` lists the few designs whose price
 *     differs from their collection's price, by design number.
 *  2. MENU_BOARD: items without product photos (snacks, drinks, more
 *     cakes). These are sold ONLY at the branches that have a price (or are
 *     listed in `soldAt`), and other branches show "Only at Kathmandu".
 *
 *  Kathmandu collection prices follow the owner's rule of 2026-12-17:
 *  Itahari +100 per lb, +150 from NRS 1,000 per lb, +200 from NRS 1,500.
 * ===========================================================================
 */

import { BRANCH_IDS, type BranchId } from "./branches";

/** Price at each branch. A branch that is missing has no price (yet). */
export type BranchPrice = Partial<Record<BranchId, number>>;

/** What one price buys. */
export type Per = "lb" | "piece" | "plate" | "cup" | "glass";

export type PriceLine = {
  per: Per;
  price: BranchPrice;
  /** Designs with their own price, by design number. */
  designs?: Record<number, BranchPrice>;
};

// prettier-ignore
export const PRICE_LIST: Record<string, PriceLine> = {
  // COLLECTION         SOLD PER         ITAHARI          KATHMANDU     (NRS)
  "black-forest":   { per: "lb",    price: { itahari: 550,  kathmandu: 650  } },
  // Kathmandu chocolate & vanilla: owner's printed Kathmandu menu, 2026-12-18.
  "chocolate":      { per: "lb",    price: { itahari: 800,  kathmandu: 800  } },
  "vanilla":        { per: "lb",    price: { itahari: 500,  kathmandu: 700  } },
  "white-forest":   { per: "lb",    price: { itahari: 600,  kathmandu: 650  } },
  "red-velvet":     { per: "lb",    price: { itahari: 900,  kathmandu: 1000 } },
  "fruit-cake":     { per: "lb",    price: { itahari: 950,  kathmandu: 1050 } },
  "premium-cakes":  { per: "lb",    price: { itahari: 1000, kathmandu: 1150 },
    designs: {
      1:                            { itahari: 1200, kathmandu: 1350 },
      2:                            { itahari: 1200, kathmandu: 1350 },
      4:                            { itahari: 1200, kathmandu: 1350 },
      7:                            { itahari: 1200, kathmandu: 1350 },
    },
  },
  "doll-cake":      { per: "lb",    price: { itahari: 2000, kathmandu: 2200 } },

  // TODO(owner): Kathmandu price for cup cakes. Kathmandu pastries are
  // NRS 80–120 per slice (printed menu): listed as "from 80".
  "cup-cakes":      { per: "piece", price: { itahari: 30 },
    designs: {
      2:                            { itahari: 50 },
    },
  },
  "pastries":       { per: "piece", price: { itahari: 60, kathmandu: 80 },
    designs: {
      2:                            { itahari: 70 },
    },
  },
};

export type MenuItem = {
  name: string;
  /** Short line under the name. */
  note?: string;
  price: BranchPrice;
  /** Overrides the section's unit (e.g. a lassi by the glass). */
  per?: Per;
  /**
   * Gives the item a card under "Cake designs" on the menu page. Its photo
   * is the cover in data/stock.ts for this slug, unless `photo` is set.
   */
  slug?: string;
  /** One of the bakery's own photos (public/category/…), used instead. */
  photo?: string;
  /**
   * Branches that sell it, when that's more than the priced ones: a branch
   * listed here without a price shows "Ask our … branch".
   */
  soldAt?: BranchId[];
};

export type MenuSection = {
  id: string;
  title: string;
  per: Per;
  items: MenuItem[];
  /** False = served at the shop only, not ordered on the site (owner rule
   *  2026-12-19: street snacks and beverages). Default true. */
  orderable?: boolean;
};

// prettier-ignore
// TODO(owner): Itahari prices for the cakes and donuts sold there too (soldAt).
// Until then Itahari shows "Ask our Itahari branch" for them.
export const MENU_BOARD: MenuSection[] = [
  { id: "more-cakes", title: "More cakes", per: "lb", items: [
    { name: "Butterscotch",           price: { kathmandu: 800 },  soldAt: ["itahari", "kathmandu"], slug: "butterscotch" },
    { name: "Pineapple",              price: { kathmandu: 800 },  soldAt: ["itahari", "kathmandu"], slug: "pineapple" },
    { name: "Blueberry",              price: { kathmandu: 800 },  soldAt: ["itahari", "kathmandu"], slug: "blueberry" },
    { name: "Mango",                  price: { kathmandu: 800 },  slug: "mango" },
    { name: "Strawberry",             price: { kathmandu: 700 },  soldAt: ["itahari", "kathmandu"], slug: "strawberry" },
    { name: "Cheesecake",             price: { kathmandu: 1500 }, slug: "cheesecake" },
    // TODO(owner): a photo of your Spider-Man cake (no licensed photo exists).
    { name: "Spider-Man theme cake",  price: { kathmandu: 1000 }, soldAt: ["itahari", "kathmandu"] },
    { name: "Doraemon theme cake",    price: { kathmandu: 1000 }, soldAt: ["itahari", "kathmandu"], slug: "doraemon", photo: "/category/doll_cake/doraemon.png" },
    { name: "Customised cake",        price: { kathmandu: 1500 }, soldAt: ["itahari", "kathmandu"], slug: "customised", photo: "/category/Premium Cakes/40.jpeg", note: "Your own theme or design" },
  ] },
  { id: "bakery", title: "Bakery", per: "piece", items: [
    { name: "Donut with cream",       price: { kathmandu: 60 }, soldAt: ["itahari", "kathmandu"] },
    { name: "Donut without cream",    price: { kathmandu: 40 }, soldAt: ["itahari", "kathmandu"] },
    { name: "Croissant",              price: { kathmandu: 80 } },
    { name: "Cookies",                price: { kathmandu: 20 } },
  ] },
  { id: "snacks", title: "Street snacks", per: "plate", orderable: false, items: [
    { name: "Chatpate",               price: { kathmandu: 50 } },
    { name: "Panipuri",               price: { kathmandu: 50 } },
    { name: "Jhalmuri",               price: { kathmandu: 50 } },
  ] },
  { id: "beverages", title: "Beverages", per: "cup", orderable: false, items: [
    { name: "Milk tea",               price: { kathmandu: 30 } },
    { name: "Black tea",              price: { kathmandu: 25 } },
    { name: "Black coffee",           price: { kathmandu: 60 } },
    { name: "Milk coffee",            price: { kathmandu: 80 } },
    { name: "Plain lassi",            price: { kathmandu: 60 }, per: "glass" },
    { name: "Sweet lassi",            price: { kathmandu: 70 }, per: "glass" },
    { name: "Strawberry lassi",       price: { kathmandu: 80 }, per: "glass" },
    { name: "Pineapple lassi",        price: { kathmandu: 80 }, per: "glass" },
    { name: "Blueberry lassi",        price: { kathmandu: 80 }, per: "glass" },
  ] },
];

/** Extra charge for a customised cake (message, colours, toppings), per cake. */
export const CUSTOMIZATION_FEE: BranchPrice = { itahari: 300, kathmandu: 300 };

/* ------------------------------------------------------------------------ */
/* Helpers (no need to edit below this line)                                */
/* ------------------------------------------------------------------------ */

/** Price of a collection, or of one design in it (design numbers start at 1). */
export function priceOfDesign(slug: string, design?: number): BranchPrice {
  const line = PRICE_LIST[slug];
  if (!line) throw new Error(`No price for "${slug}" in data/prices.ts`);
  const own = design ? line.designs?.[design] : undefined;
  // A design's own price replaces the collection price branch by branch.
  return { ...line.price, ...own };
}

/** Branches that have a price, in branch order. */
export const pricedAt = (p: BranchPrice) =>
  BRANCH_IDS.filter((b) => p[b] !== undefined);

/** Lowest price at any branch (undefined when no branch has one). */
export const lowest = (p: BranchPrice) => {
  const values = pricedAt(p).map((b) => p[b]!);
  return values.length ? Math.min(...values) : undefined;
};

/** Every price on both lists, for "NRS 20 – 2,200" style ranges. */
export const allPrices = () =>
  [
    ...Object.values(PRICE_LIST).flatMap((l) => [
      l.price,
      ...Object.values(l.designs ?? {}),
    ]),
    ...MENU_BOARD.flatMap((s) => s.items.map((i) => i.price)),
  ].flatMap((p) => pricedAt(p).map((b) => p[b]!));

export const PER_LABEL: Record<Per, string> = {
  lb: "per lb",
  piece: "per piece",
  plate: "per plate",
  cup: "per cup",
  glass: "per glass",
};

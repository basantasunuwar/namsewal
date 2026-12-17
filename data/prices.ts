/**
 * ===========================================================================
 *  NAMSEWAL BAKERY · PRICE LIST (the ONLY place prices are set)
 * ===========================================================================
 *
 *  All prices are in Nepali Rupees (NRS).
 *  - Cakes are priced PER POUND (lb).
 *  - Cup cakes and pastries are priced PER PIECE.
 *
 *  Each line has the price at our ITAHARI branch and at our KATHMANDU branch.
 *  To change a price, change the number and save. Nothing else needs editing:
 *  the menu, product cards, Cake Studio and WhatsApp order messages all read
 *  from this file.
 *
 *  `designs` lists the few designs whose price differs from their
 *  collection's normal price, by design number (e.g. "Premium Cakes ·
 *  Design 01" is 1).
 *
 *  Kathmandu prices were set from the Itahari prices with the rule given by
 *  the owner on 2026-12-17: +100 per lb for regular cakes, +150 per lb for
 *  cakes from NRS 1,000 per lb, +200 per lb for cakes from NRS 1,500 per lb.
 *  `kathmandu: undefined` means "not set yet": the site then shows
 *  "Ask our Kathmandu branch" instead of a price.
 * ===========================================================================
 */

export type BranchPrice = {
  itahari: number;
  kathmandu?: number;
};

export type PriceLine = BranchPrice & {
  /** "lb" = per pound, "piece" = per piece. */
  per: "lb" | "piece";
  /** Designs with their own price, by design number. */
  designs?: Record<number, BranchPrice>;
};

// prettier-ignore
export const PRICE_LIST: Record<string, PriceLine> = {
  // COLLECTION       SOLD PER        ITAHARI         KATHMANDU   (NRS)
  "black-forest":   { per: "lb",    itahari: 550,   kathmandu: 650 },
  "chocolate":      { per: "lb",    itahari: 800,   kathmandu: 650 },
  "vanilla":        { per: "lb",    itahari: 500,   kathmandu: 600 },
  "white-forest":   { per: "lb",    itahari: 600,   kathmandu: 650 },
  "red-velvet":     { per: "lb",    itahari: 900,   kathmandu: 1000 },
  "fruit-cake":     { per: "lb",    itahari: 950,   kathmandu: 1050 },
  "premium-cakes":  { per: "lb",    itahari: 1000,  kathmandu: 1150,
    designs: {
      1:          {                 itahari: 1200,  kathmandu: 1350 },
      2:          {                 itahari: 1200,  kathmandu: 1350 },
      4:          {                 itahari: 1200,  kathmandu: 1350 },
      7:          {                 itahari: 1200,  kathmandu: 1350 },
    },
  },
  "doll-cake":      { per: "lb",    itahari: 2000,  kathmandu: 2200 },

  // TODO(owner): Kathmandu prices for cup cakes and pastries (per piece).
  "cup-cakes":      { per: "piece", itahari: 30,    kathmandu: undefined,
    designs: {
      2:          {                 itahari: 50,    kathmandu: undefined },
    },
  },
  "pastries":       { per: "piece", itahari: 60,    kathmandu: undefined,
    designs: {
      2:          {                 itahari: 70,    kathmandu: undefined },
    },
  },
};

/** Extra charge for a customised cake (message, colours, toppings), per cake. */
export const CUSTOMIZATION_FEE: BranchPrice = { itahari: 300, kathmandu: 300 };

/* ------------------------------------------------------------------------ */
/* Helpers (no need to edit below this line)                                */
/* ------------------------------------------------------------------------ */

export type PriceBranch = keyof BranchPrice;

/** Price of a collection, or of one design in it (design numbers start at 1). */
export function priceOfDesign(slug: string, design?: number): BranchPrice {
  const line = PRICE_LIST[slug];
  if (!line) throw new Error(`No price for "${slug}" in data/prices.ts`);
  const own = design ? line.designs?.[design] : undefined;
  return {
    itahari: own?.itahari ?? line.itahari,
    kathmandu: own ? own.kathmandu : line.kathmandu,
  };
}

/** Price at one branch; undefined when that branch's price isn't set. */
export const at = (p: BranchPrice, branch: PriceBranch) => p[branch];

import { DEFAULT_BRANCH, type BranchId } from "./branches";
import {
  CUSTOMIZATION_FEE as FEE,
  priceOfDesign,
  lowest,
  type BranchPrice,
} from "./prices";

export type Shape = "round" | "square" | "heart";
export type Tiers = 1 | 2 | 3;
export type Weight = 0.5 | 1 | 2 | 3 | 4 | 5;
export type SpongeId = "vanilla" | "chocolate" | "red-velvet" | "fruit";
export type FillingId = "whipped" | "ganache" | "compote";
export type ToppingKind =
  | "cherries"
  | "shavings"
  | "sprinkles"
  | "fruits"
  | "macarons"
  | "candles"
  | "collar";

export type Topping = {
  id: string;
  kind: ToppingKind;
  /** Normalised position on the top surface, -1..1. */
  x: number;
  z: number;
  rot: number;
};

export type CakeConfig = {
  shape: Shape;
  tiers: Tiers;
  weight: Weight;
  sponge: SpongeId;
  filling: FillingId;
  /** Hex colour, or "naked" to show the layers. */
  frosting: string;
  toppings: Topping[];
  message: string;
  branch: BranchId;
  /** Home delivery instead of pickup (address and charge arranged over chat). */
  delivery?: boolean;
  date: string;
  time: string;
  /** Optional details for the order message (kept on this device only). */
  name?: string;
  /** Delivery address / area and a landmark. Needed for home delivery. */
  address?: string;
  /** Pin dropped on the delivery map (where to bring the cake). */
  location?: {
    lat: number;
    lng: number;
    accuracy?: number;
    /** Place name under the pin (search result or reverse lookup). */
    label?: string;
  };
  /** Anything else the bakery should know. */
  notes?: string;
};

export const SHAPES: { id: Shape; label: string; note: string }[] = [
  { id: "round", label: "Round", note: "The timeless classic" },
  { id: "square", label: "Square", note: "Clean, modern edges" },
  { id: "heart", label: "Heart", note: "For someone special" },
];

export const TIERS: { id: Tiers; label: string; minWeight: Weight }[] = [
  { id: 1, label: "Single", minWeight: 0.5 },
  // Owner rule (2026-12-18): 2 tiers from 3 lb, 3 tiers from 4 lb.
  { id: 2, label: "2 tiers", minWeight: 3 },
  { id: 3, label: "3 tiers", minWeight: 4 },
];

export const WEIGHTS: { id: Weight; label: string; serves: string }[] = [
  { id: 0.5, label: "½ lb", serves: "Serves 2–3" },
  { id: 1, label: "1 lb", serves: "Serves 4–6" },
  { id: 2, label: "2 lb", serves: "Serves 8–12" },
  { id: 3, label: "3 lb", serves: "Serves 14–18" },
  { id: 4, label: "4 lb", serves: "Serves 18–24" },
  { id: 5, label: "5 lb", serves: "Serves 25–30" },
];

/** Prices per lb, per branch, come from the price list (data/prices.ts). */
export const SPONGES: {
  id: SpongeId;
  label: string;
  prices: BranchPrice;
  color: string;
  category: string;
  note: string;
}[] = [
  {
    id: "vanilla",
    label: "Vanilla",
    prices: priceOfDesign("vanilla"),
    color: "#EED7BC",
    category: "vanilla",
    note: "Light, soft and buttery",
  },
  {
    id: "chocolate",
    label: "Chocolate",
    prices: priceOfDesign("chocolate"),
    color: "#4A2C1C",
    category: "chocolate",
    note: "Rich cocoa sponge",
  },
  {
    id: "red-velvet",
    label: "Red velvet",
    prices: priceOfDesign("red-velvet"),
    color: "#9C1F19",
    category: "red-velvet",
    note: "Velvety, with a hint of cocoa",
  },
  {
    id: "fruit",
    label: "Fruit",
    prices: priceOfDesign("fruit-cake"),
    color: "#E2BD94",
    category: "fruit-cake",
    note: "Studded with dried fruit",
  },
];

export const FILLINGS: {
  id: FillingId;
  label: string;
  color: string;
  note: string;
}[] = [
  {
    id: "whipped",
    label: "Whipped cream",
    color: "#FFF8F0",
    note: "Light and airy",
  },
  {
    id: "ganache",
    label: "Chocolate ganache",
    color: "#2A1810",
    note: "Silky and indulgent",
  },
  {
    id: "compote",
    label: "Fruit compote",
    color: "#C0392B",
    note: "Bright and fruity",
  },
];

export const DEFAULT_FROSTING = "#FBF3E6";

export const FROSTINGS: { id: string; label: string }[] = [
  { id: DEFAULT_FROSTING, label: "Classic cream" },
  { id: "naked", label: "Naked (show the layers)" },
  { id: "#3A2418", label: "Dark chocolate" },
  { id: "#F2C4D0", label: "Strawberry pink" },
  { id: "#BFD8F0", label: "Baby blue" },
  { id: "#B5C99A", label: "Pistachio" },
  { id: "#F5D76E", label: "Mango" },
  { id: "#C8B6E2", label: "Lavender" },
  { id: "#B3261E", label: "Cherry red" },
  { id: "#D4A373", label: "Caramel" },
];

export const TOPPINGS: {
  id: ToppingKind;
  label: string;
  /** Pieces added per helping. */
  count: number;
  note: string;
}[] = [
  {
    id: "cherries",
    label: "Cherries",
    count: 6,
    note: "Glossy cherries on cream swirls",
  },
  {
    id: "shavings",
    label: "Choc curls",
    count: 14,
    note: "Dark & milk chocolate curls",
  },
  {
    id: "sprinkles",
    label: "Sprinkles",
    count: 40,
    note: "A colourful scatter",
  },
  {
    id: "fruits",
    label: "Fresh fruit",
    count: 6,
    note: "Strawberries, kiwi & berries",
  },
  { id: "macarons", label: "Macarons", count: 4, note: "Pastel macarons" },
  {
    id: "candles",
    label: "Candles",
    count: 5,
    note: "Striped, ready to light",
  },
  {
    id: "collar",
    label: "Choc collar",
    count: 1,
    note: "Chocolate wall around the top",
  },
];

export const TIME_SLOTS = [
  "09:00",
  "11:00",
  "13:00",
  "15:00",
  "17:00",
  "19:00",
];

export const MESSAGE_MAX = 30;

/**
 * Can the 3D cake pipe this message with the local script font? Other
 * characters would make the 3D text library fetch fallback fonts from a CDN,
 * so those messages are shown as an HTML plaque instead.
 */
export const pipeable = (m: string) => /^[\x20-\x7E]*$/.test(m);

/** Days of notice needed for a custom cake. TODO: confirm with the bakery. */
export const LEAD_DAYS = 1;

export const STEPS = [
  { id: "shape", label: "Shape" },
  { id: "size", label: "Size" },
  { id: "sponge", label: "Sponge" },
  { id: "filling", label: "Filling" },
  { id: "frosting", label: "Frosting" },
  { id: "toppings", label: "Toppings" },
  { id: "message", label: "Message" },
  { id: "pickup", label: "Pickup" },
  { id: "review", label: "Review" },
] as const;

export type StepId = (typeof STEPS)[number]["id"];

export const CUSTOMIZATION_FEE = FEE;

/**
 * A half-pound mini cake costs about 60–70% of the 1 lb price (owner,
 * 2026-12-18). We use 65% and round to the nearest NRS 10; the bakery
 * confirms the final price.
 */
export const MINI_FACTOR = 0.65;

export const isMini = (w: number) => w === 0.5;
export const weightLabel = (w: number) => (isMini(w) ? "½ lb" : `${w} lb`);

/** Price of one cake of weight `w` at `perLb` (1 lb price). */
export const sizedPrice = (perLb: number, w: number) =>
  isMini(w) ? Math.round((perLb * MINI_FACTOR) / 10) * 10 : perLb * w;

/** Sizes offered for every cake sold by the pound (menu and Studio). */
export const CAKE_SIZES = WEIGHTS.map((w) => w.id);
export const servesFor = (w: number) => WEIGHTS.find((x) => x.id === w)?.serves;

/** "NRS 700/lb × 2 lb" or "Mini ½ lb (about 65% of the 1 lb price)". */
export const priceBasis = (c: Pick<CakeConfig, "weight">, perLb: string) =>
  isMini(c.weight)
    ? `Mini ½ lb (about ${Math.round(MINI_FACTOR * 100)}% of ${perLb}/lb)`
    : `${perLb}/lb × ${c.weight} lb`;

/** How much of a topping: helpings of `count` pieces, shown as words. */
export const AMOUNT_LABELS = ["None", "Light", "Regular", "Lots"] as const;

export const toppingList = (c: CakeConfig) =>
  TOPPINGS.flatMap((t) => {
    const n = c.toppings.filter((x) => x.kind === t.id).length;
    if (!n) return [];
    const helpings = Math.min(3, Math.ceil(n / t.count));
    return [
      {
        id: t.id,
        label: t.label,
        amount: t.id === "collar" ? "" : AMOUNT_LABELS[helpings],
      },
    ];
  });

/** Pickup/delivery details are complete enough to send. */
/** The "when and where" part of any order (Studio cake or menu items). */
export type OrderDetails = Pick<
  CakeConfig,
  | "branch"
  | "delivery"
  | "date"
  | "time"
  | "address"
  | "location"
  | "name"
  | "notes"
>;

export const pickupReady = (c: OrderDetails) =>
  !!c.date && !!c.time && (!c.delivery || !!c.address?.trim() || !!c.location);

export const isCustomized = (c: CakeConfig) =>
  c.message.trim().length > 0 ||
  c.frosting !== DEFAULT_FROSTING ||
  c.toppings.length > 0;

export const priceOf = (c: CakeConfig) => {
  const sponge = SPONGES.find((s) => s.id === c.sponge) ?? SPONGES[0];
  // A branch without its own price falls back to the lowest listed one.
  const perLb = sponge.prices[c.branch] ?? lowest(sponge.prices) ?? 0;
  const base = sizedPrice(perLb, c.weight);
  const fee = isCustomized(c) ? (FEE[c.branch] ?? lowest(FEE) ?? 0) : 0;
  return { base, fee, total: base + fee, perLb };
};

export const defaultConfig = (): CakeConfig => ({
  shape: "round",
  tiers: 1,
  weight: 1,
  sponge: "vanilla",
  filling: "whipped",
  frosting: DEFAULT_FROSTING,
  toppings: [],
  message: "",
  branch: DEFAULT_BRANCH,
  delivery: false,
  date: "",
  time: "",
});

export const BLACK_FOREST: CakeConfig = {
  ...defaultConfig(),
  sponge: "chocolate",
  filling: "whipped",
  frosting: "#FBF3E6",
  toppings: [
    ...Array.from({ length: 7 }, (_, i): Topping => {
      const a = (i / 7) * Math.PI * 2;
      return {
        id: `bf-c${i}`,
        kind: "cherries",
        x: Math.cos(a) * 0.45,
        z: Math.sin(a) * 0.45,
        rot: a,
      };
    }),
    { id: "bf-c7", kind: "cherries", x: 0, z: 0, rot: 0 },
    ...Array.from({ length: 16 }, (_, i): Topping => {
      const a = (i / 16) * Math.PI * 2 + 0.2;
      const r = 0.15 + ((i * 37) % 10) / 20;
      return {
        id: `bf-s${i}`,
        kind: "shavings",
        x: Math.cos(a) * r,
        z: Math.sin(a) * r,
        rot: i,
      };
    }),
    { id: "bf-collar", kind: "collar", x: 0, z: 0, rot: 0 },
  ],
};

let seq = 0;
const uid = () => `${Date.now().toString(36)}-${(seq++).toString(36)}`;

/** Scatter a cluster of a topping kind across the top surface. */
export const scatter = (kind: ToppingKind, rand = Math.random): Topping[] => {
  const def = TOPPINGS.find((t) => t.id === kind);
  const n = def?.count ?? 4;
  if (kind === "collar") return [{ id: uid(), kind, x: 0, z: 0, rot: 0 }];
  const ring = kind === "candles" || kind === "macarons" || kind === "cherries";
  return Array.from({ length: n }, (_, i) => {
    const a = ring
      ? (i / n) * Math.PI * 2 + rand() * 0.3
      : rand() * Math.PI * 2;
    const r = ring ? 0.5 + rand() * 0.08 : Math.sqrt(rand()) * 0.75;
    return {
      id: uid(),
      kind,
      x: Math.cos(a) * r,
      z: Math.sin(a) * r,
      rot: rand() * Math.PI * 2,
    };
  });
};

export const surprise = (current: CakeConfig): CakeConfig => {
  const pick = <T>(arr: readonly T[]) =>
    arr[Math.floor(Math.random() * arr.length)];
  const tiers = pick(TIERS);
  const weight = pick(WEIGHTS.filter((w) => w.id >= tiers.minWeight)).id;
  const kinds = [...TOPPINGS].sort(() => Math.random() - 0.5).slice(0, 2);
  return {
    ...current,
    shape: pick(SHAPES).id,
    tiers: tiers.id,
    weight,
    sponge: pick(SPONGES).id,
    filling: pick(FILLINGS).id,
    frosting: pick(FROSTINGS.filter((f) => f.id !== "naked")).id,
    toppings: kinds.flatMap((k) => scatter(k.id)),
  };
};

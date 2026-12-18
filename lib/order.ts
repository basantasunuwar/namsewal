import {
  DEFAULT_BRANCH,
  getBranch,
  SOCIAL,
  type BranchId,
} from "@/data/branches";
import type { Product } from "@/data/catalog";
import { linePrice, type CartItem } from "./store/cart";
import {
  FILLINGS,
  FROSTINGS,
  SHAPES,
  SPONGES,
  WEIGHTS,
  isMini,
  priceBasis,
  priceOf,
  toppingList,
  type CakeConfig,
  MINI_FACTOR,
  servesFor,
  sizedPrice,
  weightLabel,
} from "@/data/builder";
import { distanceKm, kmLabel, mapsPin } from "./geo";
import { clockLabel, longDate, npr } from "./time";

export function whatsappLink(branchId: BranchId, text: string) {
  const b = getBranch(branchId);
  return b.whatsapp
    ? `https://wa.me/${b.whatsapp}?text=${encodeURIComponent(text)}`
    : null;
}

export const messengerLink = () => SOCIAL.messenger;

export function productMessage(
  p: Pick<Product, "name" | "prices" | "unit" | "id">,
  branch: BranchId = DEFAULT_BRANCH,
  /** Chosen size in lb for cakes, count otherwise. */
  qty = 1,
) {
  const b = getBranch(branch);
  const each = p.prices[branch];
  const cake = p.unit === "per_lb";
  const serves = cake ? servesFor(qty) : undefined;
  const size = cake
    ? `${weightLabel(qty)}${isMini(qty) ? " mini cake" : ""}${serves ? ` (${serves.toLowerCase()})` : ""}`
    : `${qty} ${qty === 1 ? "piece" : "pieces"}`;
  const price =
    each === undefined
      ? `please let me know the ${b.city} price`
      : cake
        ? `${npr(sizedPrice(each, qty))} (${isMini(qty) ? `mini, about ${Math.round(MINI_FACTOR * 100)}% of ${npr(each)}/lb` : `${npr(each)}/lb × ${qty} lb`}, ${b.city} price)`
        : `${npr(each * qty)} (${npr(each)} each, ${b.city} price)`;
  return [
    `Hi Namsewal Bakery ${b.city}! I'd like to order:`,
    "",
    `*${p.name}* (ref ${p.id})`,
    `Size: ${size}`,
    `Estimated price: ${price}`,
    "",
    "Pickup or delivery: ",
    "Date & time: ",
    "",
    "Please confirm the final price and availability. Thank you!",
  ].join("\n");
}

/** Short reference so the bakery and the customer can talk about one order. */
export function orderRef(now = new Date()) {
  const d = now.toISOString().slice(2, 10).replace(/-/g, "");
  const r = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `NB-${d}-${r}`;
}

/**
 * The Cake Studio order, laid out the same way every time so the bakery can
 * read it at a glance. WhatsApp shows *text* in bold.
 */
export function cakeSummary(c: CakeConfig, ref?: string, withPicture = false) {
  const label = <T extends { id: string | number; label: string }>(
    list: T[],
    id: string | number,
  ) => list.find((x) => x.id === id)?.label ?? String(id);
  const price = priceOf(c);
  const branch = getBranch(c.branch);
  const tops = toppingList(c);
  const serves = WEIGHTS.find((w) => w.id === c.weight)?.serves;
  const frosting = FROSTINGS.some((f) => f.id === c.frosting)
    ? label(FROSTINGS, c.frosting)
    : `Custom colour (${c.frosting})`;
  const when = [c.date && longDate(c.date), c.time && clockLabel(c.time)]
    .filter(Boolean)
    .join(", ");

  const lines: (string | false | null | undefined)[] = [
    `*CUSTOM CAKE ORDER* · Namsewal Bakery ${branch.city}`,
    ref ? `Ref: ${ref}` : null,
    "",
    "*Order details*",
    c.name?.trim() ? `Name: ${c.name.trim()}` : null,
    `Order type: ${c.delivery ? "Home delivery" : "Pickup at the bakery"}`,
    `Branch: ${branch.city}`,
    `${c.delivery ? "Delivery" : "Pickup"} date & time: ${when || "to be agreed"}`,
    c.delivery &&
      `Delivery address: ${c.address?.trim() || (c.location ? "see map pin" : "I'll share it here")}`,
    c.delivery && c.location
      ? `Map pin: ${mapsPin(c.location)}${branch.geo ? ` (about ${kmLabel(distanceKm(branch.geo, c.location))} from the ${branch.city} branch)` : ""}`
      : null,
    c.delivery && c.location?.label ? `Pin area: ${c.location.label}` : null,
    "",
    "*Cake*",
    `Shape: ${label(SHAPES, c.shape)}${c.tiers > 1 ? `, ${c.tiers} tiers` : ", single tier"}`,
    `Size: ${isMini(c.weight) ? "½ lb mini cake" : `${c.weight} lb`}${serves ? ` (${serves.toLowerCase()})` : ""}`,
    `Sponge: ${label(SPONGES, c.sponge)}`,
    `Filling: ${label(FILLINGS, c.filling)}`,
    `Frosting: ${frosting}`,
    `Toppings: ${tops.length ? tops.map((t) => (t.amount ? `${t.label} (${t.amount.toLowerCase()})` : t.label)).join(", ") : "None"}`,
    `Message on cake: ${c.message.trim() ? `"${c.message.trim()}"` : "None"}`,
    c.notes?.trim() ? `Notes: ${c.notes.trim()}` : null,
    "",
    `*Estimate (${branch.city} prices)*`,
    `${label(SPONGES, c.sponge)}: ${priceBasis(c, npr(price.perLb))} = ${npr(price.base)}`,
    price.fee > 0 && `Customisation: ${npr(price.fee)}`,
    c.delivery &&
      "Delivery charge: will be added to the total (please confirm the amount)",
    `*Estimated total: ${npr(price.total)}${c.delivery ? " + delivery charge" : ""}*`,
    "",
    withPicture
      ? "A picture of my cake design is attached."
      : "I'll send a picture of my cake design in this chat.",
    "Please confirm the final price and availability. Thank you!",
  ];
  return lines.filter((l): l is string => typeof l === "string").join("\n");
}

/** One message for a whole order list (several cakes at once). */
export function cartMessage(items: CartItem[], branch: BranchId) {
  const b = getBranch(branch);
  let total = 0;
  let complete = true;
  const lines = items.map((i, n) => {
    const each = i.prices[branch];
    const qty =
      i.unit === "per_lb"
        ? `${weightLabel(i.qty)}${isMini(i.qty) ? " mini" : ""}`
        : `${i.qty} ${i.qty === 1 ? "piece" : "pieces"}`;
    if (each === undefined) {
      complete = false;
      return `${n + 1}. ${i.name} (ref ${i.id}): ${qty}, price to confirm`;
    }
    const sum = linePrice(i, each);
    total += sum;
    const basis =
      i.unit === "per_lb"
        ? `${npr(each)}/lb${isMini(i.qty) ? `, mini ${Math.round(MINI_FACTOR * 100)}%` : ""}`
        : `× ${npr(each)}`;
    return `${n + 1}. ${i.name} (ref ${i.id}): ${qty} (${basis}) = ${npr(sum)}`;
  });
  return [
    `Hi Namsewal Bakery ${b.city}! I'd like to order:`,
    "",
    ...lines,
    "",
    `Estimated total: ${npr(total)}${complete ? "" : " + items to confirm"} (${b.city} prices)`,
    "Pickup or delivery: ",
    "Date & time: ",
    "",
    "Please confirm the final price and availability. Thank you!",
  ].join("\n");
}

import {
  DEFAULT_BRANCH,
  getBranch,
  SOCIAL,
  type BranchId,
} from "@/data/branches";
import type { Product } from "@/data/catalog";
import type { CartItem } from "./store/cart";
import {
  FILLINGS,
  FROSTINGS,
  SHAPES,
  SPONGES,
  TOPPINGS,
  priceOf,
  type CakeConfig,
} from "@/data/builder";
import { npr } from "./time";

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
) {
  const b = getBranch(branch);
  const price = p.prices[branch];
  return [
    `Hi Namsewal Bakery ${b.city}! I'd like to order:`,
    `• ${p.name} (ref ${p.id})`,
    price !== undefined
      ? `• Listed at ${npr(price)} ${p.unit === "per_lb" ? "per lb" : "per piece"} (${b.city} price)`
      : `• Please let me know the ${b.city} price`,
    "",
    "Size / quantity: ",
    "Pickup date & time: ",
  ].join("\n");
}

export function cakeSummary(c: CakeConfig) {
  const label = <T extends { id: string | number; label: string }>(
    list: T[],
    id: string | number,
  ) => list.find((x) => x.id === id)?.label ?? String(id);
  const price = priceOf(c);
  const toppingKinds = [...new Set(c.toppings.map((t) => t.kind))];
  const branch = getBranch(c.branch);
  return [
    "Hi Namsewal Bakery! I designed a cake in the Cake Studio:",
    "",
    `• Shape: ${label(SHAPES, c.shape)}${c.tiers > 1 ? `, ${c.tiers} tiers` : ""}`,
    `• Size: ${c.weight} lb`,
    `• Sponge: ${label(SPONGES, c.sponge)}`,
    `• Filling: ${label(FILLINGS, c.filling)}`,
    `• Frosting: ${FROSTINGS.some((f) => f.id === c.frosting) ? label(FROSTINGS, c.frosting) : `Custom colour ${c.frosting}`}`,
    `• Toppings: ${toppingKinds.length ? toppingKinds.map((k) => label(TOPPINGS, k)).join(", ") : "None"}`,
    `• Message on cake: ${c.message.trim() ? `"${c.message.trim()}"` : "None"}`,
    c.delivery
      ? `• Home delivery from our ${branch.city} branch${c.date ? `, ${c.date}` : ""}${c.time ? ` around ${c.time}` : ""} (I'll share my address; please confirm the delivery charge)`
      : `• Pickup: ${branch.city}${c.date ? `, ${c.date}` : ""}${c.time ? ` at ${c.time}` : ""}`,
    "",
    `Estimated price: ${npr(price.total)} (${npr(price.perLb)}/lb × ${c.weight} lb${price.fee ? ` + ${npr(price.fee)} customisation` : ""})`,
    "Please confirm the final price and availability. Thank you!",
  ].join("\n");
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
        ? `${i.qty} lb`
        : `${i.qty} ${i.qty === 1 ? "piece" : "pieces"}`;
    if (each === undefined) {
      complete = false;
      return `${n + 1}. ${i.name} (ref ${i.id}): ${qty}, price to confirm`;
    }
    total += each * i.qty;
    return `${n + 1}. ${i.name} (ref ${i.id}): ${qty} × ${npr(each)} = ${npr(each * i.qty)}`;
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

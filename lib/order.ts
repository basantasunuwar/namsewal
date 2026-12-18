import { getBranch, SOCIAL, type BranchId } from "@/data/branches";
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
  type OrderDetails,
  MINI_FACTOR,
  servesFor,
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

/** Short reference so the bakery and the customer can talk about one order. */
export function orderRef(now = new Date()) {
  const d = now.toISOString().slice(2, 10).replace(/-/g, "");
  const r = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `NB-${d}-${r}`;
}

type Line = string | false | null | undefined;
const join = (lines: Line[]) =>
  lines.filter((l): l is string => typeof l === "string").join("\n");

/** The "*Order details*" block shared by every order message. */
function detailLines(d: OrderDetails): Line[] {
  const branch = getBranch(d.branch);
  const when = [d.date && longDate(d.date), d.time && clockLabel(d.time)]
    .filter(Boolean)
    .join(", ");
  return [
    "*Order details*",
    d.name?.trim() ? `Name: ${d.name.trim()}` : null,
    `Order type: ${d.delivery ? "Home delivery" : "Pickup at the bakery"}`,
    `Branch: ${branch.city}`,
    `${d.delivery ? "Delivery" : "Pickup"} date & time: ${when || "to be agreed"}`,
    d.delivery &&
      `Delivery address: ${d.address?.trim() || (d.location ? "see map pin" : "I'll share it here")}`,
    d.delivery && d.location
      ? `Map pin: ${mapsPin(d.location)}${branch.geo ? ` (about ${kmLabel(distanceKm(branch.geo, d.location))} from the ${branch.city} branch)` : ""}`
      : null,
    d.delivery && d.location?.label ? `Pin area: ${d.location.label}` : null,
  ];
}

/** Size / count wording for one menu item ("2 lb (serves 8–12)"). */
const PLURAL: Record<string, string> = { glass: "glasses" };
export function sizeLabel(i: Pick<CartItem, "unit" | "qty" | "per">) {
  if (i.unit !== "per_lb") {
    const w = i.per && i.per !== "lb" ? i.per : "piece";
    return `${i.qty} ${i.qty === 1 ? w : (PLURAL[w] ?? `${w}s`)}`;
  }
  const serves = servesFor(i.qty);
  return `${weightLabel(i.qty)}${isMini(i.qty) ? " mini cake" : ""}${serves ? ` (${serves.toLowerCase()})` : ""}`;
}

/**
 * An order for menu items (one cake from its page, or the whole order
 * list), in the same standard layout as the Studio order.
 */
export function menuOrderMessage(
  items: Pick<CartItem, "id" | "name" | "unit" | "qty" | "prices">[],
  d: OrderDetails,
  ref?: string,
) {
  const branch = getBranch(d.branch);
  let total = 0;
  let complete = true;
  const lines = items.flatMap((i, n) => {
    const each = i.prices[d.branch];
    let price: string;
    if (each === undefined) {
      complete = false;
      price = "price to confirm";
    } else {
      const sum = linePrice(i, each);
      total += sum;
      price =
        i.unit === "per_lb"
          ? `${npr(sum)} (${isMini(i.qty) ? `mini, about ${Math.round(MINI_FACTOR * 100)}% of ${npr(each)}/lb` : `${npr(each)}/lb × ${i.qty} lb`})`
          : `${npr(sum)} (${npr(each)} each)`;
    }
    return [
      `${n + 1}. ${i.name} (ref ${i.id})`,
      `    ${sizeLabel(i)} · ${price}`,
    ];
  });
  return join([
    `*NEW ORDER* · Namsewal Bakery ${branch.city}`,
    ref ? `Ref: ${ref}` : null,
    "",
    ...detailLines(d),
    "",
    `*${items.length === 1 ? "Item" : `Items (${items.length})`}*`,
    ...lines,
    d.notes?.trim() ? `Notes / message on cake: ${d.notes.trim()}` : null,
    "",
    `*Estimate (${branch.city} prices)*`,
    d.delivery &&
      "Delivery charge: will be added to the total (please confirm the amount)",
    `*Estimated total: ${npr(total)}${complete ? "" : " + items to confirm"}${d.delivery ? " + delivery charge" : ""}*`,
    "",
    "Please confirm the final price and availability. Thank you!",
  ]);
}

/**
 * The Cake Studio order, laid out the same way every time so the bakery can
 * read it at a glance. WhatsApp shows *text* in bold.
 */
export function cakeSummary(
  c: CakeConfig,
  ref?: string,
  withPicture = false,
  /** Link to the design page (/cake?d=…): the chat shows its picture. */
  link?: string,
) {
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
  const lines: Line[] = [
    `*CUSTOM CAKE ORDER* · Namsewal Bakery ${branch.city}`,
    ref ? `Ref: ${ref}` : null,
    link ? `🎂 See my cake design: ${link}` : null,
    "",
    ...detailLines(c),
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
      : link
        ? "The picture of my cake design is in the link above."
        : "The full design is listed above (I may send a picture too).",
    "Please confirm the final price and availability. Thank you!",
  ];
  return join(lines);
}

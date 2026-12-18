import { BRANCH_IDS, DEFAULT_BRANCH, type BranchId } from "@/data/branches";
import {
  DEFAULT_FROSTING,
  FILLINGS,
  MESSAGE_MAX,
  SHAPES,
  SPONGES,
  TIERS,
  TOPPINGS,
  WEIGHTS,
  type CakeConfig,
  type ToppingKind,
} from "@/data/builder";

/**
 * A cake design packed into a short URL value, so an order message can link
 * to a page that shows the cake (and gives WhatsApp/Messenger a picture for
 * the link preview). Nothing is stored anywhere: the link IS the design.
 *
 * The value comes back from strangers' links, so decoding validates every
 * field against the Studio's own option lists.
 */
export type Design = Pick<
  CakeConfig,
  | "shape"
  | "tiers"
  | "weight"
  | "sponge"
  | "filling"
  | "frosting"
  | "toppings"
  | "message"
  | "branch"
> & { ref?: string };

type Packed = {
  s: string;
  t: number;
  w: number;
  sp: string;
  f: string;
  fr: string;
  tp: [string, number, number, number][];
  m: string;
  b: string;
  r?: string;
};

const r2 = (n: number) => Math.round(n * 100) / 100;

function toBase64Url(text: string) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string) {
  const b64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "===".slice((b64.length + 3) % 4));
  return new TextDecoder().decode(
    Uint8Array.from(bin, (ch) => ch.charCodeAt(0)),
  );
}

export function encodeDesign(c: CakeConfig, ref?: string) {
  const packed: Packed = {
    s: c.shape,
    t: c.tiers,
    w: c.weight,
    sp: c.sponge,
    f: c.filling,
    fr: c.frosting,
    tp: c.toppings.map((t) => [t.kind, r2(t.x), r2(t.z), r2(t.rot)]),
    m: c.message,
    b: c.branch,
    r: ref,
  };
  return toBase64Url(JSON.stringify(packed));
}

const pick = <T>(list: { id: T }[], v: unknown, fallback: T): T =>
  list.find((x) => x.id === v)?.id ?? fallback;
const clamp = (n: unknown, lo: number, hi: number) =>
  typeof n === "number" && Number.isFinite(n)
    ? Math.min(hi, Math.max(lo, n))
    : 0;

/** The design in a link, or null if the value isn't a valid design. */
export function decodeDesign(value: string | undefined | null): Design | null {
  if (!value || value.length > 4000) return null;
  let p: Partial<Packed>;
  try {
    p = JSON.parse(fromBase64Url(value));
  } catch {
    return null;
  }
  if (!p || typeof p !== "object") return null;
  const kinds = TOPPINGS.map((t) => t.id);
  const frosting =
    typeof p.fr === "string" &&
    (p.fr === "naked" || /^#[0-9a-f]{6}$/i.test(p.fr))
      ? p.fr
      : DEFAULT_FROSTING;
  return {
    shape: pick(SHAPES, p.s, "round"),
    tiers: pick(TIERS, p.t, 1),
    weight: pick(WEIGHTS, p.w, 1),
    sponge: pick(SPONGES, p.sp, "vanilla"),
    filling: pick(FILLINGS, p.f, "whipped"),
    frosting,
    toppings: (Array.isArray(p.tp) ? p.tp : [])
      .slice(0, 60)
      .filter(
        (t): t is Packed["tp"][number] =>
          Array.isArray(t) && kinds.includes(t[0] as ToppingKind),
      )
      .map((t, i) => ({
        id: `t${i}`,
        kind: t[0] as ToppingKind,
        x: clamp(t[1], -1, 1),
        z: clamp(t[2], -1, 1),
        rot: clamp(t[3], -10, 10),
      })),
    message:
      typeof p.m === "string"
        ? p.m.replace(/\s+/g, " ").slice(0, MESSAGE_MAX)
        : "",
    branch: (BRANCH_IDS as readonly string[]).includes(p.b ?? "")
      ? (p.b as BranchId)
      : DEFAULT_BRANCH,
    ref:
      typeof p.r === "string" && /^[A-Z0-9-]{4,24}$/.test(p.r)
        ? p.r
        : undefined,
  };
}

/** Link to the page that shows a design (absolute, for messages). */
export const designUrl = (origin: string, c: CakeConfig, ref?: string) =>
  `${origin}/cake?d=${encodeDesign(c, ref)}`;

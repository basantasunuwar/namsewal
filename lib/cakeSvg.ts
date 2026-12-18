import { FILLINGS, SPONGES } from "@/data/builder";
import type { Design } from "./design";

/**
 * The cake as a plain SVG string: no React, no browser. Used for the link
 * preview picture of a shared design (app/cake/image), where the 3D cake
 * can't run. Same choices as the Studio: shape, tiers, sponge, filling,
 * frosting, toppings where they were placed and candles.
 */
const SPRINKLE = ["#F2C4D0", "#BFD8F0", "#F5D76E", "#B5C99A", "#FFF8F0"];
const MACARON = ["#F2C4D0", "#B5C99A", "#C8B6E2", "#F5D76E"];
const f = (n: number) => n.toFixed(1);

/** Darker / lighter shade of a hex colour (k < 1 darkens). */
function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) =>
    Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1))
      .toString(16)
      .padStart(2, "0");
  return `#${ch((n >> 16) & 255)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
}

export function cakeSvg(d: Design, W = 600, H = 600) {
  const sponge = SPONGES.find((s) => s.id === d.sponge)?.color ?? "#EED7BC";
  const filling = FILLINGS.find((x) => x.id === d.filling)?.color ?? "#FFF8F0";
  const naked = d.frosting === "naked";
  const frost = naked ? sponge : d.frosting;
  const scale = { 0.5: 0.8, 1: 0.9, 2: 0.96, 3: 1, 4: 1, 5: 1 }[d.weight] ?? 1;
  const cx = W / 2;
  const tierH = d.tiers === 1 ? 150 : d.tiers === 2 ? 110 : 88;
  const baseW = 380 * scale;
  const ry = (w: number) => w * 0.16;
  const floor = H - 120;
  const out: string[] = [];

  // stand
  out.push(
    `<ellipse cx="${cx}" cy="${floor + 58}" rx="${f(baseW * 0.42)}" ry="16" fill="#00000055"/>`,
    `<path d="M${f(cx - 46)} ${floor + 52} L${f(cx - 22)} ${floor + 14} L${f(cx + 22)} ${floor + 14} L${f(cx + 46)} ${floor + 52} Z" fill="#E9E2D8"/>`,
    `<ellipse cx="${cx}" cy="${floor + 52}" rx="56" ry="10" fill="#D9D1C5"/>`,
    `<ellipse cx="${cx}" cy="${floor + 8}" rx="${f(baseW * 0.62)}" ry="${f(ry(baseW * 1.24) * 0.62)}" fill="#F4EFE8"/>`,
    `<ellipse cx="${cx}" cy="${floor + 2}" rx="${f(baseW * 0.6)}" ry="${f(ry(baseW * 1.2) * 0.6)}" fill="#FBF8F3"/>`,
  );

  let bottom = floor;
  let topW = baseW;
  let topY = floor;
  for (let i = 0; i < d.tiers; i++) {
    const w = baseW * (1 - i * 0.24);
    const h = tierH;
    const top = bottom - h;
    const x0 = cx - w / 2;
    const x1 = cx + w / 2;
    const r = ry(w);
    const sq = d.shape === "square";
    const body = sq
      ? `M${f(x0)} ${f(top)} L${f(x1)} ${f(top)} L${f(x1)} ${f(bottom)} L${f(x0)} ${f(bottom)} Z`
      : `M${f(x0)} ${f(top)} L${f(x0)} ${f(bottom)} A${f(w / 2)} ${f(r)} 0 0 0 ${f(x1)} ${f(bottom)} L${f(x1)} ${f(top)} Z`;
    out.push(`<path d="${body}" fill="${frost}"/>`);
    // side shading
    out.push(`<path d="${body}" fill="url(#shade)"/>`);
    if (naked) {
      // show the layers: sponge with filling stripes
      for (let k = 1; k < 3; k++) {
        const y = top + (h * k) / 3;
        out.push(
          sq
            ? `<rect x="${f(x0)}" y="${f(y - 5)}" width="${f(w)}" height="10" fill="${filling}"/>`
            : `<path d="M${f(x0)} ${f(y - 5)} A${f(w / 2)} ${f(r)} 0 0 0 ${f(x1)} ${f(y - 5)} L${f(x1)} ${f(y + 5)} A${f(w / 2)} ${f(r)} 0 0 1 ${f(x0)} ${f(y + 5)} Z" fill="${filling}"/>`,
        );
      }
    }
    // top
    out.push(
      sq
        ? `<path d="M${f(x0)} ${f(top)} L${f(x0 + w * 0.12)} ${f(top - r * 1.2)} L${f(x1 - w * 0.12)} ${f(top - r * 1.2)} L${f(x1)} ${f(top)} Z" fill="${shade(frost, 1.12)}"/>`
        : `<ellipse cx="${cx}" cy="${f(top)}" rx="${f(w / 2)}" ry="${f(r)}" fill="${shade(frost, 1.12)}"/>`,
    );
    // drip of ganache / compote over the top edge
    if (d.filling !== "whipped" && !naked) {
      const n = Math.round(w / 26);
      let p = `M${f(x0)} ${f(top)}`;
      for (let k = 0; k <= n; k++) {
        const x = x0 + (w * k) / n;
        const len = 14 + ((k * 37) % 5) * 9;
        const y = sq ? top : top + r * Math.sin((Math.PI * k) / n);
        p += ` L${f(x - 6)} ${f(y)} Q${f(x)} ${f(y + len + 8)} ${f(x + 6)} ${f(y)}`;
      }
      out.push(
        `<path d="${p} L${f(x1)} ${f(top)} Z" fill="${filling}" opacity="0.95"/>`,
        sq
          ? `<path d="M${f(x0)} ${f(top)} L${f(x0 + w * 0.12)} ${f(top - r * 1.2)} L${f(x1 - w * 0.12)} ${f(top - r * 1.2)} L${f(x1)} ${f(top)} Z" fill="${filling}"/>`
          : `<ellipse cx="${cx}" cy="${f(top)}" rx="${f(w / 2)}" ry="${f(r)}" fill="${filling}"/>`,
      );
    }
    // piped pearl border at the base
    const beads = Math.round(w / 16);
    for (let k = 0; k <= beads; k++) {
      const x = x0 + (w * k) / beads;
      const y = sq ? bottom : bottom + r * Math.sin((Math.PI * k) / beads);
      out.push(
        `<circle cx="${f(x)}" cy="${f(y - 2)}" r="7" fill="${shade(frost, 1.18)}"/>`,
      );
    }
    bottom = top;
    topW = w;
    topY = top;
  }

  // toppings on the top tier, where they were placed
  const rx = topW / 2;
  const tr = ry(topW);
  const spots = [...d.toppings].sort((a, b) => a.z - b.z);
  for (const t of spots) {
    if (t.kind === "collar") continue;
    const px = cx + t.x * rx * 0.72;
    const py = topY + t.z * tr * 0.72;
    // drawn at the origin, then scaled up into place
    const x = 0;
    const y = 0;
    out.push(`<g transform="translate(${f(px)} ${f(py)}) scale(1.7)">`);
    switch (t.kind) {
      case "cherries":
        out.push(
          `<path d="M${f(x)} ${f(y - 10)} q6 -16 14 -20" stroke="#3E6B2A" stroke-width="2.5" fill="none"/>`,
          `<circle cx="${f(x)}" cy="${f(y - 4)}" r="11" fill="#9E1B1B"/>`,
          `<circle cx="${f(x - 3.5)}" cy="${f(y - 8)}" r="3.5" fill="#FFFFFF88"/>`,
        );
        break;
      case "macarons": {
        const c =
          MACARON[Math.abs(Math.round(t.x * 7 + t.z * 5)) % MACARON.length];
        out.push(
          `<ellipse cx="${f(x)}" cy="${f(y - 4)}" rx="15" ry="7" fill="${c}"/>`,
          `<rect x="${f(x - 14)}" y="${f(y - 4)}" width="28" height="5" fill="#FFF8F0"/>`,
          `<ellipse cx="${f(x)}" cy="${f(y + 3)}" rx="15" ry="6" fill="${shade(c, 0.9)}"/>`,
        );
        break;
      }
      case "fruits":
        out.push(
          `<path d="M${f(x - 10)} ${f(y)} q10 -22 20 0 q-10 8 -20 0z" fill="#D7263D"/>`,
          `<circle cx="${f(x + 13)}" cy="${f(y + 2)}" r="5" fill="#3B4CCA"/>`,
        );
        break;
      case "shavings":
        out.push(
          `<path d="M${f(x - 10)} ${f(y)} q10 -10 20 0" stroke="#3A2418" stroke-width="5" stroke-linecap="round" fill="none"/>`,
        );
        break;
      case "sprinkles":
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2 + t.rot;
          out.push(
            `<rect x="${f(x + Math.cos(a) * 12)}" y="${f(y + Math.sin(a) * 5)}" width="7" height="2.6" rx="1.3" fill="${SPRINKLE[k % SPRINKLE.length]}" transform="rotate(${f((a * 180) / Math.PI)} ${f(x + Math.cos(a) * 12)} ${f(y + Math.sin(a) * 5)})"/>`,
          );
        }
        break;
      case "candles":
        out.push(
          `<rect x="${f(x - 4)}" y="${f(y - 46)}" width="8" height="44" rx="2" fill="#F2C4D0"/>`,
          `<path d="M${f(x - 4)} ${f(y - 36)} l8 -5 M${f(x - 4)} ${f(y - 22)} l8 -5 M${f(x - 4)} ${f(y - 8)} l8 -5" stroke="#FFF8F0" stroke-width="2"/>`,
          `<ellipse cx="${f(x)}" cy="${f(y - 54)}" rx="5" ry="9" fill="#FFB347"/>`,
          `<ellipse cx="${f(x)}" cy="${f(y - 52)}" rx="2.5" ry="5" fill="#FFF3C4"/>`,
        );
        break;
    }
    out.push("</g>");
  }

  // (the message is listed beside the picture: text can't be drawn here)

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="shade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity="0.22"/><stop offset="0.35" stop-color="#fff" stop-opacity="0.12"/><stop offset="0.7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.28"/></linearGradient></defs>${out.join("")}</svg>`;
}

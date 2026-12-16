import { getBranch } from "@/data/branches";
import {
  FILLINGS,
  FROSTINGS,
  SHAPES,
  SPONGES,
  priceOf,
  type CakeConfig,
} from "@/data/builder";
import { npr } from "@/lib/time";

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

/** Grab the current cake render (3D canvas or 2D SVG) as an image. */
async function snapshot(stage: HTMLElement) {
  const canvas = stage.querySelector("canvas");
  if (canvas) return loadImage(canvas.toDataURL("image/png"));
  const svg = stage.querySelector("svg[role='img']");
  if (!svg) return null;
  const xml = new XMLSerializer().serializeToString(svg);
  const url = URL.createObjectURL(
    new Blob([xml], { type: "image/svg+xml;charset=utf-8" }),
  );
  try {
    return await loadImage(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Builds a 1080×1350 PNG "cake card" and triggers a download. */
export async function downloadCakeCard(stage: HTMLElement, c: CakeConfig) {
  const W = 1080;
  const H = 1350;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d")!;

  const probe = document.querySelector(".font-display");
  const display = probe ? getComputedStyle(probe).fontFamily : "Georgia, serif";
  const sans = getComputedStyle(document.body).fontFamily;

  const bg = ctx.createRadialGradient(W / 2, 520, 50, W / 2, 520, 900);
  bg.addColorStop(0, "#603F26");
  bg.addColorStop(1, "#1A0F0A");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#D4A373";
  ctx.font = `600 26px ${sans}`;
  ctx.textAlign = "center";
  ctx.fillText("NAMSEWAL BAKERY · CAKE STUDIO", W / 2, 90);

  const img = await snapshot(stage);
  if (img) {
    const box = { w: 960, h: 760 };
    const s = Math.min(box.w / img.width, box.h / img.height);
    const w = img.width * s;
    const h = img.height * s;
    ctx.drawImage(img, (W - w) / 2, 130 + (box.h - h) / 2, w, h);
  }

  if (c.message.trim()) {
    ctx.fillStyle = "#FFF8F0";
    ctx.font = `italic 56px ${display}`;
    ctx.fillText(`“${c.message.trim()}”`, W / 2, 950);
  }

  const label = <T extends { id: string | number; label: string }>(
    list: T[],
    id: string | number,
  ) => list.find((x) => x.id === id)?.label ?? String(id);

  const lines = [
    `${label(SHAPES, c.shape)}${c.tiers > 1 ? ` · ${c.tiers} tiers` : ""} · ${c.weight} lb`,
    `${label(SPONGES, c.sponge)} sponge · ${label(FILLINGS, c.filling)}`,
    `${label(FROSTINGS, c.frosting) === c.frosting ? "Custom colour" : label(FROSTINGS, c.frosting)} frosting`,
  ];
  ctx.fillStyle = "rgba(255,248,240,0.75)";
  ctx.font = `400 34px ${sans}`;
  lines.forEach((l, i) => ctx.fillText(l, W / 2, 1040 + i * 50));

  const price = priceOf(c);
  ctx.fillStyle = "#E2BD94";
  ctx.font = `500 64px ${display}`;
  ctx.fillText(`${npr(price.total)}*`, W / 2, 1245);
  ctx.fillStyle = "rgba(255,248,240,0.45)";
  ctx.font = `400 24px ${sans}`;
  ctx.fillText(
    `*Estimate · pickup at ${getBranch(c.branch).city} · final price confirmed by the bakery`,
    W / 2,
    1295,
  );

  const a = document.createElement("a");
  a.download = "my-namsewal-cake.png";
  a.href = cv.toDataURL("image/png");
  a.click();
}

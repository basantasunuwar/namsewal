import { ImageResponse } from "next/og";
import { getBranch } from "@/data/branches";
import { FILLINGS, FROSTINGS, SHAPES, SPONGES, TOPPINGS } from "@/data/builder";
import { cakeSvg } from "@/lib/cakeSvg";
import { decodeDesign } from "@/lib/design";

/**
 * The picture WhatsApp / Messenger show in the link preview of a shared
 * cake design (/cake?d=…): the cake on the left, its details on the right.
 */
export function GET(req: Request) {
  const d = decodeDesign(new URL(req.url).searchParams.get("d"));
  if (!d) return new Response("Not found", { status: 404 });

  const label = <T extends { id: string | number; label: string }>(
    list: T[],
    id: string | number,
  ) => list.find((x) => x.id === id)?.label ?? String(id);
  const kinds = Array.from(new Set(d.toppings.map((t) => t.kind)));
  const rows: [string, string][] = [
    [
      "Size",
      `${d.weight === 0.5 ? "½ lb mini" : `${d.weight} lb`} · ${label(SHAPES, d.shape)}${d.tiers > 1 ? ` · ${d.tiers} tiers` : ""}`,
    ],
    ["Sponge", label(SPONGES, d.sponge)],
    ["Filling", label(FILLINGS, d.filling)],
    [
      "Frosting",
      FROSTINGS.find((x) => x.id === d.frosting)?.label ?? "Custom colour",
    ],
    [
      "Toppings",
      kinds.length ? kinds.map((k) => label(TOPPINGS, k)).join(", ") : "None",
    ],
  ];
  if (d.message.trim()) rows.push(["Message", `“${d.message.trim()}”`]);

  const svg = `data:image/svg+xml;base64,${Buffer.from(cakeSvg(d)).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          background:
            "radial-gradient(circle at 28% 55%, #603F26 0%, #1A0F0A 62%)",
          color: "#FFF8F0",
          fontFamily: "serif",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={svg} width={600} height={600} alt="" />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            paddingRight: 60,
          }}
        >
          <div
            style={{
              fontSize: 22,
              letterSpacing: 6,
              color: "#D4A373",
              textTransform: "uppercase",
            }}
          >
            Custom cake design
          </div>
          <div style={{ fontSize: 50, marginTop: 10, lineHeight: 1.1 }}>
            Namsewal Bakery
          </div>
          <div style={{ fontSize: 24, color: "#FFF8F0A0", marginTop: 6 }}>
            {`${getBranch(d.branch).city}${d.ref ? ` · Ref ${d.ref}` : ""}`}
          </div>
          <div
            style={{ display: "flex", flexDirection: "column", marginTop: 28 }}
          >
            {rows.map(([k, v]) => (
              <div
                key={k}
                style={{ display: "flex", fontSize: 25, marginTop: 10 }}
              >
                <div style={{ width: 140, color: "#D4A373" }}>{k}</div>
                <div style={{ flex: 1 }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": "public, max-age=31536000, immutable" },
    },
  );
}

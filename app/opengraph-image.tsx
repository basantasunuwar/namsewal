import { ImageResponse } from "next/og";
import { branches } from "@/data/branches";

export const alt = "Namsewal Bakery: we bake happiness";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background:
            "radial-gradient(circle at 75% 40%, #603F26 0%, #1A0F0A 60%)",
          color: "#FFF8F0",
          fontFamily: "serif",
        }}
      >
        <div
          style={{
            fontSize: 28,
            letterSpacing: 8,
            color: "#D4A373",
            textTransform: "uppercase",
          }}
        >
          {branches.map((b) => b.city).join(" · ")}
        </div>
        <div style={{ fontSize: 120, lineHeight: 1, marginTop: 20 }}>
          Namsewal Bakery
        </div>
        <div style={{ fontSize: 48, marginTop: 24, color: "#E2BD94" }}>
          We bake happiness.
        </div>
        <div style={{ fontSize: 28, marginTop: 40, opacity: 0.7 }}>
          Cakes · Pastries · Design your own cake online
        </div>
      </div>
    ),
    size,
  );
}

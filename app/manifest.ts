import type { MetadataRoute } from "next";
import { branchCities } from "@/data/branches";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Namsewal Bakery",
    short_name: "Namsewal",
    description: `Cakes, pastries and a Cake Studio from Namsewal Bakery, ${branchCities()}.`,
    start_url: "/",
    display: "standalone",
    background_color: "#1A0F0A",
    theme_color: "#1A0F0A",
    icons: [
      {
        src: "/favicons/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/favicons/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}

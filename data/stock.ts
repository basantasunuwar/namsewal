/**
 * Licensed cover photography (Pexels, free licence: https://www.pexels.com/license/).
 * Used ONLY as category covers/mood images (page headers, collection cards).
 * Product listings ("Design NN") always use Namsewal's own photos, because
 * those are the designs customers actually order.
 *
 * Files live in public/stock/<slug>.jpg (resized to max 2000px). After
 * replacing one, run `npm run images`.
 */
export type Credit = { name: string; url: string };

export const STOCK: Record<string, { src: string; credit: Credit }> = {
  "black-forest": {
    src: "/stock/black-forest.jpg",
    credit: {
      name: "Сослан",
      url: "https://www.pexels.com/photo/chocolate-cake-with-cherries-on-top-8802102/",
    },
  },
  chocolate: {
    src: "/stock/chocolate.jpg",
    credit: {
      name: "Bruno Curly",
      url: "https://www.pexels.com/photo/close-up-shot-of-a-chocolate-cake-12118046/",
    },
  },
  "red-velvet": {
    src: "/stock/red-velvet.jpg",
    credit: {
      name: "Regina Ferraz",
      url: "https://www.pexels.com/photo/close-up-shot-of-a-red-velvet-cake-6133313/",
    },
  },
  "cup-cakes": {
    src: "/stock/cup-cakes.jpg",
    credit: {
      name: "Tom Fisk",
      url: "https://www.pexels.com/photo/cupcakes-with-pink-icing-8665755/",
    },
  },
  "fruit-cake": {
    src: "/stock/fruit-cake.jpg",
    credit: {
      name: "Tamara Delfino",
      url: "https://www.pexels.com/photo/close-up-of-a-layer-cake-with-cream-and-strawberries-23369554/",
    },
  },
  pastries: {
    src: "/stock/pastries.jpg",
    credit: {
      name: "Pranjall Kumar",
      url: "https://www.pexels.com/photo/cakes-with-fruit-7381533/",
    },
  },
  vanilla: {
    src: "/stock/vanilla.jpg",
    credit: {
      name: "Yulia Oliinychenko",
      url: "https://www.pexels.com/photo/slice-of-cake-19651060/",
    },
  },
  "premium-cakes": {
    src: "/stock/premium-cakes.jpg",
    credit: {
      name: "Alexander Mass",
      url: "https://www.pexels.com/photo/elegant-four-tier-wedding-cake-with-floral-decor-37524685/",
    },
  },
};

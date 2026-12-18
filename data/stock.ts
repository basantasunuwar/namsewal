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
  // Flavour cakes on the menu board (data/prices.ts MENU_BOARD).
  mango: {
    src: "/stock/mango.jpg",
    credit: {
      name: "QUI NGUYEN",
      url: "https://www.pexels.com/photo/refreshing-cocktail-and-a-slice-of-cake-13641671/",
    },
  },
  blueberry: {
    src: "/stock/blueberry.jpg",
    credit: {
      name: "Anastasia Chaplinskaya",
      url: "https://www.pexels.com/photo/blueberry-cake-3450560/",
    },
  },
  pineapple: {
    src: "/stock/pineapple.jpg",
    credit: {
      name: "Duane Mendes",
      url: "https://www.pexels.com/photo/brown-and-white-round-cake-on-black-table-8820012/",
    },
  },
  strawberry: {
    src: "/stock/strawberry.jpg",
    credit: {
      name: "Eiliv Aceron",
      url: "https://www.pexels.com/photo/strawberry-cake-on-cake-stand-10311446/",
    },
  },
  cheesecake: {
    src: "/stock/cheesecake.jpg",
    credit: {
      name: "Suzy Hazelwood",
      url: "https://www.pexels.com/photo/cheesecake-1126359/",
    },
  },
  butterscotch: {
    src: "/stock/butterscotch.jpg",
    credit: {
      name: "Dasha",
      url: "https://www.pexels.com/photo/a-piece-of-a-layered-cake-with-caramel-17820840/",
    },
  },
};

/**
 * Extra licensed photos shown as each collection's designs (with the cover
 * above as design 1), at the owner's request (2026-12-18): stock photos
 * replace the bakery's own design photos, labelled "Photo for illustration".
 * A collection not listed here (Doll Cake) keeps the bakery's own photos.
 */
export const STOCK_DESIGNS: Record<string, { src: string; credit: Credit }[]> =
  {
    "black-forest": [
      {
        src: "/stock/designs/17274029.jpg",
        credit: {
          name: "Beyza",
          url: "https://www.pexels.com/photo/17274029/",
        },
      },
      {
        src: "/stock/designs/2147834.jpg",
        credit: {
          name: "Quang Nguyen Vinh",
          url: "https://www.pexels.com/photo/2147834/",
        },
      },
      {
        src: "/stock/designs/10620458.jpg",
        credit: {
          name: "phiraphon srithakae",
          url: "https://www.pexels.com/photo/10620458/",
        },
      },
      {
        src: "/stock/designs/15229830.jpg",
        credit: {
          name: "Max Samano",
          url: "https://www.pexels.com/photo/15229830/",
        },
      },
    ],
    chocolate: [
      {
        src: "/stock/designs/2067436.jpg",
        credit: {
          name: "Marta Dzedyshko",
          url: "https://www.pexels.com/photo/2067436/",
        },
      },
      {
        src: "/stock/designs/9410229.jpg",
        credit: {
          name: "Lucas Andrade",
          url: "https://www.pexels.com/photo/9410229/",
        },
      },
      {
        src: "/stock/designs/29538434.jpg",
        credit: {
          name: "Nano Erdozain",
          url: "https://www.pexels.com/photo/29538434/",
        },
      },
      {
        src: "/stock/designs/38897451.jpg",
        credit: {
          name: "Jahra Tasfia Reza",
          url: "https://www.pexels.com/photo/38897451/",
        },
      },
      {
        src: "/stock/designs/30873820.jpg",
        credit: {
          name: "Konstantin Klimov",
          url: "https://www.pexels.com/photo/30873820/",
        },
      },
      {
        src: "/stock/designs/11054246.jpg",
        credit: {
          name: "Feyza Tuğba",
          url: "https://www.pexels.com/photo/11054246/",
        },
      },
    ],
    vanilla: [
      {
        src: "/stock/designs/4110012.jpg",
        credit: {
          name: "Polina Tankilevitch",
          url: "https://www.pexels.com/photo/4110012/",
        },
      },
      {
        src: "/stock/designs/4110005.jpg",
        credit: {
          name: "Polina Tankilevitch",
          url: "https://www.pexels.com/photo/4110005/",
        },
      },
      {
        src: "/stock/designs/7552737.jpg",
        credit: {
          name: "Hanna Pad",
          url: "https://www.pexels.com/photo/7552737/",
        },
      },
      {
        src: "/stock/designs/30233124.jpg",
        credit: {
          name: "Bruno Mattos",
          url: "https://www.pexels.com/photo/30233124/",
        },
      },
    ],
    "white-forest": [
      {
        src: "/stock/designs/15266219.jpg",
        credit: {
          name: "Arturo EG",
          url: "https://www.pexels.com/photo/15266219/",
        },
      },
      {
        src: "/stock/designs/4110001.jpg",
        credit: {
          name: "Polina Tankilevitch",
          url: "https://www.pexels.com/photo/4110001/",
        },
      },
      {
        src: "/stock/designs/40437662.jpg",
        credit: {
          name: "Leticia dos Reis",
          url: "https://www.pexels.com/photo/40437662/",
        },
      },
      {
        src: "/stock/designs/30233153.jpg",
        credit: {
          name: "Bruno Mattos",
          url: "https://www.pexels.com/photo/30233153/",
        },
      },
    ],
    "red-velvet": [
      {
        src: "/stock/designs/6133303.jpg",
        credit: {
          name: "Regina Ferraz",
          url: "https://www.pexels.com/photo/6133303/",
        },
      },
      {
        src: "/stock/designs/6133310.jpg",
        credit: {
          name: "Regina Ferraz",
          url: "https://www.pexels.com/photo/6133310/",
        },
      },
      {
        src: "/stock/designs/30739091.jpg",
        credit: { name: "Nati", url: "https://www.pexels.com/photo/30739091/" },
      },
      {
        src: "/stock/designs/28297430.jpg",
        credit: {
          name: "Pham Ngoc Anh",
          url: "https://www.pexels.com/photo/28297430/",
        },
      },
      {
        src: "/stock/designs/30877408.jpg",
        credit: {
          name: "Israyosoy S.",
          url: "https://www.pexels.com/photo/30877408/",
        },
      },
      {
        src: "/stock/designs/18254932.jpg",
        credit: {
          name: "Karina Kungla",
          url: "https://www.pexels.com/photo/18254932/",
        },
      },
      {
        src: "/stock/designs/30739090.jpg",
        credit: { name: "Nati", url: "https://www.pexels.com/photo/30739090/" },
      },
    ],
    "fruit-cake": [
      {
        src: "/stock/designs/3913295.jpg",
        credit: {
          name: "Svetlana B",
          url: "https://www.pexels.com/photo/3913295/",
        },
      },
      {
        src: "/stock/designs/1721935.jpg",
        credit: {
          name: "Dmitry Zvolskiy",
          url: "https://www.pexels.com/photo/1721935/",
        },
      },
      {
        src: "/stock/designs/32397279.jpg",
        credit: {
          name: "Dana Garcia",
          url: "https://www.pexels.com/photo/32397279/",
        },
      },
      {
        src: "/stock/designs/35933950.jpg",
        credit: {
          name: "Стася Шварц",
          url: "https://www.pexels.com/photo/35933950/",
        },
      },
      {
        src: "/stock/designs/33038515.jpg",
        credit: {
          name: "Alexander Mass",
          url: "https://www.pexels.com/photo/33038515/",
        },
      },
      {
        src: "/stock/designs/15071187.jpg",
        credit: {
          name: "Geovane Souza",
          url: "https://www.pexels.com/photo/15071187/",
        },
      },
      {
        src: "/stock/designs/1291712.jpg",
        credit: {
          name: "Matheus Guimarães",
          url: "https://www.pexels.com/photo/1291712/",
        },
      },
    ],
    "premium-cakes": [
      {
        src: "/stock/designs/39917133.jpg",
        credit: {
          name: "Aime Padgett",
          url: "https://www.pexels.com/photo/39917133/",
        },
      },
      {
        src: "/stock/designs/29771913.jpg",
        credit: {
          name: "Zenia Diamond",
          url: "https://www.pexels.com/photo/29771913/",
        },
      },
      {
        src: "/stock/designs/40154609.jpg",
        credit: {
          name: "Uday Ahir",
          url: "https://www.pexels.com/photo/40154609/",
        },
      },
      {
        src: "/stock/designs/34596959.jpg",
        credit: {
          name: "Caleb Oquendo",
          url: "https://www.pexels.com/photo/34596959/",
        },
      },
      {
        src: "/stock/designs/28259729.jpg",
        credit: {
          name: "Ruxanda Scutelnic",
          url: "https://www.pexels.com/photo/28259729/",
        },
      },
      {
        src: "/stock/designs/16120208.jpg",
        credit: {
          name: "Matheus Bertelli",
          url: "https://www.pexels.com/photo/16120208/",
        },
      },
      {
        src: "/stock/designs/35556947.jpg",
        credit: {
          name: "Alexander Mass",
          url: "https://www.pexels.com/photo/35556947/",
        },
      },
      {
        src: "/stock/designs/8478058.jpg",
        credit: {
          name: "Los Muertos Crew",
          url: "https://www.pexels.com/photo/8478058/",
        },
      },
    ],
    "cup-cakes": [
      {
        src: "/stock/designs/20818088.jpg",
        credit: { name: "Lara", url: "https://www.pexels.com/photo/20818088/" },
      },
      {
        src: "/stock/designs/36466310.jpg",
        credit: {
          name: "Ana Belén González Hernández",
          url: "https://www.pexels.com/photo/36466310/",
        },
      },
      {
        src: "/stock/designs/19976302.jpg",
        credit: {
          name: "Karina Benfica",
          url: "https://www.pexels.com/photo/19976302/",
        },
      },
      {
        src: "/stock/designs/15896656.jpg",
        credit: {
          name: "Vikram Pataskar",
          url: "https://www.pexels.com/photo/15896656/",
        },
      },
      {
        src: "/stock/designs/853005.jpg",
        credit: {
          name: "Jess Bailey Designs",
          url: "https://www.pexels.com/photo/853005/",
        },
      },
      {
        src: "/stock/designs/20731156.jpg",
        credit: {
          name: "Gundula Vogel",
          url: "https://www.pexels.com/photo/20731156/",
        },
      },
    ],
    pastries: [
      {
        src: "/stock/designs/11745446.jpg",
        credit: {
          name: "Alex Kad",
          url: "https://www.pexels.com/photo/11745446/",
        },
      },
      {
        src: "/stock/designs/998238.jpg",
        credit: {
          name: "Abby Chung",
          url: "https://www.pexels.com/photo/998238/",
        },
      },
      {
        src: "/stock/designs/9009965.jpg",
        credit: {
          name: "solod_sha Content creator",
          url: "https://www.pexels.com/photo/9009965/",
        },
      },
      {
        src: "/stock/designs/10414167.jpg",
        credit: {
          name: "Anna Belousova",
          url: "https://www.pexels.com/photo/10414167/",
        },
      },
    ],
  };

import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";
import Header from "@/components/ui/Header";
import Footer from "@/components/ui/Footer";
import Providers from "@/components/providers/Providers";
import { branches, SOCIAL } from "@/data/branches";
import { PRICE_LIST } from "@/data/prices";

// "NRS 30 – 2,200": lowest to highest price on the list, either branch.
const ALL_PRICES = Object.values(PRICE_LIST).flatMap((l) =>
  [l, ...Object.values(l.designs ?? {})].flatMap((p) =>
    [p.itahari, p.kathmandu].filter((n): n is number => n !== undefined),
  ),
);
const PRICE_RANGE = `NRS ${Math.min(...ALL_PRICES)} – ${Math.max(...ALL_PRICES).toLocaleString("en-IN")}`;

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  axes: ["SOFT", "WONK", "opsz"],
  display: "swap",
});
const sans = DM_Sans({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-sans",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "Namsewal Bakery · Cakes, pastries & custom cakes in Itahari and Kathmandu",
    template: "%s · Namsewal Bakery",
  },
  description:
    "Namsewal is a warm greeting in our mother tongue, and every cake we bake is one. Freshly baked Black Forest, chocolate, red velvet and designer cakes, cupcakes and pastries. Design your own cake online and order from our Itahari and Kathmandu branches.",
  keywords: [
    "bakery Itahari",
    "cake Itahari",
    "bakery Kathmandu",
    "custom cake Nepal",
    "Black Forest cake",
    "Namsewal Bakery",
  ],
  openGraph: {
    type: "website",
    siteName: "Namsewal Bakery",
    locale: "en_NP",
  },
  // Icons come from app/favicon.ico, app/icon.png and app/apple-icon.png
  // (file conventions override metadata.icons); the manifest is app/manifest.ts.
};

export const viewport: Viewport = {
  themeColor: "#1A0F0A",
};

const jsonLd = branches.map((b) => ({
  "@context": "https://schema.org",
  "@type": "Bakery",
  name: b.name,
  image: `${SITE_URL}/assets/logo.jpg`,
  url: `${SITE_URL}/branches`,
  telephone: b.phones[0],
  email: b.email,
  address: {
    "@type": "PostalAddress",
    ...(b.address && { streetAddress: b.address }),
    addressLocality: b.city,
    addressCountry: "NP",
  },
  geo: b.geo && {
    "@type": "GeoCoordinates",
    latitude: b.geo.lat,
    longitude: b.geo.lng,
  },
  ...(b.hours && {
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: b.hours.open,
      closes: b.hours.close,
    },
  }),
  priceRange: PRICE_RANGE,
  servesCuisine: "Bakery",
  sameAs: [SOCIAL.facebook, SOCIAL.instagram],
}));

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Providers>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}

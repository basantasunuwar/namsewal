// Branch details. Fields marked TODO need confirmation from the bakery owner
// (see docs/REDESIGN_PROMPT.md §13). Leave a field undefined rather than
// guessing: the UI hides anything that is missing.

export type BranchId = "itahari" | "kathmandu";

export type Hours = { open: string; close: string }; // 24h "HH:MM", Nepal time

export type Branch = {
  id: BranchId;
  name: string;
  city: string;
  /** Street address. Undefined = not yet provided (the map link still works). */
  address?: string;
  /** Display format; the first is the main number. */
  phones: string[];
  /** International format without "+", for wa.me links. */
  whatsapp?: string;
  email?: string;
  /** Same hours every day. Undefined = not yet confirmed. */
  hours?: Hours;
  delivery: boolean;
  mapEmbedUrl?: string;
  /** Link that opens the place in Google Maps. */
  mapUrl?: string;
  directionsUrl?: string;
  geo?: { lat: number; lng: number };
  /**
   * Google Places ID, used to load live Google ratings/reviews. Optional:
   * when missing, lib/reviews.ts finds the place by name near `geo`.
   */
  googlePlaceId?: string;
  image: string;
};

const EMAIL = "namsewalbakery@gmail.com";
const DAILY: Hours = { open: "07:00", close: "20:00" };

export const branches: Branch[] = [
  {
    id: "itahari",
    name: "Namsewal Bakery, Itahari",
    city: "Itahari",
    address:
      "Itahari-5, Dharatoll (on the way to Jyoti School), Itahari, Nepal 56707",
    phones: ["+977 985-2060354", "+977 981-4306104"],
    // TODO(owner): confirm 981-4306104 is the WhatsApp number.
    whatsapp: "9779814306104",
    email: EMAIL,
    hours: DAILY,
    delivery: true,
    mapEmbedUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3650.560216965123!2d87.2625685!3d26.6700455!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39ef6d448e0dde09%3A0xa42751c3b8eb1a24!2sNamsewal%20Bakery!5e0!3m2!1sen!2sin!4v1693688480990!5m2!1sen!2sin",
    mapUrl: "https://maps.app.goo.gl/XxoEAyMBKMhN4n5k8",
    directionsUrl:
      "https://www.google.com/maps/dir/?api=1&destination=26.6700455,87.2651434",
    geo: { lat: 26.6700455, lng: 87.2651434 },
    image: "/category/pestries/pastries.jpg",
  },
  {
    id: "kathmandu",
    name: "Namsewal Bakery, Kathmandu",
    city: "Kathmandu",
    // TODO(owner): street address (location below is from the owner's Google Maps pin).
    phones: ["+977 970-0004061", "+977 981-4306104"],
    whatsapp: "9779814306104",
    email: EMAIL,
    hours: DAILY,
    delivery: true,
    mapEmbedUrl:
      "https://maps.google.com/maps?q=27.6941149,85.3668444&z=16&output=embed",
    mapUrl: "https://maps.app.goo.gl/bHecpcyA9JkTR8Ls9",
    directionsUrl:
      "https://www.google.com/maps/dir/?api=1&destination=27.6941149,85.3668444",
    geo: { lat: 27.6941149, lng: 85.3668444 },
    image: "/category/chocolate/18.jpeg",
  },
];

/** tel: link target for a display-format number. */
export const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, "")}`;

export const getBranch = (id: BranchId) =>
  branches.find((b) => b.id === id) ?? branches[0];

export const SOCIAL = {
  facebook: "https://www.facebook.com/namsewalbakery",
  instagram: "https://www.instagram.com/namsewalbakery/",
  messenger: "https://m.me/namsewalbakery",
};

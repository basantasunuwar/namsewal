// Branch details. Fields marked TODO need confirmation from the bakery owner
// (see docs/REDESIGN_PROMPT.md §13). Leave a field undefined rather than
// guessing: the UI hides anything that is missing.

export type BranchId = "itahari" | "kathmandu";

export type Hours = { open: string; close: string }; // 24h "HH:MM", Nepal time

export type Branch = {
  id: BranchId;
  name: string;
  city: string;
  address?: string;
  phone?: string;
  /** International format without "+", for wa.me links. */
  whatsapp?: string;
  email?: string;
  /** Same hours every day. Undefined = not yet confirmed. */
  hours?: Hours;
  mapEmbedUrl?: string;
  directionsUrl?: string;
  geo?: { lat: number; lng: number };
  image: string;
  comingSoon?: boolean;
};

export const branches: Branch[] = [
  {
    id: "itahari",
    name: "Namsewal Bakery, Itahari",
    city: "Itahari",
    address:
      "Itahari-5, Dharatoll (on the way to Jyoti School), Itahari, Nepal 56707",
    phone: "+977 981-4306104",
    // TODO: confirm this mobile number is on WhatsApp.
    whatsapp: "9779814306104",
    email: "namsewal.bakery11@gmail.com",
    // TODO: hours: { open: "07:00", close: "20:00" },
    mapEmbedUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3650.560216965123!2d87.2625685!3d26.6700455!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39ef6d448e0dde09%3A0xa42751c3b8eb1a24!2sNamsewal%20Bakery!5e0!3m2!1sen!2sin!4v1693688480990!5m2!1sen!2sin",
    directionsUrl:
      "https://www.google.com/maps/dir/?api=1&destination=26.6700455,87.2625685",
    geo: { lat: 26.6700455, lng: 87.2625685 },
    image: "/category/pestries/pastries.jpg",
  },
  {
    id: "kathmandu",
    name: "Namsewal Bakery, Kathmandu",
    city: "Kathmandu",
    // TODO: address, phone, whatsapp, email, hours, map and geo for Kathmandu.
    image: "/category/chocolate/18.jpeg",
    comingSoon: true,
  },
];

export const getBranch = (id: BranchId) =>
  branches.find((b) => b.id === id) ?? branches[0];

export const SOCIAL = {
  facebook: "https://www.facebook.com/namsewalbakery",
  instagram: "https://www.instagram.com/namsewalbakery/",
  messenger: "https://m.me/namsewalbakery",
};

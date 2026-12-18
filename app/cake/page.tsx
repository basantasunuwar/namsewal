import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getBranch } from "@/data/branches";
import { decodeDesign } from "@/lib/design";
import CakeDesignView from "@/components/order/CakeDesignView";

type Props = { searchParams: { d?: string } };

/**
 * A shared cake design (the link in a Cake Studio order message). The link
 * carries the whole design; its preview picture is /cake/image.
 */
export function generateMetadata({ searchParams }: Props): Metadata {
  const d = decodeDesign(searchParams.d);
  if (!d) return { title: "Cake design", robots: { index: false } };
  const title = `Cake design${d.ref ? ` ${d.ref}` : ""} · Namsewal Bakery ${getBranch(d.branch).city}`;
  // Absolute, from the domain the link was opened on, so the chat preview
  // works on any host even before NEXT_PUBLIC_SITE_URL is set.
  const h = headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  const origin = host ? `${proto}://${host}` : "";
  const image = `${origin}/cake/image?d=${searchParams.d}`;
  return {
    title,
    description: "A custom cake designed in the Namsewal Bakery Cake Studio.",
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description: "Custom cake design: tap to see it.",
      images: [
        { url: image, width: 1200, height: 630, alt: "The cake design" },
      ],
    },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

export default function CakePage({ searchParams }: Props) {
  const d = decodeDesign(searchParams.d);
  if (!d) notFound();
  return <CakeDesignView design={d} />;
}

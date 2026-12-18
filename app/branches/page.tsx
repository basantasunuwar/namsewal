import type { Metadata } from "next";
import {
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandMessenger,
} from "@tabler/icons-react";
import BranchCard from "@/components/branches/BranchCard";
import GoogleReviews from "@/components/reviews/GoogleReviews";
import PageHero from "@/components/ui/PageHero";
import { FadeIn } from "@/components/ui/motion";
import { branches, SOCIAL } from "@/data/branches";

export const metadata: Metadata = {
  title: "Branches & contact",
  description:
    "Visit Namsewal Bakery in Itahari (Dharatoll, Itahari-5) and Kathmandu. Directions, phone, email and ordering.",
};

export default function BranchesPage() {
  return (
    <>
      <PageHero
        eyebrow="Branches & contact"
        title="Come for the cake. Stay for the smell."
        intro="Two branches, the same recipes. Call ahead for custom cakes, or send us your Cake Studio design."
      />
      <section className="container-x grid gap-6 pb-20 lg:grid-cols-2">
        {branches.map((b, i) => (
          <BranchCard key={b.id} branch={b} index={i} showMap />
        ))}
      </section>
      <GoogleReviews className="border-t border-cream-50/10" />
      <section className="border-t border-cream-50/10 bg-cocoa-950 py-24">
        <FadeIn className="container-x flex flex-col items-center gap-8 text-center">
          <p className="eyebrow">Prefer to message?</p>
          <h2 className="max-w-2xl font-display text-fluid-lg">
            We reply fastest on Messenger and WhatsApp.
          </h2>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href={SOCIAL.messenger}
              target="_blank"
              rel="noreferrer"
              className="btn-primary"
            >
              <IconBrandMessenger size={18} /> Messenger
            </a>
            <a
              href={SOCIAL.facebook}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost"
            >
              <IconBrandFacebook size={18} /> Facebook
            </a>
            <a
              href={SOCIAL.instagram}
              target="_blank"
              rel="noreferrer"
              className="btn-ghost"
            >
              <IconBrandInstagram size={18} /> Instagram
            </a>
          </div>
        </FadeIn>
      </section>
    </>
  );
}

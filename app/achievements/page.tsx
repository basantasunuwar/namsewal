import type { Metadata } from "next";
import TrophyCabinet from "@/components/achievements/TrophyCabinet";
import PageHero from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Achievements",
  description:
    "Unlock badges as you explore Namsewal Bakery: scroll the bake, visit collections and design cakes in the Cake Studio.",
};

export default function AchievementsPage() {
  return (
    <>
      <PageHero
        eyebrow="The display case"
        title="Your baking badges, fresh from the oven."
        intro="Explore the site, design cakes and find our branches to unlock them all. Progress is saved on this device."
      />
      <TrophyCabinet />
    </>
  );
}

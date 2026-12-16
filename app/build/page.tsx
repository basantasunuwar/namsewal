import type { Metadata } from "next";
import { Suspense } from "react";
import CakeStudio from "@/components/studio/CakeStudio";

export const metadata: Metadata = {
  title: "Cake Studio: design your own cake",
  description:
    "Design your own cake in 3D: choose the shape, size, sponge, filling, frosting, toppings and message, see the price live, and send the order to Namsewal Bakery.",
};

export default function BuildPage() {
  return (
    <Suspense>
      <CakeStudio />
    </Suspense>
  );
}

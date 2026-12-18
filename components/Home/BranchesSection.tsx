import Link from "next/link";
import { branches } from "@/data/branches";
import BranchCard from "../branches/BranchCard";
import { RevealText } from "../ui/motion";

export default function BranchesSection() {
  return (
    <section
      className="bg-cocoa-950 py-28 sm:py-36"
      aria-labelledby="branches-title"
    >
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Come home to Namsewal</p>
            <RevealText
              text="Two kitchens, one recipe for happiness."
              className="mt-4 max-w-2xl font-display text-fluid-xl"
            />
            <p className="mt-5 max-w-xl text-cream-50/65">
              The ovens are warm and the door is open. Peek through the window,
              find your way in, or ring the bell on the sign.
            </p>
            <span id="branches-title" className="sr-only">
              Our branches
            </span>
          </div>
          <Link href="/branches" className="btn-ghost shrink-0">
            All branch details
          </Link>
        </div>
        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {branches.map((b, i) => (
            <BranchCard key={b.id} branch={b} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

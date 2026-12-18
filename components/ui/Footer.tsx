import Image from "next/image";
import Link from "next/link";
import PrintedMenu from "../product/PrintedMenu";
import {
  IconBrandFacebook,
  IconBrandInstagram,
  IconMail,
  IconPhone,
} from "@tabler/icons-react";
import { branches, everyBranch, SOCIAL, telHref } from "@/data/branches";
import { formatHours } from "@/lib/time";
import { catalog } from "@/data/catalog";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-cream-50/10 bg-cocoa-950 pt-20">
      <div className="container-x grid gap-12 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Image
            src="/brand/namsewal-logo.jpg"
            alt="Namsewal Bakery, since 2015"
            width={112}
            height={112}
            className="size-28 rounded-3xl ring-1 ring-cream-50/10"
          />
          <p className="font-display text-3xl">
            Where every bite feels like home.
          </p>
          <div className="flex gap-3">
            <a
              href={SOCIAL.facebook}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="grid size-11 place-items-center rounded-full border border-cream-50/20 transition-colors hover:bg-cream-50 hover:text-cocoa-950"
            >
              <IconBrandFacebook size={20} />
            </a>
            <a
              href={SOCIAL.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="grid size-11 place-items-center rounded-full border border-cream-50/20 transition-colors hover:bg-cream-50 hover:text-cocoa-950"
            >
              <IconBrandInstagram size={20} />
            </a>
          </div>
        </div>

        <nav aria-label="Cakes">
          <p className="eyebrow mb-4">Our cakes</p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-cream-50/70">
            {catalog.map((c) => (
              <li key={c.slug}>
                <Link href={`/${c.slug}`} className="hover:text-cream-50">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Explore">
          <p className="eyebrow mb-4">Explore</p>
          <ul className="space-y-2 text-sm text-cream-50/70">
            <li>
              <Link href="/menu" className="hover:text-cream-50">
                Full menu
              </Link>
            </li>
            <li>
              <Link href="/build" className="hover:text-cream-50">
                Cake Studio
              </Link>
            </li>
            <li>
              <Link href="/branches" className="hover:text-cream-50">
                Branches & contact
              </Link>
            </li>
            <li>
              <Link href="/achievements" className="hover:text-cream-50">
                Achievements
              </Link>
            </li>
            <li>
              <a
                href="/assets/menu.jpg"
                download
                className="hover:text-cream-50"
              >
                Printable menu
              </a>
            </li>
          </ul>
        </nav>

        <div>
          <p className="eyebrow mb-4">Visit us</p>
          <ul className="space-y-5 text-sm text-cream-50/70">
            {branches.map((b) => (
              <li key={b.id}>
                <p className="font-semibold text-cream-50">{b.city}</p>
                {b.address && <p>{b.address}</p>}
                {b.phones.map((p) => (
                  <a
                    key={p}
                    href={telHref(p)}
                    className="mt-1 flex items-center gap-2 hover:text-cream-50"
                  >
                    <IconPhone size={14} /> {p}
                  </a>
                ))}
              </li>
            ))}
          </ul>
          <div className="mt-5 space-y-1 text-sm text-cream-50/70">
            {branches[0].hours && (
              <p>Open every day, {formatHours(branches[0].hours)}</p>
            )}
            <p>Home delivery from {everyBranch()}</p>
            {branches
              .filter((b) => b.menuImage)
              .map((b) => (
                <PrintedMenu
                  key={b.id}
                  src={b.menuImage!}
                  title={`${b.city} menu`}
                  variant="link"
                />
              ))}
            {branches[0].email && (
              <a
                href={`mailto:${branches[0].email}`}
                className="flex items-center gap-2 hover:text-cream-50"
              >
                <IconMail size={14} /> {branches[0].email}
              </a>
            )}
          </div>
        </div>
      </div>

      <div
        aria-hidden
        className="pointer-events-none mt-16 select-none whitespace-nowrap text-center font-display leading-[0.75] tracking-tighter text-cream-50/[0.06]"
        style={{ fontSize: "min(21vw, 22rem)" }}
      >
        Namsewal
      </div>
      <div className="container-x flex flex-col items-center justify-between gap-2 border-t border-cream-50/10 py-6 text-xs text-cream-50/50 sm:flex-row">
        <p>
          © {new Date().getFullYear()} Namsewal Bakery. All rights reserved.
          Cake photos are for illustration, from{" "}
          <a
            href="https://www.pexels.com"
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-2 hover:text-cream-50 hover:underline"
          >
            Pexels
          </a>
          .
        </p>
        <p>Namsewal. Thank you for visiting, come back soon.</p>
      </div>
    </footer>
  );
}

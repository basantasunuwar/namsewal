import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { IconArrowRight, IconSparkles } from "@tabler/icons-react";
import { SliceReveal } from "@/components/Home/ChapterDecorate";
import {
  BranchToggle,
  FromPrice,
  Price,
} from "@/components/product/BranchPrice";
import CategoryVisit from "@/components/product/CategoryVisit";
import ProductGrid from "@/components/product/ProductGrid";
import StudioPromo from "@/components/studio/StudioPromo";
import PageHero from "@/components/ui/PageHero";
import { FadeIn, TiltCard } from "@/components/ui/motion";
import { catalog, CUSTOMIZATION_FEE, getCategory } from "@/data/catalog";

type Props = { params: { slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return catalog.map((c) => ({ slug: c.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const c = getCategory(params.slug);
  if (!c) return {};
  return {
    title: `${c.name} cakes`,
    description: c.short,
    openGraph: {
      title: `${c.name} · Namsewal Bakery`,
      description: c.short,
      images: [{ url: c.hero.src, width: c.hero.w, height: c.hero.h }],
    },
  };
}

export default function CategoryPage({ params }: Props) {
  const c = getCategory(params.slug);
  if (!c) notFound();

  const i = catalog.findIndex((x) => x.slug === c.slug);
  const pairs = [1, 2, 3].map((k) => catalog[(i + k) % catalog.length]);
  const unit = c.unit === "per_lb" ? "per lb" : "per piece";

  return (
    <>
      <CategoryVisit slug={c.slug} />
      <PageHero
        eyebrow={`Collection · ${c.products.length} designs`}
        title={c.name}
        intro={c.short}
        image={c.hero}
        credit={c.credit}
      >
        <div className="flex flex-wrap items-center gap-4">
          <p className="rounded-full border border-cream-50/20 bg-cocoa-950/50 px-5 py-3 backdrop-blur">
            <FromPrice
              prices={c.prices}
              unit={unit}
              priceClassName="font-display text-2xl text-caramel-300"
            />
          </p>
          <BranchToggle className="rounded-full bg-cocoa-950/50 py-1 pl-4 pr-1 backdrop-blur" />
          <Link href={`/build?sponge=${c.sponge}`} className="btn-primary">
            <IconSparkles size={18} /> Make one like this
          </Link>
        </div>
      </PageHero>

      <section className="container-x grid gap-10 py-20 lg:grid-cols-[1fr_1.4fr]">
        <FadeIn>
          <p className="eyebrow">About this cake</p>
          <h2 className="mt-3 font-display text-fluid-lg">
            Why people love our {c.name}
          </h2>
        </FadeIn>
        <FadeIn delay={0.1}>
          <p className="text-lg leading-relaxed text-cream-50/75">
            {c.description}
          </p>
          <dl className="mt-8 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
            <div className="rounded-2xl border border-cream-50/10 p-4">
              <dt className="text-cream-50/50">Price</dt>
              <dd className="mt-1 font-display text-2xl">
                <Price
                  prices={c.prices}
                  missingClassName="font-sans text-base text-cream-50/70"
                />
              </dd>
            </div>
            <div className="rounded-2xl border border-cream-50/10 p-4">
              <dt className="text-cream-50/50">Sold</dt>
              <dd className="mt-1 font-display text-2xl capitalize">{unit}</dd>
            </div>
            {c.unit === "per_lb" && (
              <div className="rounded-2xl border border-cream-50/10 p-4">
                <dt className="text-cream-50/50">Customisation</dt>
                <dd className="mt-1 font-display text-2xl">
                  +<Price prices={CUSTOMIZATION_FEE} />
                </dd>
              </div>
            )}
          </dl>
        </FadeIn>
      </section>

      {c.layers.length > 0 && (
        <section className="container-x py-16">
          <SliceReveal
            category={{
              name: c.name,
              slug: c.slug,
              hero: c.hero,
              layers: c.layers,
            }}
          />
        </section>
      )}

      <section className="container-x py-20" aria-labelledby="designs">
        <div className="mb-10 flex items-end justify-between gap-4">
          <h2 id="designs" className="font-display text-fluid-lg">
            All {c.name} designs
          </h2>
          <p className="text-sm text-cream-50/50">Tap a cake to see it big</p>
        </div>
        <ProductGrid
          products={c.products.map((p) => ({ ...p, sponge: c.sponge }))}
        />
      </section>

      <StudioPromo sponge={c.sponge} />

      <section
        className="border-t border-cream-50/10 bg-cocoa-950 py-24"
        aria-labelledby="pairs"
      >
        <div className="container-x">
          <h2 id="pairs" className="font-display text-fluid-lg">
            Pairs well with
          </h2>
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {pairs.map((p) => (
              <li key={p.slug}>
                <Link href={`/${p.slug}`} className="block">
                  <TiltCard className="overflow-hidden rounded-3xl">
                    <div className="relative aspect-[4/3]">
                      <Image
                        src={p.hero.src}
                        alt={p.hero.alt}
                        fill
                        sizes="(min-width:768px) 33vw, 100vw"
                        placeholder={p.hero.blur ? "blur" : "empty"}
                        blurDataURL={p.hero.blur}
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-cocoa-950/90 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6">
                        <div>
                          <p className="font-display text-2xl">{p.name}</p>
                          <p className="text-sm text-cream-50/60">
                            <FromPrice prices={p.prices} unitClassName="" />
                          </p>
                        </div>
                        <IconArrowRight className="transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </TiltCard>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

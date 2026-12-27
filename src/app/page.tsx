import Link from "next/link";
import Image from "next/image";
import { ArrowDownRight, ArrowUpRight, MoveUpRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/types/database";
import { ProductCard } from "@/components/ProductCard";
import { CampaignImage } from "@/components/CampaignImage";

export const revalidate = 60;

const collections = [
  {
    number: "01",
    name: "Everyday Uniform",
    note: "Essential pieces. Elevated proportions.",
    image:
      "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1000&q=85",
    href: "/shop",
  },
  {
    number: "02",
    name: "Outerwear",
    note: "Built for changing conditions.",
    image:
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1000&q=85",
    href: "/shop?category=outerwear",
  },
  {
    number: "03",
    name: "Custom Atelier",
    note: "Your idea. Made into something real.",
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1000&q=85",
    href: "/custom-order",
  },
];

export default async function HomePage() {
  const supabase = await createClient();
  const { data: featured } = await supabase
    .from("products")
    .select("*, categories(*)")
    .eq("is_active", true)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(4);

  const products = (featured ?? []) as Product[];

  return (
    <div className="overflow-hidden">
      <section className="voltex-hero relative isolate flex min-h-[680px] items-end border-b border-white/10 sm:min-h-[760px]">
        <div className="absolute inset-0 -z-20 bg-[#090909]" />
        <div className="absolute inset-0 -z-10 opacity-65">
          <CampaignImage src="https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=2200&q=90" alt="VOLTEX dark streetwear campaign" sizes="100vw" priority className="object-cover object-center" />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/55 to-black/10" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#080808] via-transparent to-black/20" />

        <div className="mx-auto w-full max-w-7xl px-5 pb-20 pt-36 sm:px-8 sm:pb-28 lg:px-10">
          <div className="max-w-3xl">
            <div className="mb-8 flex items-center gap-4">
              <Image src="/voltex-logo.webp" alt="VOLTEX emblem" width={92} height={64} priority unoptimized className="h-14 w-20 object-cover" />
              <span className="h-8 w-px bg-white/20" />
              <span className="h-px w-9 bg-white" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.38em] text-zinc-200">
                Independent clothing label · Est. VOLTEX
              </p>
            </div>
            <h1 className="max-w-4xl text-5xl font-black uppercase leading-[0.91] tracking-[-0.065em] text-white sm:text-7xl lg:text-[100px]">
              Built to
              <br />
              <span className="text-zinc-400">stand out.</span>
            </h1>
            <p className="mt-7 max-w-md text-sm leading-7 text-zinc-300 sm:text-base">
              A different perspective on everyday streetwear. Considered
              silhouettes, confident details and pieces made to move with you.
            </p>
            <div className="mt-9 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <Link
                href="/shop"
                className="voltex-hero-primary group relative inline-flex min-h-14 w-full items-center justify-center gap-7 overflow-hidden rounded-full bg-white px-7 text-[10px] font-bold uppercase tracking-[0.2em] text-black shadow-[0_8px_30px_rgba(0,0,0,.18)] transition-all duration-300 ease-out hover:scale-[1.03] hover:bg-zinc-100 active:scale-[0.98] sm:w-auto"
              >
                <span className="relative z-10">Explore the collection</span>
                <MoveUpRight className="relative z-10 h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:-translate-y-1" />
                <span aria-hidden="true" className="voltex-button-shine pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-[22deg] bg-gradient-to-r from-transparent via-white/80 to-transparent opacity-0" />
              </Link>
              <Link
                href="/custom-order"
                className="voltex-hero-secondary group relative isolate inline-flex min-h-14 w-full items-center justify-center overflow-hidden rounded-full border border-white/25 bg-black/25 px-7 text-[10px] font-bold uppercase tracking-[0.2em] text-white/95 backdrop-blur-md transition-all duration-300 ease-out hover:scale-[1.03] hover:border-white/70 hover:bg-white/[0.08] hover:shadow-[0_0_24px_rgba(255,255,255,.10)] active:scale-[0.98] sm:w-auto"
              >
                <span className="relative z-10">Create your own</span>
              </Link>
              <Link
                href="/lookbook"
                className="voltex-hero-tertiary group inline-flex min-h-12 items-center justify-center self-center px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/85 transition-colors duration-300 ease-out hover:text-white sm:ml-2 sm:self-auto"
              >
                <span className="voltex-link-underline">View lookbook</span>
              </Link>
            </div>
          </div>
          <div className="mt-20 flex items-center justify-between border-t border-white/20 pt-5">
            <p className="text-[9px] uppercase tracking-[0.3em] text-zinc-400">
              VOLTEX — New perspective
            </p>
            <a
              href="#collections"
              className="inline-flex items-center gap-2 text-[9px] uppercase tracking-[0.25em] text-zinc-300 transition hover:text-white"
            >
              Discover more <ArrowDownRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
        <div className="pointer-events-none absolute right-8 top-28 hidden select-none text-[10px] font-semibold uppercase tracking-[0.4em] text-white/60 [writing-mode:vertical-rl] lg:block">
          Different by design
        </div>
      </section>

      <section id="collections" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:px-10">
        <div className="mb-10 flex flex-col justify-between gap-5 sm:mb-14 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">Find your uniform</p>
            <h2 className="section-heading mt-3">The collections</h2>
          </div>
          <p className="max-w-xs text-sm leading-6 text-zinc-400">
            Designed to work together. Made to make a statement on their own.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {collections.map((collection) => (
            <Link
              href={collection.href}
              key={collection.number}
              className="collection-tile group relative min-h-[420px] overflow-hidden bg-zinc-900 sm:min-h-[500px]"
            >
              <CampaignImage src={collection.image} alt={collection.name} sizes="(max-width: 768px) 100vw, 33vw" className="object-cover opacity-75 transition duration-700 group-hover:scale-105 group-hover:opacity-90" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-black/10" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
                <div className="mb-4 flex items-center justify-between border-b border-white/30 pb-3">
                  <span className="text-[10px] tracking-[0.25em] text-zinc-300">{collection.number} / 03</span>
                  <ArrowUpRight className="h-4 w-4 text-white transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </div>
                <h3 className="text-2xl font-bold uppercase tracking-[-0.04em] text-white">{collection.name}</h3>
                <p className="mt-2 text-xs text-zinc-300">{collection.note}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#101010]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Selected for you</p>
              <h2 className="section-heading mt-3">Latest pieces</h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-zinc-400">
                The pieces setting the tone right now.
              </p>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.22em] text-white transition hover:text-zinc-400"
            >
              View all products <MoveUpRight className="h-4 w-4" />
            </Link>
          </div>

          {products.length > 0 ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-10 border border-white/10 bg-black/20 px-6 py-14 text-center">
              <p className="text-xs uppercase tracking-[0.25em] text-zinc-300">
                The next drop is being prepared
              </p>
              <p className="mt-2 text-sm text-zinc-500">
                Check back soon for the latest VOLTEX pieces.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_50%,#292929_0%,#111111_35%,#080808_75%)]" />
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 py-20 sm:px-8 sm:py-28 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div className="max-w-2xl">
            <p className="eyebrow">Made different. Made yours.</p>
            <h2 className="mt-4 text-4xl font-black uppercase leading-[0.95] tracking-[-0.06em] text-white sm:text-6xl">
              Your vision.
              <br />
              <span className="text-zinc-500">Our craft.</span>
            </h2>
            <p className="mt-6 max-w-lg text-sm leading-7 text-zinc-400">
              Bring an idea, a reference or a concept. Start a custom request
              and work toward a piece that feels like yours.
            </p>
          </div>
          <Link
            href="/custom-order"
            className="group inline-flex min-h-14 shrink-0 items-center justify-between gap-12 border border-white/50 px-6 text-[10px] font-bold uppercase tracking-[0.22em] text-white transition hover:bg-white hover:text-black"
          >
            Enter the custom atelier
            <MoveUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
          </Link>
        </div>
      </section>

      <section className="border-t border-white/10 bg-white py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-5 text-center text-[9px] font-bold uppercase tracking-[0.24em] text-black/70 sm:justify-between sm:px-8 lg:px-10">
          <span>Designed with intention</span>
          <span>Everyday essentials</span>
          <span>Made to be different</span>
        </div>
      </section>
    </div>
  );
}

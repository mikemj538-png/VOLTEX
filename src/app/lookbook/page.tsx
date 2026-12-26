import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, MoveUpRight } from "lucide-react";

const stories = [
  {
    number: "01",
    title: "The daily uniform",
    copy: "Quiet essentials. Strong silhouettes. Built for everyday rotation.",
    image: "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1800&q=90",
    className: "md:col-span-7",
  },
  {
    number: "02",
    title: "After hours",
    copy: "Layered textures and darker tones for the city after dark.",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1400&q=90",
    className: "md:col-span-5",
  },
  {
    number: "03",
    title: "Outerwear study",
    copy: "Considered construction. A sharper point of view.",
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1800&q=90",
    className: "md:col-span-5",
  },
  {
    number: "04",
    title: "Made your way",
    copy: "Personal references become one-of-one concepts.",
    image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1800&q=90",
    className: "md:col-span-7",
  },
];

export default function LookbookPage() {
  return (
    <main className="overflow-hidden">
      <section className="relative isolate flex min-h-[520px] items-end border-b border-white/10 bg-[#090909] sm:min-h-[650px]">
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(0,0,0,.88),rgba(0,0,0,.25)),linear-gradient(0deg,#080808,transparent_55%)]" />
        <div className="absolute inset-0 -z-20">
          <Image
            src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=2200&q=90"
            alt="VOLTEX editorial fashion campaign"
            fill
            priority
            unoptimized
            className="object-cover object-center opacity-65"
          />
        </div>
        <div className="mx-auto w-full max-w-7xl px-5 pb-16 pt-32 sm:px-8 sm:pb-24 lg:px-10">
          <div className="mb-7 flex items-center gap-3">
            <span className="h-px w-9 bg-white" />
            <p className="eyebrow text-zinc-200">VOLTEX visual journal · 001</p>
          </div>
          <h1 className="max-w-4xl text-6xl font-black uppercase leading-[.86] tracking-[-.075em] text-white sm:text-8xl lg:text-[112px]">
            A point
            <br />
            <span className="text-zinc-500">of view.</span>
          </h1>
          <p className="mt-7 max-w-md text-sm leading-7 text-zinc-300">
            An evolving visual journal of silhouettes, details and the energy behind VOLTEX.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24 lg:px-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow">Visual stories · 2026</p>
            <h2 className="section-heading mt-3">The lookbook</h2>
          </div>
          <p className="max-w-xs text-sm leading-6 text-zinc-500">
            Styling references and campaign imagery. Explore the mood, then find your own uniform.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-12">
          {stories.map((story) => (
            <article key={story.number} className={`group ${story.className}`}>
              <div className="relative aspect-[4/5] overflow-hidden bg-[#151515] sm:aspect-[5/4]">
                <Image
                  src={story.image}
                  alt={story.title}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 60vw"
                  className="object-cover transition duration-700 group-hover:scale-[1.035]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/10" />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <div className="mb-4 flex items-center justify-between border-b border-white/30 pb-3">
                    <span className="text-[10px] uppercase tracking-[.25em] text-zinc-300">{story.number} / 04</span>
                    <ArrowUpRight className="h-4 w-4 text-white transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </div>
                  <h3 className="text-2xl font-bold uppercase tracking-[-.04em] text-white sm:text-3xl">{story.title}</h3>
                  <p className="mt-2 max-w-sm text-xs leading-5 text-zinc-300">{story.copy}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#111]">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-16 sm:px-8 sm:py-20 lg:flex-row lg:items-center lg:justify-between lg:px-10">
          <div>
            <p className="eyebrow">Find your next piece</p>
            <h2 className="mt-3 text-4xl font-black uppercase tracking-[-.06em] text-white sm:text-6xl">Wear the point of view.</h2>
          </div>
          <Link href="/shop" className="inline-flex min-h-12 items-center justify-between gap-10 bg-white px-6 text-[10px] font-bold uppercase tracking-[.2em] text-black transition hover:bg-zinc-300">
            Explore the collection <MoveUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}

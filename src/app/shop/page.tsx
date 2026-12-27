import Link from "next/link";
import { Search, SlidersHorizontal, ArrowUpRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Category, Product } from "@/types/database";
import { ProductCard } from "@/components/ProductCard";

export const revalidate = 30;

interface ShopPageProps {
  searchParams: Promise<{ q?: string; category?: string; sort?: string; inStock?: string; size?: string; minPrice?: string; maxPrice?: string }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const categorySlug = (params.category ?? "").trim();
  const sort = params.sort ?? "newest";
  const inStockOnly = params.inStock === "true";
  const size = (params.size ?? "").trim();
  const minPrice = params.minPrice ? Number(params.minPrice) : null;
  const maxPrice = params.maxPrice ? Number(params.maxPrice) : null;
  const supabase = await createClient();

  const { data: categoriesData } = await supabase.from("categories").select("*").order("name", { ascending: true });
  const categories = (categoriesData ?? []) as Category[];

  let query = supabase.from("products").select("*, categories!inner(*)").eq("is_active", true);
  if (categorySlug) query = query.eq("categories.slug", categorySlug);
  if (q) query = query.or(`name.ilike.%${q}%,description.ilike.%${q}%`);
  if (inStockOnly) query = query.gt("stock_quantity", 0);
  if (size) query = query.contains("sizes", [size]);
  if (minPrice !== null && Number.isFinite(minPrice) && minPrice >= 0) query = query.gte("price", minPrice);
  if (maxPrice !== null && Number.isFinite(maxPrice) && maxPrice >= 0) query = query.lte("price", maxPrice);
  if (sort === "price_asc") query = query.order("price", { ascending: true });
  else if (sort === "price_desc") query = query.order("price", { ascending: false });
  else query = query.order("created_at", { ascending: false });

  const { data: productsData } = await query;
  const products = (productsData ?? []) as Product[];

  return (
    <main className="min-h-screen">
      <section className="border-b border-white/10 bg-[#0d0d0d]">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-16 sm:px-8 sm:pb-16 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow">VOLTEX / Collection 001</p>
              <h1 className="mt-4 text-5xl font-black uppercase leading-[.9] tracking-[-.07em] text-white sm:text-7xl">The shop<span className="text-zinc-600">.</span></h1>
              <p className="mt-5 max-w-md text-sm leading-6 text-zinc-400">A considered edit of everyday pieces, outerwear and individual statements.</p>
            </div>
            <Link href="/lookbook" className="inline-flex items-center gap-3 border border-white/20 px-5 py-3 text-[9px] font-semibold uppercase tracking-[.2em] text-zinc-200 transition hover:border-white hover:text-white">View lookbook <ArrowUpRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-2">
            <Link href="/shop" className={`border px-4 py-2 text-[9px] font-semibold uppercase tracking-[.18em] transition ${!categorySlug ? "border-white bg-white text-black" : "border-white/15 text-zinc-400 hover:border-white/50 hover:text-white"}`}>All pieces</Link>
            {categories.map((cat) => (
              <Link key={cat.id} href={`/shop?category=${cat.slug}`} className={`border px-4 py-2 text-[9px] font-semibold uppercase tracking-[.18em] transition ${categorySlug === cat.slug ? "border-white bg-white text-black" : "border-white/15 text-zinc-400 hover:border-white/50 hover:text-white"}`}>{cat.name}</Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
        <form method="GET" className="grid gap-3 border border-white/10 bg-[#101010] p-4 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_auto] lg:items-center">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-600" />
            <input type="text" name="q" defaultValue={q} placeholder="Search the collection" className="w-full rounded-xl border border-white/10 bg-[#080808] py-3 pl-10 pr-3 text-xs text-white placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none" />
          </label>
          <select name="category" defaultValue={categorySlug} className="border border-white/10 bg-[#080808] px-3 py-3 text-xs text-zinc-200 focus:border-zinc-500 focus:outline-none">
            <option value="">All categories</option>
            {categories.map((cat) => <option key={cat.id} value={cat.slug}>{cat.name}</option>)}
          </select>
          <select name="size" defaultValue={size} className="rounded-xl border border-white/10 bg-[#080808] px-3 py-3 text-xs text-zinc-200 focus:border-zinc-500 focus:outline-none">
            <option value="">All sizes</option>
            {["XS","S","M","L","XL","XXL","ONE SIZE","EU 39","EU 40","EU 41","EU 42","EU 43","EU 44"].map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          <input type="number" name="minPrice" min="0" step="1" defaultValue={params.minPrice ?? ""} placeholder="Min price" aria-label="Minimum price" className="rounded-xl border border-white/10 bg-[#080808] px-3 py-3 text-xs text-zinc-200 focus:border-zinc-500 focus:outline-none" />
          <input type="number" name="maxPrice" min="0" step="1" defaultValue={params.maxPrice ?? ""} placeholder="Max price" aria-label="Maximum price" className="rounded-xl border border-white/10 bg-[#080808] px-3 py-3 text-xs text-zinc-200 focus:border-zinc-500 focus:outline-none" />
          <select name="sort" defaultValue={sort} className="border border-white/10 bg-[#080808] px-3 py-3 text-xs text-zinc-200 focus:border-zinc-500 focus:outline-none">
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
          <button type="submit" className="inline-flex items-center justify-center gap-2 bg-white px-5 py-3 text-[9px] font-bold uppercase tracking-[.2em] text-black transition hover:bg-zinc-300"><SlidersHorizontal className="h-3.5 w-3.5" /> Apply</button>
          <label className="flex items-center gap-2 text-[10px] text-zinc-500 sm:col-span-2 lg:col-span-4">
            <input type="checkbox" name="inStock" value="true" defaultChecked={inStockOnly} className="h-3.5 w-3.5 accent-white" /> Show available pieces only
            {(q || categorySlug || inStockOnly || sort !== "newest" || size || params.minPrice || params.maxPrice) && <Link href="/shop" className="ml-auto underline underline-offset-4 hover:text-white">Clear filters</Link>}
          </label>
        </form>

        <div className="mt-8 flex items-center justify-between border-b border-white/10 pb-4">
          <p className="text-[9px] font-semibold uppercase tracking-[.2em] text-zinc-400">{products.length} {products.length === 1 ? "piece" : "pieces"} found</p>
          <p className="text-[9px] uppercase tracking-[.18em] text-zinc-600">VOLTEX selection</p>
        </div>

        {products.length === 0 ? (
          <div className="mt-8 border border-white/10 bg-[#101010] px-6 py-16 text-center">
            <p className="text-sm text-zinc-300">Nothing in this edit matches your search.</p>
            <Link href="/shop" className="mt-5 inline-block border border-white/30 px-5 py-3 text-[9px] font-bold uppercase tracking-[.2em] text-white hover:bg-white hover:text-black">Reset collection</Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </section>
    </main>
  );
}

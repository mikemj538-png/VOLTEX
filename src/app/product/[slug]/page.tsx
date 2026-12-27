import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/types/database";
import { formatCurrency } from "@/lib/utils";
import { AddToCartButton } from "@/components/AddToCartButton";
import { CampaignImage } from "@/components/CampaignImage";

export const revalidate = 30;

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("products")
    .select("*, categories(*)")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (!data) notFound();
  const product = data as Product;

  return (
    <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12 lg:px-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <Link href="/shop" className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.2em] text-zinc-400 transition hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to collection
        </Link>
        <p className="text-[9px] uppercase tracking-[.22em] text-zinc-600">VOLTEX / Product detail</p>
      </div>

      <div className="grid gap-10 py-8 lg:grid-cols-[1.1fr_.9fr] lg:gap-16 lg:py-12">
        <div className="grid gap-3 sm:grid-cols-[1fr_100px]">
          <div className="relative aspect-[4/5] overflow-hidden bg-[#151515]">
            <CampaignImage src={product.image_url} alt={product.name} sizes="(max-width: 1024px) 100vw, 55vw" priority />
          </div>
          <div className="hidden flex-col gap-3 sm:flex">
            <div className="relative aspect-[4/5] overflow-hidden bg-[#151515]">
              <CampaignImage src={product.gallery_urls?.[0] ?? product.image_url} alt={`${product.name} alternate view`} sizes="100px" className="object-cover opacity-85" />
            </div>
            {product.gallery_urls?.slice(1, 3).map((image, index) => (
              <div key={`${image}-${index}`} className="relative aspect-[4/5] overflow-hidden bg-[#151515]">
                <CampaignImage src={image} alt={`${product.name} gallery view ${index + 2}`} sizes="100px" />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-center lg:py-8">
          <p className="eyebrow">{product.categories?.name ?? "VOLTEX Edition"}</p>
          <h1 className="mt-4 text-4xl font-black uppercase leading-[.95] tracking-[-.06em] text-white sm:text-5xl">{product.name}</h1>
          <div className="mt-6 flex flex-wrap items-baseline gap-3 border-b border-white/10 pb-6">
            <span className="text-2xl font-semibold text-white">{formatCurrency(product.price)}</span>
            {product.compare_at_price && <span className="text-sm text-zinc-500 line-through">{formatCurrency(product.compare_at_price)}</span>}
            {product.compare_at_price && <span className="text-[9px] font-bold uppercase tracking-[.16em] text-zinc-300">Special price</span>}
          </div>

          <p className="mt-6 whitespace-pre-line text-sm leading-7 text-zinc-400">{product.description}</p>

          <div className="mt-8 flex items-center justify-between border-y border-white/10 py-4 text-[10px] uppercase tracking-[.16em]">
            <span className="text-zinc-500">Availability</span>
            <span className={product.stock_quantity > 0 ? "text-zinc-100" : "text-zinc-500"}>
              {product.stock_quantity > 0 ? "In stock" : "Sold out"}
            </span>
          </div>

          <div className="mt-7">
            <AddToCartButton product={product} />
          </div>

          <div className="mt-8 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 text-zinc-400" />
              <div><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-zinc-200">Secure account</p><p className="mt-1 text-xs leading-5 text-zinc-500">Manage your orders from your VOLTEX account.</p></div>
            </div>
            <Link href="/account" className="flex items-start gap-3 group">
              <ArrowUpRight className="mt-0.5 h-4 w-4 text-zinc-400 transition group-hover:text-white" />
              <div><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-zinc-200">Order tracking</p><p className="mt-1 text-xs leading-5 text-zinc-500">View order status and tracking details.</p></div>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

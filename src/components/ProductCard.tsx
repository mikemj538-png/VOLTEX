"use client";

import Link from "next/link";
import type { Product } from "@/types/database";
import { formatCurrency } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { ArrowUpRight, ShoppingBag } from "lucide-react";
import { CampaignImage } from "@/components/CampaignImage";

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();

  function handleQuickAdd() {
    if (product.stock_quantity <= 0) return;
    addItem({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: Number(product.price),
      image_url: product.image_url,
      size: product.sizes[0] || "M",
      color: product.colors[0] || "Black",
      quantity: 1,
      stock_quantity: product.stock_quantity,
    });
  }

  return (
    <article className="group flex min-w-0 flex-col">
      <div className="relative overflow-hidden bg-[#151515]">
        <Link href={`/product/${product.slug}`} className="relative block aspect-[4/5] overflow-hidden" aria-label={`View ${product.name}`}>
          <CampaignImage src={product.image_url} alt={product.name} sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw" className="object-cover transition duration-700 ease-out group-hover:scale-[1.045]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
        </Link>
        <span className="absolute left-3 top-3 border border-white/20 bg-black/55 px-2.5 py-1.5 text-[8px] font-semibold uppercase tracking-[.18em] text-zinc-200 backdrop-blur-sm">
          {product.stock_quantity > 0 ? "VOLTEX selection" : "Sold out"}
        </span>
        <Link href={`/product/${product.slug}`} className="absolute bottom-3 right-3 flex h-9 w-9 translate-y-2 items-center justify-center bg-white text-black opacity-0 transition duration-300 hover:bg-zinc-300 group-hover:translate-y-0 group-hover:opacity-100" aria-label={`View ${product.name}`}>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="flex items-start justify-between gap-3 pt-4">
        <div className="min-w-0">
          <Link href={`/product/${product.slug}`} className="block truncate text-xs font-semibold uppercase tracking-[.08em] text-white transition hover:text-zinc-400">{product.name}</Link>
          <p className="mt-1.5 text-[9px] uppercase tracking-[.16em] text-zinc-600">{product.sizes?.length ? `Sizes ${product.sizes.join(" · ")}` : "VOLTEX edition"}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-xs font-semibold text-zinc-100">{formatCurrency(product.price)}</p>
          {product.compare_at_price && <p className="mt-1 text-[10px] text-zinc-600 line-through">{formatCurrency(product.compare_at_price)}</p>}
        </div>
      </div>

      <button type="button" disabled={product.stock_quantity <= 0} onClick={handleQuickAdd} className="mt-4 flex min-h-10 items-center justify-center gap-2 border border-white/20 text-[9px] font-semibold uppercase tracking-[.18em] text-zinc-200 transition hover:border-white hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-40">
        <ShoppingBag className="h-3.5 w-3.5" /> {product.stock_quantity > 0 ? "Quick add · default option" : "Unavailable"}
      </button>
    </article>
  );
}

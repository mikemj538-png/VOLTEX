"use client";

import Link from "next/link";
import { X, Plus, Minus, Trash2, ArrowUpRight, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatCurrency } from "@/lib/utils";
import { CampaignImage } from "@/components/CampaignImage";

export function CartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, removeItem, subtotal } = useCart();
  if (!isOpen) return null;
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="fixed inset-0 z-[70] flex justify-end bg-black/80 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) closeCart(); }}>
      <aside role="dialog" aria-modal="true" aria-label="Shopping bag" className="flex h-full w-full max-w-lg flex-col border-l border-white/10 bg-[#090909] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5 sm:px-7">
          <div>
            <p className="eyebrow">VOLTEX / Your selection</p>
            <h2 className="mt-1 text-lg font-bold uppercase tracking-[-.03em] text-white">Shopping bag <span className="text-zinc-500">({count})</span></h2>
          </div>
          <button type="button" onClick={closeCart} className="flex h-10 w-10 items-center justify-center border border-white/15 text-zinc-300 transition hover:border-white hover:text-white" aria-label="Close cart"><X className="h-4 w-4" /></button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5 sm:p-7">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-8 w-8 text-zinc-600" />
              <p className="mt-5 text-sm text-zinc-300">Your bag is waiting for its first piece.</p>
              <Link href="/shop" onClick={closeCart} className="mt-6 inline-flex items-center gap-3 bg-white px-5 py-3 text-[9px] font-bold uppercase tracking-[.2em] text-black transition hover:bg-zinc-300">Explore the shop <ArrowUpRight className="h-3.5 w-3.5" /></Link>
            </div>
          ) : items.map((item) => (
            <article key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-4 border border-white/10 bg-[#111] p-3">
              <div className="relative h-28 w-24 shrink-0 bg-zinc-900"><CampaignImage src={item.image_url} alt={item.name} sizes="96px" /></div>
              <div className="flex min-w-0 flex-1 flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <Link href={`/product/${item.slug}`} onClick={closeCart} className="text-sm font-semibold uppercase leading-5 text-white hover:underline">{item.name}</Link>
                    <button type="button" onClick={() => removeItem(item.productId, item.size, item.color)} className="p-1 text-zinc-500 transition hover:text-white" aria-label={`Remove ${item.name}`}><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <p className="mt-2 text-[9px] uppercase tracking-[.14em] text-zinc-500">{item.size} · {item.color}</p>
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="inline-flex items-center border border-white/10">
                    <button type="button" onClick={() => updateQuantity(item.productId, item.size, item.color, item.quantity - 1)} className="p-2 text-zinc-300 hover:text-white" aria-label="Decrease quantity"><Minus className="h-3 w-3" /></button>
                    <span className="min-w-7 text-center text-xs text-white">{item.quantity}</span>
                    <button type="button" onClick={() => updateQuantity(item.productId, item.size, item.color, item.quantity + 1)} className="p-2 text-zinc-300 hover:text-white" aria-label="Increase quantity"><Plus className="h-3 w-3" /></button>
                  </div>
                  <span className="text-sm font-semibold text-white">{formatCurrency(item.price * item.quantity)}</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {items.length > 0 && (
          <div className="border-t border-white/10 bg-[#0d0d0d] p-5 sm:p-7">
            <div className="flex items-center justify-between text-sm"><span className="text-zinc-500">Subtotal</span><span className="text-lg font-semibold text-white">{formatCurrency(subtotal)}</span></div>
            <p className="mt-2 text-[10px] leading-5 text-zinc-600">Shipping and eligible discount codes are calculated at checkout.</p>
            <Link href="/checkout" onClick={closeCart} className="mt-5 flex min-h-12 w-full items-center justify-between bg-white px-5 text-[9px] font-bold uppercase tracking-[.2em] text-black transition hover:bg-zinc-300">Continue to checkout <ArrowUpRight className="h-4 w-4" /></Link>
            <button type="button" onClick={closeCart} className="mt-4 w-full text-center text-[9px] font-semibold uppercase tracking-[.18em] text-zinc-500 underline underline-offset-4 hover:text-white">Continue shopping</button>
          </div>
        )}
      </aside>
    </div>
  );
}

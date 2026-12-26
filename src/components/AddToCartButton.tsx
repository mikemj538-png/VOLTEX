"use client";

import { useState } from "react";
import type { Product } from "@/types/database";
import { useCart } from "@/context/CartContext";
import { formatCurrency } from "@/lib/utils";
import { Minus, Plus, ShoppingBag } from "lucide-react";

export function AddToCartButton({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || "M");
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || "Black");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  function handleAdd() {
    if (product.stock_quantity <= 0) return;
    addItem({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      price: Number(product.price),
      image_url: product.image_url,
      size: selectedSize,
      color: selectedColor,
      quantity,
      stock_quantity: product.stock_quantity,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }

  const optionClass = (active: boolean) =>
    `min-h-11 min-w-12 border px-4 py-2 text-[10px] font-semibold uppercase tracking-[.12em] transition ${active ? "border-white bg-white text-black" : "border-white/15 bg-[#101010] text-zinc-400 hover:border-white/50 hover:text-white"}`;

  return (
    <div className="space-y-7">
      <div>
        <div className="flex items-center justify-between">
          <p className="text-[9px] font-semibold uppercase tracking-[.2em] text-zinc-400">01 / Select size</p>
          <span className="text-[9px] uppercase tracking-[.14em] text-zinc-600">Choose your fit</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {product.sizes.map((size) => <button key={size} type="button" aria-pressed={selectedSize === size} onClick={() => setSelectedSize(size)} className={optionClass(selectedSize === size)}>{size}</button>)}
        </div>
      </div>

      <div>
        <p className="text-[9px] font-semibold uppercase tracking-[.2em] text-zinc-400">02 / Select color</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {product.colors.map((color) => <button key={color} type="button" aria-pressed={selectedColor === color} onClick={() => setSelectedColor(color)} className={optionClass(selectedColor === color)}>{color}</button>)}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-y border-white/10 py-5">
        <div className="inline-flex min-h-12 items-center border border-white/15 bg-[#101010]">
          <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="px-3 py-3 text-zinc-300 hover:text-white"><Minus className="h-3.5 w-3.5" /></button>
          <span className="min-w-8 text-center text-xs text-white">{quantity}</span>
          <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((value) => Math.min(Math.max(1, product.stock_quantity), value + 1))} className="px-3 py-3 text-zinc-300 hover:text-white"><Plus className="h-3.5 w-3.5" /></button>
        </div>
        <span className="text-[9px] uppercase tracking-[.14em] text-zinc-600">{product.stock_quantity > 0 ? `${product.stock_quantity} available` : "Currently unavailable"}</span>
      </div>

      <button type="button" disabled={product.stock_quantity <= 0} onClick={handleAdd} className="flex min-h-14 w-full items-center justify-between bg-white px-5 text-[10px] font-bold uppercase tracking-[.18em] text-black transition hover:bg-zinc-300 disabled:cursor-not-allowed disabled:opacity-40">
        <span className="inline-flex items-center gap-3"><ShoppingBag className="h-4 w-4" />{product.stock_quantity > 0 ? (added ? "Added to your bag" : "Add to bag") : "Sold out"}</span>
        <span>{formatCurrency(Number(product.price) * quantity)}</span>
      </button>
    </div>
  );
}

"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Category, CustomOrder, Order, Product, Profile } from "@/types/database";
import { formatCurrency } from "@/lib/utils";

type Tab = "overview" | "products" | "orders" | "customers" | "custom";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Profile[]>([]);
  const [customOrders, setCustomOrders] = useState<CustomOrder[]>([]);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("120");
  const [stock, setStock] = useState("15");
  const [categoryId, setCategoryId] = useState("");
  const [imageUrl, setImageUrl] = useState(
    "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80"
  );

  const loadAll = useCallback(async () => {
    const supabase = createClient();
    const [pRes, cRes, oRes, uRes, coRes] = await Promise.all([
      supabase.from("products").select("*, categories(*)").order("created_at", { ascending: false }),
      supabase.from("categories").select("*").order("name"),
      supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false }),
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("custom_orders").select("*").order("created_at", { ascending: false }),
    ]);

    setProducts((pRes.data ?? []) as Product[]);
    setCategories((cRes.data ?? []) as Category[]);
    setOrders((oRes.data ?? []) as Order[]);
    setCustomers((uRes.data ?? []) as Profile[]);
    setCustomOrders((coRes.data ?? []) as CustomOrder[]);
  }, []);

  useEffect(() => {
    async function verifyAndLoad() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/auth/login?next=/admin");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profile?.role !== "admin") {
        setAuthorized(false);
        setLoading(false);
        return;
      }

      setAuthorized(true);
      await loadAll();
      setLoading(false);
    }

    verifyAndLoad();
  }, [router, loadAll]);

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);

    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        description,
        price: Number(price),
        stockQuantity: Number(stock),
        categoryId: categoryId || null,
        sizes: ["S", "M", "L", "XL"],
        colors: ["Black"],
        imageUrl,
        isFeatured: false,
        isActive: true,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setStatusMsg(data.error || "Failed to add product.");
      return;
    }

    setName("");
    setDescription("");
    setStatusMsg(`Created product "${data.product.name}".`);
    await loadAll();
  }

  async function handleStockChange(productId: string, nextStock: number) {
    const previous = products;
    const safeStock = Math.max(0, nextStock);
    setProducts((current) => current.map((product) => product.id === productId ? { ...product, stock_quantity: safeStock } : product));
    try {
      const response = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: productId, stockQuantity: safeStock }),
      });
      const payload: { product?: Product; error?: string } = await response.json();
      if (!response.ok || !payload.product) throw new Error(payload.error ?? "Inventory update failed.");
      setProducts((current) => current.map((product) => product.id === productId ? { ...product, ...payload.product } : product));
      setStatusMsg("Inventory updated.");
    } catch (cause) {
      setProducts(previous);
      setStatusMsg(cause instanceof Error ? cause.message : "Inventory update failed; changes were reverted.");
    }
  }

  async function handleArchiveProduct(productId: string) {
    const previous = products;
    setProducts((current) => current.map((product) => product.id === productId ? { ...product, is_active: false } : product));
    try {
      const response = await fetch("/api/admin/products", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: productId }),
      });
      const payload: { error?: string } = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Could not archive product.");
      setStatusMsg("Product archived from the storefront.");
    } catch (cause) {
      setProducts(previous);
      setStatusMsg(cause instanceof Error ? cause.message : "Archive failed; product restored.");
    }
  }

  async function handleOrderUpdate(orderId: string, status: string, trackingCode: string) {
    const previous = orders;
    setOrders((current) => current.map((order) => order.id === orderId ? { ...order, status: status as Order["status"], tracking_code: trackingCode } : order));
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, status, trackingCode }),
      });
      const payload: { order?: Order; error?: string } = await res.json();
      if (!res.ok || !payload.order) throw new Error(payload.error ?? "Order update failed.");
      setOrders((current) => current.map((order) => order.id === orderId ? { ...order, ...payload.order } : order));
      setStatusMsg("Order updated.");
    } catch (cause) {
      setOrders(previous);
      setStatusMsg(cause instanceof Error ? cause.message : "Order update failed; changes were reverted.");
    }
  }

  async function handleCustomOrderUpdate(
    id: string,
    status: string,
    quotedPrice: number | null,
    adminNotes: string
  ) {
    const previous = customOrders;
    setCustomOrders((current) => current.map((request) => request.id === id ? { ...request, status: status as CustomOrder["status"], quoted_price: quotedPrice, admin_notes: adminNotes } : request));
    try {
      const res = await fetch("/api/admin/custom-orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status, quotedPrice, adminNotes }),
      });
      const payload: { customOrder?: CustomOrder; error?: string } = await res.json();
      if (!res.ok || !payload.customOrder) throw new Error(payload.error ?? "Custom request update failed.");
      setCustomOrders((current) => current.map((request) => request.id === id ? { ...request, ...payload.customOrder } : request));
      setStatusMsg("Custom request updated.");
    } catch (cause) {
      setCustomOrders(previous);
      setStatusMsg(cause instanceof Error ? cause.message : "Custom request update failed; changes were reverted.");
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-zinc-400">
        Verifying administrator access...
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="border border-red-900 bg-red-950/30 p-8">
          <h1 className="text-xl font-bold uppercase text-white">Access Denied</h1>
          <p className="mt-2 text-sm text-zinc-300">
            This console requires an account with role <code>admin</code> in Supabase.
          </p>
        </div>
      </div>
    );
  }

  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((s, o) => s + Number(o.total), 0);
  const openOrders = orders.filter((o) => !["delivered", "cancelled"].includes(o.status)).length;
  const lowStock = products.filter((p) => p.stock_quantity <= 5).length;

  return (
    <div className="admin-shell mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
      <div className="relative overflow-hidden border border-white/10 bg-[radial-gradient(ellipse_at_90%_0%,#303030_0%,#111_42%,#090909_80%)] px-6 py-8 sm:px-8 sm:py-10">
        <p className="text-[9px] font-semibold uppercase tracking-[.3em] text-zinc-500">VOLTEX / Operations</p>
        <h1 className="mt-3 text-4xl font-black uppercase tracking-[-.06em] text-white sm:text-5xl">Admin Dashboard<span className="text-zinc-600">.</span></h1>
        <p className="mt-3 max-w-lg text-xs leading-6 text-zinc-400">Manage the collection, review incoming orders and keep the VOLTEX store moving.</p>
      </div>

      {statusMsg && (
        <div className="mt-4 border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs text-zinc-200">
          {statusMsg}
        </div>
      )}


      <section aria-label="Store performance" className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 lg:grid-cols-4">
        {[
          { label: "Order value", value: formatCurrency(totalRevenue), note: "Non-cancelled orders · unpaid included" },
          { label: "Open orders", value: String(openOrders), note: "Awaiting fulfilment" },
          { label: "Low-stock SKUs", value: String(lowStock), note: "Five units or fewer" },
          { label: "Custom requests", value: String(customOrders.length), note: "Atelier queue" },
        ].map((metric) => (
          <div key={metric.label} className="min-w-0 bg-[#101010] px-4 py-5 sm:px-6">
            <p className="text-[9px] font-semibold uppercase tracking-[.18em] text-zinc-500">{metric.label}</p>
            <p className="mono-data mt-3 truncate text-2xl font-semibold tracking-tight text-white sm:text-3xl">{metric.value}</p>
            <p className="mt-2 text-[10px] text-zinc-600">{metric.note}</p>
          </div>
        ))}
      </section>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#101010] px-4 py-3">
        <div><p className="eyebrow">Workspace / Operations</p><p className="mt-1 text-xs text-zinc-400">Review and manage live store data.</p></div>
        <span className="mono-data text-[10px] text-zinc-500">{products.length} PRODUCTS · {orders.length} ORDERS · {customers.length} CUSTOMERS</span>
      </div>
      <div className="mt-6 flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {(
          [
            ["overview", "Overview"],
            ["products", `Products & Inventory (${products.length})`],
            ["orders", `Orders (${orders.length})`],
            ["customers", `Customers (${customers.length})`],
            ["custom", `Custom Orders (${customOrders.length})`],
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-full px-4 py-2 text-[10px] font-semibold uppercase tracking-wider transition ${
              tab === key
                ? "border-zinc-100 bg-zinc-100 font-semibold text-[#080808]"
                : "border-zinc-800 bg-[#121212] text-zinc-300 hover:border-zinc-600"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="border border-zinc-800 bg-[#121212] p-5">
            <p className="text-xs uppercase text-zinc-500">Order Volume</p>
            <p className="mono-data mt-2 text-2xl font-bold text-white">{formatCurrency(totalRevenue)}</p>
          </div>
          <div className="border border-zinc-800 bg-[#121212] p-5">
            <p className="text-xs uppercase text-zinc-500">Orders</p>
            <p className="mono-data mt-2 text-2xl font-bold text-white">{orders.length}</p>
          </div>
          <div className="border border-zinc-800 bg-[#121212] p-5">
            <p className="text-xs uppercase text-zinc-500">Active Products</p>
            <p className="mono-data mt-2 text-2xl font-bold text-white">{products.length}</p>
          </div>
          <div className="border border-zinc-800 bg-[#121212] p-5">
            <p className="text-xs uppercase text-zinc-500">Custom Requests</p>
            <p className="mono-data mt-2 text-2xl font-bold text-white">{customOrders.length}</p>
          </div>
        </div>
      )}

      {tab === "products" && (
        <div className="mt-8 space-y-8">
          <form
            onSubmit={handleCreateProduct}
            className="grid gap-4 border border-zinc-800 bg-[#121212] p-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            <h2 className="text-xs font-semibold uppercase tracking-widest text-white sm:col-span-2 lg:col-span-3">
              Add New Product
            </h2>
            <input
              required
              placeholder="Product Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="border border-zinc-800 bg-[#080808] px-3 py-2 text-sm text-white"
            />
            <input
              required
              type="number"
              step="0.01"
              placeholder="Price (USD)"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="border border-zinc-800 bg-[#080808] px-3 py-2 text-sm text-white"
            />
            <input
              required
              type="number"
              placeholder="Stock Qty"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="border border-zinc-800 bg-[#080808] px-3 py-2 text-sm text-white"
            />
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="border border-zinc-800 bg-[#080808] px-3 py-2 text-sm text-zinc-200"
            >
              <option value="">Category (optional)</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Image URL"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="border border-zinc-800 bg-[#080808] px-3 py-2 text-sm text-white sm:col-span-2"
            />
            <textarea
              required
              placeholder="Product description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="border border-zinc-800 bg-[#080808] px-3 py-2 text-sm text-white sm:col-span-2 lg:col-span-3"
              rows={2}
            />
            <button
              type="submit"
              className="bg-zinc-100 px-4 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#080808]"
            >
              Create Product
            </button>
          </form>

          <div className="overflow-x-auto border border-zinc-800 bg-[#121212]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-800 bg-[#0d0d0d] uppercase text-zinc-400">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Inventory</th>
                  <th className="px-4 py-3">Quick Adjust</th>
                  <th className="px-4 py-3">Store status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/80">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3 font-medium text-white">{p.name}</td>
                    <td className="px-4 py-3 text-zinc-300">{formatCurrency(p.price)}</td>
                    <td className="px-4 py-3 text-zinc-200">{p.stock_quantity}</td>
                    <td className="px-4 py-3 space-x-2">
                      <button
                        type="button"
                        onClick={() => handleStockChange(p.id, p.stock_quantity - 1)}
                        className="border border-zinc-700 px-2 py-1 hover:bg-zinc-800"
                      >
                        −1
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStockChange(p.id, p.stock_quantity + 5)}
                        className="border border-zinc-700 px-2 py-1 hover:bg-zinc-800"
                      >
                        +5
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      {p.is_active ? <button type="button" onClick={() => handleArchiveProduct(p.id)} className="rounded-full border border-white/15 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-widest text-zinc-300 hover:border-red-300/50 hover:text-red-200">Archive</button> : <span className="text-[9px] uppercase tracking-widest text-zinc-600">Archived</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="mt-8 space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="border border-zinc-800 bg-[#121212] p-5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-white">#{order.order_number}</p>
                  <p className="text-zinc-400">
                    {order.shipping_name} · {order.shipping_email} · {order.shipping_city}
                  </p>
                </div>
                <p className="text-sm font-semibold text-white">{formatCurrency(order.total)}</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <select
                  defaultValue={order.status}
                  onChange={(e) =>
                    handleOrderUpdate(order.id, e.target.value, order.tracking_code ?? "")
                  }
                  className="border border-zinc-700 bg-[#080808] px-3 py-1.5 text-zinc-100"
                >
                  <option value="pending_payment">pending_payment</option>
                  <option value="confirmed">confirmed</option>
                  <option value="in_production">in_production</option>
                  <option value="shipped">shipped</option>
                  <option value="delivered">delivered</option>
                  <option value="cancelled">cancelled</option>
                </select>
                <input
                  defaultValue={order.tracking_code ?? ""}
                  placeholder="Tracking code (blur to save)"
                  onBlur={(e) => handleOrderUpdate(order.id, order.status, e.target.value)}
                  className="border border-zinc-700 bg-[#080808] px-3 py-1.5 text-white"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "customers" && (
        <div className="mt-8 overflow-x-auto border border-zinc-800 bg-[#121212]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-800 bg-[#0d0d0d] uppercase text-zinc-400">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/80">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 text-white">{c.full_name || "—"}</td>
                  <td className="px-4 py-3 text-zinc-300">{c.email}</td>
                  <td className="px-4 py-3 uppercase text-zinc-400">{c.role}</td>
                  <td className="px-4 py-3 text-zinc-500">
                    {new Date(c.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "custom" && (
        <div className="mt-8 space-y-4">
          {customOrders.map((req) => (
            <div key={req.id} className="border border-zinc-800 bg-[#121212] p-5 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-white">#{req.request_number}</p>
                  <p className="text-zinc-400">
                    {req.garment_type} · {req.size} · {req.color_preference} · Qty {req.quantity}
                  </p>
                  <p className="mt-2 text-zinc-300">{req.description}</p>
                </div>
                {req.reference_image_url && (
                  <a
                    href={req.reference_image_url}
                    target="_blank"
                    rel="noreferrer"
                    className="border border-zinc-700 px-3 py-1.5 text-zinc-200 hover:bg-zinc-800"
                  >
                    View Reference
                  </a>
                )}
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <select
                  defaultValue={req.status}
                  onChange={(e) =>
                    handleCustomOrderUpdate(
                      req.id,
                      e.target.value,
                      req.quoted_price,
                      req.admin_notes ?? ""
                    )
                  }
                  className="border border-zinc-700 bg-[#080808] px-3 py-1.5 text-zinc-100"
                >
                  <option value="submitted">submitted</option>
                  <option value="reviewing">reviewing</option>
                  <option value="quoted">quoted</option>
                  <option value="approved">approved</option>
                  <option value="in_production">in_production</option>
                  <option value="completed">completed</option>
                  <option value="rejected">rejected</option>
                </select>
                <input
                  type="number"
                  step="0.01"
                  defaultValue={req.quoted_price ?? ""}
                  placeholder="Quote USD (blur to save)"
                  onBlur={(e) =>
                    handleCustomOrderUpdate(
                      req.id,
                      req.status,
                      e.target.value ? Number(e.target.value) : null,
                      req.admin_notes ?? ""
                    )
                  }
                  className="border border-zinc-700 bg-[#080808] px-3 py-1.5 text-white"
                />
                <input
                  defaultValue={req.admin_notes ?? ""}
                  placeholder="Admin notes (blur to save)"
                  onBlur={(e) =>
                    handleCustomOrderUpdate(req.id, req.status, req.quoted_price, e.target.value)
                  }
                  className="flex-1 border border-zinc-700 bg-[#080808] px-3 py-1.5 text-white"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ShoppingBag, UserRound, Menu, X, ShieldCheck, Search, Command, ArrowUpRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useCart } from "@/context/CartContext";
import { ButtonLink } from "@/components/Button";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/shop?category=outerwear", label: "Outerwear" },
  { href: "/lookbook", label: "Lookbook" },
  { href: "/custom-order", label: "Custom atelier" },
];

export function Navbar() {
  const { itemCount, openCart } = useCart();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!active) return;
      setUserEmail(user?.email ?? null);
      if (user) {
        const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
        if (active) setIsAdmin(profile?.role === "admin");
      } else setIsAdmin(false);
    }
    void loadUser();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => { void loadUser(); });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((value) => !value);
      }
      if (event.key === "Escape") { setSearchOpen(false); setMobileOpen(false); }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = search.trim();
    if (value) router.push(`/shop?q=${encodeURIComponent(value)}`);
    else router.push("/shop");
    setSearchOpen(false);
    setSearch("");
  }

  function closeMenu() { setMobileOpen(false); }

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#080808]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-4 sm:px-7 lg:px-10">
          <Link href="/" onClick={closeMenu} className="inline-flex shrink-0 items-center" aria-label="VOLTEX home">
            <Image src="/voltex-logo.webp" alt="VOLTEX emblem" width={58} height={48} priority className="h-12 w-[58px] object-contain" />
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
            {links.map((link) => {
              const active = pathname === link.href.split("?")[0] && (link.href.includes("?") ? pathname === "/shop" : true);
              return <Link key={link.href} href={link.href} className={`rounded-full px-4 py-2 text-[9px] font-semibold uppercase tracking-[.2em] transition-colors duration-200 ${active ? "bg-white/[0.09] text-white" : "text-zinc-400 hover:text-white"}`} aria-current={active ? "page" : undefined}>{link.label}</Link>;
            })}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            {isAdmin && <Link href="/admin" className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-[9px] font-semibold uppercase tracking-[.15em] text-zinc-400 transition hover:bg-white/[0.08] hover:text-white lg:inline-flex"><ShieldCheck className="h-3.5 w-3.5" /> Admin</Link>}
            <button type="button" onClick={() => setSearchOpen(true)} className="inline-flex h-10 items-center gap-2 rounded-full px-3 text-zinc-400 transition hover:bg-white/[0.08] hover:text-white" aria-label="Search products (Control K)"><Search className="h-4 w-4" /><span className="hidden text-[9px] uppercase tracking-wider sm:inline">Search</span><kbd className="hidden rounded-md border border-white/10 px-1.5 py-0.5 font-mono text-[9px] text-zinc-500 lg:inline-flex">⌘ K</kbd></button>
            <Link href={userEmail ? "/account" : "/auth/login"} className="inline-flex h-10 items-center gap-2 rounded-full px-3 text-zinc-300 transition hover:bg-white/[0.08] hover:text-white" aria-label={userEmail ? "Account" : "Sign in"}><UserRound className="h-4 w-4" /><span className="hidden text-[9px] font-semibold uppercase tracking-[.16em] sm:inline">{userEmail ? "Account" : "Sign in"}</span></Link>
            <button type="button" onClick={openCart} className="relative inline-flex h-10 items-center gap-2 rounded-full border border-white/15 px-3 text-[9px] font-semibold uppercase tracking-[.16em] text-white transition hover:border-white/40 hover:bg-white/[0.06]" aria-label={`Open shopping bag, ${itemCount} items`}><ShoppingBag className="h-4 w-4" /><span className="hidden sm:inline">Bag</span><span key={itemCount} className="mono-data inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[9px] font-bold text-black animate-[voltex-pop_220ms_ease-out]">{itemCount}</span></button>
            <button type="button" onClick={() => setMobileOpen((value) => !value)} className="ml-1 inline-flex h-10 w-10 items-center justify-center rounded-full text-zinc-200 transition hover:bg-white/[0.08] md:hidden" aria-label={mobileOpen ? "Close menu" : "Open menu"} aria-expanded={mobileOpen}>{mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          </div>
        </div>
      </header>

      {mobileOpen && <div className="fixed inset-0 z-[60] bg-[#080808] pt-[72px] md:hidden"><div className="absolute right-4 top-4"><button type="button" onClick={closeMenu} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15" aria-label="Close navigation"><X /></button></div><nav className="flex h-[calc(100dvh-72px)] flex-col px-6 pb-8" aria-label="Mobile navigation">{links.map((link, index) => <Link key={link.href} href={link.href} onClick={closeMenu} className="flex min-h-[72px] items-center justify-between border-b border-white/10 text-lg font-semibold uppercase tracking-[-.03em] text-zinc-100"><span><span className="mono-data mr-5 text-[10px] text-zinc-600">0{index + 1}</span>{link.label}</span><ArrowUpRight className="h-5 w-5 text-zinc-500" /></Link>)}{isAdmin && <Link href="/admin" onClick={closeMenu} className="flex min-h-[64px] items-center border-b border-white/10 text-sm font-semibold uppercase tracking-widest">Admin workspace</Link>}<div className="mt-auto grid grid-cols-2 gap-3"><ButtonLink href={userEmail ? "/account" : "/auth/login"} variant="secondary" className="w-full" onClick={closeMenu}>{userEmail ? "My account" : "Sign in"}</ButtonLink><button type="button" onClick={() => { closeMenu(); openCart(); }} className="min-h-12 rounded-full bg-white px-5 text-[10px] font-bold uppercase tracking-widest text-black">Open bag · {itemCount}</button></div></nav></div>}

      {searchOpen && <div className="fixed inset-0 z-[80] flex items-start justify-center bg-black/75 px-4 pt-[18vh] backdrop-blur-md" onMouseDown={(event) => { if (event.target === event.currentTarget) setSearchOpen(false); }}><div role="dialog" aria-modal="true" aria-label="Search VOLTEX" className="w-full max-w-2xl border border-white/15 bg-[#101010] p-5 shadow-2xl sm:p-7"><div className="mb-5 flex items-center justify-between"><p className="eyebrow">VOLTEX / Quick search</p><button type="button" onClick={() => setSearchOpen(false)} className="rounded-full p-2 text-zinc-400 hover:bg-white/10 hover:text-white" aria-label="Close search"><X className="h-4 w-4" /></button></div><form onSubmit={submitSearch} className="flex items-center gap-3 border-b border-white/25 pb-4"><Search className="h-5 w-5 shrink-0 text-zinc-500" /><input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search pieces, collections..." className="min-w-0 flex-1 bg-transparent text-xl text-white outline-none placeholder:text-zinc-600 sm:text-2xl" /><button type="submit" className="rounded-full bg-white px-4 py-2 text-[9px] font-bold uppercase tracking-widest text-black">Search</button></form><p className="mt-4 flex items-center gap-2 text-[9px] uppercase tracking-widest text-zinc-600"><Command className="h-3 w-3" /> Press ESC to close</p></div></div>}
    </>
  );
}

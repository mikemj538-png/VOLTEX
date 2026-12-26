"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingBag, UserRound, Menu, X, ShieldCheck, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useCart } from "@/context/CartContext";

const links = [
  { href: "/shop", label: "Shop" },
  { href: "/shop?category=outerwear", label: "Outerwear" },
  { href: "/lookbook", label: "Lookbook" },
  { href: "/custom-order", label: "Custom atelier" },
];

export function Navbar() {
  const { itemCount, openCart } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUserEmail(user?.email ?? null);
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();
        setIsAdmin(profile?.role === "admin");
      } else {
        setIsAdmin(false);
      }
    }

    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadUser();
    });

    return () => subscription.unsubscribe();
  }, []);

  function closeMenu() {
    setMobileOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-[#080808]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        <div className="flex items-center gap-12">
          <Link
            href="/"
            onClick={closeMenu}
            className="group inline-flex items-center"
            aria-label="VOLTEX home"
          >
            <Image
              src="/voltex-logo.webp"
              alt="VOLTEX emblem"
              width={64}
              height={52}
              priority
              className="h-[52px] w-[64px] object-contain transition-opacity group-hover:opacity-80"
            />
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="nav-link text-[9px] font-semibold uppercase tracking-[0.22em] text-zinc-400 transition hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-5">
          {isAdmin && (
            <Link
              href="/admin"
              className="hidden items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-zinc-300 transition hover:text-white lg:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}

          <Link
            href="/shop"
            className="hidden p-2 text-zinc-300 transition hover:text-white sm:inline-flex"
            aria-label="Search products"
          >
            <Search className="h-[17px] w-[17px]" />
          </Link>

          <Link
            href={userEmail ? "/account" : "/auth/login"}
            className="inline-flex items-center gap-2 p-2 text-zinc-300 transition hover:text-white"
            aria-label={userEmail ? "Account" : "Sign in"}
          >
            <UserRound className="h-[17px] w-[17px]" />
            <span className="hidden text-[9px] font-semibold uppercase tracking-[0.18em] sm:inline">
              {userEmail ? "Account" : "Sign in"}
            </span>
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="relative inline-flex h-10 items-center gap-2 border border-white/15 px-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-white transition hover:border-white/50 hover:bg-white/5"
            aria-label={`Open shopping bag, ${itemCount} items`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bag</span>
            <span className="flex h-[18px] min-w-[18px] items-center justify-center bg-white px-1 text-[9px] font-bold text-black">
              {itemCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((value) => !value)}
            className="inline-flex h-10 w-9 items-center justify-center text-zinc-200 transition hover:text-white md:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0b0b0b] px-5 py-6 md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col">
            {links.map((link, index) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="flex items-center justify-between border-b border-white/10 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-300 transition hover:text-white"
              >
                <span><span className="mr-4 text-[9px] text-zinc-600">0{index + 1}</span>{link.label}</span>
                <span aria-hidden="true">↗</span>
              </Link>
            ))}
            {isAdmin && (
              <Link href="/admin" onClick={closeMenu} className="border-b border-white/10 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white">
                Admin dashboard
              </Link>
            )}
            <Link href={userEmail ? "/account" : "/auth/login"} onClick={closeMenu} className="py-4 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-300">
              {userEmail ? "My account" : "Sign in / Register"}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

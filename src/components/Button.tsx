"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import type { LinkProps } from "next/link";
import { MoveUpRight } from "lucide-react";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "tertiary";
type Shared = { variant?: Variant; shine?: boolean; children: ReactNode; className?: string };
type ButtonProps = Shared & ButtonHTMLAttributes<HTMLButtonElement>;
type ButtonLinkProps = Shared & Omit<LinkProps, "href"> & { href: string; target?: string; rel?: string; "aria-label"?: string };

const styles: Record<Variant, string> = {
  primary: "voltex-control-primary bg-white text-black hover:bg-zinc-100 shadow-[0_8px_28px_rgba(0,0,0,.18)]",
  secondary: "voltex-control-secondary border border-white/20 bg-white/[0.045] text-white backdrop-blur-md hover:border-white/50 hover:bg-white/[0.09]",
  tertiary: "voltex-control-tertiary border-0 bg-transparent px-1 text-zinc-300 hover:text-white",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", shine = variant === "primary", className, children, ...props }, ref
) {
  return (
    <button ref={ref} className={cn("voltex-control group relative inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-3 text-[10px] font-bold uppercase tracking-[.18em] transition-all duration-250 ease-out disabled:cursor-not-allowed disabled:opacity-45", styles[variant], className)} {...props}>
      <span>{children}</span>
      {variant === "primary" && <MoveUpRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 transition-transform duration-250 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />}
      {shine && <span aria-hidden="true" className="voltex-control-shine pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-[22deg] bg-gradient-to-r from-transparent via-white/80 to-transparent opacity-0" />}
    </button>
  );
});

export function ButtonLink({ variant = "primary", shine = variant === "primary", className, children, href, ...props }: ButtonLinkProps) {
  return (
    <Link href={href} className={cn("voltex-control group relative inline-flex min-h-11 items-center justify-center gap-2 overflow-hidden rounded-full px-5 py-3 text-[10px] font-bold uppercase tracking-[.18em] transition-all duration-250 ease-out", styles[variant], className)} {...props}>
      <span className="relative z-10">{children}</span>
      {variant === "primary" && <MoveUpRight aria-hidden="true" className="relative z-10 h-3.5 w-3.5 shrink-0 transition-transform duration-250 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />}
      {shine && <span aria-hidden="true" className="voltex-control-shine pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-[22deg] bg-gradient-to-r from-transparent via-white/80 to-transparent opacity-0" />}
    </Link>
  );
}

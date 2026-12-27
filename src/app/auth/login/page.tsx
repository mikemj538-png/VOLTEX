"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, ArrowUpRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/Button";
import { CampaignImage } from "@/components/CampaignImage";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedNext = searchParams.get("next") || "/account";
  const nextPath = requestedNext.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/account";
  const callbackError = searchParams.get("error");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(null); setLoading(true);
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (signInError) { setError(signInError.message); setLoading(false); return; }
    router.push(nextPath); router.refresh();
  }

  return (
    <main className="auth-layout">
      <section className="auth-editorial hidden lg:flex"><div className="absolute inset-0"><CampaignImage src="https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1800&q=90" alt="VOLTEX editorial campaign" sizes="(min-width: 1024px) 55vw, 0px" priority className="object-cover object-center" /></div><div className="auth-editorial-copy"><p className="eyebrow text-white/60">VOLTEX / Member access</p><h1>Enter a<br/><span>different</span><br/>perspective.</h1><p>Considered pieces. Personal expression. A uniform of your own.</p><span className="auth-editorial-index">COLLECTION 001 — VOLTEX</span></div></section>
      <section className="flex min-h-[75vh] items-center justify-center px-5 py-16 sm:px-10"><div className="w-full max-w-[420px]">
        <p className="eyebrow">VOLTEX / Your account</p><h2 className="mt-4 text-4xl font-bold uppercase leading-[.95] tracking-editorial text-white">Welcome<br/>back<span className="text-zinc-600">.</span></h2><p className="mt-4 text-sm text-zinc-400">Sign in to continue to your account or checkout.</p>
        {callbackError && <div role="alert" className="mt-6 border-l-2 border-amber-300 bg-amber-950/20 px-4 py-3 text-xs leading-5 text-amber-100">{callbackError === "verification_link_expired" ? "That verification link has expired. Request a new one or sign in." : "That verification link is invalid. Please try again."}</div>}
        {error && <div role="alert" className="mt-6 border-l-2 border-red-400 bg-red-950/30 px-4 py-3 text-xs leading-5 text-red-200">{error}</div>}
        <form onSubmit={handleLogin} className="mt-8 space-y-5">
          <label className="block"><span className="eyebrow">Email address</span><input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="auth-input mt-2" placeholder="you@example.com"/></label>
          <label className="block"><span className="eyebrow">Password</span><span className="relative mt-2 block"><input type={showPassword ? "text" : "password"} required autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="auth-input pr-12" placeholder="Your password"/><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-zinc-500 hover:text-white" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}</button></span></label>
          <Button type="submit" disabled={loading} className="group relative w-full">{loading ? "Signing in..." : "Sign in"}</Button>
        </form>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs"><p className="text-zinc-500">New to VOLTEX? <Link href={`/auth/register?next=${encodeURIComponent(nextPath)}`} className="ml-1 text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">Create account <ArrowUpRight className="inline h-3 w-3"/></Link></p><Link href="/auth/recover" className="text-zinc-400 hover:text-white">Forgot password?</Link></div>
      </div></section>
    </main>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<div className="flex min-h-[70vh] items-center justify-center text-sm text-zinc-400">Loading sign in...</div>}><LoginForm/></Suspense>;
}

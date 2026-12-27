"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/Button";
import { CampaignImage } from "@/components/CampaignImage";

function maskEmail(value: string) {
  const [name, domain] = value.split("@");
  if (!name || !domain) return value;
  return `${name.slice(0, 1)}${"•".repeat(Math.max(2, Math.min(name.length - 1, 6)))}@${domain}`;
}

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function handleRegister(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(null);
    if (password.length < 8) { setError("Use at least 8 characters for your password."); return; }
    setLoading(true);
    const supabase = createClient();
    const requestedNext = new URLSearchParams(window.location.search).get("next");
    const nextPath = requestedNext && requestedNext.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/account";
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
    const { error: signUpError } = await supabase.auth.signUp({
      email: email.trim(), password,
      options: { data: { full_name: fullName.trim() }, emailRedirectTo: redirectTo },
    });
    if (signUpError) { setError(signUpError.message); setLoading(false); return; }
    setSuccess(true); setCooldown(30); setLoading(false);
  }

  async function resendConfirmation() {
    if (cooldown > 0) return;
    const requestedNext = new URLSearchParams(window.location.search).get("next");
    const nextPath = requestedNext && requestedNext.startsWith("/") && !requestedNext.startsWith("//") ? requestedNext : "/account";
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
    const { error: resendError } = await createClient().auth.resend({ type: "signup", email: email.trim(), options: { emailRedirectTo: redirectTo } });
    if (resendError) setError(resendError.message);
    else { setError(null); setCooldown(30); }
  }

  return (
    <main className="auth-layout">
      <section className="auth-editorial hidden lg:flex"><div className="absolute inset-0"><CampaignImage src="https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1800&q=90" alt="VOLTEX editorial campaign" sizes="(min-width: 1024px) 55vw, 0px" priority className="object-cover object-center" /></div><div className="auth-editorial-copy"><p className="eyebrow text-white/60">VOLTEX / Membership</p><h1>Make it<br/><span>your</span><br/>own.</h1><p>A considered edit begins with you. Create an account and make your mark.</p><span className="auth-editorial-index">INDEPENDENT CLOTHING LABEL</span></div></section>
      <section className="flex min-h-[75vh] items-center justify-center px-5 py-16 sm:px-10"><div className="w-full max-w-[420px]">
        {success ? <div><div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/[0.05]"><CheckCircle2 className="h-5 w-5 text-white"/></div><p className="eyebrow mt-8">VOLTEX / Verification</p><h1 className="mt-4 text-4xl font-bold uppercase leading-[.95] tracking-editorial text-white">Check your<br/>inbox<span className="text-zinc-600">.</span></h1><p className="mt-5 text-sm leading-6 text-zinc-400">We sent a confirmation link to <strong className="font-mono text-zinc-200">{maskEmail(email)}</strong>. Open it to activate your account.</p>{error && <p role="alert" className="mt-4 text-xs text-red-300">{error}</p>}<Button type="button" variant="secondary" onClick={() => setSuccess(false)} className="mt-7 w-full">That email is incorrect</Button><Button type="button" disabled={cooldown > 0} onClick={resendConfirmation} className="mt-3 w-full">{cooldown > 0 ? `Resend available in ${cooldown}s` : "Resend confirmation email"}</Button><p className="mt-6 text-center text-xs text-zinc-500"><Link href="/auth/login" className="text-white underline underline-offset-4">Return to sign in</Link></p></div> : <><p className="eyebrow">VOLTEX / Membership</p><h1 className="mt-4 text-4xl font-bold uppercase leading-[.95] tracking-editorial text-white">Create your<br/>account<span className="text-zinc-600">.</span></h1><p className="mt-4 text-sm text-zinc-400">A better way to keep your pieces and orders together.</p>{error && <div role="alert" className="mt-6 border-l-2 border-red-400 bg-red-950/30 px-4 py-3 text-xs leading-5 text-red-200">{error}</div>}<form onSubmit={handleRegister} className="mt-8 space-y-5"><label className="block"><span className="eyebrow">Full name</span><input required autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} className="auth-input mt-2" placeholder="Your name"/></label><label className="block"><span className="eyebrow">Email address</span><input type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="auth-input mt-2" placeholder="you@example.com"/></label><label className="block"><span className="eyebrow">Password</span><span className="relative mt-2 block"><input type={showPassword ? "text" : "password"} required minLength={8} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="auth-input pr-12" placeholder="At least 8 characters"/><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-zinc-500 hover:text-white" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}</button></span></label><Button type="submit" disabled={loading} className="w-full">{loading ? "Creating account..." : "Create account"}</Button></form><p className="mt-8 border-t border-white/10 pt-6 text-center text-xs text-zinc-500">Already have an account? <Link href="/auth/login" className="ml-1 text-white underline underline-offset-4">Sign in <ArrowUpRight className="inline h-3 w-3"/></Link></p></>}
      </div></section>
    </main>
  );
}

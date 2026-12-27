"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/Button";
import { createClient } from "@/lib/supabase/client";

export default function RecoverPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    const redirectTo = window.location.origin + "/auth/callback?next=%2Fauth%2Freset-password";
    const { error: resetError } = await createClient().auth.resetPasswordForEmail(email.trim(), { redirectTo });
    if (resetError) setError(resetError.message);
    else setSent(true);
    setLoading(false);
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg items-center px-5 py-16">
      <div className="w-full">
        <p className="eyebrow">VOLTEX / Account recovery</p>
        <h1 className="mt-4 text-4xl font-bold uppercase leading-none tracking-editorial text-white">{sent ? "Check your inbox." : "Reset your password."}</h1>
        <p className="mt-4 text-sm leading-6 text-zinc-400">{sent ? "If an account exists for that address, a secure password reset link has been sent." : "Enter the email connected to your VOLTEX account and we’ll send a reset link."}</p>
        {error && <p role="alert" className="mt-5 border-l-2 border-red-400 bg-red-950/30 px-4 py-3 text-xs text-red-200">{error}</p>}
        {!sent && <form onSubmit={submit} className="mt-8 space-y-4"><label className="block"><span className="eyebrow">Email address</span><input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="auth-input mt-2" placeholder="you@example.com" /></label><Button type="submit" disabled={loading} className="w-full">{loading ? "Sending..." : "Send reset link"}</Button></form>}
        <Link href="/auth/login" className="mt-7 inline-block text-xs text-zinc-400 underline underline-offset-4 hover:text-white">Back to sign in</Link>
      </div>
    </main>
  );
}

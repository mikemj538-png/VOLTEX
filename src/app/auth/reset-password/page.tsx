"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/Button";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (password.length < 8) { setError("Use at least 8 characters."); return; }
    if (password !== confirm) { setError("Passwords do not match."); return; }
    setLoading(true);
    const { error: updateError } = await createClient().auth.updateUser({ password });
    if (updateError) setError(updateError.message);
    else { router.replace("/account"); router.refresh(); }
    setLoading(false);
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg items-center px-5 py-16">
      <div className="w-full">
        <p className="eyebrow">VOLTEX / Secure access</p>
        <h1 className="mt-4 text-4xl font-bold uppercase leading-none tracking-editorial text-white">Choose a new password.</h1>
        {error && <p role="alert" className="mt-5 border-l-2 border-red-400 bg-red-950/30 px-4 py-3 text-xs text-red-200">{error}</p>}
        <form onSubmit={submit} className="mt-8 space-y-4">
          <label className="block"><span className="eyebrow">New password</span><span className="relative mt-2 block"><input required minLength={8} type={visible ? "text" : "password"} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="auth-input pr-12" /><button type="button" onClick={() => setVisible((value) => !value)} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-zinc-500 hover:text-white" aria-label={visible ? "Hide password" : "Show password"}>{visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></span></label>
          <label className="block"><span className="eyebrow">Confirm password</span><input required minLength={8} type={visible ? "text" : "password"} autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} className="auth-input mt-2" /></label>
          <Button type="submit" disabled={loading} className="w-full">{loading ? "Updating..." : "Update password"}</Button>
        </form>
      </div>
    </main>
  );
}

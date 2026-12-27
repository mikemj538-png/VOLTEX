import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function safeNextPath(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/account";
  return value;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = safeNextPath(url.searchParams.get("next"));
  const supabase = await createClient();
  if (!code) {
    const failure = new URL("/auth/login", url.origin);
    failure.searchParams.set("error", "verification_link_invalid");
    return NextResponse.redirect(failure);
  }
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    const failure = new URL("/auth/login", url.origin);
    failure.searchParams.set("error", "verification_link_expired");
    return NextResponse.redirect(failure);
  }
  return NextResponse.redirect(new URL(next, url.origin));
}

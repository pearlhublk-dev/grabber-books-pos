"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { isSupabaseEnabled } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import { useBrand } from "@/components/brand/BrandProvider";

export function TopBar() {
  const router = useRouter();
  const { brand } = useBrand();

  async function logout() {
    if (isSupabaseEnabled) {
      await createClient().auth.signOut();
    } else {
      await fetch("/api/auth/login", { method: "DELETE" });
    }
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-surface-1/90 px-5 backdrop-blur">
      <div className="flex items-center gap-3">
        <Link href="/" className="flex items-center gap-2.5">
          {brand.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={brand.logoUrl} alt="" className="h-7 w-7 rounded object-cover" />
          ) : (
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-accent/15 font-mono text-xs font-bold text-accent">
              POS
            </div>
          )}
          <span className="text-base font-semibold tracking-tight text-text-strong">
            {brand.businessName || "GRABBER POS"}
          </span>
        </Link>
        <span className="hidden items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400 sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Terminal #01 • Online
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2/60 px-3 py-1.5 text-xs font-medium text-text-dim transition hover:border-accent hover:text-accent"
        >
          <span aria-hidden>🏠</span> Home
        </Link>
        <button
          onClick={logout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2/60 px-3 py-1.5 text-xs font-medium text-text-dim transition hover:border-danger/50 hover:text-danger"
        >
          <span aria-hidden>🚪</span> Sign out
        </button>
      </div>
    </header>
  );
}

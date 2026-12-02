"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Search } from "lucide-react";

export function MobileStickyCta() {
  const pathname = usePathname();
  if (pathname === "/request-quote") return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 px-4 py-2.5 shadow-[0_-8px_24px_rgba(7,19,39,0.08)] backdrop-blur-md xl:hidden">
      <div className="mx-auto flex max-w-lg items-center gap-2.5">
        <Link
          href="/track-shipment"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-[#0B1D3A] transition hover:bg-slate-50"
        >
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          Track
        </Link>
        <Link
          href="/request-quote"
          className="inline-flex flex-[2] items-center justify-center gap-1.5 rounded-lg bg-[#008CE6] px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-[#008CE6]/25 transition hover:bg-[#0077C7]"
        >
          Request a Quote
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

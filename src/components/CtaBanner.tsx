import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";

interface CtaBannerProps {
  title?: string;
  subtitle?: string;
}

export function CtaBanner({
  title = "Let’s move your cargo forward.",
  subtitle = "Speak with our freight desk for lane options, transit schedules, and tailored commercial quotes across ocean, air, road, and customs.",
}: CtaBannerProps) {
  return (
    <section className="relative overflow-hidden bg-[#071327] py-16 sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_50%,rgba(0,140,230,0.22),transparent_50%),radial-gradient(circle_at_85%_30%,rgba(245,168,0,0.14),transparent_45%)]"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 rounded-2xl border border-white/15 bg-white/[0.04] p-8 backdrop-blur-md sm:p-12 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F5A800]">
              Global Operations Desk
            </p>
            <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
              {title}
            </h2>
            <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
              {subtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <Link
              href="/request-quote"
              className="inline-flex items-center gap-2 rounded-lg bg-[#008CE6] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#008CE6]/30 transition hover:bg-[#0077C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A800]"
            >
              Request a Quote
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/track-shipment"
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/5 px-5 py-3.5 text-sm font-semibold text-white transition hover:border-white/50 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008CE6]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Track Shipment
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

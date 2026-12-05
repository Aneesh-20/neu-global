import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  breadcrumbs?: { label: string; href?: string }[];
  actionLabel?: string;
  actionHref?: string;
  secondaryActionLabel?: string;
  secondaryActionHref?: string;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumbs,
  actionLabel,
  actionHref,
  secondaryActionLabel,
  secondaryActionHref,
}: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden bg-[#071327] pt-32 pb-16 sm:pt-36 sm:pb-20 text-white">
      {/* Subtle architectural grid & ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(0,140,230,0.22),transparent_48%),radial-gradient(circle_at_85%_75%,rgba(245,168,0,0.12),transparent_42%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-slate-300/80">
            {breadcrumbs.map((crumb, index) => (
              <span key={crumb.label} className="flex items-center gap-2">
                {index > 0 ? <span aria-hidden="true">/</span> : null}
                {crumb.href ? (
                  <Link href={crumb.href} className="hover:text-white transition-colors">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-slate-100 font-medium">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        ) : null}

        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-4">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#008CE6]/35 bg-[#008CE6]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#7CC8FF]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F5A800]" />
              {eyebrow}
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {title}
            </h1>
            <p className="text-base leading-relaxed text-slate-300 sm:text-lg">
              {description}
            </p>
          </div>

          {(actionLabel && actionHref) || (secondaryActionLabel && secondaryActionHref) ? (
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              {secondaryActionLabel && secondaryActionHref ? (
                <Link
                  href={secondaryActionHref}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-white/50 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008CE6]"
                >
                  {secondaryActionLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : null}
              {actionLabel && actionHref ? (
                <Link
                  href={actionHref}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#008CE6] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#008CE6]/25 transition hover:bg-[#0077C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A800]"
                >
                  {actionLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

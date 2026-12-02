import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Info } from "lucide-react";
import { siteConfig } from "@/config/site";
import { servicesData } from "@/data/logistics";
import { PageHeader } from "@/components/PageHeader";
import { CtaBanner } from "@/components/CtaBanner";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Freight & Supply Chain Services",
  description: `Explore ${siteConfig.companyName} services: Ocean Freight, Air Freight, Road Transport, Warehousing, Customs Clearance, Project Cargo, and Supply Chain Solutions.`,
};

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Freight & Logistics Services"
        title="Multimodal capabilities tailored for global trade"
        description="Every cargo profile demands its own balance of transit velocity, security, regulatory accuracy, and cost control. Review our seven core service lines below."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Services" }]}
        actionLabel="Request a Quote"
        actionHref="/request-quote"
      />

      {/* Quick Anchor Navigator */}
      <nav
        aria-label="Service Quick Navigation"
        className="sticky top-[64px] z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
          {servicesData.map((srv) => (
            <a
              key={srv.slug}
              href={`#${srv.slug}`}
              className="whitespace-nowrap rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-[#0B1D3A] transition hover:border-[#008CE6] hover:bg-[#008CE6]/5 hover:text-[#008CE6]"
            >
              {srv.shortTitle}
            </a>
          ))}
        </div>
      </nav>

      {/* Detailed Service Sections */}
      <div className="divide-y divide-slate-200">
        {servicesData.map((service, index) => {
          const isReversed = index % 2 === 1;
          return (
            <section
              key={service.slug}
              id={service.slug}
              className="scroll-mt-32 py-16 sm:py-24"
            >
              <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-14 lg:px-8">
                {/* Media Column */}
                <Reveal className={`lg:col-span-6 ${isReversed ? "lg:order-2" : ""}`}>
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-slate-200 bg-[#071327] shadow-xl">
                    <Image
                      src={service.image}
                      alt={service.imageAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#071327]/70 via-transparent to-transparent" />
                    <span className="absolute bottom-4 left-4 rounded-full border border-white/20 bg-[#071327]/80 px-3.5 py-1 font-mono text-xs font-medium text-white backdrop-blur-sm">
                      {service.modeTag}
                    </span>
                  </div>
                </Reveal>

                {/* Content Column */}
                <Reveal delayMs={80} className={`lg:col-span-6 ${isReversed ? "lg:order-1" : ""}`}>
                  <div className="space-y-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#008CE6]">
                        0{index + 1} · Freight Discipline
                      </p>
                      <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0B1D3A] sm:text-3xl">
                        {service.title}
                      </h2>
                      <p className="mt-3 text-base leading-relaxed text-slate-600">
                        {service.description}
                      </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="rounded-xl border border-slate-200 bg-[#F6F8FB] p-4">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1D3A]">
                          Core Capabilities
                        </h3>
                        <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700">
                          {service.capabilities.map((cap) => (
                            <li key={cap} className="flex items-start gap-2">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#008CE6]" />
                              <span>{cap}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="space-y-4">
                        <div className="rounded-xl border border-slate-200 bg-white p-4">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1D3A]">
                            Ideal Cargo
                          </h3>
                          <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-600">
                            {service.idealCargo.map((cargo) => (
                              <li key={cargo}>• {cargo}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-4">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1D3A]">
                            Key Benefits
                          </h3>
                          <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-600">
                            {service.benefits.map((b) => (
                              <li key={b}>• {b}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* Clear Freight Terminology */}
                    <div className="rounded-xl border border-[#008CE6]/20 bg-[#008CE6]/[0.04] p-4">
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B1D3A]">
                        <Info className="h-3.5 w-3.5 text-[#008CE6]" aria-hidden="true" />
                        Key Logistics Terms
                      </p>
                      <dl className="mt-2 grid gap-2 sm:grid-cols-2 text-xs">
                        {service.keyTerms.map((kt) => (
                          <div key={kt.term}>
                            <dt className="font-semibold text-[#0B1D3A]">{kt.term}</dt>
                            <dd className="text-slate-600">{kt.meaning}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <Link
                        href={`/request-quote?mode=${encodeURIComponent(service.quoteMode)}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#008CE6] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0077C7]"
                      >
                        Quote {service.shortTitle}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <Link
                        href="/contact"
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-[#0B1D3A] transition hover:bg-slate-50"
                      >
                        Consult Operations Desk
                      </Link>
                    </div>
                  </div>
                </Reveal>
              </div>
            </section>
          );
        })}
      </div>

      {/* Standard Terms Anchor */}
      <section id="terms" className="border-t border-slate-200 bg-[#F6F8FB] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h3 className="font-display text-lg font-bold text-[#0B1D3A]">
              Standard Trading & Freight Governance
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              All shipments coordinated by {siteConfig.companyName} operate under applicable
              international conventions (Hague-Visby, Warsaw/Montreal, CMR) and standard forwarding
              trading terms confirmed per commercial quotation and Bill of Lading / Air Waybill.
            </p>
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Layers } from "lucide-react";
import { siteConfig } from "@/config/site";
import { industriesData } from "@/data/logistics";
import { PageHeader } from "@/components/PageHeader";
import { CtaBanner } from "@/components/CtaBanner";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Industries We Serve",
  description: `Specialized B2B logistics solutions from ${siteConfig.companyName} for Automotive, Retail & E-Commerce, Industrial Manufacturing, Healthcare & Pharma, Technology, and Energy.`,
};

export default function IndustriesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Industry Solutions"
        title="Sector-specific logistics built around cargo reality"
        description="Different sectors carry distinct regulatory, velocity, and handling demands. Our industry teams align modal mix, customs workflows, and staging protocols to each vertical."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Industries" }]}
        actionLabel="Discuss Your Industry"
        actionHref="/request-quote"
      />

      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          {industriesData.map((industry, idx) => (
            <Reveal key={industry.slug} delayMs={idx * 45}>
              <article
                id={industry.slug}
                className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-[#008CE6]/40 hover:shadow-md sm:p-10"
              >
                <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                  <div className="lg:col-span-5 space-y-4">
                    <div className="inline-flex items-center gap-2 rounded-full bg-[#008CE6]/10 px-3 py-1 font-mono text-xs font-semibold text-[#008CE6]">
                      <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                      {industry.modalMix}
                    </div>
                    <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1D3A] sm:text-3xl">
                      {industry.title}
                    </h2>
                    <p className="text-sm font-semibold text-[#008CE6]">{industry.subtitle}</p>
                    <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                      {industry.summary}
                    </p>
                  </div>

                  <div className="lg:col-span-7 grid gap-5 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 bg-[#F6F8FB] p-5">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Operational Challenge
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                        {industry.challenges}
                      </p>
                      <div className="mt-4 border-t border-slate-200 pt-3">
                        <p className="text-xs font-semibold text-[#0B1D3A]">Key Focus</p>
                        <p className="mt-1 text-xs text-slate-600">{industry.highlight}</p>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5">
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B1D3A]">
                          How {siteConfig.shortName} Executes
                        </h3>
                        <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
                          {industry.solutions.map((sol) => (
                            <li key={sol} className="flex items-start gap-2">
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#008CE6]" />
                              <span>{sol}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-6 pt-3 border-t border-slate-100">
                        <Link
                          href={`/request-quote?cargoType=${encodeURIComponent(industry.title)}`}
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#008CE6] hover:text-[#0077C7]"
                        >
                          Request {industry.title} Quote
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <CtaBanner />
    </>
  );
}

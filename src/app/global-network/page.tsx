import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Globe2, Headphones, Anchor, Plane, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/config/site";
import { networkHubs } from "@/data/logistics";
import { PageHeader } from "@/components/PageHeader";
import { GlobalNetworkMap } from "@/components/GlobalNetworkMap";
import { CtaBanner } from "@/components/CtaBanner";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Global Network",
  description: `Explore ${siteConfig.companyName} regional hubs, maritime & air trade corridors, and border support capabilities across ${siteConfig.primaryRegions}.`,
};

const NETWORK_CAPABILITIES = [
  {
    title: "Port & Maritime Gateways",
    detail:
      "Coordinated FCL, LCL, and breakbulk access across major deep-water container terminals and feeder ports.",
    icon: Anchor,
  },
  {
    title: "International Air Corridors",
    detail:
      "Scheduled block-space consolidations and express uplift connecting major manufacturing hubs with global airports.",
    icon: Plane,
  },
  {
    title: "Synchronized Customs & ICDs",
    detail:
      "Pre-arrival brokerage coordination bridging port terminals, inland container depots, and bonded warehouses.",
    icon: ShieldCheck,
  },
  {
    title: "Follow-the-Sun Operations",
    detail:
      "Round-the-clock milestone tracking and exception handling across Asian, Middle Eastern, European, and American time zones.",
    icon: Headphones,
  },
];

export default function GlobalNetworkPage() {
  return (
    <>
      <PageHeader
        eyebrow="Global Network"
        title={`Connecting ${siteConfig.primaryRegions}`}
        description="Explore our primary trade corridors, regional transshipment hubs, and multimodal support architecture. Specific local port desks and partner agency details can be configured directly for your live deployment."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Global Network" }]}
        actionLabel="Check Lane Availability"
        actionHref="/request-quote"
      />

      {/* Interactive Map Section */}
      <section className="bg-[#F6F8FB] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <GlobalNetworkMap />
        </div>
      </section>

      {/* Regional Corridor Cards */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#008CE6]">
                Corridor Breakdown
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#0B1D3A]">
                Regional hubs & trade lane focus
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Each regional corridor below represents active multimodal routing capabilities
                without claiming unverified branch addresses.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {networkHubs.map((hub, idx) => (
              <Reveal key={hub.id} delayMs={idx * 60}>
                <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#008CE6]">
                        <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {hub.corridorLabel}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-xl font-bold text-[#0B1D3A]">
                      {hub.region}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {hub.description}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {hub.tradeLanes.map((lane) => (
                        <span
                          key={lane}
                          className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-[#0B1D3A]"
                        >
                          {lane}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="mt-6 border-t border-slate-100 pt-4">
                    <Link
                      href={`/request-quote?origin=${encodeURIComponent(hub.region)}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#008CE6] hover:text-[#0077C7]"
                    >
                      Quote corridor
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Support Capabilities */}
      <section className="border-t border-slate-200 bg-[#071327] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {NETWORK_CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <div
                  key={cap.title}
                  className="rounded-2xl border border-white/10 bg-[#0D1E3A] p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#008CE6]/15 text-[#7CC8FF]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-white">{cap.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{cap.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}

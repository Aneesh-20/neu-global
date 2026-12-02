import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, Eye, ShieldCheck, Target, Users } from "lucide-react";
import { siteConfig } from "@/config/site";
import { PageHeader } from "@/components/PageHeader";
import { CtaBanner } from "@/components/CtaBanner";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "About Us",
  description: `Learn about ${siteConfig.companyName} — our operational mission, leadership philosophy, core values, and multimodal freight capabilities.`,
};

const CORE_VALUES = [
  {
    title: "Operational Accountability",
    description:
      "Every booking carries named desk ownership from pickup through customs release and final-mile proof of delivery.",
    icon: ShieldCheck,
  },
  {
    title: "Precision Over Volume",
    description:
      "We prioritize clean documentation, schedule integrity, and proactive exception resolution rather than chasing unmanageable tonnage.",
    icon: Target,
  },
  {
    title: "Border Clarity",
    description:
      "Pre-arrival tariff review and transparent regulatory alignment eliminate avoidable port holds and terminal penalties.",
    icon: Compass,
  },
  {
    title: "Human Partnership",
    description:
      "Digital tracking matters—but when port congestion or urgent line-downs strike, experienced operators step in immediately.",
    icon: Users,
  },
];

// Configurable milestones — update years and factual company history in one place
const MILESTONES = [
  {
    phase: "[Year / Phase 01]",
    title: "Foundation & Freight Forwarding Desk",
    detail:
      "Established core ocean and air freight coordination focused on reliable trade execution and direct shipper communication.",
  },
  {
    phase: "[Year / Phase 02]",
    title: "Integrated Customs & Overland Expansion",
    detail:
      "Added in-house customs advisory, port drayage, and FTL/LTL road transport to unify origin-to-destination accountability.",
  },
  {
    phase: "[Year / Phase 03]",
    title: "Warehousing & Project Cargo Capabilities",
    detail:
      "Expanded into regional fulfillment staging, cross-docking, and engineered out-of-gauge project logistics for industrial accounts.",
  },
  {
    phase: "[Current Stage]",
    title: "Multimodal Global Corridor Control",
    detail: `Operating across ${siteConfig.primaryRegions} with unified Sea-Air, FCL/LCL, customs, and supply-chain solutions.`,
  },
];

// Configurable company benchmarks — replace bracketed values once verified metrics are finalized
const CAPABILITY_STATS = [
  { label: "Operational Modalities", value: "7 Core", note: "Ocean, Air, Road, Customs, 3PL, Project, 4PL" },
  { label: "Active Trade Regions", value: "[X]+ Hubs", note: "Configurable regional gateway footprint" },
  { label: "Operations Support", value: "24/7 Desk", note: "Continuous milestone & exception monitoring" },
  { label: "Years of Domain Focus", value: "[XX]+ Yrs", note: "Editable leadership & operator tenure" },
];

const LEADERSHIP_DESKS = [
  {
    role: "Executive & Trade Strategy",
    name: "[Leadership Name Placeholder]",
    focus: "Carrier partnerships, trade corridor expansion, and enterprise SLA governance.",
  },
  {
    role: "Ocean & Air Operations",
    name: "[Operations Head Placeholder]",
    focus: "Vessel/flight allocation management, Sea-Air routing, and schedule recovery.",
  },
  {
    role: "Customs & Trade Compliance",
    name: "[Compliance Lead Placeholder]",
    focus: "HS tariff governance, regulatory pre-clearance, and audit-ready brokerage.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About Our Company"
        title={`Moving business without borders—with clarity and accountability.`}
        description={`${siteConfig.companyName} is an enterprise-focused freight forwarding and supply chain operator connecting ${siteConfig.primaryRegions} across ocean, air, road, customs, and project logistics.`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
        actionLabel="Speak With Our Team"
        actionHref="/contact"
      />

      {/* Brand Story */}
      <section className="py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
          <Reveal className="lg:col-span-6">
            <div className="space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#008CE6]">
                Our Story
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#0B1D3A] sm:text-4xl">
                Built around what shippers actually need when cargo is in motion
              </h2>
              <p className="text-base leading-relaxed text-slate-600">
                International trade rarely breaks down because of a lack of ships or aircraft—it
                breaks down in the handoffs between vendors, forwarders, customs brokers, and
                inland carriers. {siteConfig.companyName} was structured to close those gaps under a
                single operational standard.
              </p>
              <p className="text-base leading-relaxed text-slate-600">
                Whether managing weekly container consolidations, urgent air uplift, bonded
                distribution, or complex heavy-lift equipment, our teams combine practical field
                experience with clean, milestone-driven communication.
              </p>
              <div className="pt-2 flex flex-wrap gap-4">
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B1D3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#132B52]"
                >
                  Explore Services
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/global-network"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-[#0B1D3A] transition hover:bg-slate-50"
                >
                  View Network Reach
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal delayMs={100} className="lg:col-span-6">
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-slate-200 shadow-xl">
              <Image
                src="/images/customs-port.jpg"
                alt="Operations command office overlooking port container cranes at twilight"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="border-y border-slate-200 bg-[#F6F8FB] py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <Reveal>
            <div className="h-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#008CE6]/10 text-[#008CE6]">
                <Target className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-display text-2xl font-bold text-[#0B1D3A]">Our Mission</h3>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                To deliver predictable, compliant, and transparent international freight execution
                that lets manufacturing, retail, healthcare, and industrial businesses scale across
                borders without supply-chain friction.
              </p>
            </div>
          </Reveal>

          <Reveal delayMs={80}>
            <div className="h-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5A800]/15 text-[#B47800]">
                <Eye className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-display text-2xl font-bold text-[#0B1D3A]">Our Vision</h3>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                To be the trusted multimodal logistics partner of choice across India and global
                trade corridors—recognized for operational rigor, candid communication, and resilient
                supply chain design.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Capability Statistics */}
      <section className="bg-[#071327] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F5A800]">
                Global Capability Snapshot
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
                Operational scope & configurable company metrics
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Bracketed figures are placeholders ready for your verified company statistics.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CAPABILITY_STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-[#0D1E3A] p-6"
              >
                <p className="font-display text-3xl font-bold text-[#7CC8FF]">{stat.value}</p>
                <p className="mt-2 text-sm font-semibold text-white">{stat.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Refined Timeline */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#008CE6]">
                Evolution & Milestones
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#0B1D3A] sm:text-4xl">
                Structured growth across capabilities
              </h2>
              <p className="text-sm text-slate-600">
                Update phase years below to reflect your verified company history.
              </p>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {MILESTONES.map((item, idx) => (
              <Reveal key={item.title} delayMs={idx * 70}>
                <div className="relative h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <span className="inline-block rounded-full bg-[#008CE6]/10 px-3 py-1 font-mono text-xs font-semibold text-[#008CE6]">
                    {item.phase}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-[#0B1D3A]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.detail}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Core Values & Leadership Structure */}
      <section className="border-t border-slate-200 bg-[#F6F8FB] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          <div>
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#008CE6]">
                Values
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#0B1D3A]">
                Principles guiding every shipment
              </h2>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {CORE_VALUES.map((val) => {
                const Icon = val.icon;
                return (
                  <div
                    key={val.title}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#071327] text-[#F5A800]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-[#0B1D3A]">
                      {val.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {val.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#008CE6]">
                Leadership & Operational Governance
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1D3A] sm:text-3xl">
                Experienced hands leading key operational desks
              </h2>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {LEADERSHIP_DESKS.map((desk) => (
                <div
                  key={desk.role}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#008CE6]">
                    {desk.role}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-bold text-[#0B1D3A]">
                    {desk.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{desk.focus}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}

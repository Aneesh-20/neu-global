import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Globe2,
  Headphones,
  Layers,
  MapPin,
  PackageCheck,
  PlaneTakeoff,
  Route,
  ShieldCheck,
  Ship,
  Truck,
  Warehouse,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  industriesData,
  insightsData,
  servicesData,
  trustPillars,
} from "@/data/logistics";
import { QuickQuoteForm } from "@/components/QuickQuoteForm";
import { GlobalNetworkMap } from "@/components/GlobalNetworkMap";
import { SailingScheduleBoard } from "@/components/SailingScheduleBoard";
import { CtaBanner } from "@/components/CtaBanner";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: `${siteConfig.companyName} | ${siteConfig.tagline}`,
  description: siteConfig.description,
};

const TRUST_ICONS = {
  globe: Globe2,
  clock: Clock,
  headset: Headphones,
  shield: ShieldCheck,
};

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Plan",
    detail:
      "Lane modeling, carrier allocation, HS code review, and equipment selection matched to your schedule and landed-cost targets.",
    icon: Route,
  },
  {
    step: "02",
    title: "Move",
    detail:
      "Seamless origin pickup, export customs release, and space-protected ocean, air, or overland linehaul execution.",
    icon: Ship,
  },
  {
    step: "03",
    title: "Track",
    detail:
      "Structured milestone visibility across transshipment nodes with proactive exception alerts before delays compound.",
    icon: MapPin,
  },
  {
    step: "04",
    title: "Deliver",
    detail:
      "Pre-cleared destination customs, bonded warehousing or cross-docking, and timed final-mile dock delivery with ePOD.",
    icon: PackageCheck,
  },
];

const WHY_CHOOSE_POINTS = [
  {
    title: "Single-Point Operational Accountability",
    description:
      "From origin pickup and customs filing to final-mile delivery, one dedicated coordination desk owns the complete shipment lifecycle.",
    icon: Layers,
  },
  {
    title: "Pre-Arrival Compliance Discipline",
    description:
      "We audit HS classifications, invoices, and Incoterms prior to departure so shipments clear borders predictably without avoidable terminal storage.",
    icon: ShieldCheck,
  },
  {
    title: "Multimodal Capacity Flexibility",
    description:
      "Switch smoothly between FCL/LCL ocean, priority air, Sea-Air hybrids, and domestic trucking when demand or port schedules shift.",
    icon: PlaneTakeoff,
  },
  {
    title: "Proactive Milestone Communication",
    description:
      "Clear exception-based updates and realistic transit windows keep procurement, plant, and finance teams aligned without chasing carriers.",
    icon: Truck,
  },
];

export default function HomePage() {
  const featuredServices = servicesData.slice(0, 6);

  return (
    <>
      {/* 1. HERO SECTION */}
      <section className="relative flex min-h-[88vh] items-center overflow-hidden bg-[#071327] pt-28 pb-16 text-white sm:pt-32 sm:pb-20">
        {/* Background photography with slow drift */}
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          <Image
            src="/images/hero-maritime.jpg"
            alt="Illuminated maritime port gantry cranes at twilight"
            fill
            priority
            sizes="100vw"
            className="animate-hero-drift object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071327] via-[#071327]/88 to-[#071327]/72" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071327] via-transparent to-[#071327]/60" />

          {/* Luxury illuminated maritime trade route overlay with animated beacon tracers */}
          <svg
            viewBox="0 0 1440 720"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="heroGoldArc" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0398F0" stopOpacity="0.2" />
                <stop offset="50%" stopColor="#E5C57B" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#0398F0" stopOpacity="0.2" />
              </linearGradient>
              <radialGradient id="beaconGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFF7D6" stopOpacity="1" />
                <stop offset="45%" stopColor="#E5C57B" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#E5C57B" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path
              id="heroArcPrimary"
              d="M -40 520 Q 380 280 860 360 T 1500 180"
              fill="none"
              stroke="url(#heroGoldArc)"
              strokeWidth="1.8"
              className="animate-route-dash"
            />
            <path
              id="heroArcSecondary"
              d="M 120 640 Q 560 440 1020 460 T 1480 310"
              fill="none"
              stroke="#C89A3B"
              strokeWidth="1.25"
              strokeOpacity="0.55"
              className="animate-route-dash"
            />
            <circle r="11" fill="url(#beaconGlow)">
              <animateMotion dur="9s" repeatCount="indefinite" path="M -40 520 Q 380 280 860 360 T 1500 180" />
            </circle>
            <circle r="3.2" fill="#FFF7D6">
              <animateMotion dur="9s" repeatCount="indefinite" path="M -40 520 Q 380 280 860 360 T 1500 180" />
            </circle>
            <circle r="9" fill="url(#beaconGlow)">
              <animateMotion dur="12s" begin="3s" repeatCount="indefinite" path="M 120 640 Q 560 440 1020 460 T 1480 310" />
            </circle>
            <circle r="2.8" fill="#7CC8FF">
              <animateMotion dur="12s" begin="3s" repeatCount="indefinite" path="M 120 640 Q 560 440 1020 460 T 1480 310" />
            </circle>
          </svg>
        </div>

        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
          {/* Hero Editorial Copy */}
          <div className="space-y-6 lg:col-span-7">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#7CC8FF] backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-[#F5A800]" />
              <span>{siteConfig.tagline}</span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-200">{siteConfig.primaryRegions}</span>
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Logistics that keeps{" "}
              <span className="bg-gradient-to-r from-[#7CC8FF] via-white to-[#F5A800] bg-clip-text text-transparent">
                your world moving.
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Reliable end-to-end global freight forwarding across ocean, air, road, customs
              clearance, warehousing, and engineered project cargo—built for enterprises that
              demand predictability across borders.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/request-quote"
                className="inline-flex items-center gap-2 rounded-lg bg-[#008CE6] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#008CE6]/30 transition hover:bg-[#0077C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A800]"
              >
                Request a Quote
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/track-shipment"
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-white/50 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008CE6]"
              >
                <Ship className="h-4 w-4" aria-hidden="true" />
                Sailing Schedule
              </Link>
              <Link
                href="/weekly-schedule"
                className="inline-flex items-center gap-2 rounded-lg border border-[#F5A800]/50 bg-[#F5A800]/15 px-5 py-3.5 text-sm font-semibold text-[#FDE68A] backdrop-blur-sm transition hover:bg-[#F5A800] hover:text-[#071327] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A800]"
              >
                Weekly Schedule
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {/* Subtle operational capabilities strip inside hero */}
            <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6 text-xs text-slate-300 sm:max-w-lg">
              <div>
                <p className="font-display text-sm font-bold text-white">Ocean & Air</p>
                <p className="mt-0.5 text-slate-400">FCL, LCL & Priority Uplift</p>
              </div>
              <div>
                <p className="font-display text-sm font-bold text-white">Customs Desk</p>
                <p className="mt-0.5 text-slate-400">Pre-Arrival Compliance</p>
              </div>
              <div>
                <p className="font-display text-sm font-bold text-white">Project & 3PL</p>
                <p className="mt-0.5 text-slate-400">Heavy Lift & Warehousing</p>
              </div>
            </div>
          </div>

          {/* Floating Quick-Quote Form */}
          <div className="lg:col-span-5">
            <QuickQuoteForm />
          </div>
        </div>
      </section>

      {/* 2. TRUST STRIP */}
      <section aria-label="Operational Commitments" className="border-b border-slate-200 bg-[#F6F8FB]">
        <div className="mx-auto grid max-w-7xl gap-px bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
          {trustPillars.map((pillar) => {
            const Icon = TRUST_ICONS[pillar.icon];
            return (
              <div
                key={pillar.title}
                className="flex items-start gap-4 bg-[#F6F8FB] px-6 py-6 sm:px-7"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#008CE6] shadow-sm ring-1 ring-slate-200/80">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-sm font-bold text-[#0B1D3A]">
                    {pillar.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    {pillar.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. SERVICES OVERVIEW (6 High-End Cards) */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#008CE6]">
                  Core Freight Capabilities
                </p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-[#0B1D3A] sm:text-4xl">
                  Integrated logistics engineered for every corridor
                </h2>
                <p className="text-base text-slate-600">
                  Six core operational disciplines backed by unified control-tower oversight and
                  end-to-end supply chain solutions.
                </p>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#008CE6] hover:text-[#0077C7]"
              >
                Explore all services
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service, idx) => (
              <Reveal key={service.slug} delayMs={idx * 60}>
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#008CE6]/40 hover:shadow-xl hover:shadow-slate-200/70">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#071327]">
                    <Image
                      src={service.image}
                      alt={service.imageAlt}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#071327]/75 via-[#071327]/15 to-transparent" />
                    <span className="absolute bottom-3 left-4 rounded-full border border-white/20 bg-[#071327]/75 px-3 py-1 font-mono text-[11px] font-medium text-white backdrop-blur-sm">
                      {service.modeTag}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-xl font-bold text-[#0B1D3A] group-hover:text-[#008CE6] transition-colors">
                      {service.title}
                    </h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">
                      {service.summary}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <Link
                        href={`/services#${service.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1D3A] hover:text-[#008CE6]"
                      >
                        Capabilities
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                      <Link
                        href={`/request-quote?mode=${encodeURIComponent(service.quoteMode)}`}
                        className="text-xs font-semibold text-[#008CE6] hover:underline"
                      >
                        Quote Mode
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          {/* Integrated Supply Chain Callout */}
          <Reveal delayMs={120}>
            <div className="mt-8 flex flex-col items-start justify-between gap-6 rounded-2xl border border-slate-200 bg-[#F6F8FB] p-6 sm:flex-row sm:items-center sm:p-8">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#071327] text-[#F5A800]">
                  <Warehouse className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#008CE6]">
                    End-to-End Program
                  </p>
                  <h3 className="font-display text-lg font-bold text-[#0B1D3A]">
                    Need unified Supply Chain Solutions across multiple modes?
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Consolidate origin PO management, Sea-Air hybrids, customs brokerage, and 3PL
                    distribution under one operational control tower.
                  </p>
                </div>
              </div>
              <Link
                href="/services#supply-chain-solutions"
                className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#0B1D3A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#132B52]"
              >
                Explore Solutions
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3B. ACTIVE SAILING SCHEDULES (Visible automatically whenever schedules are populated) */}
      <SailingScheduleBoard compact wrapSection />

      {/* 4. WHY CHOOSE US */}
      <section className="bg-[#071327] py-20 text-white sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <Reveal className="lg:col-span-5">
              <div className="space-y-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F5A800]">
                  Operational Precision
                </p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  Built for B2B reliability, not empty volume claims.
                </h2>
                <p className="text-base leading-relaxed text-slate-300">
                  Enterprise supply chains depend on disciplined execution—verified carrier space,
                  error-free border paperwork, and candid communication whenever market conditions
                  shift.
                </p>
                <div className="space-y-2.5 pt-2 text-sm text-slate-200">
                  {[
                    "Transparent milestone checkpoints across every leg",
                    "Aligned freight forwarding and customs compliance teams",
                    "Scalable capacity for routine replenishment or urgent charters",
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-2.5">
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-[#008CE6]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-3">
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#7CC8FF] hover:text-white"
                  >
                    Read our operational philosophy
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Reveal>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {WHY_CHOOSE_POINTS.map((point, idx) => {
                const Icon = point.icon;
                return (
                  <Reveal key={point.title} delayMs={idx * 70}>
                    <div className="h-full rounded-2xl border border-white/10 bg-[#0D1E3A]/85 p-6 transition hover:border-[#008CE6]/50">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#008CE6]/15 text-[#7CC8FF]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3 className="mt-4 font-display text-lg font-bold text-white">
                        {point.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-300">
                        {point.description}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. GLOBAL NETWORK SECTION */}
      <section className="bg-[#F6F8FB] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mb-12 max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#008CE6]">
                Global Network
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#0B1D3A] sm:text-4xl">
                Connected trade corridors across {siteConfig.primaryRegions}
              </h2>
              <p className="text-base text-slate-600">
                Inspect our primary maritime, air, and overland trade lanes connecting Indian
                gateways with key global manufacturing and consumption markets.
              </p>
            </div>
          </Reveal>

          <Reveal delayMs={80}>
            <GlobalNetworkMap compact />
          </Reveal>
        </div>
      </section>

      {/* 6. FEATURED INDUSTRIES */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#008CE6]">
                  Sector Expertise
                </p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-[#0B1D3A] sm:text-4xl">
                  Tailored logistics across specialized industries
                </h2>
              </div>
              <Link
                href="/industries"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#008CE6] hover:text-[#0077C7]"
              >
                View all industry solutions
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {industriesData.map((ind, idx) => (
              <Reveal key={ind.slug} delayMs={idx * 55}>
                <Link
                  href={`/industries#${ind.slug}`}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#008CE6]/50 hover:shadow-lg hover:shadow-slate-200/60"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#008CE6]">
                        {ind.modalMix}
                      </span>
                      <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-[#008CE6]" />
                    </div>
                    <h3 className="mt-3 font-display text-xl font-bold text-[#0B1D3A]">
                      {ind.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{ind.summary}</p>
                  </div>
                  <p className="mt-5 border-t border-slate-100 pt-3.5 text-xs font-medium text-slate-500">
                    {ind.highlight}
                  </p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. VISUAL PROCESS: PLAN -> MOVE -> TRACK -> DELIVER */}
      <section className="border-y border-slate-200 bg-[#F6F8FB] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#008CE6]">
                Execution Architecture
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-[#0B1D3A] sm:text-4xl">
                Plan → Move → Track → Deliver
              </h2>
              <p className="text-base text-slate-600">
                A structured four-stage workflow designed to remove ambiguity from multi-leg
                international freight.
              </p>
            </div>
          </Reveal>

          <div className="relative mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.step} delayMs={idx * 80}>
                  <div className="relative h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold tracking-widest text-[#F5A800]">
                        STEP {item.step}
                      </span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#071327] text-white">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold text-[#0B1D3A]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.detail}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. LATEST INSIGHTS / LOGISTICS UPDATES */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl space-y-3">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#008CE6]">
                  Logistics Insights
                </p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-[#0B1D3A] sm:text-4xl">
                  Trade briefs & supply chain perspectives
                </h2>
              </div>
              <Link
                href="/insights"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#008CE6] hover:text-[#0077C7]"
              >
                Read all insights
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {insightsData.map((article, idx) => (
              <Reveal key={article.slug} delayMs={idx * 70}>
                <article className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-[#008CE6]/40 hover:shadow-md">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-full bg-[#008CE6]/10 px-2.5 py-1 font-semibold text-[#008CE6]">
                        {article.category}
                      </span>
                      <span className="text-slate-500">
                        {article.date} · {article.readTime}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold leading-snug text-[#0B1D3A]">
                      {article.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                      {article.excerpt}
                    </p>
                  </div>
                  <div className="mt-6 border-t border-slate-100 pt-4">
                    <Link
                      href={`/insights#${article.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1D3A] hover:text-[#008CE6]"
                    >
                      Read briefing
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 9. FINAL CTA */}
      <CtaBanner />
    </>
  );
}

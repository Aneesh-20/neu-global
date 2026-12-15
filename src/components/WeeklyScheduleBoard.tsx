"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  FileDown,
  Globe,
  Loader2,
  Mail,
  Phone,
  Search,
  Ship,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { exportWeeklyBulletinPdf, groupWeeklyRows } from "@/lib/export-weekly-pdf";
import type { WeeklyScheduleRecord } from "@/lib/weekly-schedule-store";

function formatDdmmyyyy(raw: string): string {
  const clean = raw.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean);
  if (iso) {
    return `${iso[3]}-${iso[2]}-${iso[1]}`;
  }
  return clean || "—";
}

const CORRIDOR_ACCENTS = ["#0398F0", "#04A6A8", "#C89A3B", "#0A2E6C"];

export function WeeklyScheduleBoard() {
  const [schedules, setSchedules] = useState<WeeklyScheduleRecord[]>([]);
  const [weekLabel, setWeekLabel] = useState("WEEK 51");
  const [loaded, setLoaded] = useState(false);
  const [directionTab, setDirectionTab] = useState<"import" | "export">("export");
  const [vesselQuery, setVesselQuery] = useState("");
  const [exportingPdf, setExportingPdf] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/weekly-schedule")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setSchedules(Array.isArray(data.schedules) ? data.schedules : []);
        if (typeof data.weekLabel === "string" && data.weekLabel.trim()) {
          setWeekLabel(data.weekLabel.trim());
        }
      })
      .catch(() => {
        if (active) setSchedules([]);
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const importRows = useMemo(
    () => schedules.filter((s) => s.direction === "import"),
    [schedules]
  );

  const exportRows = useMemo(
    () => schedules.filter((s) => s.direction === "export"),
    [schedules]
  );

  const exportWeekLabel = exportRows[0]?.weekLabel || weekLabel;
  const importWeekLabel = importRows[0]?.weekLabel || "WEEK 50";
  const activeWeekLabel = directionTab === "export" ? exportWeekLabel : importWeekLabel;
  const activeRows = directionTab === "import" ? importRows : exportRows;

  const filteredRows = useMemo(() => {
    const q = vesselQuery.trim().toLowerCase();
    if (!q) return activeRows;
    return activeRows.filter(
      (row) =>
        row.pol.toLowerCase().includes(q) ||
        row.pod.toLowerCase().includes(q) ||
        row.vesselVoyage.toLowerCase().includes(q) ||
        (row.regionGroup || "").toLowerCase().includes(q) ||
        (row.stuffingAt || "").toLowerCase().includes(q)
    );
  }, [activeRows, vesselQuery]);

  const sections = useMemo(
    () => groupWeeklyRows(filteredRows, directionTab),
    [filteredRows, directionTab]
  );

  if (!loaded) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-sm text-slate-500">
        Loading weekly sailing schedule...
      </div>
    );
  }

  if (schedules.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
        Weekly schedule entries will appear here once published.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Separate Selector: Import Schedule vs Export Schedule */}
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            setDirectionTab("import");
            setVesselQuery("");
          }}
          className={`group flex items-center justify-between rounded-2xl border p-4 text-left transition sm:p-5 ${
            directionTab === "import"
              ? "border-[#C89A3B] bg-[#07142B] text-white shadow-lg shadow-[#07142B]/20"
              : "border-slate-200 bg-white text-[#07142B] hover:border-[#C89A3B]/60 hover:bg-[#FCFBF8]"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${
                directionTab === "import"
                  ? "bg-[#C89A3B] text-[#07142B]"
                  : "bg-[#07142B]/10 text-[#07142B]"
              }`}
            >
              <ArrowDownLeft className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-base font-bold sm:text-lg">
                  LCL Import Schedule – {importWeekLabel}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    directionTab === "import"
                      ? "bg-[#C89A3B]/20 text-[#F6E3A6]"
                      : "bg-slate-100 text-[#07142B]"
                  }`}
                >
                  {importRows.length} Sailings
                </span>
              </div>
              <p
                className={`mt-0.5 text-xs ${
                  directionTab === "import" ? "text-slate-300" : "text-slate-500"
                }`}
              >
                China · Far-East · Europe · U.S.A Direct to Chennai
              </p>
            </div>
          </div>
          <ArrowRight
            className={`h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
              directionTab === "import" ? "text-[#E5C57B]" : "text-slate-400"
            }`}
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          onClick={() => {
            setDirectionTab("export");
            setVesselQuery("");
          }}
          className={`group flex items-center justify-between rounded-2xl border p-4 text-left transition sm:p-5 ${
            directionTab === "export"
              ? "border-[#C89A3B] bg-[#07142B] text-white shadow-lg shadow-[#07142B]/20"
              : "border-slate-200 bg-white text-[#07142B] hover:border-[#C89A3B]/60 hover:bg-[#FCFBF8]"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${
                directionTab === "export"
                  ? "bg-[#C89A3B] text-[#07142B]"
                  : "bg-[#04A6A8]/15 text-[#037577]"
              }`}
            >
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-base font-bold sm:text-lg">
                  LCL Export Schedule – {exportWeekLabel}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    directionTab === "export"
                      ? "bg-[#C89A3B]/20 text-[#F6E3A6]"
                      : "bg-[#04A6A8]/15 text-[#037577]"
                  }`}
                >
                  {exportRows.length} Sailings
                </span>
              </div>
              <p
                className={`mt-0.5 text-xs ${
                  directionTab === "export" ? "text-slate-300" : "text-slate-500"
                }`}
              >
                Chennai to Global Destinations · Stuffing: TRIWAY CFS
              </p>
            </div>
          </div>
          <ArrowRight
            className={`h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
              directionTab === "export" ? "text-[#E5C57B]" : "text-slate-400"
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Toolbar: Search + Download Design C Executive PDF */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={vesselQuery}
            onChange={(e) => setVesselQuery(e.target.value)}
            placeholder={
              directionTab === "import"
                ? `Filter ${importWeekLabel} Imports by port, region, or vessel...`
                : `Filter ${exportWeekLabel} Exports by destination or vessel...`
            }
            className="w-full rounded-lg border border-slate-300 bg-slate-50/70 py-2 pl-9 pr-3 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/schedule"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#042D6E] transition hover:border-[#0398F0] hover:bg-[#F7FAFF]"
          >
            <Ship className="h-3.5 w-3.5 text-[#0398F0]" aria-hidden="true" />
            Full Schedule Board
          </Link>
          <button
            type="button"
            disabled={exportingPdf || filteredRows.length === 0}
            onClick={async () => {
              setExportingPdf(true);
              try {
                await exportWeeklyBulletinPdf({
                  direction: directionTab,
                  weekLabel: activeWeekLabel,
                  rows: filteredRows,
                  headerTheme: "option6",
                });
              } finally {
                setExportingPdf(false);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#07142B] px-4 py-2 text-xs font-semibold text-[#F6E3A6] ring-1 ring-[#C89A3B]/60 shadow-sm transition hover:bg-[#0D254F] disabled:opacity-60"
          >
            {exportingPdf ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileDown className="h-3.5 w-3.5 text-[#E5C57B]" aria-hidden="true" />
            )}
            Export PDF
          </button>
        </div>
      </div>

      {/* DESIGN C + OPTION 6: Luxury Timeline Masterboard */}
      <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl border border-[#C89A3B]/45 bg-[#F1F5F9] shadow-2xl shadow-[#07142B]/15">
        {/* Top Champagne-Gold Hairline Bar */}
        <div
          aria-hidden="true"
          className="h-1 w-full bg-[linear-gradient(90deg,#C89A3B_0%,#F6E3A6_50%,#C89A3B_100%)]"
        />

        {/* 1. Header Banner: Ultra-HD Multimodal Network (Export) or Option 6 Ocean Carrier (Import) */}
        {directionTab === "export" ? (
          <div className="relative h-[210px] overflow-hidden bg-[#E9EFF5] sm:h-[320px] lg:h-[360px]">
            <Image
              src="/images/export-multimodal-header.jpg"
              alt="Ultra-high-resolution multimodal global freight network spanning air, ocean, rail, and road across world hubs"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="animate-hero-drift object-cover object-center contrast-[1.03]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-[34%] bg-gradient-to-r from-[#F4F7FA] via-[#F4F7FA]/65 to-transparent"
            />

            {/* Synchronized 1100x400 (2.75:1) Multimodal Telemetry Route & Pin Pulse Animation */}
            <svg
              viewBox="0 0 1100 400"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 h-full w-full"
            >
              <defs>
                <radialGradient id="expMultimodalGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="35%" stopColor="#F6E3A6" stopOpacity="0.92" />
                  <stop offset="70%" stopColor="#0398F0" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#0398F0" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="expGoldRouteGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#C89A3B" stopOpacity="0.85" />
                  <stop offset="50%" stopColor="#F6E3A6" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#0398F0" stopOpacity="0.85" />
                </linearGradient>
              </defs>

              {/* Perspective Radar Pulse Halos anchored directly under each 3D red map pin */}
              {[
                { cx: 434.5, cy: 308.5, delay: "0s" },
                { cx: 522, cy: 363.5, delay: "0.7s" },
                { cx: 737, cy: 367.5, delay: "1.4s" },
                { cx: 937, cy: 314.5, delay: "2.1s" },
                { cx: 1030, cy: 370, delay: "2.8s" },
              ].map((pin) => (
                <g key={`${pin.cx}-${pin.cy}`}>
                  <ellipse
                    cx={pin.cx}
                    cy={pin.cy}
                    rx="14"
                    ry="4.5"
                    fill="none"
                    stroke="#C89A3B"
                    strokeWidth="1.35"
                    className="animate-pulse-ring"
                    style={{ animationDelay: pin.delay, transformBox: "fill-box", transformOrigin: "center" }}
                  />
                  <ellipse
                    cx={pin.cx}
                    cy={pin.cy}
                    rx="8"
                    ry="2.6"
                    fill="none"
                    stroke="#0398F0"
                    strokeWidth="1.1"
                    opacity="0.7"
                  />
                </g>
              ))}

              {/* Flowing Transoceanic Maritime & Multimodal Pin Corridor */}
              <path
                d="M 434.5 308.5 Q 478 334 522 363.5 Q 630 330 737 367.5 Q 842 325 937 314.5 Q 985 335 1030 370"
                fill="none"
                stroke="url(#expGoldRouteGrad)"
                strokeWidth="1.8"
                strokeOpacity="0.78"
                className="animate-route-dash"
              />

              {/* High-Altitude Air-Freight Express Arc */}
              <path
                d="M 434.5 308.5 Q 690 88 937 314.5"
                fill="none"
                stroke="#F6E3A6"
                strokeWidth="1.2"
                strokeDasharray="6 7"
                strokeOpacity="0.65"
              />

              {/* Gliding Luminous Freight Beacons along Multimodal & Air Corridors */}
              <circle r="8.5" fill="url(#expMultimodalGlow)">
                <animateMotion
                  dur="7.5s"
                  repeatCount="indefinite"
                  path="M 434.5 308.5 Q 478 334 522 363.5 Q 630 330 737 367.5 Q 842 325 937 314.5 Q 985 335 1030 370"
                />
              </circle>
              <circle r="3" fill="#FFF7D6">
                <animateMotion
                  dur="7.5s"
                  repeatCount="indefinite"
                  path="M 434.5 308.5 Q 478 334 522 363.5 Q 630 330 737 367.5 Q 842 325 937 314.5 Q 985 335 1030 370"
                />
              </circle>
              <circle r="6.5" fill="url(#expMultimodalGlow)">
                <animateMotion
                  dur="6.2s"
                  begin="1.2s"
                  repeatCount="indefinite"
                  path="M 434.5 308.5 Q 690 88 937 314.5"
                />
              </circle>
              <circle r="2.4" fill="#FFFFFF">
                <animateMotion
                  dur="6.2s"
                  begin="1.2s"
                  repeatCount="indefinite"
                  path="M 434.5 308.5 Q 690 88 937 314.5"
                />
              </circle>
            </svg>

            {/* Tight Gold-Bordered White Curve Crest for Logo (Zero blank white gap) */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 z-10 w-[198px] rounded-r-[135px] bg-[linear-gradient(180deg,#C89A3B,#F6E3A6)] sm:w-[274px] sm:rounded-r-[180px]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 z-10 w-[192px] rounded-r-[135px] bg-white sm:w-[268px] sm:rounded-r-[180px]"
            />

            <div className="relative z-20 flex h-full w-[188px] items-center justify-center px-4 sm:w-[254px] sm:px-6">
              <Image
                src={siteConfig.logo.lightSurfaceSrc}
                alt={siteConfig.logo.alt}
                width={877}
                height={545}
                priority
                className="h-auto w-[140px] object-contain sm:w-[196px]"
              />
            </div>
          </div>
        ) : (
          <div className="relative h-40 overflow-hidden bg-[#07142B] sm:h-52">
            <Image
              src="/images/ocean-freight.jpg"
              alt="Sun-gilded ocean container vessel cutting across deep sapphire waters"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="animate-hero-drift object-cover object-center brightness-95 contrast-105"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#07142B]/70 via-[#07142B]/20 to-transparent"
            />

            <svg
              viewBox="0 0 1120 250"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 h-full w-full"
            >
              <defs>
                <radialGradient id="wkCompassGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFF7D6" stopOpacity="1" />
                  <stop offset="45%" stopColor="#F6E3A6" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#C89A3B" stopOpacity="0" />
                </radialGradient>
              </defs>
              <g transform="translate(430 126)">
                <circle
                  cx="0"
                  cy="0"
                  r="76"
                  fill="none"
                  stroke="#F6E3A6"
                  strokeWidth="1.25"
                  strokeDasharray="4 6"
                  opacity="0.78"
                  className="animate-compass-spin"
                />
                <circle
                  cx="0"
                  cy="0"
                  r="52"
                  fill="none"
                  stroke="#7CC8FF"
                  strokeWidth="1"
                  strokeDasharray="10 5"
                  strokeOpacity="0.62"
                  className="animate-compass-reverse"
                />
                <line x1="-90" y1="0" x2="90" y2="0" stroke="#F6E3A6" strokeWidth="0.8" strokeOpacity="0.4" />
                <line x1="0" y1="-90" x2="0" y2="90" stroke="#F6E3A6" strokeWidth="0.8" strokeOpacity="0.4" />
              </g>

              <path
                d="M 255 162 Q 430 126 675 112 T 1065 72"
                fill="none"
                stroke="#F6E3A6"
                strokeWidth="2"
                strokeOpacity="0.85"
              />
              <circle cx="430" cy="126" r="5" fill="#F6E3A6" />
              <circle cx="715" cy="110" r="4.5" fill="#FFFFFF" opacity="0.85" />

              <circle r="10" fill="url(#wkCompassGlow)">
                <animateMotion dur="7s" repeatCount="indefinite" path="M 255 162 Q 430 126 675 112 T 1065 72" />
              </circle>
              <circle r="3.4" fill="#FFF7D6">
                <animateMotion dur="7s" repeatCount="indefinite" path="M 255 162 Q 430 126 675 112 T 1065 72" />
              </circle>

              <text
                x="430"
                y="222"
                fill="#F6E3A6"
                fontSize="8.8"
                fontWeight="800"
                textAnchor="middle"
                letterSpacing="1.6"
              >
                GLOBAL ROUTE TELEMETRY
              </text>
            </svg>

            {/* Tight Gold-Bordered White Curve Crest for Logo (Zero blank white gap) */}
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 z-10 w-[206px] rounded-r-[110px] bg-[linear-gradient(180deg,#C89A3B,#F6E3A6)] sm:w-[270px] sm:rounded-r-[130px]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 z-10 w-[200px] rounded-r-[110px] bg-white sm:w-[264px] sm:rounded-r-[130px]"
            />

            <div className="relative z-20 flex h-full w-[196px] items-center justify-center px-4 sm:w-[250px] sm:px-6">
              <Image
                src={siteConfig.logo.lightSurfaceSrc}
                alt={siteConfig.logo.alt}
                width={877}
                height={545}
                priority
                className="h-auto w-[142px] sm:w-[190px] object-contain"
              />
            </div>
          </div>
        )}

        {/* 2. Design C Masterboard Body */}
        <div className="space-y-4 p-4 sm:p-6">
          {/* Sapphire Architectural Title Header */}
          <div className="flex flex-col gap-3 rounded-xl border-b-[3px] border-[#C89A3B] bg-gradient-to-r from-[#07142B] to-[#0D2B5E] px-5 py-4 text-white shadow-md sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-[#E5C57B]">
                {directionTab === "import"
                  ? "CHINA • FAR-EAST • EUROPE • U.S.A TO CHENNAI"
                  : "CHENNAI TO GLOBAL DESTINATIONS • STUFFING: TRIWAY CFS"}
              </p>
              <h2 className="mt-0.5 font-display text-lg font-extrabold tracking-tight sm:text-2xl">
                {directionTab === "import"
                  ? `LCL IMPORT SAILING SCHEDULE · ${importWeekLabel}`
                  : `LCL EXPORT SAILING SCHEDULE · ${exportWeekLabel}`}
              </h2>
            </div>
            <span className="inline-flex w-fit items-center rounded-full border border-[#C89A3B]/70 bg-[#C89A3B]/20 px-3.5 py-1 font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#F6E3A6]">
              LIVE ROUTE TIMELINE
            </span>
          </div>

          {/* Corridor Timeline Cards */}
          {filteredRows.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
              No {activeWeekLabel} {directionTab} sailings match &ldquo;{vesselQuery}&rdquo;.
            </div>
          ) : (
            <div className="space-y-4">
              {sections.map((section, sIdx) => {
                const accent = CORRIDOR_ACCENTS[sIdx % CORRIDOR_ACCENTS.length];
                return (
                  <div
                    key={section.title}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                  >
                    {/* Section Corridor Header */}
                    <div
                      className="flex items-center justify-between bg-[#07142B] px-4 py-2.5 text-white"
                      style={{ borderLeft: `5px solid ${accent}` }}
                    >
                      <span className="font-display text-xs font-extrabold uppercase tracking-[0.14em] sm:text-sm">
                        {section.title}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-[#F6E3A6]">
                        {section.rows.length} Sailing{section.rows.length === 1 ? "" : "s"}
                      </span>
                    </div>

                    {/* Visual Milestone Timeline Rows */}
                    <div className="divide-y divide-slate-200">
                      {section.rows.map((row, rIdx) => {
                        const etdLabel =
                          directionTab === "import" ? "ETD ORIGIN" : "ETD CHENNAI";
                        const etaLabel =
                          directionTab === "import" ? "ETA CHENNAI" : `ETA ${row.pod}`;

                        return (
                          <div
                            key={row.id}
                            className={`grid items-center gap-3 px-4 py-3.5 transition-colors hover:bg-[#FDF7E7]/45 md:grid-cols-12 ${
                              rIdx % 2 === 1 ? "bg-[#F8FBFF]" : "bg-white"
                            }`}
                          >
                            {/* Left Route & Vessel Info */}
                            <div className="md:col-span-4 space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5 text-sm font-extrabold text-[#07142B]">
                                <span>{row.pol}</span>
                                <span style={{ color: accent }}>→</span>
                                <span>{row.pod}</span>
                                {directionTab === "export" && row.stuffingAt ? (
                                  <span className="ml-1 rounded bg-[#04A6A8]/12 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#037577] ring-1 ring-[#04A6A8]/30">
                                    {row.stuffingAt}
                                  </span>
                                ) : null}
                              </div>
                              <p className="font-mono text-xs font-semibold text-slate-600">
                                {row.vesselVoyage}
                              </p>
                            </div>

                            {/* Center/Right 3-Stop Milestone Timeline */}
                            <div className="md:col-span-7 relative py-1">
                              <div
                                aria-hidden="true"
                                className="absolute left-[14%] right-[14%] top-[18px] h-[2px] bg-[linear-gradient(90deg,#C89A3B_0%,#0398F0_50%,#04A6A8_100%)]"
                              />
                              <div className="relative grid grid-cols-3 gap-2 text-center">
                                {/* Milestone 1: STUFFING ON (Export) / CFS Closing (Import) */}
                                <div className="flex flex-col items-center">
                                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#8A5C0C]">
                                    {directionTab === "export" ? "STUFFING ON" : "CFS Closing"}
                                  </span>
                                  <span className="mt-1 mb-1 h-3 w-3 rounded-full border-2 border-white bg-[#C89A3B] ring-1 ring-[#C89A3B]" />
                                  <span className="font-mono text-xs font-bold text-[#07142B]">
                                    {formatDdmmyyyy(row.cfsClosing)}
                                  </span>
                                </div>

                                {/* Milestone 2: ETD ORIGIN / CHENNAI */}
                                <div className="flex flex-col items-center">
                                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0277C2]">
                                    {etdLabel}
                                  </span>
                                  <span className="mt-1 mb-1 h-3 w-3 rounded-full border-2 border-white bg-[#0398F0] ring-1 ring-[#0398F0]" />
                                  <span className="font-mono text-xs font-bold text-[#0277C2]">
                                    {formatDdmmyyyy(row.etd)}
                                  </span>
                                </div>

                                {/* Milestone 3: ETA CHENNAI / POD */}
                                <div className="flex flex-col items-center">
                                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#037577]">
                                    {etaLabel}
                                  </span>
                                  <span className="mt-1 mb-1 h-3 w-3 rounded-full border-2 border-white bg-[#04A6A8] ring-1 ring-[#04A6A8]" />
                                  <span className="font-mono text-xs font-bold text-[#037577]">
                                    {formatDdmmyyyy(row.eta)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Far Right Booking Action */}
                            <div className="flex justify-end md:col-span-1">
                              <Link
                                href={`/request-quote?origin=${encodeURIComponent(
                                  row.pol
                                )}&destination=${encodeURIComponent(
                                  row.pod
                                )}&mode=${encodeURIComponent("Ocean Freight")}`}
                                className="inline-flex items-center rounded-lg bg-[#07142B] px-3 py-1.5 text-xs font-bold text-[#F6E3A6] ring-1 ring-[#C89A3B]/40 transition hover:bg-[#0398F0] hover:text-white hover:ring-[#0398F0]"
                              >
                                Quote
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Bottom Luxury Booking Concierge Strip */}
          <div className="rounded-xl border-t-2 border-[#C89A3B] bg-[#07142B] px-5 py-4 text-white shadow-md">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="shrink-0 rounded-lg bg-white px-2.5 py-1.5">
                  <Image
                    src={siteConfig.logo.lightSurfaceSrc}
                    alt={siteConfig.companyName}
                    width={877}
                    height={545}
                    className="h-auto w-[76px] object-contain"
                  />
                </div>
                <div>
                  <p className="font-display text-xs font-extrabold uppercase tracking-[0.16em] text-[#E5C57B]">
                    FOR BOOKINGS & SPACE ALLOCATION
                  </p>
                  <p className="text-[11px] text-slate-300">
                    {siteConfig.contact.branchesLabel} · Global Freight & Logistics Solutions
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold sm:text-sm">
                <a
                  href={siteConfig.contact.phoneHref}
                  className="inline-flex items-center gap-1.5 text-white hover:text-[#E5C57B] transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 text-[#E5C57B]" aria-hidden="true" />
                  <span>{siteConfig.contact.phone}</span>
                </a>
                <a
                  href={
                    directionTab === "export"
                      ? siteConfig.contact.exportEmailHref
                      : siteConfig.contact.importEmailHref
                  }
                  className="inline-flex items-center gap-1.5 text-sky-200 hover:text-white transition-colors"
                >
                  <Mail className="h-3.5 w-3.5 text-[#0398F0]" aria-hidden="true" />
                  <span>
                    {directionTab === "export"
                      ? `${siteConfig.contact.exportEmail} · ${siteConfig.contact.email}`
                      : `${siteConfig.contact.importEmail} · ${siteConfig.contact.email}`}
                  </span>
                </a>
                <span className="inline-flex items-center gap-1.5 text-[#5EEAD4]">
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>www.nue-global.in</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

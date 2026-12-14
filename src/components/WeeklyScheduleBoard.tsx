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

export function WeeklyScheduleBoard() {
  const [schedules, setSchedules] = useState<WeeklyScheduleRecord[]>([]);
  const [weekLabel, setWeekLabel] = useState("WEEK 50");
  const [loaded, setLoaded] = useState(false);
  const [directionTab, setDirectionTab] = useState<"import" | "export">("import");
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

  const colCount = directionTab === "import" ? 7 : 8;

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
              ? "border-[#0398F0] bg-[#0A2E6C] text-white shadow-md shadow-[#0A2E6C]/20"
              : "border-slate-200 bg-white text-[#0A2E6C] hover:border-[#0398F0]/50 hover:bg-[#F7FAFF]"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${
                directionTab === "import"
                  ? "bg-[#0398F0] text-white"
                  : "bg-[#0398F0]/10 text-[#0398F0]"
              }`}
            >
              <ArrowDownLeft className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-base font-bold sm:text-lg">
                  LCL Import Schedule – {weekLabel}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    directionTab === "import"
                      ? "bg-white/15 text-sky-100"
                      : "bg-[#0398F0]/10 text-[#0277C2]"
                  }`}
                >
                  {importRows.length} Sailings
                </span>
              </div>
              <p
                className={`mt-0.5 text-xs ${
                  directionTab === "import" ? "text-sky-200" : "text-slate-500"
                }`}
              >
                China · Far-East · Europe · U.S.A Direct to Chennai
              </p>
            </div>
          </div>
          <ArrowRight
            className={`h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
              directionTab === "import" ? "text-[#0398F0]" : "text-slate-400"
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
              ? "border-[#048E92] bg-[#0A2E6C] text-white shadow-md shadow-[#0A2E6C]/20"
              : "border-slate-200 bg-white text-[#0A2E6C] hover:border-[#048E92]/60 hover:bg-[#F7FAFF]"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${
                directionTab === "export"
                  ? "bg-[#048E92] text-white"
                  : "bg-[#048E92]/15 text-[#037577]"
              }`}
            >
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-base font-bold sm:text-lg">
                  LCL Export Schedule – {weekLabel}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    directionTab === "export"
                      ? "bg-white/15 text-teal-100"
                      : "bg-[#048E92]/15 text-[#037577]"
                  }`}
                >
                  {exportRows.length} Sailings
                </span>
              </div>
              <p
                className={`mt-0.5 text-xs ${
                  directionTab === "export" ? "text-teal-200" : "text-slate-500"
                }`}
              >
                Chennai to Global Destinations · Stuffing: TRIWAY CFS
              </p>
            </div>
          </div>
          <ArrowRight
            className={`h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
              directionTab === "export" ? "text-[#04A6A8]" : "text-slate-400"
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Toolbar: Search + Download Flyer PDF */}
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
                ? "Filter Week 50 Imports by port, region, or vessel..."
                : "Filter Week 50 Exports by destination or vessel..."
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
                  weekLabel,
                  rows: filteredRows,
                  headerTheme: "option6",
                });
              } finally {
                setExportingPdf(false);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A2E6C] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0398F0] disabled:opacity-60"
          >
            {exportingPdf ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            Export PDF
          </button>
        </div>
      </div>

      {/* Complete Bulletin Flyer Sheet matching Reference Poster Design */}
      <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-[#0A2E6C]/10">
        {/* Top Champagne-Gold Hairline Bar */}
        <div
          aria-hidden="true"
          className="h-1 w-full bg-[linear-gradient(90deg,#C89A3B_0%,#F6E3A6_50%,#C89A3B_100%)]"
        />

        {/* 1. Option 6 Header: Left Logo Crest + Sun-Gilded Ocean Carrier & Luxury Compass Animation */}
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

          {/* Luxury Rotating Maritime Compass & Glowing Telemetry Vector beside Logo */}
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

            {/* Moving Champagne-Gold Heading Beacon along Route Curve */}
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

        {/* 2. Slanted Navy Main Banner + Teal Corridor Sub-Banner */}
        <div className="space-y-1.5 bg-white px-3 pt-1 pb-4 sm:px-6">
          <div className="mx-auto flex justify-center">
            <div
              className="w-full max-w-4xl bg-[#0A2E6C] px-6 py-2.5 text-center text-white shadow-sm"
              style={{ clipPath: "polygon(2% 0%, 100% 0%, 98% 100%, 0% 100%)" }}
            >
              <h2 className="font-display text-sm font-extrabold uppercase tracking-wide sm:text-xl">
                {directionTab === "import"
                  ? `LCL IMPORT – DIRECT SAILING SCHEDULE – ${weekLabel}`
                  : `LCL EXPORT SAILING SCHEDULE – ${weekLabel}`}
              </h2>
            </div>
          </div>

          <div className="mx-auto flex justify-center">
            <div
              className="w-11/12 max-w-3xl bg-[#048E92] px-5 py-1.5 text-center text-white"
              style={{ clipPath: "polygon(2.5% 0%, 100% 0%, 97.5% 100%, 0% 100%)" }}
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] sm:text-sm">
                {directionTab === "import"
                  ? "CHINA  •  FAR-EAST  •  EUROPE  •  U.S.A TO CHENNAI"
                  : "CHENNAI TO GLOBAL DESTINATIONS  •  STUFFING: TRIWAY CFS"}
              </p>
            </div>
          </div>
        </div>

        {/* 3. Full Schedule Table with Slanted Orange Section Headers */}
        <div className="px-3 pb-6 sm:px-6">
          {filteredRows.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-600">
              No {weekLabel} {directionTab} sailings match &ldquo;{vesselQuery}&rdquo;.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs sm:text-[13px]">
                <thead>
                  <tr className="bg-[#0A2E6C] text-white uppercase tracking-wide">
                    <th className="border-r border-[#295094] px-3 py-2.5 font-bold">POL</th>
                    <th className="border-r border-[#295094] px-3 py-2.5 text-center font-bold">
                      POD
                    </th>
                    {directionTab === "import" ? (
                      <>
                        <th className="border-r border-[#295094] px-3 py-2.5 font-bold">
                          VESSEL & VOYAGE
                        </th>
                        <th className="border-r border-[#295094] px-3 py-2.5 text-center font-bold">
                          CFS CLOSING
                        </th>
                        <th className="border-r border-[#295094] px-3 py-2.5 text-center font-bold">
                          ETD ORIGIN
                        </th>
                        <th className="border-r border-[#295094] px-3 py-2.5 text-center font-bold">
                          ETA CHENNAI
                        </th>
                      </>
                    ) : (
                      <>
                        <th className="border-r border-[#295094] px-3 py-2.5 text-center font-bold">
                          CFS (CLOSING)
                        </th>
                        <th className="border-r border-[#295094] px-3 py-2.5 text-center font-bold">
                          STUFFING ON
                        </th>
                        <th className="border-r border-[#295094] px-3 py-2.5 font-bold">
                          VESSEL / VOYAGE
                        </th>
                        <th className="border-r border-[#295094] px-3 py-2.5 text-center font-bold">
                          ETD CHENNAI
                        </th>
                        <th className="border-r border-[#295094] px-3 py-2.5 text-center font-bold">
                          ETA POD
                        </th>
                      </>
                    )}
                    <th className="px-2.5 py-2.5 text-right font-bold">QUOTE</th>
                  </tr>
                </thead>
                <tbody>
                  {sections.map((section) => (
                    <FragmentGroup
                      key={section.title}
                      title={section.title}
                      colCount={colCount}
                      rows={section.rows}
                      direction={directionTab}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 4. Bottom "FOR BOOKINGS —" Bulletin Footer matching Reference Flyer */}
        <div className="border-t border-slate-200 bg-white px-5 pt-5 pb-4 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="shrink-0">
              <Image
                src={siteConfig.logo.lightSurfaceSrc}
                alt={siteConfig.companyName}
                width={877}
                height={545}
                className="h-auto w-[96px] sm:w-[110px] object-contain"
              />
            </div>

            <div className="flex-1 space-y-2.5">
              <p className="inline-block border-b-2 border-[#0A2E6C] pb-0.5 font-display text-sm font-extrabold uppercase tracking-wider text-[#0A2E6C]">
                FOR BOOKINGS —
              </p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[#0B1D3A] sm:text-sm">
                <a
                  href={siteConfig.contact.phoneHref}
                  className="inline-flex items-center gap-2 hover:text-[#0398F0] transition-colors"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0A2E6C] text-white">
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>Mob: {siteConfig.contact.phone}</span>
                </a>

                <span className="hidden h-5 w-px bg-slate-300 sm:inline-block" aria-hidden="true" />

                <a
                  href={
                    directionTab === "export"
                      ? siteConfig.contact.exportEmailHref
                      : siteConfig.contact.importEmailHref
                  }
                  className="inline-flex items-center gap-2 hover:text-[#0398F0] transition-colors"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0398F0] text-white">
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>
                    Email:{" "}
                    {directionTab === "export"
                      ? `${siteConfig.contact.exportEmail} / ${siteConfig.contact.email}`
                      : `${siteConfig.contact.importEmail} / ${siteConfig.contact.email}`}
                  </span>
                </a>

                <span className="hidden h-5 w-px bg-slate-300 sm:inline-block" aria-hidden="true" />

                <span className="inline-flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#84BF1F] text-white">
                    <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>Web: www.nue-global.in</span>
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-center gap-4 text-center">
            <span className="h-px w-16 bg-slate-300 sm:w-28" aria-hidden="true" />
            <span className="text-xs font-bold italic tracking-wide text-[#0A2E6C]">
              Global Freight & Logistics Solutions
            </span>
            <span className="h-px w-16 bg-slate-300 sm:w-28" aria-hidden="true" />
          </div>
        </div>

        {/* Bottom Brand Curve Accent Strip */}
        <div
          aria-hidden="true"
          className="h-2.5 w-full bg-[linear-gradient(90deg,#FBA403_0%,#FBA403_32%,#0A2E6C_32%,#0A2E6C_68%,#048E92_68%,#048E92_100%)]"
        />
      </div>
    </div>
  );
}

function FragmentGroup({
  title,
  colCount,
  rows,
  direction,
}: {
  title: string;
  colCount: number;
  rows: WeeklyScheduleRecord[];
  direction: "import" | "export";
}) {
  return (
    <>
      <tr>
        <td colSpan={colCount} className="pt-2.5 pb-1">
          <div
            className="inline-block bg-[#EC721C] py-1 pl-3 pr-8 text-[11px] font-extrabold uppercase tracking-wider text-white sm:text-xs"
            style={{ clipPath: "polygon(0% 0%, 100% 0%, 92% 100%, 0% 100%)" }}
          >
            {title}
          </div>
        </td>
      </tr>
      {rows.map((row, idx) => (
        <tr
          key={row.id}
          className={`border-b border-slate-300 ${
            idx % 2 === 1 ? "bg-[#F3F6FA]" : "bg-white"
          } hover:bg-[#EBF4FF] transition-colors`}
        >
          <td className="whitespace-nowrap border-x border-slate-300 px-3 py-2 font-bold text-[#0B1D3A]">
            {row.pol}
          </td>
          <td className="whitespace-nowrap border-r border-slate-300 px-3 py-2 text-center font-bold text-[#0B1D3A]">
            {row.pod}
          </td>
          {direction === "import" ? (
            <>
              <td className="whitespace-nowrap border-r border-slate-300 px-3 py-2 font-semibold text-[#0A2E6C]">
                {row.vesselVoyage}
              </td>
              <td className="whitespace-nowrap border-r border-slate-300 px-3 py-2 text-center font-mono font-bold text-[#0B1D3A]">
                {formatDdmmyyyy(row.cfsClosing)}
              </td>
              <td className="whitespace-nowrap border-r border-slate-300 px-3 py-2 text-center font-mono font-bold text-[#0B1D3A]">
                {formatDdmmyyyy(row.etd)}
              </td>
              <td className="whitespace-nowrap border-r border-slate-300 px-3 py-2 text-center font-mono font-bold text-[#0B1D3A]">
                {formatDdmmyyyy(row.eta)}
              </td>
            </>
          ) : (
            <>
              <td className="whitespace-nowrap border-r border-slate-300 px-3 py-2 text-center font-mono font-bold text-[#0B1D3A]">
                {formatDdmmyyyy(row.cfsClosing)}
              </td>
              <td className="whitespace-nowrap border-r border-slate-300 px-3 py-2 text-center font-bold text-[#037577]">
                {row.stuffingAt || "TRIWAY CFS"}
              </td>
              <td className="whitespace-nowrap border-r border-slate-300 px-3 py-2 font-semibold text-[#0A2E6C]">
                {row.vesselVoyage}
              </td>
              <td className="whitespace-nowrap border-r border-slate-300 px-3 py-2 text-center font-mono font-bold text-[#0B1D3A]">
                {formatDdmmyyyy(row.etd)}
              </td>
              <td className="whitespace-nowrap border-r border-slate-300 px-3 py-2 text-center font-mono font-bold text-[#0B1D3A]">
                {formatDdmmyyyy(row.eta)}
              </td>
            </>
          )}
          <td className="whitespace-nowrap border-r border-slate-300 px-2.5 py-1.5 text-right">
            <Link
              href={`/request-quote?origin=${encodeURIComponent(
                row.pol
              )}&destination=${encodeURIComponent(
                row.pod
              )}&mode=${encodeURIComponent("Ocean Freight")}`}
              className="inline-flex items-center gap-1 rounded bg-[#0398F0]/10 px-2 py-1 text-[11px] font-semibold text-[#0A2E6C] transition hover:bg-[#0398F0] hover:text-white"
            >
              Quote
            </Link>
          </td>
        </tr>
      ))}
    </>
  );
}

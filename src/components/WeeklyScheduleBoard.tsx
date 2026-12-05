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
                  LCL Import Schedule – {weekLabel}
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
                  LCL Export Schedule – {weekLabel}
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

      {/* Toolbar: Search + Download Single-Page Executive PDF */}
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

      {/* Luxury Midnight-Sapphire & Champagne-Gold Executive Bulletin Sheet */}
      <div className="mx-auto max-w-5xl overflow-hidden rounded-2xl border border-[#C89A3B]/45 bg-[#FCFBF8] shadow-2xl shadow-[#07142B]/15">
        {/* Top Champagne-Gold Hairline Bar */}
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-[linear-gradient(90deg,#C89A3B_0%,#F6E3A6_50%,#C89A3B_100%)]"
        />

        {/* 1. Hero Banner: Left Pearl Crest Logo + Right Container Vessel Terminal */}
        <div className="relative h-36 overflow-hidden bg-[#FCFBF8] sm:h-48">
          <Image
            src="/images/weekly-bulletin-header.png"
            alt="Container vessel docked beside ship-to-shore terminal gantry cranes"
            fill
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="animate-hero-drift object-cover object-right"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#FCFBF8] via-[#FCFBF8]/92 via-35% to-transparent sm:via-30%"
          />
          <div className="relative flex h-full items-center px-5 sm:px-9">
            <Image
              src={siteConfig.logo.lightSurfaceSrc}
              alt={siteConfig.logo.alt}
              width={877}
              height={545}
              priority
              className="h-auto w-[145px] sm:w-[195px] object-contain drop-shadow-sm"
            />
          </div>
        </div>

        {/* 2. Luxury Midnight Sapphire Banner + Champagne-Gold Corridor Ribbon */}
        <div className="space-y-1.5 px-3 pt-1 pb-4 sm:px-6">
          <div className="mx-auto border-b-2 border-[#C89A3B] bg-[#07142B] px-6 py-3 text-center text-white shadow-md">
            <h2 className="font-display text-sm font-extrabold uppercase tracking-[0.06em] sm:text-xl">
              {directionTab === "import"
                ? `LCL IMPORT – DIRECT SAILING SCHEDULE  ·  ${weekLabel}`
                : `LCL EXPORT SAILING SCHEDULE  ·  ${weekLabel}`}
            </h2>
          </div>

          <div className="mx-auto w-11/12 border border-[#C89A3B]/60 bg-[#0D254F] px-5 py-1.5 text-center">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-[#F6E3A6] sm:text-xs">
              {directionTab === "import"
                ? "CHINA  •  FAR-EAST  •  EUROPE  •  U.S.A TO CHENNAI"
                : "CHENNAI TO GLOBAL DESTINATIONS  •  STUFFING AT TRIWAY CFS"}
            </p>
          </div>
        </div>

        {/* 3. Full Executive Schedule Grid */}
        <div className="px-3 pb-5 sm:px-6">
          {filteredRows.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
              No {weekLabel} {directionTab} sailings match &ldquo;{vesselQuery}&rdquo;.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-slate-300 shadow-sm">
              <table className="w-full border-collapse text-left text-xs sm:text-[13px]">
                <thead>
                  <tr className="bg-[#07142B] uppercase tracking-wider text-[#E5C57B]">
                    <th className="border-r border-[#1F3A68] px-3 py-3 font-bold">POL</th>
                    <th className="border-r border-[#1F3A68] px-3 py-3 text-center font-bold">
                      POD
                    </th>
                    {directionTab === "import" ? (
                      <>
                        <th className="border-r border-[#1F3A68] px-3 py-3 font-bold">
                          VESSEL & VOYAGE
                        </th>
                        <th className="border-r border-[#1F3A68] px-3 py-3 text-center font-bold">
                          CFS CLOSING
                        </th>
                        <th className="border-r border-[#1F3A68] px-3 py-3 text-center font-bold">
                          ETD ORIGIN
                        </th>
                        <th className="border-r border-[#1F3A68] px-3 py-3 text-center font-bold">
                          ETA CHENNAI
                        </th>
                      </>
                    ) : (
                      <>
                        <th className="border-r border-[#1F3A68] px-3 py-3 text-center font-bold">
                          CFS (CLOSING)
                        </th>
                        <th className="border-r border-[#1F3A68] px-3 py-3 text-center font-bold">
                          STUFFING ON
                        </th>
                        <th className="border-r border-[#1F3A68] px-3 py-3 font-bold">
                          VESSEL / VOYAGE
                        </th>
                        <th className="border-r border-[#1F3A68] px-3 py-3 text-center font-bold">
                          ETD CHENNAI
                        </th>
                        <th className="border-r border-[#1F3A68] px-3 py-3 text-center font-bold">
                          ETA POD
                        </th>
                      </>
                    )}
                    <th className="px-2.5 py-3 text-right font-bold">BOOK</th>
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

        {/* 4. Bottom Midnight Sapphire Concierge Footer (Zero awkward empty gaps) */}
        <div className="mx-3 mb-4 rounded-xl border-t-2 border-[#C89A3B] bg-[#07142B] px-5 py-4 text-white sm:mx-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="shrink-0 rounded-lg bg-white px-3 py-2 shadow-sm">
              <Image
                src={siteConfig.logo.lightSurfaceSrc}
                alt={siteConfig.companyName}
                width={877}
                height={545}
                className="h-auto w-[86px] object-contain"
              />
            </div>

            <div className="flex-1 space-y-2">
              <p className="font-display text-xs font-extrabold uppercase tracking-[0.18em] text-[#E5C57B]">
                FOR BOOKINGS & SPACE ALLOCATION
              </p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold sm:text-sm">
                <a
                  href={siteConfig.contact.phoneHref}
                  className="inline-flex items-center gap-2 text-white hover:text-[#E5C57B] transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 text-[#E5C57B]" aria-hidden="true" />
                  <span>{siteConfig.contact.phone}</span>
                </a>

                <span className="hidden h-4 w-px bg-white/20 sm:inline-block" aria-hidden="true" />

                <a
                  href={
                    directionTab === "export"
                      ? siteConfig.contact.exportEmailHref
                      : siteConfig.contact.importEmailHref
                  }
                  className="inline-flex items-center gap-2 text-sky-200 hover:text-white transition-colors"
                >
                  <Mail className="h-3.5 w-3.5 text-[#0398F0]" aria-hidden="true" />
                  <span>
                    {directionTab === "export"
                      ? `${siteConfig.contact.exportEmail} | ${siteConfig.contact.email}`
                      : `${siteConfig.contact.importEmail} | ${siteConfig.contact.email}`}
                  </span>
                </a>

                <span className="hidden h-4 w-px bg-white/20 sm:inline-block" aria-hidden="true" />

                <span className="inline-flex items-center gap-2 text-[#E5C57B]">
                  <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>www.nue-global.in</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Gold-Navy-Teal Accent Strip */}
        <div
          aria-hidden="true"
          className="h-2 w-full bg-[linear-gradient(90deg,#C89A3B_0%,#C89A3B_34%,#07142B_34%,#07142B_70%,#04A6A8_70%,#04A6A8_100%)]"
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
        <td colSpan={colCount} className="border-y border-slate-300 bg-[#102C5C] px-3 py-2">
          <div className="flex items-center justify-between">
            <span className="border-l-4 border-[#C89A3B] pl-2.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-white sm:text-xs">
              {title}
            </span>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F6E3A6]">
              {rows.length} Sailing{rows.length === 1 ? "" : "s"}
            </span>
          </div>
        </td>
      </tr>
      {rows.map((row, idx) => (
        <tr
          key={row.id}
          className={`border-b border-slate-200 ${
            idx % 2 === 1 ? "bg-[#F5F6FA]" : "bg-white"
          } hover:bg-[#FDF7E7]/50 transition-colors`}
        >
          <td className="whitespace-nowrap border-r border-slate-200 px-3 py-2.5 font-bold text-[#07142B]">
            {row.pol}
          </td>
          <td className="whitespace-nowrap border-r border-slate-200 px-3 py-2.5 text-center font-bold text-[#07142B]">
            {row.pod}
          </td>
          {direction === "import" ? (
            <>
              <td className="whitespace-nowrap border-r border-slate-200 px-3 py-2.5 font-mono text-xs font-semibold text-[#0D254F]">
                {row.vesselVoyage}
              </td>
              <td className="whitespace-nowrap border-r border-slate-200 px-3 py-2.5 text-center">
                <span className="inline-block rounded border border-[#D8AF55] bg-[#FDF7E7] px-2.5 py-0.5 font-mono text-xs font-bold text-[#8A5C0C]">
                  {formatDdmmyyyy(row.cfsClosing)}
                </span>
              </td>
              <td className="whitespace-nowrap border-r border-slate-200 px-3 py-2.5 text-center font-mono text-xs font-bold text-[#0277C2]">
                {formatDdmmyyyy(row.etd)}
              </td>
              <td className="whitespace-nowrap border-r border-slate-200 px-3 py-2.5 text-center font-mono text-xs font-bold text-[#037577]">
                {formatDdmmyyyy(row.eta)}
              </td>
            </>
          ) : (
            <>
              <td className="whitespace-nowrap border-r border-slate-200 px-3 py-2.5 text-center">
                <span className="inline-block rounded border border-[#D8AF55] bg-[#FDF7E7] px-2.5 py-0.5 font-mono text-xs font-bold text-[#8A5C0C]">
                  {formatDdmmyyyy(row.cfsClosing)}
                </span>
              </td>
              <td className="whitespace-nowrap border-r border-slate-200 px-3 py-2.5 text-center font-bold text-[#037577]">
                {row.stuffingAt || "TRIWAY CFS"}
              </td>
              <td className="whitespace-nowrap border-r border-slate-200 px-3 py-2.5 font-mono text-xs font-semibold text-[#0D254F]">
                {row.vesselVoyage}
              </td>
              <td className="whitespace-nowrap border-r border-slate-200 px-3 py-2.5 text-center font-mono text-xs font-bold text-[#0277C2]">
                {formatDdmmyyyy(row.etd)}
              </td>
              <td className="whitespace-nowrap border-r border-slate-200 px-3 py-2.5 text-center font-mono text-xs font-bold text-[#037577]">
                {formatDdmmyyyy(row.eta)}
              </td>
            </>
          )}
          <td className="whitespace-nowrap px-2.5 py-1.5 text-right">
            <Link
              href={`/request-quote?origin=${encodeURIComponent(
                row.pol
              )}&destination=${encodeURIComponent(
                row.pod
              )}&mode=${encodeURIComponent("Ocean Freight")}`}
              className="inline-flex items-center rounded border border-[#C89A3B]/50 bg-[#07142B] px-2.5 py-1 text-[11px] font-semibold text-[#F6E3A6] transition hover:bg-[#0D254F]"
            >
              Quote
            </Link>
          </td>
        </tr>
      ))}
    </>
  );
}

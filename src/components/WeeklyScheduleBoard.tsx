"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Anchor,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CalendarDays,
  FileDown,
  Loader2,
  Search,
  Ship,
} from "lucide-react";
import { exportSailingSchedulePdf } from "@/lib/export-schedule-pdf";
import type { WeeklyScheduleRecord } from "@/lib/weekly-schedule-store";

export function WeeklyScheduleBoard() {
  const [schedules, setSchedules] = useState<WeeklyScheduleRecord[]>([]);
  const [weekLabel, setWeekLabel] = useState("WEEK 50");
  const [loaded, setLoaded] = useState(false);
  const [directionTab, setDirectionTab] = useState<"export" | "import">("export");
  const [selectedRegion, setSelectedRegion] = useState("ALL");
  const [selectedPol, setSelectedPol] = useState("ALL");
  const [selectedPod, setSelectedPod] = useState("ALL");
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

  const exportRows = useMemo(
    () => schedules.filter((s) => s.direction === "export"),
    [schedules]
  );

  const importRows = useMemo(
    () => schedules.filter((s) => s.direction === "import"),
    [schedules]
  );

  const exportPodCount = useMemo(
    () => new Set(exportRows.map((s) => s.pod)).size,
    [exportRows]
  );

  const importRegionOptions = useMemo(
    () =>
      Array.from(
        new Set(importRows.map((s) => s.regionGroup).filter((r): r is string => Boolean(r)))
      ),
    [importRows]
  );

  const activeRows = directionTab === "export" ? exportRows : importRows;

  const polOptions = useMemo(
    () => Array.from(new Set(activeRows.map((s) => s.pol))),
    [activeRows]
  );

  const podOptions = useMemo(
    () => Array.from(new Set(activeRows.map((s) => s.pod))),
    [activeRows]
  );

  const filtered = useMemo(() => {
    const q = vesselQuery.trim().toLowerCase();
    return activeRows.filter((row) => {
      if (
        directionTab === "import" &&
        selectedRegion !== "ALL" &&
        row.regionGroup !== selectedRegion
      ) {
        return false;
      }
      if (selectedPol !== "ALL" && row.pol !== selectedPol) return false;
      if (selectedPod !== "ALL" && row.pod !== selectedPod) return false;
      if (
        q &&
        !row.vesselVoyage.toLowerCase().includes(q) &&
        !row.pol.toLowerCase().includes(q) &&
        !row.pod.toLowerCase().includes(q) &&
        !(row.regionGroup || "").toLowerCase().includes(q) &&
        !(row.stuffingAt || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [activeRows, directionTab, selectedRegion, selectedPol, selectedPod, vesselQuery]);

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

  const showStuffingCol = directionTab === "export" || filtered.some((r) => Boolean(r.stuffingAt));

  return (
    <div className="space-y-6">
      {/* Week Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#042D6E]/15 bg-white px-5 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#042D6E] text-[#F5A800]">
            <CalendarDays className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-[#F5A800]/20 px-2 py-0.5 font-mono text-xs font-bold text-[#9A5B00]">
                {weekLabel}
              </span>
              <h2 className="font-display text-base font-bold text-[#042D6E] sm:text-lg">
                NUE-GLOBAL LOGISTICS · Weekly LCL Sailing Bulletin
              </h2>
            </div>
            <p className="text-xs text-slate-600">
              {exportRows.length} Export sailings (ex-Chennai · TRIWAY CFS) &{" "}
              {importRows.length} Direct Import sailings into Chennai
            </p>
          </div>
        </div>
        <Link
          href="/schedule"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-[#042D6E] transition hover:border-[#0398F0] hover:bg-[#F7FAFF]"
        >
          <Ship className="h-3.5 w-3.5 text-[#0398F0]" aria-hidden="true" />
          View Full Monthly Schedule
        </Link>
      </div>

      {/* Separate LCL Export / LCL Import Switcher Cards */}
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            setDirectionTab("export");
            setSelectedRegion("ALL");
            setSelectedPol("ALL");
            setSelectedPod("ALL");
            setVesselQuery("");
          }}
          className={`group flex items-center justify-between rounded-2xl border p-4 text-left transition sm:p-5 ${
            directionTab === "export"
              ? "border-[#04A6A8] bg-[#042D6E] text-white shadow-md shadow-[#042D6E]/15"
              : "border-slate-200 bg-white text-[#042D6E] hover:border-[#04A6A8]/60 hover:bg-[#F7FAFF]"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${
                directionTab === "export"
                  ? "bg-[#04A6A8] text-white"
                  : "bg-[#04A6A8]/15 text-[#037577]"
              }`}
            >
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-base font-bold sm:text-lg">
                  LCL-Export ({weekLabel})
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    directionTab === "export"
                      ? "bg-white/15 text-teal-100"
                      : "bg-[#04A6A8]/15 text-[#037577]"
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
                Ex-Chennai outbound · {exportPodCount} Destinations · Stuffing: TRIWAY CFS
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

        <button
          type="button"
          onClick={() => {
            setDirectionTab("import");
            setSelectedRegion("ALL");
            setSelectedPol("ALL");
            setSelectedPod("ALL");
            setVesselQuery("");
          }}
          className={`group flex items-center justify-between rounded-2xl border p-4 text-left transition sm:p-5 ${
            directionTab === "import"
              ? "border-[#0398F0] bg-[#042D6E] text-white shadow-md shadow-[#042D6E]/15"
              : "border-slate-200 bg-white text-[#042D6E] hover:border-[#0398F0]/50 hover:bg-[#F7FAFF]"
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
                  LCL-Import Direct ({weekLabel})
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
                China, Far-East, Europe & U.S.A Direct into Chennai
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
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 md:grid-cols-12 md:items-end">
          {directionTab === "import" ? (
            <div className="md:col-span-5">
              <label htmlFor="wk-pol" className="mb-1 block text-xs font-semibold text-slate-700">
                Origin Port (POL → CHENNAI)
              </label>
              <select
                id="wk-pol"
                value={selectedPol}
                onChange={(e) => setSelectedPol(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-slate-50/70 px-3 py-2.5 text-sm font-medium text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
              >
                <option value="ALL">All Import Origin Ports ({polOptions.length})</option>
                {polOptions.map((pol) => (
                  <option key={pol} value={pol}>
                    {pol}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="md:col-span-5">
              <label htmlFor="wk-pod" className="mb-1 block text-xs font-semibold text-slate-700">
                Destination Port (CHENNAI → POD)
              </label>
              <select
                id="wk-pod"
                value={selectedPod}
                onChange={(e) => setSelectedPod(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-slate-50/70 px-3 py-2.5 text-sm font-medium text-[#0B1D3A] focus:border-[#04A6A8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#04A6A8]/25"
              >
                <option value="ALL">All Export Destinations ({podOptions.length})</option>
                {podOptions.map((pod) => (
                  <option key={pod} value={pod}>
                    {pod}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="md:col-span-7">
            <label htmlFor="wk-search" className="mb-1 block text-xs font-semibold text-slate-700">
              Search Vessel / Voyage / Port
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="wk-search"
                type="text"
                value={vesselQuery}
                onChange={(e) => setVesselQuery(e.target.value)}
                placeholder={
                  directionTab === "export"
                    ? "e.g. MAERSK SALALAH, TS SINGAPORE, ROTTERDAM, TRIWAY CFS..."
                    : "e.g. KMTC MUMBAI, OOCL CHARLESTON, SHANGHAI, HAMBURG..."
                }
                className="w-full rounded-lg border border-slate-300 bg-slate-50/70 py-2.5 pl-9 pr-3 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
              />
            </div>
          </div>
        </div>

        {/* Trade Region Chips (Import) / Destination Chips (Export) */}
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
          {directionTab === "import" ? (
            <>
              <button
                type="button"
                onClick={() => setSelectedRegion("ALL")}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  selectedRegion === "ALL"
                    ? "bg-[#042D6E] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                All Trade Regions ({importRows.length})
              </button>
              {importRegionOptions.map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => setSelectedRegion(region)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    selectedRegion === region
                      ? "bg-[#0398F0] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {region}
                </button>
              ))}
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setSelectedPod("ALL")}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  selectedPod === "ALL"
                    ? "bg-[#042D6E] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                All Export Destinations
              </button>
              {podOptions.map((pod) => (
                <button
                  key={pod}
                  type="button"
                  onClick={() => setSelectedPod(pod)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    selectedPod === pod
                      ? "bg-[#04A6A8] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {pod}
                </button>
              ))}
            </>
          )}
        </div>
      </div>

      {/* Weekly Sailing Table */}
      <div className="overflow-hidden rounded-2xl border border-[#042D6E]/15 bg-white shadow-md shadow-[#042D6E]/5">
        <div className="relative flex flex-wrap items-center justify-between gap-2 bg-[#042D6E] px-5 py-4 text-xs text-white">
          <div className="flex flex-wrap items-center gap-2 font-semibold">
            <Ship className="h-4 w-4 text-[#0398F0]" aria-hidden="true" />
            <span
              className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                directionTab === "export" ? "bg-[#04A6A8] text-white" : "bg-[#0398F0] text-white"
              }`}
            >
              {weekLabel} · {directionTab === "export" ? "LCL Export" : "LCL Import Direct"}
            </span>
            <span>
              Showing {filtered.length} of {activeRows.length} sailing
              {activeRows.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {filtered.length > 0 ? (
              <button
                type="button"
                disabled={exportingPdf}
                onClick={async () => {
                  setExportingPdf(true);
                  try {
                    const safeWeek = weekLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-");
                    await exportSailingSchedulePdf(filtered, {
                      pol: directionTab === "export" ? "CHENNAI" : selectedPol,
                      pod: directionTab === "import" ? "CHENNAI" : selectedPod,
                      titlePrefix: `${weekLabel} · ${
                        directionTab === "export"
                          ? "LCL-EXPORT SAILING SCHEDULE"
                          : "LCL-IMPORT DIRECT SCHEDULE"
                      }`,
                      filePrefix: `nue-global-${safeWeek}-${directionTab}`,
                    });
                  } finally {
                    setExportingPdf(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0398F0] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#0282CF] disabled:opacity-60"
              >
                {exportingPdf ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Export PDF
              </button>
            ) : null}
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-[#FBA403] via-[#0398F0] to-[#84BF1F]"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-600">
            No {weekLabel} {directionTab} sailings match the selected filter.{" "}
            <button
              type="button"
              onClick={() => {
                setSelectedRegion("ALL");
                setSelectedPol("ALL");
                setSelectedPod("ALL");
                setVesselQuery("");
              }}
              className="font-semibold text-[#0398F0] hover:underline"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-[#F2F6FC] text-xs uppercase tracking-wider text-[#042D6E]">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">POL</th>
                  <th className="px-4 py-3.5 font-semibold">POD</th>
                  {directionTab === "import" ? (
                    <th className="px-4 py-3.5 font-semibold">Trade Corridor</th>
                  ) : null}
                  <th className="px-4 py-3.5 font-semibold">Vessel & Voyage</th>
                  <th className="px-4 py-3.5 font-semibold">CFS (Closing)</th>
                  {showStuffingCol ? (
                    <th className="px-4 py-3.5 font-semibold">Stuffing On</th>
                  ) : null}
                  <th className="px-4 py-3.5 font-semibold">
                    {directionTab === "export" ? "ETD Chennai" : "ETD Origin"}
                  </th>
                  <th className="px-4 py-3.5 font-semibold">
                    {directionTab === "export" ? "ETA POD" : "ETA Chennai"}
                  </th>
                  <th className="px-4 py-3.5 font-semibold text-right">Booking</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F7FAFF] transition-colors">
                    <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-[#042D6E]">
                      <span className="inline-flex items-center gap-1.5">
                        <Anchor className="h-3.5 w-3.5 text-[#0398F0]" aria-hidden="true" />
                        {row.pol}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-[#042D6E]">
                      {row.pod}
                    </td>
                    {directionTab === "import" ? (
                      <td className="whitespace-nowrap px-4 py-3.5">
                        {row.regionGroup ? (
                          <span className="rounded bg-[#042D6E]/8 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#042D6E]">
                            {row.regionGroup}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    ) : null}
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-[#042D6E]">
                      {row.vesselVoyage}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-[#9A5B00]">
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#FBA403]/15 px-2.5 py-0.5 font-semibold ring-1 ring-[#FBA403]/40">
                        <Calendar className="h-3 w-3 text-[#D48400]" aria-hidden="true" />
                        {row.cfsClosing}
                      </span>
                    </td>
                    {showStuffingCol ? (
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-slate-700">
                        {row.stuffingAt ? (
                          <span className="inline-flex items-center rounded-md bg-[#04A6A8]/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#037577] ring-1 ring-[#04A6A8]/30">
                            {row.stuffingAt}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                    ) : null}
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-[#0277C2]">
                      {row.etd}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-[#037577]">
                      {row.eta}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <Link
                        href={`/request-quote?origin=${encodeURIComponent(
                          row.pol
                        )}&destination=${encodeURIComponent(
                          row.pod
                        )}&mode=${encodeURIComponent("Ocean Freight")}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#0398F0]/35 bg-[#0398F0]/10 px-3 py-1.5 text-xs font-semibold text-[#042D6E] transition hover:bg-[#0398F0] hover:text-white"
                      >
                        Quote
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

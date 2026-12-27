"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Anchor,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  ImageDown,
  Loader2,
  Search,
  Ship,
} from "lucide-react";
import { exportSailingScheduleImage } from "@/lib/export-schedule-image";
import type { ScheduleRecord } from "@/lib/schedule-store";

interface SailingScheduleBoardProps {
  compact?: boolean;
  wrapSection?: boolean;
}

export function SailingScheduleBoard({
  compact = false,
  wrapSection = false,
}: SailingScheduleBoardProps) {
  const [schedules, setSchedules] = useState<ScheduleRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [directionTab, setDirectionTab] = useState<"import" | "export">("import");
  const [exportServiceFilter, setExportServiceFilter] = useState<"all" | "direct" | "transshipment">("all");
  const [selectedPol, setSelectedPol] = useState("ALL");
  const [selectedPod, setSelectedPod] = useState("ALL");
  const [vesselQuery, setVesselQuery] = useState("");
  const [exportingPdf, setExportingPdf] = useState(false);

  const getRowDirection = (row: ScheduleRecord): "import" | "export" =>
    row.direction ?? (row.pol === "CHENNAI" || Boolean(row.stuffingAt) ? "export" : "import");

  useEffect(() => {
    let active = true;
    fetch("/api/schedules")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setSchedules(Array.isArray(data.schedules) ? data.schedules : []);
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
    () => schedules.filter((s) => getRowDirection(s) === "import"),
    [schedules]
  );

  const exportRows = useMemo(
    () => schedules.filter((s) => getRowDirection(s) === "export"),
    [schedules]
  );

  const importPolCount = useMemo(
    () => new Set(importRows.map((s) => s.pol)).size,
    [importRows]
  );

  const exportPodCount = useMemo(
    () => new Set(exportRows.map((s) => s.pod)).size,
    [exportRows]
  );

  const activeRows = directionTab === "import" ? importRows : exportRows;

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
      if (directionTab === "export" && exportServiceFilter !== "all") {
        const ts = row.serviceType === "transshipment" || Boolean(row.via);
        if (exportServiceFilter === "transshipment" && !ts) return false;
        if (exportServiceFilter === "direct" && ts) return false;
      }
      if (selectedPol !== "ALL" && row.pol !== selectedPol) return false;
      if (selectedPod !== "ALL" && row.pod !== selectedPod) return false;
      if (
        q &&
        !row.vesselVoyage.toLowerCase().includes(q) &&
        !(row.connectionVessel || "").toLowerCase().includes(q) &&
        !(row.via || "").toLowerCase().includes(q) &&
        !(row.week || "").toLowerCase().includes(q) &&
        !row.pol.toLowerCase().includes(q) &&
        !row.pod.toLowerCase().includes(q) &&
        !(row.stuffingAt || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [activeRows, directionTab, exportServiceFilter, selectedPol, selectedPod, vesselQuery]);

  // Only visible when schedule details exist
  if (!loaded || schedules.length === 0) {
    return null;
  }

  const visibleRows = compact ? filtered.slice(0, 8) : filtered;
  const showStuffingCol = directionTab === "export" || visibleRows.some((r) => Boolean(r.stuffingAt));

  const boardContent = (
    <div className="space-y-6">
      {compact ? (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#008CE6]">
              Active Ocean Sailings
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#0B1D3A] sm:text-4xl">
              Current Vessel & CFS Schedule
            </h2>
            <p className="text-sm text-slate-600 sm:text-base">
              Updated sailing rotations, CFS closing cutoffs, ETD, and ETA across active trade
              lanes.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <Link
              href="/weekly-schedule"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#F5A800]/60 bg-[#F5A800]/15 px-3.5 py-2 text-xs font-semibold text-[#9A5B00] transition hover:bg-[#F5A800] hover:text-[#071327]"
            >
              Weekly Schedule (Week 51)
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/schedule"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#008CE6] hover:text-[#0077C7]"
            >
              View all {schedules.length} sailings
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : null}

      {/* Separate Import / Export Schedule Selector */}
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            setDirectionTab("import");
            setExportServiceFilter("all");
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
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-bold sm:text-lg">
                  Import Schedule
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
                JAN 2027 · Inbound LCL / FCL into Chennai · {importPolCount} Origin Ports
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
            setExportServiceFilter("all");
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
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-bold sm:text-lg">
                  Export Schedule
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
                JAN 2027 · Ex-Chennai Direct & Transshipment · {exportPodCount} Destinations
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

      {/* Filter Controls scoped cleanly to the selected Import or Export schedule */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 md:grid-cols-12 md:items-end">
          {directionTab === "import" ? (
            <div className="md:col-span-5">
              <label htmlFor="sched-pol" className="mb-1 block text-xs font-semibold text-slate-700">
                Origin Port (POL → CHENNAI)
              </label>
              <select
                id="sched-pol"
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
              <label htmlFor="sched-pod" className="mb-1 block text-xs font-semibold text-slate-700">
                Destination Port (CHENNAI → POD)
              </label>
              <select
                id="sched-pod"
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
            <label htmlFor="sched-search" className="mb-1 block text-xs font-semibold text-slate-700">
              Search Vessel / Voyage / Port
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="sched-search"
                type="text"
                value={vesselQuery}
                onChange={(e) => setVesselQuery(e.target.value)}
                placeholder={
                  directionTab === "import"
                    ? "e.g. MAERSK TUKANG, HMM LIME, HAMBURG..."
                    : "e.g. MAERSK SEOUL, TS SINGAPORE, ROTTERDAM, TRIWAY CFS..."
                }
                className="w-full rounded-lg border border-slate-300 bg-slate-50/70 py-2.5 pl-9 pr-3 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
              />
            </div>
          </div>
        </div>

        {/* Quick Port Chips */}
        <div className="mt-3.5 space-y-2.5 border-t border-slate-100 pt-3">
          {directionTab === "export" ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", label: "All Export Lanes" },
                  { id: "direct", label: "Direct Sailings" },
                  { id: "transshipment", label: "Transshipment (Via Hub)" },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setExportServiceFilter(mode.id)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    exportServiceFilter === mode.id
                      ? "border-[#042D6E] bg-[#042D6E] text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:border-[#04A6A8]/50 hover:text-[#042D6E]"
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          ) : null}
          <div className="flex flex-wrap items-center gap-1.5">
          {directionTab === "export" ? (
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
          ) : (
            <>
              <button
                type="button"
                onClick={() => setSelectedPol("ALL")}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  selectedPol === "ALL"
                    ? "bg-[#042D6E] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                All Import Origins
              </button>
              {polOptions.map((pol) => (
                <button
                  key={pol}
                  type="button"
                  onClick={() => setSelectedPol(pol)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    selectedPol === pol
                      ? "bg-[#0398F0] text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {pol}
                </button>
              ))}
            </>
          )}
          </div>
        </div>
      </div>

      {/* Sailing Table */}
      <div className="overflow-hidden rounded-2xl border border-[#042D6E]/15 bg-white shadow-md shadow-[#042D6E]/5">
        <div className="relative flex flex-wrap items-center justify-between gap-2 bg-[#042D6E] px-5 py-4 text-xs text-white">
          <div className="flex flex-wrap items-center gap-2 font-semibold">
            <Ship className="h-4 w-4 text-[#0398F0]" aria-hidden="true" />
            <span
              className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                directionTab === "export"
                  ? "bg-[#04A6A8] text-white"
                  : "bg-[#0398F0] text-white"
              }`}
            >
              {directionTab === "export" ? "Export Schedule" : "Import Schedule"}
            </span>
            <span>
              Showing {visibleRows.length} of {filtered.length}{" "}
              {directionTab === "export" ? "export" : "import"} sailing
              {filtered.length === 1 ? "" : "s"}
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
                    await exportSailingScheduleImage(filtered, {
                      pol: directionTab === "export" ? "CHENNAI" : selectedPol,
                      pod: directionTab === "import" ? "CHENNAI" : selectedPod,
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
                  <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Export Image
              </button>
            ) : null}
            <Link
              href="/admin/tracking"
              className="text-[11px] font-medium text-sky-200 hover:text-white underline"
            >
              Ops: Update Schedule
            </Link>
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-[#FBA403] via-[#0398F0] to-[#84BF1F]"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-600">
            No {directionTab} sailings match the selected filter.{" "}
            <button
              type="button"
              onClick={() => {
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
                  <th className="px-4 py-3.5 font-semibold">Vessel / Voyage</th>
                  <th className="px-4 py-3.5 font-semibold">
                    {directionTab === "export" ? "Stuffing On" : "CFS (Closing)"}
                  </th>
                  {showStuffingCol ? (
                    <th className="px-4 py-3.5 font-semibold">Stuffing At</th>
                  ) : null}
                  <th className="px-4 py-3.5 font-semibold">ETD</th>
                  <th className="px-4 py-3.5 font-semibold">ETA</th>
                  <th className="px-4 py-3.5 font-semibold text-right">Booking</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleRows.map((row) => {
                  const dir = getRowDirection(row);
                  const isBlank =
                    row.vesselVoyage.toUpperCase() === "BLANK SAILING" ||
                    row.cfsClosing.toUpperCase() === "BLANK SAILING";
                  return (
                    <tr key={row.id} className="hover:bg-[#F7FAFF] transition-colors">
                      <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-[#042D6E]">
                        <div className="flex flex-col gap-0.5">
                          <span className="inline-flex items-center gap-1.5">
                            <Anchor className="h-3.5 w-3.5 text-[#0398F0]" aria-hidden="true" />
                            {row.pol}
                            <span
                              className={`ml-1 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                dir === "export"
                                  ? "bg-[#04A6A8]/15 text-[#037577]"
                                  : "bg-[#0398F0]/15 text-[#0277C2]"
                              }`}
                            >
                              {dir}
                            </span>
                          </span>
                          {row.week ? (
                            <span className="pl-5 font-mono text-[10px] font-semibold text-slate-500">
                              {row.week}
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-[#042D6E]">
                        <div className="flex flex-col gap-0.5">
                          <span>{row.pod}</span>
                          {row.via ? (
                            <span className="inline-flex w-fit items-center rounded bg-[#FBA403]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#9A5B00]">
                              via {row.via}
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#042D6E]">
                        {isBlank ? (
                          <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                            BLANK SAILING
                          </span>
                        ) : (
                          <div className="space-y-0.5">
                            <div className="whitespace-nowrap">{row.vesselVoyage}</div>
                            {row.connectionVessel ? (
                              <div className="whitespace-nowrap text-[10px] font-medium text-[#037577]">
                                Conn: {row.connectionVessel}
                                {row.connectionEtd ? ` · ETD ${row.connectionEtd}` : ""}
                              </div>
                            ) : null}
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-[#9A5B00]">
                        {isBlank ? (
                          <span className="text-slate-400">—</span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#FBA403]/15 px-2.5 py-0.5 font-semibold ring-1 ring-[#FBA403]/40">
                            <Calendar className="h-3 w-3 text-[#D48400]" aria-hidden="true" />
                            {row.cfsClosing}
                          </span>
                        )}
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
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {compact && filtered.length > 8 ? (
          <div className="border-t border-slate-100 bg-[#F6F8FB] px-5 py-3.5 text-center">
            <Link
              href="/schedule"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#008CE6] hover:text-[#0077C7]"
            >
              View all {filtered.length} matching sailings on full schedule board
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );

  if (wrapSection) {
    return (
      <section className="border-t border-slate-200 bg-[#F6F8FB] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{boardContent}</div>
      </section>
    );
  }

  return boardContent;
}

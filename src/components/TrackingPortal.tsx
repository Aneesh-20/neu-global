"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Anchor,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  ImageDown,
  Info,
  Loader2,
  MapPin,
  Package,
  Plane,
  Route,
  Search,
  Ship,
  Truck,
} from "lucide-react";
import { sampleShipments } from "@/data/logistics";
import { exportSailingScheduleImage } from "@/lib/export-schedule-image";
import type { ScheduleRecord } from "@/lib/schedule-store";
import type { ShipmentRecord } from "@/lib/tracking-store";

const SAMPLE_IDS = Object.keys(sampleShipments);

const DEFAULT_ACTIVE_LANES = [
  { origin: "HAMBURG", destination: "CHENNAI" },
  { origin: "GENOA", destination: "CHENNAI" },
  { origin: "LONDON GATEWAY", destination: "CHENNAI" },
  { origin: "ROTTERDAM", destination: "CHENNAI" },
  { origin: "NEW YORK", destination: "CHENNAI" },
  { origin: "CHENNAI", destination: "COLOMBO" },
  { origin: "CHENNAI", destination: "SINGAPORE" },
  { origin: "CHENNAI", destination: "PORT KLANG" },
  { origin: "CHENNAI", destination: "ROTTERDAM" },
  { origin: "CHENNAI", destination: "HAMBURG" },
];

const MODE_ICON = {
  "Ocean Freight": Ship,
  "Air Freight": Plane,
  "Road Transport": Truck,
  "Project Cargo": Package,
};

interface RouteShipmentHit {
  source: "live" | "sample";
  shipment: ShipmentRecord;
}

function ShipmentDetailCard({
  shipment,
  source,
}: {
  shipment: ShipmentRecord;
  source: "live" | "sample";
}) {
  const ModeIcon = MODE_ICON[shipment.mode] ?? Package;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-200/50">
      {/* Portal Header Bar */}
      <div className="border-b border-slate-200 bg-[#071327] p-6 text-white sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#008CE6]/20 text-[#7CC8FF] ring-1 ring-[#008CE6]/40">
              <ModeIcon className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-lg font-bold tracking-tight text-white">
                  {shipment.trackingId}
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-slate-200">
                  {shipment.referenceType}
                  {source === "sample" ? " · Sample" : " · Live"}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-300">
                {shipment.origin} → {shipment.destination}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start sm:items-end">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {shipment.status}
              {source === "sample" ? " (Sample)" : ""}
            </span>
            <p className="mt-1.5 text-xs text-slate-300">{shipment.estimatedArrival}</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="mb-1.5 flex items-center justify-between text-xs text-slate-300">
            <span>Corridor Progress</span>
            <span className="font-mono font-semibold text-white">
              {shipment.progressPercent}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#008CE6] to-[#F5A800] transition-all duration-500"
              style={{ width: `${shipment.progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Metadata Grid */}
      <div className="grid gap-4 border-b border-slate-200 bg-[#F6F8FB] p-6 sm:grid-cols-2 lg:grid-cols-4 sm:px-8">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Mode & Vessel / Flight
          </p>
          <p className="mt-1 text-sm font-semibold text-[#0B1D3A]">
            {shipment.vesselOrFlight}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Cargo Summary
          </p>
          <p className="mt-1 text-sm font-semibold text-[#0B1D3A]">
            {shipment.cargoSummary}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Weight & Volume
          </p>
          <p className="mt-1 font-mono text-sm font-semibold text-[#0B1D3A]">
            {shipment.weightVolume}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Incoterm
          </p>
          <p className="mt-1 font-mono text-sm font-semibold text-[#0B1D3A]">
            {shipment.incoterm}
          </p>
        </div>
      </div>

      {/* Milestone Timeline */}
      <div className="p-6 sm:p-8">
        <h3 className="font-display text-lg font-bold text-[#0B1D3A]">
          Milestone Event Log {source === "sample" ? "(Sample)" : ""}
        </h3>
        <ol className="mt-6 space-y-6">
          {shipment.events.map((evt, idx) => (
            <li key={`${evt.status}-${idx}`} className="relative flex gap-4">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                    evt.completed
                      ? "border-[#008CE6] bg-[#008CE6] text-white"
                      : "border-slate-300 bg-slate-50 text-slate-400"
                  }`}
                >
                  {evt.completed ? (
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Clock className="h-4 w-4" aria-hidden="true" />
                  )}
                </div>
                {idx < shipment.events.length - 1 ? (
                  <div className="mt-1 h-full w-px bg-slate-200" />
                ) : null}
              </div>

              <div className="pb-2">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-display text-sm font-bold text-[#0B1D3A]">
                    {evt.status}
                  </span>
                  <span className="font-mono text-xs text-slate-500">{evt.timestamp}</span>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#008CE6]">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {evt.location}
                </p>
                <p className="mt-1 text-sm text-slate-600">{evt.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export function TrackingPortal() {
  const searchParams = useSearchParams();
  const initialParamId = (searchParams.get("id") || "").trim().toUpperCase();
  const initialOrigin = (searchParams.get("origin") || "").trim();
  const initialDest = (searchParams.get("destination") || "").trim();

  const [searchMode, setSearchMode] = useState<"route" | "id">(
    initialParamId ? "id" : "route"
  );

  // Route search state (empty by default unless provided via URL params)
  const [originInput, setOriginInput] = useState(initialOrigin);
  const [destInput, setDestInput] = useState(initialDest);
  const [routeSchedules, setRouteSchedules] = useState<ScheduleRecord[]>([]);
  const [routeShipments, setRouteShipments] = useState<RouteShipmentHit[]>([]);
  const [hasSearchedRoute, setHasSearchedRoute] = useState(
    Boolean(initialOrigin || initialDest)
  );
  const [displayedRoute, setDisplayedRoute] = useState<{ origin: string; destination: string }>({
    origin: initialOrigin,
    destination: initialDest,
  });
  const [activeLanes, setActiveLanes] = useState(DEFAULT_ACTIVE_LANES);
  const [exportingPdf, setExportingPdf] = useState(false);

  // Reference ID search state (empty by default unless provided via URL params)
  const [query, setQuery] = useState(initialParamId);
  const [activeId, setActiveId] = useState(initialParamId);
  const [hasSearchedId, setHasSearchedId] = useState(Boolean(initialParamId));
  const [shipment, setShipment] = useState<ShipmentRecord | null>(null);
  const [source, setSource] = useState<"live" | "sample" | null>(null);

  const [loading, setLoading] = useState(
    Boolean(initialParamId || initialOrigin || initialDest)
  );
  const [error, setError] = useState("");

  const lookupById = useCallback(async (targetId: string) => {
    const normalized = targetId.trim().toUpperCase();
    if (!normalized) {
      setError("Enter a shipment, booking, Bill of Lading, or Air Waybill number.");
      setShipment(null);
      setSource(null);
      setActiveId("");
      return;
    }

    setError("");
    setLoading(true);
    setHasSearchedId(true);
    setActiveId(normalized);
    try {
      const res = await fetch(`/api/tracking?id=${encodeURIComponent(normalized)}`);
      const data = await res.json();
      if (data.found && data.shipment) {
        setShipment(data.shipment as ShipmentRecord);
        setSource(data.source === "live" ? "live" : "sample");
      } else {
        setShipment(null);
        setSource(null);
      }
    } catch {
      setError("Unable to reach tracking service. Please retry.");
      setShipment(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const lookupByRoute = useCallback(async (ori: string, dst: string) => {
    const cleanOri = ori.trim();
    const cleanDst = dst.trim();
    if (!cleanOri && !cleanDst) {
      setError("Enter at least an Origin port/city or a Destination port/city.");
      setRouteSchedules([]);
      setRouteShipments([]);
      return;
    }

    setError("");
    setLoading(true);
    setHasSearchedRoute(true);
    try {
      const params = new URLSearchParams();
      if (cleanOri) params.set("origin", cleanOri);
      if (cleanDst) params.set("destination", cleanDst);
      const res = await fetch(`/api/tracking?${params.toString()}`);
      const data = await res.json();
      setRouteSchedules(Array.isArray(data.schedules) ? data.schedules : []);
      setRouteShipments(Array.isArray(data.shipments) ? data.shipments : []);
      setDisplayedRoute({
        origin: cleanOri || "All Origins",
        destination: cleanDst || "All Destinations",
      });
    } catch {
      setError("Unable to search route details. Please retry.");
      setRouteSchedules([]);
      setRouteShipments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    if (initialParamId || initialOrigin || initialDest) {
      const url = initialParamId
        ? `/api/tracking?id=${encodeURIComponent(initialParamId)}`
        : `/api/tracking?origin=${encodeURIComponent(initialOrigin)}&destination=${encodeURIComponent(
            initialDest
          )}`;

      fetch(url)
        .then((res) => res.json())
        .then((data) => {
          if (!active) return;
          if (data.mode === "id") {
            if (data.found && data.shipment) {
              setShipment(data.shipment as ShipmentRecord);
              setSource(data.source === "live" ? "live" : "sample");
            } else {
              setShipment(null);
              setSource(null);
            }
          } else {
            setRouteSchedules(Array.isArray(data.schedules) ? data.schedules : []);
            setRouteShipments(Array.isArray(data.shipments) ? data.shipments : []);
            setDisplayedRoute({
              origin: initialOrigin.trim() || "All Origins",
              destination: initialDest.trim() || "All Destinations",
            });
          }
        })
        .catch(() => {
          if (active) setError("Unable to reach tracking service. Please retry.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }

    fetch("/api/schedules")
      .then((res) => res.json())
      .then((data) => {
        if (!active || !Array.isArray(data.schedules) || data.schedules.length === 0) return;
        const seen = new Set<string>();
        const lanes: { origin: string; destination: string }[] = [];
        for (const s of data.schedules as ScheduleRecord[]) {
          const key = `${s.pol}::${s.pod}`;
          if (!seen.has(key)) {
            seen.add(key);
            lanes.push({ origin: s.pol, destination: s.pod });
          }
        }
        if (lanes.length > 0) setActiveLanes(lanes);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [initialParamId, initialOrigin, initialDest]);

  function handleRouteSubmit(e: FormEvent) {
    e.preventDefault();
    lookupByRoute(originInput, destInput);
  }

  function handleIdSubmit(e: FormEvent) {
    e.preventDefault();
    lookupById(query);
  }

  return (
    <div className="space-y-8">
      {/* Search Card with Mode Switcher */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/50 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSearchMode("route");
                setError("");
                if (originInput.trim() || destInput.trim()) {
                  lookupByRoute(originInput, destInput);
                }
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                searchMode === "route"
                  ? "bg-[#071327] text-white"
                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Route className="h-4 w-4" aria-hidden="true" />
              Origin & Destination
            </button>
            <button
              type="button"
              onClick={() => {
                setSearchMode("id");
                setError("");
                if (query.trim()) {
                  lookupById(query);
                }
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                searchMode === "id"
                  ? "bg-[#071327] text-white"
                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Booking / B/L / AWB ID
            </button>
          </div>

          <Link
            href="/admin/tracking"
            className="text-xs font-semibold text-[#008CE6] hover:underline"
          >
            Staff: Update Schedules & Shipments →
          </Link>
        </div>

        {searchMode === "route" ? (
          <div className="space-y-4">
            <form onSubmit={handleRouteSubmit} noValidate className="grid gap-3 md:grid-cols-12 md:items-end">
              <div className="md:col-span-5">
                <label
                  htmlFor="track-origin"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Origin (Port / City)
                </label>
                <input
                  id="track-origin"
                  type="text"
                  value={originInput}
                  onChange={(e) => setOriginInput(e.target.value)}
                  placeholder="e.g. HAMBURG, GENOA, NEW YORK, SHENZHEN"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/60 px-4 py-3 text-sm font-medium text-[#0B1D3A] placeholder:text-slate-400 focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
                />
              </div>

              <div className="md:col-span-4">
                <label
                  htmlFor="track-destination"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Destination (Port / City)
                </label>
                <input
                  id="track-destination"
                  type="text"
                  value={destInput}
                  onChange={(e) => setDestInput(e.target.value)}
                  placeholder="e.g. CHENNAI, ROTTERDAM"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/60 px-4 py-3 text-sm font-medium text-[#0B1D3A] placeholder:text-slate-400 focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
                />
              </div>

              <div className="md:col-span-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#008CE6] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0077C7] disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      Get Route Details
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Separate Import & Export Active Lanes */}
            <div className="space-y-2.5 border-t border-slate-100 pt-3 text-xs">
              {(() => {
                const importLanes = activeLanes.filter((r) => r.origin !== "CHENNAI");
                const exportLanes = activeLanes.filter((r) => r.origin === "CHENNAI");
                return (
                  <>
                    {importLanes.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="mr-1 rounded bg-[#0398F0]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0277C2]">
                          Import Schedule
                        </span>
                        {importLanes.map((r) => {
                          const active =
                            originInput.trim().toUpperCase() === r.origin &&
                            destInput.trim().toUpperCase() === r.destination;
                          return (
                            <button
                              key={`imp-${r.origin}-${r.destination}`}
                              type="button"
                              onClick={() => {
                                setOriginInput(r.origin);
                                setDestInput(r.destination);
                                lookupByRoute(r.origin, r.destination);
                              }}
                              className={`rounded-lg border px-2.5 py-1 font-semibold transition ${
                                active
                                  ? "border-[#0398F0] bg-[#0398F0]/10 text-[#0277C2]"
                                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                              }`}
                            >
                              {r.origin} → {r.destination}
                            </button>
                          );
                        })}
                      </div>
                    ) : null}

                    {exportLanes.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="mr-1 rounded bg-[#04A6A8]/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#037577]">
                          Export Schedule
                        </span>
                        {exportLanes.map((r) => {
                          const active =
                            originInput.trim().toUpperCase() === r.origin &&
                            destInput.trim().toUpperCase() === r.destination;
                          return (
                            <button
                              key={`exp-${r.origin}-${r.destination}`}
                              type="button"
                              onClick={() => {
                                setOriginInput(r.origin);
                                setDestInput(r.destination);
                                lookupByRoute(r.origin, r.destination);
                              }}
                              className={`rounded-lg border px-2.5 py-1 font-semibold transition ${
                                active
                                  ? "border-[#04A6A8] bg-[#04A6A8]/15 text-[#037577]"
                                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                              }`}
                            >
                              {r.origin} → {r.destination}
                            </button>
                          );
                        })}
                      </div>
                    ) : null}
                  </>
                );
              })()}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <form onSubmit={handleIdSubmit} noValidate className="space-y-4">
              <label
                htmlFor="tracking-input"
                className="block text-sm font-semibold text-[#0B1D3A]"
              >
                Shipment / Booking / B/L / AWB Number
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="tracking-input"
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Enter booking reference (e.g. NGL-2026-1001)"
                    className="w-full rounded-xl border border-slate-300 bg-slate-50/60 py-3.5 pl-10 pr-4 font-mono text-sm text-[#0B1D3A] placeholder:font-sans placeholder:text-slate-400 focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#008CE6] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0077C7] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A800]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Locating...
                    </>
                  ) : (
                    <>
                      Track Shipment
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </form>

            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 text-xs">
              <span className="font-medium text-slate-500">Demo references:</span>
              {SAMPLE_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setQuery(id);
                    lookupById(id);
                  }}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition ${
                    activeId === id
                      ? "border-[#008CE6] bg-[#008CE6]/10 text-[#008CE6]"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  {id}
                </button>
              ))}
            </div>
          </div>
        )}

        {error ? (
          <p role="alert" className="text-xs font-medium text-red-600">
            {error}
          </p>
        ) : null}
      </div>

      {/* Results Area */}
      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-16 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#008CE6]" />
          <p className="mt-3 text-sm font-medium text-slate-600">
            Retrieving corridor schedules and shipment details...
          </p>
        </div>
      ) : searchMode === "route" ? (
        !hasSearchedRoute ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#042D6E]/10 text-[#0398F0]">
              <Ship className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-[#042D6E]">
              Search by Origin & Destination
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              Enter your Origin and Destination ports above—or click any Active Lane chip—to view
              all matching vessel schedules, CFS cut-offs, ETD/ETA, and shipments.
            </p>
          </div>
        ) : routeSchedules.length === 0 && routeShipments.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-[#0B1D3A]">
              No schedules or shipments found for {originInput || "Any"} →{" "}
              {destInput || "Any"}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              Try one of the active corridors above (such as Hamburg → Chennai), or request a custom
              routing quote from our desk.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href={`/request-quote?origin=${encodeURIComponent(
                  originInput
                )}&destination=${encodeURIComponent(destInput)}`}
                className="rounded-lg bg-[#008CE6] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0077C7]"
              >
                Request Quote for This Route
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* 1. Matching Sailing Schedules */}
            {routeSchedules.length > 0 ? (
              <div className="overflow-hidden rounded-2xl border border-[#042D6E]/15 bg-white shadow-lg shadow-[#042D6E]/5">
                <div className="relative flex flex-wrap items-center justify-between gap-2 bg-[#042D6E] px-6 py-4 text-white">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0398F0]/20 text-[#0398F0] ring-1 ring-[#0398F0]/40">
                      <Ship className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-bold text-white">
                        Sailing Schedule Details ({routeSchedules.length} Vessel
                        {routeSchedules.length === 1 ? "" : "s"})
                      </h3>
                      <p className="text-xs text-sky-200">
                        {displayedRoute.origin} → {displayedRoute.destination}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      disabled={exportingPdf}
                      onClick={async () => {
                        setExportingPdf(true);
                        try {
                          await exportSailingScheduleImage(routeSchedules, {
                            pol: displayedRoute.origin,
                            pod: displayedRoute.destination,
                          });
                        } finally {
                          setExportingPdf(false);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0398F0] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0282CF] disabled:opacity-60"
                    >
                      {exportingPdf ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      Export Image
                    </button>
                    <span className="rounded-full border border-[#04A6A8]/50 bg-[#04A6A8]/20 px-3 py-1 font-mono text-[11px] font-semibold text-[#5EEAD4]">
                      ACTIVE SCHEDULE
                    </span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-[#FBA403] via-[#0398F0] to-[#84BF1F]"
                  />
                </div>

                <div className="overflow-x-auto">
                  {(() => {
                    const showStuffing = routeSchedules.some((r) => Boolean(r.stuffingAt));
                    return (
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-[#F2F6FC] text-xs uppercase tracking-wider text-[#042D6E]">
                          <tr>
                            <th className="px-4 py-3.5 font-semibold">POL</th>
                            <th className="px-4 py-3.5 font-semibold">POD</th>
                            <th className="px-4 py-3.5 font-semibold">Vessel / Voyage</th>
                            <th className="px-4 py-3.5 font-semibold">CFS (Closing)</th>
                            {showStuffing ? (
                              <th className="px-4 py-3.5 font-semibold">Stuffing At</th>
                            ) : null}
                            <th className="px-4 py-3.5 font-semibold">ETD</th>
                            <th className="px-4 py-3.5 font-semibold">ETA</th>
                            <th className="px-4 py-3.5 text-right font-semibold">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {routeSchedules.map((row) => {
                            const dir =
                              row.direction ??
                              (row.pol === "CHENNAI" || Boolean(row.stuffingAt)
                                ? "export"
                                : "import");
                            return (
                              <tr key={row.id} className="hover:bg-[#F7FAFF] transition-colors">
                                <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-[#042D6E]">
                                  <span className="inline-flex items-center gap-1.5">
                                    <Anchor className="h-3.5 w-3.5 text-[#0398F0]" />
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
                                </td>
                                <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-[#042D6E]">
                                  {row.pod}
                                </td>
                                <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold text-[#042D6E]">
                                  {row.vesselVoyage}
                                </td>
                                <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-[#9A5B00]">
                                  <span className="inline-flex items-center gap-1 rounded-md bg-[#FBA403]/15 px-2.5 py-0.5 font-semibold ring-1 ring-[#FBA403]/40">
                                    <Calendar className="h-3 w-3 text-[#D48400]" />
                                    {row.cfsClosing}
                                  </span>
                                </td>
                                {showStuffing ? (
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
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#0398F0] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0282CF]"
                                  >
                                    Book / Quote
                                    <ArrowRight className="h-3 w-3" />
                                  </Link>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    );
                  })()}
                </div>
              </div>
            ) : null}

            {/* 2. Matching Shipment Records */}
            {routeShipments.length > 0 ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-bold text-[#0B1D3A]">
                    Matching Shipment Records ({routeShipments.length})
                  </h3>
                </div>
                {routeShipments.map((hit) => (
                  <ShipmentDetailCard
                    key={`${hit.source}-${hit.shipment.trackingId}`}
                    shipment={hit.shipment}
                    source={hit.source}
                  />
                ))}
              </div>
            ) : null}
          </div>
        )
      ) : !hasSearchedId ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#042D6E]/10 text-[#0398F0]">
            <Search className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-display text-lg font-bold text-[#042D6E]">
            Enter a Booking, B/L, or AWB Number
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Type your shipment reference number above or select one of the demo references to inspect
            milestone progress.
          </p>
        </div>
      ) : shipment ? (
        <div className="space-y-4">
          {source === "sample" ? (
            <div
              role="note"
              className="flex flex-col gap-3 rounded-2xl border border-amber-300/70 bg-amber-50/90 p-4 text-amber-950 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <div className="flex items-start gap-3">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                <div className="text-xs leading-relaxed sm:text-sm">
                  <span className="font-bold">Sample Preview Active:</span> Showing illustrative demo
                  data for <code className="font-mono">{activeId}</code>.
                </div>
              </div>
              <span className="shrink-0 self-start rounded-full border border-amber-400/60 bg-white px-3 py-1 font-mono text-[11px] font-semibold text-amber-900 sm:self-center">
                SAMPLE DATA
              </span>
            </div>
          ) : null}
          <ShipmentDetailCard shipment={shipment} source={source || "live"} />
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-display text-lg font-bold text-[#0B1D3A]">
            No shipment record found for “{activeId || query}”
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Check the booking or Bill of Lading number, or switch to Origin & Destination search to
            check active sailing schedules.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSearchMode("route");
                if (originInput.trim() || destInput.trim()) {
                  lookupByRoute(originInput, destInput);
                }
              }}
              className="rounded-lg bg-[#008CE6] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0077C7]"
            >
              Search by Origin & Destination
            </button>
            <Link
              href="/contact"
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-[#0B1D3A] hover:bg-slate-50"
            >
              Contact Operations Desk
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

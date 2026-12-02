"use client";

import { useCallback, useEffect, useState, type DragEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Loader2,
  Lock,
  LogOut,
  Plus,
  Search,
  Ship,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { AdminSchedulePanel } from "@/components/AdminSchedulePanel";
import { parseWeeklyTrackingCsv } from "@/lib/csv-tracking";
import type {
  ReferenceType,
  ShipmentMode,
  ShipmentRecord,
  UpsertShipmentInput,
} from "@/lib/tracking-store";

export function AdminTrackingPortal() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [shipments, setShipments] = useState<ShipmentRecord[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [portalSection, setPortalSection] = useState<"schedules" | "tracking">("schedules");
  const [activeTab, setActiveTab] = useState<"csv" | "single">("csv");
  const [searchFilter, setSearchFilter] = useState("");

  // CSV upload state
  const [dragActive, setDragActive] = useState(false);
  const [csvFileName, setCsvFileName] = useState("");
  const [csvRawText, setCsvRawText] = useState("");
  const [previewRows, setPreviewRows] = useState<UpsertShipmentInput[]>([]);
  const [previewErrors, setPreviewErrors] = useState<{ rowNumber: number; message: string }[]>([]);
  const [mergeMode, setMergeMode] = useState<"merge" | "replace">("merge");
  const [uploadingCsv, setUploadingCsv] = useState(false);
  const [uploadBanner, setUploadBanner] = useState("");
  const [uploadError, setUploadError] = useState("");

  // Single shipment form state
  const [singleId, setSingleId] = useState("");
  const [singleRefType, setSingleRefType] = useState<ReferenceType>("Ocean B/L");
  const [singleMode, setSingleMode] = useState<ShipmentMode>("Ocean Freight");
  const [singleStatus, setSingleStatus] = useState("In Transit");
  const [singleOrigin, setSingleOrigin] = useState("");
  const [singleDest, setSingleDest] = useState("");
  const [singleVessel, setSingleVessel] = useState("");
  const [singleEta, setSingleEta] = useState("");
  const [singleCargo, setSingleCargo] = useState("");
  const [singleWeight, setSingleWeight] = useState("");
  const [singleIncoterm, setSingleIncoterm] = useState("FOB");
  const [singleProgress, setSingleProgress] = useState("50");
  const [singleMsLocation, setSingleMsLocation] = useState("");
  const [singleMsStatus, setSingleMsStatus] = useState("");
  const [singleMsDetail, setSingleMsDetail] = useState("");
  const [savingSingle, setSavingSingle] = useState(false);

  const fetchShipments = useCallback(async () => {
    setLoadingList(true);
    try {
      const res = await fetch("/api/admin/tracking");
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = await res.json();
      if (Array.isArray(data.shipments)) {
        setShipments(data.shipments);
      }
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((data) => {
        if (!mounted) return;
        setAuthenticated(Boolean(data.authenticated));
        setAuthChecked(true);
        if (data.authenticated) {
          fetchShipments();
        }
      })
      .catch(() => {
        if (mounted) setAuthChecked(true);
      });
    return () => {
      mounted = false;
    };
  }, [fetchShipments]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data?.error || "Invalid passcode.");
      } else {
        setAuthenticated(true);
        setPasscode("");
        fetchShipments();
      }
    } catch {
      setAuthError("Unable to verify passcode.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setShipments([]);
  }

  function processCsvFile(file: File) {
    setUploadBanner("");
    setUploadError("");
    setCsvFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? "");
      setCsvRawText(text);
      const parsed = parseWeeklyTrackingCsv(text);
      setPreviewRows(parsed.rows);
      setPreviewErrors(parsed.errors);
    };
    reader.readAsText(file);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processCsvFile(file);
  }

  async function handleCommitCsv() {
    if (!csvRawText || previewRows.length === 0) return;
    setUploadingCsv(true);
    setUploadError("");
    setUploadBanner("");
    try {
      const res = await fetch("/api/admin/tracking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bulk_csv",
          csvText: csvRawText,
          mergeMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setUploadError(data?.error || "Upload failed.");
      } else {
        setShipments(data.shipments || []);
        setUploadBanner(
          `Weekly update committed: ${data.added} added, ${data.updated} updated (${data.total} total live shipments).`
        );
        setCsvFileName("");
        setCsvRawText("");
        setPreviewRows([]);
        setPreviewErrors([]);
      }
    } catch {
      setUploadError("Network error uploading CSV.");
    } finally {
      setUploadingCsv(false);
    }
  }

  async function handleSingleSubmit(e: FormEvent) {
    e.preventDefault();
    setUploadError("");
    setUploadBanner("");
    if (!singleId.trim() || !singleOrigin.trim() || !singleDest.trim()) {
      setUploadError("Tracking ID, origin, and destination are required.");
      return;
    }

    setSavingSingle(true);
    try {
      const res = await fetch("/api/admin/tracking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "upsert_single",
          shipment: {
            trackingId: singleId,
            referenceType: singleRefType,
            mode: singleMode,
            status: singleStatus,
            origin: singleOrigin,
            destination: singleDest,
            vesselOrFlight: singleVessel,
            estimatedArrival: singleEta,
            cargoSummary: singleCargo,
            weightVolume: singleWeight,
            incoterm: singleIncoterm,
            progressPercent: Number(singleProgress),
            milestoneLocation: singleMsLocation,
            milestoneStatus: singleMsStatus || singleStatus,
            milestoneDetail: singleMsDetail,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setUploadError(data?.error || "Could not save shipment.");
      } else {
        setShipments(data.shipments || []);
        setUploadBanner(
          `Saved shipment ${singleId.trim().toUpperCase()} (${data.added ? "new record" : "updated"}).`
        );
        setSingleId("");
        setSingleOrigin("");
        setSingleDest("");
        setSingleVessel("");
        setSingleEta("");
        setSingleCargo("");
        setSingleWeight("");
        setSingleMsLocation("");
        setSingleMsStatus("");
        setSingleMsDetail("");
      }
    } catch {
      setUploadError("Network error saving shipment.");
    } finally {
      setSavingSingle(false);
    }
  }

  async function handleDelete(trackingId: string) {
    const res = await fetch("/api/admin/tracking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", trackingId }),
    });
    if (res.ok) {
      const data = await res.json();
      setShipments(data.shipments || []);
    }
  }

  if (!authChecked) {
    return (
      <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-20">
        <Loader2 className="h-7 w-7 animate-spin text-[#008CE6]" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#071327] text-[#F5A800]">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-bold text-[#0B1D3A]">
          Operations Tracking Desk
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">
          Sign in with your operations passcode to upload weekly shipment CSVs or push live
          tracking updates.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-passcode" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Operations Passcode
            </label>
            <input
              id="admin-passcode"
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter TRACKING_ADMIN_PASSCODE"
              className="w-full rounded-lg border border-slate-300 bg-slate-50/70 px-3.5 py-2.5 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
            />
          </div>

          {authError ? (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {authError}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={authLoading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#008CE6] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0077C7] disabled:opacity-60"
          >
            {authLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Unlock Upload Portal
          </button>
        </form>

        <p className="mt-5 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
          Local dev default passcode in <code className="font-mono">.env.local</code> is{" "}
          <code className="font-mono font-semibold text-[#0B1D3A]">nue-admin-2026</code>. Update{" "}
          <code className="font-mono">TRACKING_ADMIN_PASSCODE</code> before going live.
        </p>
      </div>
    );
  }

  const filteredShipments = shipments.filter((s) => {
    const q = searchFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      s.trackingId.toLowerCase().includes(q) ||
      s.origin.toLowerCase().includes(q) ||
      s.destination.toLowerCase().includes(q) ||
      s.status.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-8">
      {/* Top Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#008CE6]">
            Operations Data Console
          </p>
          <h2 className="font-display text-xl font-bold text-[#0B1D3A]">
            Manage Sailing Schedules & Weekly Shipments
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPortalSection("schedules")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              portalSection === "schedules"
                ? "bg-[#071327] text-white"
                : "border border-slate-300 bg-white text-[#0B1D3A] hover:bg-slate-50"
            }`}
          >
            <Ship className="h-3.5 w-3.5" aria-hidden="true" />
            Sailing Schedules (POL/POD)
          </button>
          <button
            type="button"
            onClick={() => setPortalSection("tracking")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              portalSection === "tracking"
                ? "bg-[#071327] text-white"
                : "border border-slate-300 bg-white text-[#0B1D3A] hover:bg-slate-50"
            }`}
          >
            <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
            Shipment Tracking ({shipments.length})
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      {portalSection === "schedules" ? (
        <AdminSchedulePanel />
      ) : (
        <>
          {/* Mode Tabs & Template */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("csv")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  activeTab === "csv"
                    ? "bg-[#008CE6] text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                Weekly CSV Bulk Upload
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("single")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  activeTab === "single"
                    ? "bg-[#008CE6] text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add / Update Single Shipment
              </button>
            </div>
            <a
              href="/api/admin/tracking/template"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1D3A] transition hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5 text-[#008CE6]" aria-hidden="true" />
              Download Tracking CSV Template
            </a>
          </div>

      {/* Feedback Alerts */}
      {uploadBanner ? (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{uploadBanner}</span>
        </div>
      ) : null}

      {uploadError ? (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{uploadError}</span>
        </div>
      ) : null}

      {activeTab === "csv" ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-lg font-bold text-[#0B1D3A]">
                Upload Weekly Tracking Spreadsheet (.csv)
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Export your weekly Excel or Google Sheets tracking report as{" "}
                <span className="font-semibold">CSV (UTF-8)</span> and drop it below. Existing
                bookings automatically keep their past timeline and append new weekly milestones.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
              <button
                type="button"
                onClick={() => setMergeMode("merge")}
                className={`rounded-md px-3 py-1.5 font-semibold transition ${
                  mergeMode === "merge"
                    ? "bg-white text-[#0B1D3A] shadow-sm"
                    : "text-slate-600"
                }`}
              >
                Merge & Append
              </button>
              <button
                type="button"
                onClick={() => setMergeMode("replace")}
                className={`rounded-md px-3 py-1.5 font-semibold transition ${
                  mergeMode === "replace"
                    ? "bg-white text-red-700 shadow-sm"
                    : "text-slate-600"
                }`}
              >
                Replace All
              </button>
            </div>
          </div>

          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition ${
              dragActive
                ? "border-[#008CE6] bg-[#008CE6]/5"
                : "border-slate-300 bg-[#F6F8FB]/70 hover:border-slate-400"
            }`}
          >
            <UploadCloud className="h-9 w-9 text-[#008CE6]" aria-hidden="true" />
            <p className="mt-3 font-display text-base font-bold text-[#0B1D3A]">
              {csvFileName ? `Loaded: ${csvFileName}` : "Drag & drop your weekly CSV file here"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Required columns: <code className="font-mono">trackingId, origin, destination</code>
            </p>
            <label className="mt-4 cursor-pointer rounded-lg bg-[#008CE6] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0077C7]">
              Choose CSV File
              <input
                type="file"
                accept=".csv,text/csv"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) processCsvFile(file);
                }}
              />
            </label>
          </div>

          {/* Preview & Validation */}
          {previewErrors.length > 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950 space-y-1">
              <p className="font-bold">Row Warnings ({previewErrors.length}):</p>
              {previewErrors.map((err) => (
                <p key={`${err.rowNumber}-${err.message}`}>
                  Row {err.rowNumber}: {err.message}
                </p>
              ))}
            </div>
          ) : null}

          {previewRows.length > 0 ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-[#0B1D3A]">
                  Preview: {previewRows.length} valid shipment row
                  {previewRows.length === 1 ? "" : "s"} ready to publish
                </p>
                <button
                  type="button"
                  onClick={handleCommitCsv}
                  disabled={uploadingCsv}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
                >
                  {uploadingCsv ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Publishing...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Publish Weekly Update
                    </>
                  )}
                </button>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3.5 py-2.5 font-semibold">Tracking ID</th>
                      <th className="px-3.5 py-2.5 font-semibold">Mode</th>
                      <th className="px-3.5 py-2.5 font-semibold">Status</th>
                      <th className="px-3.5 py-2.5 font-semibold">Lane</th>
                      <th className="px-3.5 py-2.5 font-semibold">Latest Milestone</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {previewRows.slice(0, 15).map((r) => (
                      <tr key={r.trackingId}>
                        <td className="px-3.5 py-2.5 font-mono font-semibold text-[#0B1D3A]">
                          {r.trackingId}
                        </td>
                        <td className="px-3.5 py-2.5 text-slate-600">{r.mode}</td>
                        <td className="px-3.5 py-2.5 font-medium text-[#008CE6]">{r.status}</td>
                        <td className="px-3.5 py-2.5 text-slate-700">
                          {r.origin} → {r.destination}
                        </td>
                        <td className="px-3.5 py-2.5 text-slate-600">
                          {r.milestoneStatus || r.status}
                          {r.milestoneLocation ? ` (${r.milestoneLocation})` : ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {previewRows.length > 15 ? (
                  <p className="border-t border-slate-100 bg-slate-50 px-4 py-2 text-xs text-slate-500">
                    Showing first 15 of {previewRows.length} rows.
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        /* Single Shipment Editor */
        <form
          onSubmit={handleSingleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 space-y-5"
        >
          <h3 className="font-display text-lg font-bold text-[#0B1D3A]">
            Add or Push Milestone to Single Shipment
          </h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Tracking / B/L / AWB ID *
              </label>
              <input
                type="text"
                required
                value={singleId}
                onChange={(e) => setSingleId(e.target.value)}
                placeholder="NGL-2026-1005"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Reference Type
              </label>
              <select
                value={singleRefType}
                onChange={(e) => setSingleRefType(e.target.value as ReferenceType)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option>Ocean B/L</option>
                <option>Air Waybill</option>
                <option>Road Consignment</option>
                <option>Project Cargo</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Mode</label>
              <select
                value={singleMode}
                onChange={(e) => setSingleMode(e.target.value as ShipmentMode)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option>Ocean Freight</option>
                <option>Air Freight</option>
                <option>Road Transport</option>
                <option>Project Cargo</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Origin *</label>
              <input
                type="text"
                required
                value={singleOrigin}
                onChange={(e) => setSingleOrigin(e.target.value)}
                placeholder="Nhava Sheva (INNSA)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Destination *
              </label>
              <input
                type="text"
                required
                value={singleDest}
                onChange={(e) => setSingleDest(e.target.value)}
                placeholder="Hamburg (DEHAM)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Status</label>
              <input
                type="text"
                value={singleStatus}
                onChange={(e) => setSingleStatus(e.target.value)}
                placeholder="In Transit"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Vessel / Flight / Truck
              </label>
              <input
                type="text"
                value={singleVessel}
                onChange={(e) => setSingleVessel(e.target.value)}
                placeholder="M/V Horizon · Voy 41"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Estimated Arrival
              </label>
              <input
                type="text"
                value={singleEta}
                onChange={(e) => setSingleEta(e.target.value)}
                placeholder="2026-12-18"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Weight / Volume
              </label>
              <input
                type="text"
                value={singleWeight}
                onChange={(e) => setSingleWeight(e.target.value)}
                placeholder="14,200 kg · 48 CBM"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Progress % (0-100)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={singleProgress}
                onChange={(e) => setSingleProgress(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Cargo Summary
              </label>
              <input
                type="text"
                value={singleCargo}
                onChange={(e) => setSingleCargo(e.target.value)}
                placeholder="1 x 40ft HC Engineering Parts"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Incoterm</label>
              <input
                type="text"
                value={singleIncoterm}
                onChange={(e) => setSingleIncoterm(e.target.value)}
                placeholder="CIF"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#F6F8FB] p-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0B1D3A]">
              New Milestone Checkpoint (Appended to Timeline)
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={singleMsLocation}
                onChange={(e) => setSingleMsLocation(e.target.value)}
                placeholder="Checkpoint Location (e.g. Mundra Port)"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={singleMsStatus}
                onChange={(e) => setSingleMsStatus(e.target.value)}
                placeholder="Milestone Title (e.g. Vessel Departed)"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={singleMsDetail}
                onChange={(e) => setSingleMsDetail(e.target.value)}
                placeholder="Notes (e.g. Customs release verified)"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSingle}
            className="inline-flex items-center gap-2 rounded-lg bg-[#008CE6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0077C7] disabled:opacity-60"
          >
            {savingSingle ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Save Shipment Record
          </button>
        </form>
      )}

      {/* Published Shipments Directory */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-[#0B1D3A]">
              Published Tracking Directory
            </h3>
            <p className="text-xs text-slate-500">
              All records below are immediately searchable by clients on{" "}
              <Link href="/track-shipment" className="text-[#008CE6] underline">
                /track-shipment
              </Link>
              .
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Filter ID, origin, status..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-8 pr-3 text-xs"
            />
          </div>
        </div>

        {loadingList ? (
          <div className="py-12 text-center text-sm text-slate-500">Loading shipments...</div>
        ) : filteredShipments.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-[#F6F8FB] p-8 text-center text-sm text-slate-600">
            No live shipments uploaded yet. Download the CSV template above or add a single shipment
            to populate your live tracking directory.
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Tracking ID</th>
                  <th className="px-4 py-3 font-semibold">Corridor</th>
                  <th className="px-4 py-3 font-semibold">Status & Progress</th>
                  <th className="px-4 py-3 font-semibold">ETA</th>
                  <th className="px-4 py-3 font-semibold">Updated</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredShipments.map((item) => (
                  <tr key={item.trackingId} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-mono font-bold text-[#0B1D3A]">{item.trackingId}</p>
                      <p className="text-[11px] text-slate-500">{item.mode}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {item.origin} → {item.destination}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded-full bg-[#008CE6]/10 px-2.5 py-0.5 font-semibold text-[#008CE6]">
                        {item.status} · {item.progressPercent}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{item.estimatedArrival}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                      {item.updatedAt.slice(0, 10)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/track-shipment?id=${encodeURIComponent(item.trackingId)}`}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 font-semibold text-[#0B1D3A] hover:border-[#008CE6] hover:text-[#008CE6]"
                        >
                          View
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.trackingId)}
                          aria-label={`Delete ${item.trackingId}`}
                          className="rounded-md border border-slate-200 p-1 text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Hosting Storage Guidance */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs leading-relaxed text-slate-600">
        <span className="font-bold text-[#0B1D3A]">Storage Note:</span> Published schedules and
        shipments save to <code className="font-mono">data/schedules.json</code> and{" "}
        <code className="font-mono">data/shipments.json</code> (ideal for local, Docker, or VPS
        deployments). On serverless platforms with ephemeral filesystems (such as Vercel), connect
        Postgres or Redis/KV in <code className="font-mono">src/lib/</code>.
      </div>
        </>
      )}
    </div>
  );
}

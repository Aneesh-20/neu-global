"use client";

import { useEffect, useState, type DragEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  Plus,
  Search,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { parseSailingScheduleCsv, type ScheduleInput } from "@/lib/csv-schedule";
import type { ScheduleRecord } from "@/lib/schedule-store";

export function AdminSchedulePanel() {
  const [schedules, setSchedules] = useState<ScheduleRecord[]>([]);
  const [storageMode, setStorageMode] = useState<"redis" | "local-file" | "read-only" | null>(
    null
  );
  const [loadingList, setLoadingList] = useState(true);
  const [subTab, setSubTab] = useState<"csv" | "single">("csv");
  const [searchFilter, setSearchFilter] = useState("");

  // CSV / Paste state
  const [dragActive, setDragActive] = useState(false);
  const [csvText, setCsvText] = useState("");
  const [fileName, setFileName] = useState("");
  const [previewRows, setPreviewRows] = useState<ScheduleInput[]>([]);
  const [previewErrors, setPreviewErrors] = useState<{ rowNumber: number; message: string }[]>([]);
  const [mergeMode, setMergeMode] = useState<"merge" | "replace">("merge");
  const [uploading, setUploading] = useState(false);
  const [banner, setBanner] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Single sailing form
  const [pol, setPol] = useState("");
  const [pod, setPod] = useState("CHENNAI");
  const [vesselVoyage, setVesselVoyage] = useState("");
  const [cfsClosing, setCfsClosing] = useState("");
  const [stuffingAt, setStuffingAt] = useState("");
  const [etd, setEtd] = useState("");
  const [eta, setEta] = useState("");
  const [savingSingle, setSavingSingle] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/schedules")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.schedules)) {
          setSchedules(data.schedules);
          if (data.storageMode) setStorageMode(data.storageMode);
        }
      })
      .finally(() => {
        if (active) setLoadingList(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function handleCsvTextChange(text: string) {
    setBanner("");
    setErrorMsg("");
    setCsvText(text);
    if (!text.trim()) {
      setPreviewRows([]);
      setPreviewErrors([]);
      return;
    }
    const parsed = parseSailingScheduleCsv(text);
    setPreviewRows(parsed.rows);
    setPreviewErrors(parsed.errors);
  }

  function processFile(file: File) {
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      handleCsvTextChange(String(reader.result ?? ""));
    };
    reader.readAsText(file);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }

  async function handleCommitCsv() {
    if (!csvText.trim() || previewRows.length === 0) return;
    setUploading(true);
    setBanner("");
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bulk_csv",
          csvText,
          mergeMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || "Failed to publish schedule.");
      } else {
        setSchedules(data.schedules || []);
        setBanner(
          `Schedule published: ${data.added} added, ${data.updated} updated (${data.total} total sailings live).`
        );
        setCsvText("");
        setFileName("");
        setPreviewRows([]);
        setPreviewErrors([]);
      }
    } catch {
      setErrorMsg("Network error publishing schedule.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSingleSubmit(e: FormEvent) {
    e.preventDefault();
    setBanner("");
    setErrorMsg("");
    if (!pol.trim() || !pod.trim() || !vesselVoyage.trim()) {
      setErrorMsg("POL, POD, and Vessel / Voyage are required.");
      return;
    }

    setSavingSingle(true);
    try {
      const res = await fetch("/api/admin/schedules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "upsert_single",
          schedule: {
            pol,
            pod,
            vesselVoyage,
            cfsClosing,
            stuffingAt: stuffingAt.trim() || undefined,
            etd,
            eta,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || "Could not save sailing.");
      } else {
        setSchedules(data.schedules || []);
        setBanner(`Saved sailing ${vesselVoyage.trim()} (${pol.toUpperCase()} → ${pod.toUpperCase()}).`);
        setVesselVoyage("");
        setCfsClosing("");
        setStuffingAt("");
        setEtd("");
        setEta("");
      }
    } catch {
      setErrorMsg("Network error saving sailing.");
    } finally {
      setSavingSingle(false);
    }
  }

  async function handleDelete(id: string) {
    setBanner("");
    setErrorMsg("");
    const res = await fetch("/api/admin/schedules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", id }),
    });
    const data = await res.json();
    if (res.ok) {
      setSchedules(data.schedules || []);
    } else {
      setErrorMsg(data?.error || "Could not remove sailing row.");
    }
  }

  const filtered = schedules.filter((row) => {
    const q = searchFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      row.pol.toLowerCase().includes(q) ||
      row.pod.toLowerCase().includes(q) ||
      row.vesselVoyage.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#008CE6]">
              Active Ocean Rotations
            </p>
            {storageMode === "redis" ? (
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                Cloud DB Connected (Live Saves Active)
              </span>
            ) : storageMode === "local-file" ? (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                Local File Store
              </span>
            ) : storageMode === "read-only" ? (
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
                Needs Upstash Redis Connection in Vercel
              </span>
            ) : null}
          </div>
          <h3 className="mt-0.5 font-display text-lg font-bold text-[#0B1D3A]">
            {schedules.length} Sailing{schedules.length === 1 ? "" : "s"} Visible on Website
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/admin/schedules/template"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0B1D3A] hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-[#008CE6]" />
            Download Schedule CSV Template
          </a>
          <Link
            href="/schedule"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#071327] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#132B52]"
          >
            View Live /schedule
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Sub-mode switcher */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setSubTab("csv")}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
            subTab === "csv"
              ? "bg-[#008CE6] text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          Bulk CSV Upload / Paste Sheet
        </button>
        <button
          type="button"
          onClick={() => setSubTab("single")}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            subTab === "single"
              ? "bg-[#008CE6] text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Plus className="h-3.5 w-3.5" />
          Add / Update Single Vessel
        </button>
      </div>

      {banner ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{banner}</span>
        </div>
      ) : null}

      {errorMsg ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      ) : null}

      {subTab === "csv" ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h4 className="font-display text-base font-bold text-[#0B1D3A]">
                Upload or Paste Multi-Port Schedule CSV
              </h4>
              <p className="mt-1 text-xs text-slate-600">
                Supports both 6-column Import CSVs (<code className="font-mono">POL,POD,VESSEL / VOYAGE,CFS (Closing),ETD,ETA</code>) and 7-column Export CSVs (<code className="font-mono">POL,POD,CFS CLOSING,STUFFING AT,VESSEL / VOYAGE,ETD,ETA</code>), including blank continuation rows (<code className="font-mono">,,VESSEL...</code>).
              </p>
            </div>
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-1 text-xs">
              <button
                type="button"
                onClick={() => setMergeMode("merge")}
                className={`rounded-md px-3 py-1.5 font-semibold transition ${
                  mergeMode === "merge"
                    ? "bg-white text-[#0B1D3A] shadow-sm"
                    : "text-slate-600"
                }`}
              >
                Merge & Update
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

          <div className="grid gap-4 lg:grid-cols-2">
            {/* Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition ${
                dragActive
                  ? "border-[#008CE6] bg-[#008CE6]/5"
                  : "border-slate-300 bg-[#F6F8FB]/70"
              }`}
            >
              <UploadCloud className="h-8 w-8 text-[#008CE6]" />
              <p className="mt-2 font-display text-sm font-bold text-[#0B1D3A]">
                {fileName ? `Loaded: ${fileName}` : "Drop schedule .csv file"}
              </p>
              <label className="mt-3 cursor-pointer rounded-lg bg-[#008CE6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0077C7]">
                Choose CSV File
                <input
                  type="file"
                  accept=".csv,text/csv"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) processFile(f);
                  }}
                />
              </label>
            </div>

            {/* Direct Paste Area */}
            <div>
              <label htmlFor="sched-paste" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Or paste CSV rows directly from your carrier sheet:
              </label>
              <textarea
                id="sched-paste"
                rows={5}
                value={csvText}
                onChange={(e) => handleCsvTextChange(e.target.value)}
                placeholder={`POL,POD,CFS CLOSING,STUFFING AT,VESSEL / VOYAGE,ETD CHENNAI,ETA SINGAPORE\nCHENNAI,SINGAPORE,2026-12-05,TRIWAY CFS,TS SINGAPORE / 2608E,2026-12-07,2026-12-14`}
                className="w-full rounded-xl border border-slate-300 bg-slate-50/60 p-3 font-mono text-xs text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {previewErrors.length > 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
              {previewErrors.map((err) => (
                <p key={`${err.rowNumber}-${err.message}`}>
                  Row {err.rowNumber}: {err.message}
                </p>
              ))}
            </div>
          ) : null}

          {previewRows.length > 0 ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-semibold text-[#0B1D3A]">
                  Parsed {previewRows.length} sailing row{previewRows.length === 1 ? "" : "s"}
                </p>
                <button
                  type="button"
                  onClick={handleCommitCsv}
                  disabled={uploading}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  {uploading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  )}
                  Publish Schedule Update
                </button>
              </div>
              <div className="max-h-64 overflow-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-3 py-2 font-semibold">POL</th>
                      <th className="px-3 py-2 font-semibold">POD</th>
                      <th className="px-3 py-2 font-semibold">Vessel / Voyage</th>
                      <th className="px-3 py-2 font-semibold">CFS Closing</th>
                      <th className="px-3 py-2 font-semibold">Stuffing At</th>
                      <th className="px-3 py-2 font-semibold">ETD</th>
                      <th className="px-3 py-2 font-semibold">ETA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {previewRows.map((r, i) => (
                      <tr key={`${r.pol}-${r.vesselVoyage}-${i}`}>
                        <td className="px-3 py-2 font-semibold">{r.pol}</td>
                        <td className="px-3 py-2 font-semibold">{r.pod}</td>
                        <td className="px-3 py-2 font-mono">{r.vesselVoyage}</td>
                        <td className="px-3 py-2 font-mono">{r.cfsClosing}</td>
                        <td className="px-3 py-2 font-mono text-slate-600">{r.stuffingAt || "—"}</td>
                        <td className="px-3 py-2 font-mono">{r.etd}</td>
                        <td className="px-3 py-2 font-mono">{r.eta}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <form
          onSubmit={handleSingleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
        >
          <h4 className="font-display text-base font-bold text-[#0B1D3A]">
            Add or Update Individual Sailing
          </h4>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">POL *</label>
              <input
                type="text"
                required
                value={pol}
                onChange={(e) => setPol(e.target.value)}
                placeholder="HAMBURG"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">POD *</label>
              <input
                type="text"
                required
                value={pod}
                onChange={(e) => setPod(e.target.value)}
                placeholder="CHENNAI"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Vessel / Voyage *
              </label>
              <input
                type="text"
                required
                value={vesselVoyage}
                onChange={(e) => setVesselVoyage(e.target.value)}
                placeholder="MAERSK TUKANG / 650E"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                CFS (Closing)
              </label>
              <input
                type="text"
                value={cfsClosing}
                onChange={(e) => setCfsClosing(e.target.value)}
                placeholder="2026-12-07"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Stuffing At (Exports)
              </label>
              <input
                type="text"
                value={stuffingAt}
                onChange={(e) => setStuffingAt(e.target.value)}
                placeholder="TRIWAY CFS"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">ETD</label>
              <input
                type="text"
                value={etd}
                onChange={(e) => setEtd(e.target.value)}
                placeholder="2026-12-13"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">ETA</label>
              <input
                type="text"
                value={eta}
                onChange={(e) => setEta(e.target.value)}
                placeholder="2027-01-09"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSingle}
            className="inline-flex items-center gap-2 rounded-lg bg-[#008CE6] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0077C7] disabled:opacity-60"
          >
            {savingSingle ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
            Save Sailing Row
          </button>
        </form>
      )}

      {/* Published Schedule Directory */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h4 className="font-display text-base font-bold text-[#0B1D3A]">
            Live Schedule Entries ({schedules.length})
          </h4>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Filter POL, POD, vessel..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-8 pr-3 text-xs"
            />
          </div>
        </div>

        {loadingList ? (
          <div className="py-10 text-center text-xs text-slate-500">Loading schedules...</div>
        ) : filtered.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-[#F6F8FB] p-6 text-center text-xs text-slate-600">
            No schedule entries published. The public schedule table remains hidden until rows are
            added.
          </div>
        ) : (
          <div className="mt-4 max-h-96 overflow-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold">POL</th>
                  <th className="px-3.5 py-2.5 font-semibold">POD</th>
                  <th className="px-3.5 py-2.5 font-semibold">Vessel / Voyage</th>
                  <th className="px-3.5 py-2.5 font-semibold">CFS Closing</th>
                  <th className="px-3.5 py-2.5 font-semibold">Stuffing At</th>
                  <th className="px-3.5 py-2.5 font-semibold">ETD</th>
                  <th className="px-3.5 py-2.5 font-semibold">ETA</th>
                  <th className="px-3.5 py-2.5 text-right font-semibold">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-3.5 py-2.5 font-semibold text-[#0B1D3A]">{item.pol}</td>
                    <td className="px-3.5 py-2.5 font-semibold text-[#0B1D3A]">{item.pod}</td>
                    <td className="px-3.5 py-2.5 font-mono text-[#0B1D3A]">
                      {item.vesselVoyage}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono text-slate-600">{item.cfsClosing}</td>
                    <td className="px-3.5 py-2.5 font-mono text-slate-600">
                      {item.stuffingAt || "—"}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono text-slate-600">{item.etd}</td>
                    <td className="px-3.5 py-2.5 font-mono font-semibold text-emerald-700">
                      {item.eta}
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        aria-label={`Delete ${item.vesselVoyage}`}
                        className="rounded-md border border-slate-200 p-1 text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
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

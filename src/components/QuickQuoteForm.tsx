"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";

const MODES = [
  "Ocean Freight",
  "Air Freight",
  "Road Transport",
  "Customs Clearance",
  "Warehousing",
  "Project Cargo",
  "Supply Chain Solutions",
];

const CARGO_TYPES = [
  "General Palletized Cargo",
  "Containerized FCL / LCL",
  "Temperature-Controlled / Pharma",
  "High-Value Electronics",
  "Industrial / Heavy Machinery",
  "Automotive Components",
];

export function QuickQuoteForm() {
  const router = useRouter();
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [cargoType, setCargoType] = useState(CARGO_TYPES[0]);
  const [mode, setMode] = useState(MODES[0]);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!origin.trim() || !destination.trim()) {
      setError("Please specify both origin and destination ports or cities.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid work email address.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "hero-quick-quote",
          origin: origin.trim(),
          destination: destination.trim(),
          cargoType,
          mode,
          email: email.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Unable to submit request. Please try again.");
      } else {
        setSubmittedRef(data.referenceId);
      }
    } catch {
      setError("Network error while sending request. Please use the full quote page.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleFullQuoteTransfer() {
    const params = new URLSearchParams();
    if (origin.trim()) params.set("origin", origin.trim());
    if (destination.trim()) params.set("destination", destination.trim());
    if (cargoType) params.set("cargoType", cargoType);
    if (mode) params.set("mode", mode);
    if (email.trim()) params.set("email", email.trim());
    router.push(`/request-quote?${params.toString()}`);
  }

  if (submittedRef) {
    return (
      <div className="rounded-2xl border border-white/20 bg-white p-6 text-[#0B1D3A] shadow-2xl shadow-[#071327]/50 sm:p-7">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Quick Quote Logged
            </p>
            <h3 className="font-display text-lg font-bold text-[#0B1D3A]">
              Reference {submittedRef}
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your lane brief ({origin} → {destination}) has been captured for review. Need to
              attach dimensions, HS codes, or Incoterms?
            </p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleFullQuoteTransfer}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#008CE6] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0077C7]"
          >
            Add Full Cargo Specs
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setSubmittedRef(null);
              setOrigin("");
              setDestination("");
              setEmail("");
            }}
            className="rounded-lg border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            New Quote
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/15 bg-white p-6 text-[#0B1D3A] shadow-2xl shadow-[#071327]/60 sm:p-7">
      <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#008CE6]">
            Quick Freight Estimate
          </p>
          <h2 className="font-display text-lg font-bold text-[#0B1D3A]">
            Route & Rate Inquiry
          </h2>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
          <ShieldCheck className="h-3.5 w-3.5 text-[#008CE6]" aria-hidden="true" />
          B2B Desk
        </span>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="qq-origin" className="mb-1 block text-xs font-semibold text-slate-700">
              Origin Port / City
            </label>
            <input
              id="qq-origin"
              type="text"
              required
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="e.g. Mumbai / Nhava Sheva"
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-[#0B1D3A] placeholder:text-slate-400 focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
            />
          </div>
          <div>
            <label htmlFor="qq-destination" className="mb-1 block text-xs font-semibold text-slate-700">
              Destination Port / City
            </label>
            <input
              id="qq-destination"
              type="text"
              required
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g. Rotterdam / Hamburg"
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-[#0B1D3A] placeholder:text-slate-400 focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="qq-cargo" className="mb-1 block text-xs font-semibold text-slate-700">
              Cargo Type
            </label>
            <select
              id="qq-cargo"
              value={cargoType}
              onChange={(e) => setCargoType(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
            >
              {CARGO_TYPES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="qq-mode" className="mb-1 block text-xs font-semibold text-slate-700">
              Shipment Mode
            </label>
            <select
              id="qq-mode"
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
            >
              {MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="qq-email" className="mb-1 block text-xs font-semibold text-slate-700">
            Business Email
          </label>
          <input
            id="qq-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="logistics@yourcompany.com"
            className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-[#0B1D3A] placeholder:text-slate-400 focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
          />
        </div>

        {error ? (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </p>
        ) : null}

        <div className="pt-1 flex flex-col gap-2 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#008CE6] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#008CE6]/25 transition hover:bg-[#0077C7] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A800]"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                Request Quote
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleFullQuoteTransfer}
            className="rounded-lg border border-slate-200 px-3.5 py-3 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
          >
            Full Form
          </button>
        </div>
      </form>
    </div>
  );
}

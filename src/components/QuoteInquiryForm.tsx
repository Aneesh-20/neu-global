"use client";

import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, Lock, Send } from "lucide-react";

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
  "Oversized / Out-of-Gauge",
];

export function QuoteInquiryForm() {
  const searchParams = useSearchParams();

  const initialCargo = searchParams.get("cargoType");
  const initialMode = searchParams.get("mode");

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState(() => searchParams.get("email") ?? "");
  const [phone, setPhone] = useState("");
  const [origin, setOrigin] = useState(() => searchParams.get("origin") ?? "");
  const [destination, setDestination] = useState(() => searchParams.get("destination") ?? "");
  const [mode, setMode] = useState(() =>
    initialMode && MODES.includes(initialMode) ? initialMode : MODES[0]
  );
  const [cargoType, setCargoType] = useState(() =>
    initialCargo && CARGO_TYPES.includes(initialCargo) ? initialCargo : CARGO_TYPES[0]
  );
  const [weightVolume, setWeightVolume] = useState("");
  const [message, setMessage] = useState(() =>
    initialCargo && !CARGO_TYPES.includes(initialCargo)
      ? `Industry / Cargo context: ${initialCargo}`
      : ""
  );

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [referenceId, setReferenceId] = useState<string | null>(null);

  function validate(): boolean {
    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = "Full name is required.";
    if (!company.trim()) nextErrors.company = "Company name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Enter a valid business email.";
    }
    if (!phone.trim() || phone.trim().length < 6) {
      nextErrors.phone = "Enter a valid contact phone number.";
    }
    if (!origin.trim()) nextErrors.origin = "Origin city or port is required.";
    if (!destination.trim()) nextErrors.destination = "Destination city or port is required.";
    if (!weightVolume.trim()) {
      nextErrors.weightVolume = "Provide estimated weight, CBM, or container count.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          company: company.trim(),
          email: email.trim(),
          phone: phone.trim(),
          origin: origin.trim(),
          destination: destination.trim(),
          mode,
          cargoType,
          weightVolume: weightVolume.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data?.error || "Submission failed. Please verify your inputs.");
      } else {
        setReferenceId(data.referenceId);
      }
    } catch {
      setServerError("Network error submitting inquiry. Please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  if (referenceId) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-emerald-200 bg-white p-8 shadow-lg sm:p-10"
      >
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Quote Request Confirmed
            </p>
            <h2 className="font-display text-2xl font-bold text-[#0B1D3A]">
              Reference ID: <span className="font-mono">{referenceId}</span>
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Thank you, {name}. Your {mode} inquiry for{" "}
              <span className="font-semibold text-[#0B1D3A]">
                {origin} → {destination}
              </span>{" "}
              ({weightVolume}) has been logged cleanly. Connect `/api/quote` to your email
              provider or CRM to route live notifications directly to your pricing desk.
            </p>
          </div>
        </div>
        <div className="mt-6 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={() => {
              setReferenceId(null);
              setMessage("");
            }}
            className="rounded-lg bg-[#0B1D3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#132B52]"
          >
            Submit Another Quote Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/50 sm:p-10 space-y-6"
    >
      <div className="border-b border-slate-100 pb-5">
        <h2 className="font-display text-2xl font-bold text-[#0B1D3A]">
          Shipment & Routing Specification
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Complete the fields below for an accurate freight quotation and schedule evaluation.
        </p>
      </div>

      {/* Contact Details */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="q-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Full Name *
          </label>
          <input
            id="q-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
          />
          {errors.name ? <p className="mt-1 text-xs text-red-600">{errors.name}</p> : null}
        </div>

        <div>
          <label htmlFor="q-company" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Company Name *
          </label>
          <input
            id="q-company"
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Enterprise / Shipper name"
            className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
          />
          {errors.company ? <p className="mt-1 text-xs text-red-600">{errors.company}</p> : null}
        </div>

        <div>
          <label htmlFor="q-email" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Business Email *
          </label>
          <input
            id="q-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
          />
          {errors.email ? <p className="mt-1 text-xs text-red-600">{errors.email}</p> : null}
        </div>

        <div>
          <label htmlFor="q-phone" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Phone / Direct Contact *
          </label>
          <input
            id="q-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 ..."
            className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
          />
          {errors.phone ? <p className="mt-1 text-xs text-red-600">{errors.phone}</p> : null}
        </div>
      </div>

      {/* Lane & Mode */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="q-origin" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Origin (Port / Airport / City) *
          </label>
          <input
            id="q-origin"
            type="text"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            placeholder="e.g. Mumbai / Nhava Sheva (INNSA)"
            className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
          />
          {errors.origin ? <p className="mt-1 text-xs text-red-600">{errors.origin}</p> : null}
        </div>

        <div>
          <label htmlFor="q-destination" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Destination (Port / Airport / City) *
          </label>
          <input
            id="q-destination"
            type="text"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="e.g. Rotterdam / Hamburg / Chicago"
            className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
          />
          {errors.destination ? (
            <p className="mt-1 text-xs text-red-600">{errors.destination}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="q-mode" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Freight Mode *
          </label>
          <select
            id="q-mode"
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
          >
            {MODES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="q-cargo" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Cargo Type *
          </label>
          <select
            id="q-cargo"
            value={cargoType}
            onChange={(e) => setCargoType(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
          >
            {CARGO_TYPES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="q-weight" className="mb-1.5 block text-xs font-semibold text-slate-700">
          Weight / Volume / Container Size *
        </label>
        <input
          id="q-weight"
          type="text"
          value={weightVolume}
          onChange={(e) => setWeightVolume(e.target.value)}
          placeholder="e.g. 2 × 40ft HC, or 1,450 kg / 6.2 CBM"
          className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
        />
        {errors.weightVolume ? (
          <p className="mt-1 text-xs text-red-600">{errors.weightVolume}</p>
        ) : null}
      </div>

      <div>
        <label htmlFor="q-message" className="mb-1.5 block text-xs font-semibold text-slate-700">
          Additional Details (Incoterms, Target Readiness Date, Customs Needs)
        </label>
        <textarea
          id="q-message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Include preferred Incoterms (EXW, FOB, CIF, DDP), HS codes if known, or special handling instructions..."
          className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
        />
      </div>

      {serverError ? (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
          {serverError}
        </p>
      ) : null}

      <div className="flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-2 text-xs text-slate-500 max-w-md">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span>
            Privacy Notice: Submitted shipment details are used strictly to prepare your freight
            quotation and are never shared with unrelated third parties.
          </span>
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#008CE6] px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#008CE6]/25 transition hover:bg-[#0077C7] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A800]"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              Submit Quote Request
            </>
          )}
        </button>
      </div>
    </form>
  );
}

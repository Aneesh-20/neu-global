"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("General Freight Inquiry");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [ticketId, setTicketId] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !message.trim()) {
      setError("Please fill in your name and message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          company: company.trim(),
          email: email.trim(),
          subject,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Unable to send inquiry.");
      } else {
        setTicketId(data.ticketId);
      }
    } catch {
      setError("Network error sending message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (ticketId) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-emerald-200 bg-white p-8 shadow-md"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Inquiry Recorded · {ticketId}
            </p>
            <h3 className="mt-1 font-display text-xl font-bold text-[#0B1D3A]">
              Message received
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Thank you, {name}. Connect `/api/contact` to your live SMTP or support desk to route
              messages directly to your team inbox.
            </p>
            <button
              type="button"
              onClick={() => {
                setTicketId(null);
                setMessage("");
              }}
              className="mt-4 rounded-lg bg-[#0B1D3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132B52]"
            >
              Send Another Message
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/50 sm:p-8 space-y-5"
    >
      <div>
        <h2 className="font-display text-2xl font-bold text-[#0B1D3A]">Send Us a Message</h2>
        <p className="mt-1 text-sm text-slate-600">
          Questions on routes, customs requirements, or partnership inquiries? Reach our desk
          below.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Full Name *
          </label>
          <input
            id="c-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
          />
        </div>
        <div>
          <label htmlFor="c-company" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Company
          </label>
          <input
            id="c-company"
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company name"
            className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-email" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Business Email *
          </label>
          <input
            id="c-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
          />
        </div>
        <div>
          <label htmlFor="c-subject" className="mb-1.5 block text-xs font-semibold text-slate-700">
            Topic
          </label>
          <select
            id="c-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
          >
            <option>General Freight Inquiry</option>
            <option>Customs & Trade Compliance</option>
            <option>Project Cargo & Heavy Lift</option>
            <option>Warehousing & 3PL Partnership</option>
            <option>Existing Shipment Support</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="c-message" className="mb-1.5 block text-xs font-semibold text-slate-700">
          Message *
        </label>
        <textarea
          id="c-message"
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="How can our operations team assist?"
          className="w-full rounded-lg border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm text-[#0B1D3A] focus:border-[#008CE6] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#008CE6]/25"
        />
      </div>

      {error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-xl bg-[#008CE6] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0077C7] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A800]"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" aria-hidden="true" />
            Send Message
          </>
        )}
      </button>
    </form>
  );
}

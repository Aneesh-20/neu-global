"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Building2, Mail, MapPin, Phone, MessageSquare, ArrowRight, CheckCircle2 } from "lucide-react";
import { siteConfig, getWhatsAppUrl } from "@/config/site";
import { servicesData } from "@/data/logistics";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [newsletterError, setNewsletterError] = useState("");
  const whatsappUrl = getWhatsAppUrl();

  function handleSubscribe(e: FormEvent) {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterError("Please enter a valid business email address.");
      return;
    }
    setNewsletterError("");
    setSubscribed(true);
    setNewsletterEmail("");
  }

  return (
    <footer className="border-t border-slate-800 bg-[#071327] text-slate-300 pb-20 xl:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand & Office Details */}
          <div className="lg:col-span-4 space-y-6">
            <Link href="/" className="inline-block">
              <BrandLogo variant="dark" />
            </Link>
            <p className="text-sm leading-relaxed text-slate-300/90 max-w-sm">
              {siteConfig.tagline}. {siteConfig.description}
            </p>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F5A800]" aria-hidden="true" />
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    GST Registered Address
                  </span>
                  <span>{siteConfig.contact.gstAddress}</span>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#008CE6]" aria-hidden="true" />
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Office Address
                  </span>
                  <span>{siteConfig.contact.address}</span>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#008CE6]" aria-hidden="true" />
                <div className="space-y-1">
                  <a
                    href={siteConfig.contact.emailHref}
                    className="block hover:text-white transition-colors"
                  >
                    {siteConfig.contact.email}
                  </a>
                  <p className="text-xs text-slate-400">
                    Export:{" "}
                    <a
                      href={siteConfig.contact.exportEmailHref}
                      className="text-slate-300 hover:text-white transition-colors"
                    >
                      {siteConfig.contact.exportEmail}
                    </a>
                  </p>
                  <p className="text-xs text-slate-400">
                    Import:{" "}
                    <a
                      href={siteConfig.contact.importEmailHref}
                      className="text-slate-300 hover:text-white transition-colors"
                    >
                      {siteConfig.contact.importEmail}
                    </a>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#008CE6]" aria-hidden="true" />
                <a
                  href={siteConfig.contact.phoneHref}
                  className="hover:text-white transition-colors"
                >
                  {siteConfig.contact.phone}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Building2 className="h-4 w-4 shrink-0 text-[#F5A800]" aria-hidden="true" />
                <span>Branches: {siteConfig.contact.branchesLabel}</span>
              </div>
              {siteConfig.contact.whatsappEnabled ? (
                <div className="flex items-center gap-3">
                  <MessageSquare className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      WhatsApp Desk: {siteConfig.contact.whatsappLabel}
                    </a>
                  ) : (
                    <span>WhatsApp: {siteConfig.contact.whatsappLabel}</span>
                  )}
                </div>
              ) : null}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white">
              Company
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {siteConfig.navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-slate-300/85 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/weekly-schedule"
                  className="text-slate-300/85 transition-colors hover:text-white"
                >
                  Weekly Schedule
                </Link>
              </li>
              <li>
                <Link
                  href="/admin/tracking"
                  className="text-[#7CC8FF] transition-colors hover:text-white"
                >
                  Ops Portal (Schedules & Tracking)
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white">
              Freight & Supply Chain
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {servicesData.map((srv) => (
                <li key={srv.slug}>
                  <Link
                    href={`/services#${srv.slug}`}
                    className="text-slate-300/85 transition-colors hover:text-white"
                  >
                    {srv.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter & Social */}
          <div className="lg:col-span-3 space-y-5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-white">
              Trade & Route Briefings
            </h3>
            <p className="text-sm text-slate-300/85 leading-relaxed">
              Receive seasonal port advisories, capacity updates, and customs compliance notes.
            </p>

            {subscribed ? (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-200"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  Subscription preference recorded (demo preview). Connect your mailing provider
                  endpoint in production.
                </span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} noValidate className="space-y-2">
                <label htmlFor="footer-newsletter" className="sr-only">
                  Business email for trade briefings
                </label>
                <div className="flex gap-2">
                  <input
                    id="footer-newsletter"
                    type="email"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full rounded-lg border border-slate-700 bg-[#0D1E3A] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-[#008CE6] focus:outline-none focus:ring-2 focus:ring-[#008CE6]/40"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe to trade briefings"
                    className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#008CE6] px-3.5 py-2.5 text-white transition hover:bg-[#0077C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A800]"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
                {newsletterError ? (
                  <p className="text-xs text-amber-300">{newsletterError}</p>
                ) : null}
              </form>
            )}

            <div className="pt-2">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Connect
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {siteConfig.socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    className="rounded-md border border-slate-700/80 bg-[#0D1E3A] px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-[#008CE6] hover:text-white"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col gap-4 border-t border-slate-800/80 pt-8 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 {siteConfig.companyName}. All rights reserved. Primary
            regions: {siteConfig.primaryRegions}.
          </p>
          <div className="flex flex-wrap gap-5">
            {siteConfig.legalLinks.map((legal) => (
              <Link
                key={legal.label}
                href={legal.href}
                className="transition-colors hover:text-white"
              >
                {legal.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

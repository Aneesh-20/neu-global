import type { Metadata } from "next";
import { Building2, Clock, ExternalLink, Mail, MapPin, MessageSquare, Phone } from "lucide-react";
import { siteConfig, getWhatsAppUrl } from "@/config/site";
import { PageHeader } from "@/components/PageHeader";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Reach ${siteConfig.companyName} in Tamil Nadu, India for freight quotations, customs guidance, and operational support.`,
};

export default function ContactPage() {
  const whatsappUrl = getWhatsAppUrl();
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    siteConfig.contact.address
  )}`;

  return (
    <>
      <PageHeader
        eyebrow="Contact & Support"
        title="Connect with our logistics operations desk"
        description="Reach out for corridor assessments, customs consultation, or account inquiries across India and international trade lanes."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />

      <section className="bg-[#F6F8FB] py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Contact Details + Map Placeholder */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 space-y-6">
              <h2 className="font-display text-xl font-bold text-[#0B1D3A]">
                Office & Desk Details
              </h2>

              <div className="space-y-4 text-sm text-slate-700">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#008CE6]/10 text-[#008CE6]">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      GST Registered Address
                    </p>
                    <p className="mt-0.5 font-medium text-[#0B1D3A]">
                      {siteConfig.contact.gstAddress}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#008CE6]/10 text-[#008CE6]">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Office Address
                    </p>
                    <p className="mt-0.5 font-medium text-[#0B1D3A]">
                      {siteConfig.contact.address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#008CE6]/10 text-[#008CE6]">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Email
                    </p>
                    <a
                      href={siteConfig.contact.emailHref}
                      className="mt-0.5 block font-medium text-[#008CE6] hover:underline"
                    >
                      {siteConfig.contact.email}
                    </a>
                    <div className="mt-2 space-y-1 text-xs text-slate-600">
                      <p>
                        <span className="font-semibold text-[#0B1D3A]">For Export Enquiries: </span>
                        <a
                          href={siteConfig.contact.exportEmailHref}
                          className="font-medium text-[#008CE6] hover:underline"
                        >
                          {siteConfig.contact.exportEmail}
                        </a>
                      </p>
                      <p>
                        <span className="font-semibold text-[#0B1D3A]">For Import Enquiries: </span>
                        <a
                          href={siteConfig.contact.importEmailHref}
                          className="font-medium text-[#008CE6] hover:underline"
                        >
                          {siteConfig.contact.importEmail}
                        </a>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#008CE6]/10 text-[#008CE6]">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Phone
                    </p>
                    <a
                      href={siteConfig.contact.phoneHref}
                      className="mt-0.5 block font-medium text-[#0B1D3A] hover:text-[#008CE6]"
                    >
                      {siteConfig.contact.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#008CE6]/10 text-[#008CE6]">
                    <Building2 className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Branches
                    </p>
                    <p className="mt-0.5 font-medium text-[#0B1D3A]">
                      {siteConfig.contact.branchesLabel}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F5A800]/15 text-[#B47800]">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Business Hours
                    </p>
                    <p className="mt-0.5 font-medium text-[#0B1D3A]">
                      {siteConfig.contact.businessHours}
                    </p>
                    <p className="text-xs text-slate-500">{siteConfig.contact.urgentDesk}</p>
                  </div>
                </div>
              </div>

              {siteConfig.contact.whatsappEnabled ? (
                <div className="border-t border-slate-100 pt-5">
                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <MessageSquare className="h-4 w-4" aria-hidden="true" />
                      Chat on WhatsApp ({siteConfig.contact.whatsappLabel})
                    </a>
                  ) : (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-950">
                      <p className="flex items-center gap-2 font-semibold">
                        <MessageSquare className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                        WhatsApp Desk: {siteConfig.contact.whatsappLabel}
                      </p>
                      <p className="mt-1 text-emerald-800">
                        Add `whatsappDigits` in `src/config/site.ts` to enable one-click WhatsApp
                        messaging.
                      </p>
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            {/* Office Location Card */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#071327] p-6 text-white shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7CC8FF]">
                  Office Location
                </p>
                <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-slate-300">
                  CHENNAI · INDIA
                </span>
              </div>
              <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-white/15 bg-[#0D1E3A] p-6 text-center">
                <MapPin className="h-7 w-7 text-[#F5A800]" aria-hidden="true" />
                <p className="mt-2 font-display text-sm font-bold text-white">
                  Parry’s · Chennai
                </p>
                <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-300">
                  {siteConfig.contact.address}
                </p>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
                >
                  Open in Google Maps
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7 space-y-6">
            <ContactForm />

            <div
              id="privacy"
              className="rounded-2xl border border-slate-200 bg-white p-6 text-xs leading-relaxed text-slate-600"
            >
              <h3 id="cookies" className="font-display text-sm font-bold text-[#0B1D3A]">
                Privacy & Data Handling Notice
              </h3>
              <p className="mt-1.5">
                Information submitted via this contact form is processed solely to respond to your
                operational or commercial logistics inquiry. No third-party tracking cookies are
                required to browse {siteConfig.companyName}.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

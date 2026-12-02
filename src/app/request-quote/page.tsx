import { Suspense } from "react";
import type { Metadata } from "next";
import { Clock, ShieldCheck, Globe2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import { PageHeader } from "@/components/PageHeader";
import { QuoteInquiryForm } from "@/components/QuoteInquiryForm";

export const metadata: Metadata = {
  title: "Request a Quote",
  description: `Request an international freight quotation from ${siteConfig.companyName} across ocean, air, road, customs, warehousing, or project cargo.`,
};

export default function RequestQuotePage() {
  return (
    <>
      <PageHeader
        eyebrow="Freight Quotations"
        title="Request a tailored logistics quote"
        description="Share your origin, destination, cargo profile, and modal preferences for a structured route and rate evaluation."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Request a Quote" }]}
      />

      <section className="bg-[#F6F8FB] py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-8">
            <Suspense
              fallback={
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-sm text-slate-500">
                  Loading quote form...
                </div>
              }
            >
              <QuoteInquiryForm />
            </Suspense>
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-2xl border border-slate-200 bg-[#071327] p-6 text-white">
              <h3 className="font-display text-lg font-bold">What Happens Next</h3>
              <ul className="mt-4 space-y-4 text-sm text-slate-300">
                <li className="flex items-start gap-3">
                  <Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-[#008CE6]" />
                  <span>Route & carrier allocation check across your requested trade corridor.</span>
                </li>
                <li className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#F5A800]" />
                  <span>Preliminary documentation, Incoterm, and customs requirement review.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#7CC8FF]" />
                  <span>Clear transit schedule options balanced by speed and landed cost.</span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-display text-base font-bold text-[#0B1D3A]">
                Direct Operations Desk
              </h3>
              <dl className="mt-3 space-y-2 text-xs text-slate-600">
                <div>
                  <dt className="font-semibold text-[#0B1D3A]">Email</dt>
                  <dd>{siteConfig.contact.email}</dd>
                  <dd className="mt-0.5">Export: {siteConfig.contact.exportEmail}</dd>
                  <dd>Import: {siteConfig.contact.importEmail}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#0B1D3A]">Phone</dt>
                  <dd>{siteConfig.contact.phone}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#0B1D3A]">Branches</dt>
                  <dd>{siteConfig.contact.branchesLabel}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#0B1D3A]">Support Hours</dt>
                  <dd>{siteConfig.contact.urgentDesk}</dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

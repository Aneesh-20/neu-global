import { Suspense } from "react";
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { PageHeader } from "@/components/PageHeader";
import { WeeklyScheduleBoard } from "@/components/WeeklyScheduleBoard";
import { CtaBanner } from "@/components/CtaBanner";

export const metadata: Metadata = {
  title: "Weekly Schedule (Week 51)",
  description: `Weekly LCL Export (Week 51 ex-Chennai via TRIWAY CFS) and LCL Direct Import sailing schedules, stuffing/CFS dates, ETD, and ETA operated by ${siteConfig.companyName}.`,
};

export default function WeeklySchedulePage() {
  return (
    <>
      <PageHeader
        eyebrow="Weekly LCL Bulletin · Week 51"
        title="Weekly Sailing Schedule"
        description="Browse Week 51 LCL Export (ex-Chennai via TRIWAY CFS) and Direct LCL Import consolidations across China, Far-East, Europe, and U.S.A into Chennai."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Weekly Schedule" }]}
        secondaryActionLabel="Sailing Schedule"
        secondaryActionHref="/track-shipment"
        actionLabel="Book / Request Quote"
        actionHref="/request-quote?mode=Ocean%20Freight"
      />

      <section className="bg-[#F6F8FB] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-sm text-slate-500">
                Loading weekly sailing schedules...
              </div>
            }
          >
            <WeeklyScheduleBoard />
          </Suspense>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}

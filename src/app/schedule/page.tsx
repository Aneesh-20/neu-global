import { Suspense } from "react";
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { PageHeader } from "@/components/PageHeader";
import { SailingScheduleBoard } from "@/components/SailingScheduleBoard";
import { CtaBanner } from "@/components/CtaBanner";

export const metadata: Metadata = {
  title: "Sailing Schedule",
  description: `Live ocean freight sailing schedules, CFS closing cutoffs, ETD, and ETA corridors operated by ${siteConfig.companyName}.`,
};

export default function SchedulePage() {
  return (
    <>
      <PageHeader
        eyebrow="Ocean Freight Schedules"
        title="Active vessel sailings & CFS cutoffs"
        description="Browse current POL-to-POD vessel rotations, CFS cargo closing dates, departure ETD, and estimated port arrival schedules."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Schedule" }]}
        secondaryActionLabel="Weekly Schedule"
        secondaryActionHref="/weekly-schedule"
        actionLabel="Book / Request Quote"
        actionHref="/request-quote?mode=Ocean%20Freight"
      />

      <section className="bg-[#F6F8FB] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-sm text-slate-500">
                Loading active sailing schedules...
              </div>
            }
          >
            <SailingScheduleBoard />
          </Suspense>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}

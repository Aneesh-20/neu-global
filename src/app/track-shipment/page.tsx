import { Suspense } from "react";
import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { PageHeader } from "@/components/PageHeader";
import { TrackingPortal } from "@/components/TrackingPortal";

export const metadata: Metadata = {
  title: "Sailing Schedule",
  description: `Search ocean sailing schedules by origin and destination or track international freight bookings via ${siteConfig.companyName}.`,
};

export default function TrackShipmentPage() {
  return (
    <>
      <PageHeader
        eyebrow="Ocean Freight & Route Visibility"
        title="Sailing Schedule & Route Lookup"
        description="Enter an Origin and Destination port to inspect all active vessel schedules, CFS cutoffs, ETD/ETA, and matching shipments—or look up a specific Booking, B/L, or AWB number."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Sailing Schedule" }]}
        secondaryActionLabel="Weekly Schedule"
        secondaryActionHref="/weekly-schedule"
        actionLabel="View All Sailings"
        actionHref="/schedule"
      />

      <section className="bg-[#F6F8FB] py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Suspense
            fallback={
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-sm text-slate-500">
                Loading tracking portal...
              </div>
            }
          >
            <TrackingPortal />
          </Suspense>
        </div>
      </section>
    </>
  );
}


import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { PageHeader } from "@/components/PageHeader";
import { AdminTrackingPortal } from "@/components/AdminTrackingPortal";

export const metadata: Metadata = {
  title: "Operations Tracking Upload",
  description: `Upload weekly shipment tracking CSV updates for ${siteConfig.companyName}.`,
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminTrackingPage() {
  return (
    <>
      <PageHeader
        eyebrow="Internal Operations"
        title="Schedule & Shipment Update Portal"
        description="Upload weekly POL/POD sailing schedules and B/L or AWB shipment tracking updates. Public tables appear automatically whenever entries are published."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Schedule", href: "/schedule" },
          { label: "Ops Portal" },
        ]}
      />

      <section className="bg-[#F6F8FB] py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <AdminTrackingPortal />
        </div>
      </section>
    </>
  );
}

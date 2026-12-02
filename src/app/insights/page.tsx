import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { PageHeader } from "@/components/PageHeader";
import { InsightsExplorer } from "@/components/InsightsExplorer";
import { CtaBanner } from "@/components/CtaBanner";

export const metadata: Metadata = {
  title: "Insights & Trade Briefings",
  description: `Operational trade briefings, customs guidance, and supply chain perspectives from ${siteConfig.companyName}.`,
};

export default function InsightsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Trade Briefings"
        title="Logistics insights & operational perspectives"
        description="Practical briefings on multimodal Sea-Air routing, customs pre-clearance discipline, and container consolidation strategy."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Insights" }]}
      />

      <section className="bg-[#F6F8FB] py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <InsightsExplorer />
        </div>
      </section>

      <CtaBanner />
    </>
  );
}

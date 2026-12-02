"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { insightsData, type InsightArticle } from "@/data/logistics";

const CATEGORIES: ("All" | InsightArticle["category"])[] = [
  "All",
  "Supply Chain",
  "Customs & Compliance",
  "Maritime",
  "Air Cargo",
];

export function InsightsExplorer() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [expandedSlug, setExpandedSlug] = useState<string | null>(insightsData[0].slug);

  const filtered =
    selectedCategory === "All"
      ? insightsData
      : insightsData.filter((item) => item.category === selectedCategory);

  return (
    <div className="space-y-8">
      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-[#071327] text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-[#008CE6] hover:text-[#008CE6]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="font-display text-lg font-bold text-[#0B1D3A]">
            No briefings published under {selectedCategory} yet
          </p>
          <p className="mt-2 text-sm text-slate-600">
            View all trade briefings or reach out to our team for mode-specific guidance.
          </p>
          <button
            type="button"
            onClick={() => setSelectedCategory("All")}
            className="mt-4 rounded-lg bg-[#008CE6] px-4 py-2 text-xs font-semibold text-white"
          >
            Show All Insights
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filtered.map((article) => {
            const isOpen = expandedSlug === article.slug;
            return (
              <article
                key={article.slug}
                id={article.slug}
                className="scroll-mt-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="rounded-full bg-[#008CE6]/10 px-3 py-1 font-semibold text-[#008CE6]">
                    {article.category}
                  </span>
                  <span className="text-slate-500">
                    {article.date} · {article.readTime}
                  </span>
                </div>

                <h2 className="mt-4 font-display text-2xl font-bold text-[#0B1D3A]">
                  {article.title}
                </h2>
                <p className="mt-2.5 text-base leading-relaxed text-slate-600">
                  {article.excerpt}
                </p>

                {isOpen ? (
                  <div className="mt-6 space-y-5 border-t border-slate-100 pt-6">
                    <div className="rounded-xl bg-[#F6F8FB] p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#0B1D3A]">
                        Key Operational Takeaways
                      </p>
                      <ul className="mt-3 space-y-2 text-sm text-slate-700">
                        {article.takeaways.map((pt) => (
                          <li key={pt} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#008CE6]" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-4 text-sm leading-relaxed text-slate-700 sm:text-base">
                      {article.body.map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
                      <button
                        type="button"
                        onClick={() => setExpandedSlug(null)}
                        className="text-xs font-semibold text-slate-500 hover:text-[#0B1D3A]"
                      >
                        Collapse briefing
                      </button>
                      <Link
                        href="/request-quote"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#008CE6] hover:text-[#0077C7]"
                      >
                        Discuss this corridor strategy
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() => setExpandedSlug(article.slug)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#008CE6] hover:text-[#0077C7]"
                    >
                      Read full briefing
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

/**
 * Displays a luxury midnight-sapphire & champagne-gold concierge crest
 * intro with the centered nue-Global Logistics logo for ~2.6 seconds on open.
 */
export function LogoIntroOverlay() {
  const [phase, setPhase] = useState<"visible" | "fading" | "done">("visible");

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setPhase("fading"), 2350);
    const doneTimer = window.setTimeout(() => setPhase("done"), 3000);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") {
    return null;
  }

  return (
    <div
      role="status"
      aria-label="Loading nue-Global Logistics"
      onClick={() => setPhase("fading")}
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-center overflow-hidden bg-[#060E1F] px-6 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        phase === "fading"
          ? "pointer-events-none scale-[1.03] opacity-0"
          : "opacity-100"
      }`}
    >
      {/* Subtle Midnight Sapphire & Champagne Gold Ambient Halos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(200,154,59,0.16)_0%,rgba(3,152,240,0.09)_32%,rgba(6,14,31,1)_72%)]"
      />

      {/* Precision Orbital Maritime Meridian Ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute flex items-center justify-center"
      >
        <div className="animate-luxury-orbit h-[330px] w-[330px] rounded-full border border-dashed border-[#C89A3B]/25 sm:h-[430px] sm:w-[430px]" />
        <div className="absolute h-[280px] w-[280px] rounded-full border border-[#0398F0]/20 sm:h-[365px] sm:w-[365px]" />
      </div>

      {/* Centered Pearl Crest Housing the Official Brand Logo */}
      <div className="relative flex flex-col items-center">
        <div className="animate-splash-logo relative rounded-3xl border border-[#C89A3B]/45 bg-white/97 px-8 py-6 shadow-[0_24px_70px_rgba(0,0,0,0.55),0_0_40px_rgba(200,154,59,0.18)] backdrop-blur-md sm:px-12 sm:py-8">
          <Image
            src="/brand/logo-transparent.png"
            alt="nue-Global Logistics — Global Freight & Logistics Solutions"
            width={877}
            height={545}
            priority
            className="h-auto w-[220px] sm:w-[300px] md:w-[340px] object-contain"
          />
        </div>

        <p className="mt-5 font-mono text-[10px] font-semibold uppercase tracking-[0.34em] text-[#E5C57B] sm:text-[11px]">
          MOVING BUSINESS WITHOUT BORDERS
        </p>

        {/* Brushed Champagne-Gold & Sapphire Hairline Progress */}
        <div
          aria-hidden="true"
          className="mt-4 h-[2px] w-48 overflow-hidden rounded-full bg-white/15 sm:w-60"
        >
          <div className="animate-splash-bar h-full origin-left rounded-full bg-[linear-gradient(90deg,#C89A3B_0%,#F6E3A6_48%,#0398F0_100%)]" />
        </div>
      </div>
    </div>
  );
}

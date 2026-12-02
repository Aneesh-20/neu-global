"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

/**
 * Displays the centered nue-Global Logistics brand logo for ~2.5 seconds
 * when the website is first opened or refreshed, then smoothly fades away.
 */
export function LogoIntroOverlay() {
  const [phase, setPhase] = useState<"visible" | "fading" | "done">("visible");

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setPhase("fading"), 2200);
    const doneTimer = window.setTimeout(() => setPhase("done"), 2750);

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
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-center bg-white px-6 transition-all duration-500 ease-out ${
        phase === "fading"
          ? "pointer-events-none scale-[1.02] opacity-0"
          : "opacity-100"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(3,152,240,0.07),transparent_60%)]"
      />

      <div className="relative flex flex-col items-center">
        <div className="animate-splash-logo">
          <Image
            src="/brand/logo-transparent.png"
            alt="nue-Global Logistics — Global Freight & Logistics Solutions"
            width={877}
            height={545}
            priority
            className="h-auto w-[250px] sm:w-[330px] md:w-[390px] object-contain drop-shadow-[0_12px_32px_rgba(4,45,110,0.08)]"
          />
        </div>

        {/* Subtle brand accent progress bar */}
        <div
          aria-hidden="true"
          className="mt-7 h-1 w-44 overflow-hidden rounded-full bg-slate-100 sm:w-52"
        >
          <div className="animate-splash-bar h-full origin-left rounded-full bg-[linear-gradient(90deg,#042D6E_0%,#0398F0_35%,#FBA403_70%,#84BF1F_100%)]" />
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, Globe2 } from "lucide-react";
import { networkHubs, type NetworkHub } from "@/data/logistics";

const CORRIDOR_PATHS: { from: string; to: string; d: string }[] = [
  { from: "india-gateway", to: "middle-east", d: "M 685 235 Q 638 214 590 222" },
  { from: "middle-east", to: "europe", d: "M 590 222 Q 542 172 495 138" },
  { from: "india-gateway", to: "east-asia", d: "M 685 235 Q 738 232 785 205" },
  { from: "europe", to: "north-america", d: "M 495 138 Q 360 110 230 165" },
  { from: "east-asia", to: "north-america", d: "M 785 205 Q 890 155 960 170" },
  { from: "north-america", to: "east-asia", d: "M 35 170 Q 130 155 230 165" },
];

export function GlobalNetworkMap({ compact = false }: { compact?: boolean }) {
  const [selectedHub, setSelectedHub] = useState<NetworkHub>(networkHubs[0]);

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
      {/* Interactive Corridor Map */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#071327] p-4 shadow-2xl sm:p-6 lg:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
            <Globe2 className="h-4 w-4 text-[#008CE6]" aria-hidden="true" />
            <span>Interactive Trade Corridor View — Select a Regional Hub</span>
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-[#7CC8FF]">
            MULTIMODAL NETWORK
          </span>
        </div>

        <div className="relative aspect-[2/1] w-full overflow-hidden rounded-xl border border-white/10 bg-[#0A1933]">
          <svg
            viewBox="0 0 1000 500"
            role="img"
            aria-label="Global maritime and air freight corridor map showing regional hubs"
            className="h-full w-full"
          >
            <defs>
              <radialGradient id="mapGlow" cx="62%" cy="46%" r="55%">
                <stop offset="0%" stopColor="#008CE6" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#071327" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0398F0" />
                <stop offset="50%" stopColor="#E5C57B" />
                <stop offset="100%" stopColor="#04A6A8" />
              </linearGradient>
              <radialGradient id="hubTransitGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFF7D6" stopOpacity="1" />
                <stop offset="50%" stopColor="#C89A3B" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#C89A3B" stopOpacity="0" />
              </radialGradient>
            </defs>

            <rect width="1000" height="500" fill="#0A1933" />
            <rect width="1000" height="500" fill="url(#mapGlow)" />

            {/* Subtle latitude/longitude grid */}
            <g stroke="#ffffff" strokeOpacity="0.06" strokeWidth="1">
              {[100, 200, 300, 400].map((y) => (
                <line key={`h-${y}`} x1="0" y1={y} x2="1000" y2={y} />
              ))}
              {[150, 300, 450, 600, 750, 900].map((x) => (
                <line key={`v-${x}`} x1={x} y1="0" x2={x} y2="500" />
              ))}
            </g>

            {/* Stylized continental landmass silhouettes */}
            <g fill="#16325C" stroke="#254C86" strokeWidth="1.2" opacity="0.9">
              {/* North America */}
              <path d="M 110 85 L 285 75 L 330 130 L 290 190 L 245 215 L 210 245 L 175 210 L 130 165 Z" />
              {/* South America */}
              <path d="M 248 265 L 325 280 L 355 340 L 315 435 L 270 430 L 252 350 Z" />
              {/* Europe */}
              <path d="M 440 85 L 555 75 L 585 130 L 545 162 L 470 165 L 438 135 Z" />
              {/* Africa */}
              <path d="M 455 182 L 560 182 L 605 250 L 568 380 L 505 395 L 465 300 L 438 235 Z" />
              {/* Middle East & Eurasia */}
              <path d="M 565 100 L 820 85 L 875 150 L 830 225 L 750 245 L 705 275 L 675 245 L 600 242 L 570 185 Z" />
              {/* SE Asia / Australia */}
              <path d="M 755 275 L 820 278 L 835 305 L 765 305 Z" />
              <path d="M 775 335 L 875 330 L 905 395 L 835 425 L 772 390 Z" />
            </g>

            {/* Trade corridor arcs with luxury light-packet beacons */}
            {CORRIDOR_PATHS.map((arc, idx) => {
              const active =
                selectedHub.id === arc.from || selectedHub.id === arc.to;
              return (
                <g key={idx}>
                  <path
                    d={arc.d}
                    fill="none"
                    stroke={active ? "url(#routeGrad)" : "#3B6CB7"}
                    strokeWidth={active ? 2.6 : 1.3}
                    strokeOpacity={active ? 0.95 : 0.4}
                    className={active ? "animate-route-dash" : ""}
                  />
                  {active ? (
                    <>
                      <circle r="7.5" fill="url(#hubTransitGlow)">
                        <animateMotion
                          dur={`${4.2 + idx * 0.45}s`}
                          repeatCount="indefinite"
                          path={arc.d}
                        />
                      </circle>
                      <circle r="2.4" fill="#FFF7D6">
                        <animateMotion
                          dur={`${4.2 + idx * 0.45}s`}
                          repeatCount="indefinite"
                          path={arc.d}
                        />
                      </circle>
                    </>
                  ) : null}
                </g>
              );
            })}

            {/* Interactive Hub Markers */}
            {networkHubs.map((hub) => {
              const isSelected = hub.id === selectedHub.id;
              return (
                <g
                  key={hub.id}
                  onClick={() => setSelectedHub(hub)}
                  role="button"
                  tabIndex={0}
                  aria-label={`Select ${hub.region}`}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedHub(hub);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  {isSelected ? (
                    <circle
                      cx={hub.x}
                      cy={hub.y}
                      r={16}
                      fill="#F5A800"
                      fillOpacity="0.25"
                      className="animate-pulse-ring"
                    />
                  ) : null}
                  <circle
                    cx={hub.x}
                    cy={hub.y}
                    r={isSelected ? 8.5 : 6}
                    fill={isSelected ? "#F5A800" : "#008CE6"}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <text
                    x={hub.x}
                    y={hub.y - 14}
                    textAnchor="middle"
                    className="fill-slate-100 text-[11px] font-semibold"
                    style={{ textShadow: "0 1px 4px rgba(0,0,0,0.9)" }}
                  >
                    {hub.region.split(" ")[0]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Quick Hub Tabs */}
        <div className="mt-4 flex flex-wrap gap-2">
          {networkHubs.map((hub) => {
            const active = hub.id === selectedHub.id;
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => setSelectedHub(hub)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A800] ${
                  active
                    ? "bg-[#F5A800] text-[#071327]"
                    : "border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {hub.region}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Hub Details Card */}
      <div className="lg:col-span-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/60 sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#008CE6]/10 px-3 py-1 text-xs font-semibold text-[#008CE6]">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              {selectedHub.corridorLabel}
            </span>
            <span className="text-xs font-medium text-slate-500">{selectedHub.role}</span>
          </div>

          <h3 className="mt-4 font-display text-2xl font-bold text-[#0B1D3A]">
            {selectedHub.region}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            {selectedHub.description}
          </p>

          <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Supported Modes
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedHub.modes.map((mode) => (
                  <span
                    key={mode}
                    className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-[#0B1D3A]"
                  >
                    {mode}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Active Trade Corridors
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {selectedHub.tradeLanes.map((lane) => (
                  <span
                    key={lane}
                    className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    {lane}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {!compact ? (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <Link
                href={`/request-quote?origin=${encodeURIComponent(selectedHub.region)}`}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#008CE6] hover:text-[#0077C7]"
              >
                Request lane routing via {selectedHub.region}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="mt-6 border-t border-slate-100 pt-5">
              <Link
                href="/global-network"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#008CE6] hover:text-[#0077C7]"
              >
                Explore full global network
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight, CalendarDays, Ship } from "lucide-react";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "./BrandLogo";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const mobileOpen = openForPath === pathname;
  const setMobileOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    setOpenForPath((prevPath) => {
      const currentlyOpen = prevPath === pathname;
      const shouldOpen = typeof next === "function" ? next(currentlyOpen) : next;
      return shouldOpen ? pathname : null;
    });
  };

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenForPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const isSolid = scrolled || mobileOpen;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        isSolid
          ? "border-b border-slate-200/80 bg-white/95 text-[#0B1D3A] shadow-sm backdrop-blur-md"
          : "bg-gradient-to-b from-[#071327]/85 via-[#071327]/45 to-transparent text-white"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label={`${siteConfig.companyName} Home`}
          className="shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008CE6]"
        >
          <BrandLogo variant={isSolid ? "light" : "dark"} />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-3 xl:flex 2xl:gap-5">
          {siteConfig.navigation.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative whitespace-nowrap rounded-md px-1.5 py-1 text-[13px] font-medium tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008CE6] ${
                  active
                    ? isSolid
                      ? "text-[#008CE6]"
                      : "text-[#F5A800]"
                    : isSolid
                    ? "text-slate-700 hover:text-[#0B1D3A]"
                    : "text-slate-100/90 hover:text-white"
                }`}
              >
                {item.label}
                {active ? (
                  <span
                    className={`absolute inset-x-1.5 -bottom-0.5 h-0.5 rounded-full ${
                      isSolid ? "bg-[#008CE6]" : "bg-[#F5A800]"
                    }`}
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Desktop CTAs */}
        <div className="hidden items-center gap-2 xl:flex">
          <Link
            href="/track-shipment"
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-[12.5px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008CE6] ${
              isSolid
                ? "border-slate-300 text-[#0B1D3A] hover:border-[#008CE6] hover:text-[#008CE6]"
                : "border-white/30 bg-white/10 text-white backdrop-blur-sm hover:border-white/60 hover:bg-white/20"
            }`}
          >
            <Ship className="h-3.5 w-3.5" aria-hidden="true" />
            Sailing Schedule
          </Link>
          <Link
            href="/weekly-schedule"
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-[12.5px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A800] ${
              isSolid
                ? "border-[#F5A800]/60 bg-[#F5A800]/10 text-[#9A5B00] hover:bg-[#F5A800]/20"
                : "border-[#F5A800]/50 bg-[#F5A800]/15 text-[#FDE68A] backdrop-blur-sm hover:border-[#F5A800] hover:bg-[#F5A800]/25"
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            Weekly Schedule
          </Link>
          <Link
            href="/request-quote"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#008CE6] px-3.5 py-2 text-[12.5px] font-semibold text-white shadow-sm shadow-[#008CE6]/30 transition-all hover:bg-[#0077C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A800]"
          >
            Request a Quote
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Mobile / Tablet controls */}
        <div className="flex items-center gap-2 xl:hidden">
          <Link
            href="/request-quote"
            className="hidden rounded-lg bg-[#008CE6] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#0077C7] sm:inline-flex"
          >
            Request a Quote
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008CE6] ${
              isSolid
                ? "border-slate-200 bg-slate-50 text-[#0B1D3A] hover:bg-slate-100"
                : "border-white/25 bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div
          id="mobile-navigation"
          className="border-t border-slate-200 bg-white px-4 pb-6 pt-4 shadow-xl xl:hidden"
        >
          <nav aria-label="Mobile Navigation" className="grid gap-1">
            {siteConfig.navigation.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-[#008CE6]/10 text-[#008CE6]"
                      : "text-slate-700 hover:bg-slate-50 hover:text-[#0B1D3A]"
                  }`}
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="h-4 w-4 opacity-40" aria-hidden="true" />
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4">
            <Link
              href="/track-shipment"
              className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-semibold text-[#0B1D3A] hover:bg-slate-50"
            >
              Sailing Schedule
            </Link>
            <Link
              href="/weekly-schedule"
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[#F5A800]/60 bg-[#F5A800]/10 px-3 py-2.5 text-sm font-semibold text-[#9A5B00] hover:bg-[#F5A800]/20"
            >
              Weekly Schedule
            </Link>
            <Link
              href="/request-quote"
              className="col-span-2 flex items-center justify-center gap-1.5 rounded-lg bg-[#008CE6] px-3 py-2.5 text-sm font-semibold text-white hover:bg-[#0077C7]"
            >
              Request a Quote
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}

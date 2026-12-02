import Image from "next/image";
import { siteConfig } from "@/config/site";

interface BrandLogoProps {
  variant?: "light" | "dark";
  className?: string;
}

/**
 * Renders the supplied nue-Global Logistics logo.
 * On dark surfaces (transparent hero navbar, footer), wraps the crisp transparent logo
 * inside a refined high-contrast pill plaque so every original brand hue stays accurate.
 */
export function BrandLogo({ variant = "light", className = "" }: BrandLogoProps) {
  if (variant === "dark") {
    return (
      <span
        className={`inline-flex items-center rounded-xl bg-white/95 px-3 py-1.5 shadow-md ring-1 ring-white/25 backdrop-blur-sm transition-transform duration-200 ${className}`}
      >
        <Image
          src={siteConfig.logo.lightSurfaceSrc}
          alt={siteConfig.logo.alt}
          width={140}
          height={87}
          priority
          className="h-9 w-auto object-contain sm:h-10"
        />
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center ${className}`}>
      <Image
        src={siteConfig.logo.lightSurfaceSrc}
        alt={siteConfig.logo.alt}
        width={140}
        height={87}
        priority
        className="h-9 w-auto object-contain sm:h-10"
      />
    </span>
  );
}

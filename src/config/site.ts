export interface NavItem {
  label: string;
  href: string;
}

export const siteConfig = {
  companyName: "nue-Global Logistics",
  shortName: "nue-Global",
  tagline: "Moving Business Without Borders",
  subTagline: "Global Freight & Logistics Solutions",
  primaryRegions: "India & Global Trade Corridors",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://www.nue-global.in",
  description:
    "Enterprise freight forwarding, ocean and air cargo, road transport, customs brokerage, warehousing, and project logistics engineered for seamless international trade.",

  // Official Company Contact, GST Registered & Office Details
  contact: {
    gstAddress:
      "NUE-GLOBAL LOGISTICS, No. 177-E, Melvenkatapuram, Shop No. 8, Jambukulam Koot Road, Sholingur Taluka, Ranipet District, Tamil Nadu 631102, India",
    address:
      "47-25, Kachaleswarar Agraaram Street, Parry’s, Chennai – 600 001, India",
    email: "csmaa@nue-global.in",
    emailHref: "mailto:csmaa@nue-global.in",
    exportEmail: "exports@nue-global.com",
    exportEmailHref: "mailto:exports@nue-global.com",
    importEmail: "imports@nue-global.inc",
    importEmailHref: "mailto:imports@nue-global.inc",
    phone: "+91 89040 14747",
    phoneHref: "tel:+918904014747",
    whatsappEnabled: true,
    whatsappLabel: "+91 89040 14747",
    whatsappDigits: "918904014747",
    businessHours: "Monday – Saturday · 08:30 – 19:30 IST",
    urgentDesk: "24/7 Active Shipment & Operations Desk",
    branches: ["Chennai", "Bangalore", "Vizag"],
    branchesLabel: "Chennai | Bangalore | Vizag",
  },

  logo: {
    lightSurfaceSrc: "/brand/logo-transparent.png",
    darkSurfaceSrc: "/brand/logo-transparent.png",
    alt: "nue-Global Logistics — Global Freight & Logistics Solutions",
  },

  navigation: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Schedule", href: "/schedule" },
    { label: "Industries", href: "/industries" },
    { label: "Global Network", href: "/global-network" },
    { label: "Track Shipment", href: "/track-shipment" },
    { label: "Insights", href: "/insights" },
    { label: "Contact", href: "/contact" },
  ] satisfies NavItem[],

  socialLinks: [
    { label: "LinkedIn", href: "#linkedin-placeholder" },
    { label: "X / Twitter", href: "#twitter-placeholder" },
    { label: "YouTube", href: "#youtube-placeholder" },
  ],

  legalLinks: [
    { label: "Privacy Notice", href: "/contact#privacy" },
    { label: "Standard Trading Conditions", href: "/services#terms" },
    { label: "Cookie Policy", href: "/contact#cookies" },
  ],
} as const;

export function getWhatsAppUrl(): string | null {
  if (!siteConfig.contact.whatsappEnabled) return null;
  const digits = siteConfig.contact.whatsappDigits.replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(
    `Hello ${siteConfig.companyName}, I would like to discuss a freight inquiry.`
  )}`;
}

export interface ServiceItem {
  slug: string;
  id: string;
  title: string;
  shortTitle: string;
  modeTag: string;
  summary: string;
  description: string;
  image: string;
  imageAlt: string;
  capabilities: string[];
  idealCargo: string[];
  benefits: string[];
  keyTerms: { term: string; meaning: string }[];
  quoteMode: string;
}

export interface IndustryItem {
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  challenges: string;
  solutions: string[];
  modalMix: string;
  highlight: string;
}

export interface NetworkHub {
  id: string;
  region: string;
  corridorLabel: string;
  role: string;
  x: number; // SVG viewBox 0-1000
  y: number; // SVG viewBox 0-500
  modes: string[];
  description: string;
  tradeLanes: string[];
}

export interface InsightArticle {
  slug: string;
  category: "Maritime" | "Air Cargo" | "Customs & Compliance" | "Supply Chain";
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  takeaways: string[];
  body: string[];
}

export interface TrackingEvent {
  timestamp: string;
  location: string;
  status: string;
  detail: string;
  completed: boolean;
}

export interface SampleShipment {
  trackingId: string;
  referenceType: "Ocean B/L" | "Air Waybill" | "Road Consignment";
  mode: "Ocean Freight" | "Air Freight" | "Road Transport";
  status: "In Transit" | "Customs Cleared" | "Out for Delivery";
  origin: string;
  destination: string;
  vesselOrFlight: string;
  estimatedArrival: string;
  cargoSummary: string;
  weightVolume: string;
  incoterm: string;
  progressPercent: number;
  events: TrackingEvent[];
}

export const trustPillars = [
  {
    title: "Global Coverage",
    subtitle: "India gateways & major international trade corridors",
    icon: "globe",
  },
  {
    title: "On-Time Deliveries",
    subtitle: "Schedule-disciplined routing & milestone visibility",
    icon: "clock",
  },
  {
    title: "24/7 Support",
    subtitle: "Dedicated operations desk across global time zones",
    icon: "headset",
  },
  {
    title: "Customs Expertise",
    subtitle: "Compliant documentation, HS review & brokerage",
    icon: "shield",
  },
] as const;

export const servicesData: ServiceItem[] = [
  {
    slug: "ocean-freight",
    id: "ocean-freight",
    title: "Ocean Freight",
    shortTitle: "Ocean Freight",
    modeTag: "FCL · LCL · Reefer",
    summary:
      "Flexible container shipping across deep-sea trade lanes with structured carrier allocations and port-to-door control.",
    description:
      "Our Ocean Freight division coordinates full container loads (FCL), consolidated less-than-container loads (LCL), and temperature-controlled reefer movements across major maritime corridors. By combining multi-carrier sailing options with proactive exception monitoring, we balance transit predictability with landed-cost discipline.",
    image: "/images/ocean-freight.jpg",
    imageAlt: "Modern container vessel sailing across deep navy ocean waters at dusk",
    capabilities: [
      "Full Container Load (FCL) — 20ft, 40ft, High Cube, Open Top, and Flat Rack equipment",
      "Less-than-Container Load (LCL) weekly consolidation with origin de-risking",
      "Reefer container programs with continuous thermal set-point monitoring",
      "Port-to-port, port-to-door, and multimodal inland rail/road on-carriage",
    ],
    idealCargo: [
      "Palletized consumer goods & retail replenishment",
      "Industrial machinery, raw polymers, and automotive assemblies",
      "Perishable agricultural and temperature-sensitive commodities",
    ],
    benefits: [
      "Multi-carrier sailing flexibility to protect against schedule rollovers",
      "Unified documentation management from Bill of Lading to destination release",
      "Cost-efficient scaling for high-volume international supply chains",
    ],
    keyTerms: [
      { term: "FCL / LCL", meaning: "Dedicated full container vs. shared consolidated space" },
      { term: "Demurrage & Detention", meaning: "Port storage & container return windows we actively track" },
    ],
    quoteMode: "Ocean Freight",
  },
  {
    slug: "air-freight",
    id: "air-freight",
    title: "Air Freight",
    shortTitle: "Air Freight",
    modeTag: "Priority · Consolidated · Charter",
    summary:
      "Time-definite international air cargo engineered for high-value, urgent, and schedule-critical shipments.",
    description:
      "When production lines or seasonal launches cannot absorb maritime lead times, nue-Global Logistics delivers rapid airport-to-airport and door-to-door air cargo. We structure express priority uplift, scheduled consolidations, and dedicated charter solutions backed by tarmac-to-warehouse security.",
    image: "/images/air-freight.jpg",
    imageAlt: "Wide-body cargo freighter aircraft on airport tarmac at dusk",
    capabilities: [
      "Next-Flight-Out (NFO) and Priority Express uplift for critical spares",
      "Cost-balanced Consolidated Air Freight on predictable weekly block space",
      "Temperature-controlled air containers for healthcare and electronics",
      "Part-charter and full-aircraft charter coordination for urgent surges",
    ],
    idealCargo: [
      "High-value semiconductors, precision electronics, and IT hardware",
      "Time-critical automotive components and AOG spares",
      "Pharmaceuticals, diagnostics, and fast-turnaround fashion collections",
    ],
    benefits: [
      "Minimized ground dwell through pre-alerted customs filing prior to wheels-down",
      "End-to-end Air Waybill (AWB) milestone tracking across transshipment hubs",
      "Right-sized uplift tiers matched to urgency and freight budget",
    ],
    keyTerms: [
      { term: "Chargeable Weight", meaning: "Greater of actual gross weight or dimensional volume weight" },
      { term: "MAWB / HAWB", meaning: "Master and House Air Waybill tracking structure" },
    ],
    quoteMode: "Air Freight",
  },
  {
    slug: "road-transport",
    id: "road-transport",
    title: "Road Transport",
    shortTitle: "Road Transport",
    modeTag: "FTL · LTL · Port Drayage",
    summary:
      "Reliable overland trucking connecting factories, inland container depots, ports, and regional distribution hubs.",
    description:
      "Seamless international freight depends on disciplined first-mile pickup and last-mile delivery. Our Road Transport network operates dedicated Full Truckload (FTL), scheduled Less-than-Truckload (LTL), and port container drayage synchronized directly with vessel berthing and flight arrival schedules.",
    image: "/images/road-transport.jpg",
    imageAlt: "Commercial freight truck crossing a coastal bridge at twilight",
    capabilities: [
      "Full Truckload (FTL) and Less-than-Truckload (LTL) domestic and cross-border haulage",
      "Container drayage between seaports, ICDs, and inland manufacturing plants",
      "GPS-monitored fleet routing with electronic proof-of-delivery (ePOD)",
      "Time-slotted dock appointments for retail and manufacturing facilities",
    ],
    idealCargo: [
      "Containerized imports and exports moving between ports and inland plants",
      "Palletized B2B regional distribution and retail store replenishment",
      "Dedicated point-to-point factory transfers requiring sealed transit",
    ],
    benefits: [
      "Tight synchronization with port gate-in cutoffs to eliminate missed sailings",
      "Reduced dwell and detention through proactive chassis and trailer dispatch",
      "Transparent milestone updates from factory gate to consignee dock",
    ],
    keyTerms: [
      { term: "FTL / LTL", meaning: "Exclusive truck capacity vs. shared palletized linehaul" },
      { term: "Port Drayage", meaning: "Short-haul container movement between terminal and depot" },
    ],
    quoteMode: "Road Transport",
  },
  {
    slug: "warehousing",
    id: "warehousing",
    title: "Warehousing & Distribution",
    shortTitle: "Warehousing",
    modeTag: "Storage · Cross-Dock · Fulfillment",
    summary:
      "Strategic storage, inventory consolidation, cross-docking, and value-added order preparation near key trade nodes.",
    description:
      "Positioned to bridge upstream international arrivals and downstream market demand, our warehousing and distribution solutions turn static storage into agile inventory staging. From multi-origin consolidation to pick-and-pack fulfillment and kitting, we keep stock visible and ready to move.",
    image: "/images/warehousing.jpg",
    imageAlt: "Clean modern high-bay automated logistics fulfillment center interior",
    capabilities: [
      "Short-term port staging, container devanning, and long-term pallet racking",
      "Cross-docking and deconsolidation for multi-region store/DC distribution",
      "Order fulfillment, barcode labeling, kitting, and export palletization",
      "Cycle counting, SKU-level visibility, and batch/expiry traceability",
    ],
    idealCargo: [
      "E-commerce and omnichannel retail inventory requiring regional staging",
      "Imported manufacturing components buffered for just-in-time line feeding",
      "Export consignments consolidated from multiple domestic suppliers",
    ],
    benefits: [
      "Lower landed costs by deconsolidating containers closer to end customers",
      "Faster order turnaround with standardized slotting and dispatch workflows",
      "Flexible space scaling to absorb seasonal inventory peaks",
    ],
    keyTerms: [
      { term: "Cross-Docking", meaning: "Transferring inbound cargo directly to outbound transport" },
      { term: "3PL Staging", meaning: "Third-party storage, inventory control, and dispatch execution" },
    ],
    quoteMode: "Warehousing",
  },
  {
    slug: "customs-clearance",
    id: "customs-clearance",
    title: "Customs Clearance & Trade Compliance",
    shortTitle: "Customs Clearance",
    modeTag: "Brokerage · HS Audit · Duty Advisory",
    summary:
      "Accurate tariff classification, pre-arrival filing, and regulatory coordination that keep borders predictable.",
    description:
      "Cross-border delays rarely happen in transit—they happen in paperwork. Our customs specialists review commercial invoices, packing lists, HS classifications, certificates of origin, and regulatory permits before freight departs origin, ensuring smooth clearance at Indian and international gateways.",
    image: "/images/customs-port.jpg",
    imageAlt: "Modern glass logistics operations center overlooking port cranes at dusk",
    capabilities: [
      "Import and export customs declarations across ocean, air, and land borders",
      "HS tariff classification review and Incoterms compliance checks",
      "Pre-arrival EDI filing to accelerate port and airport release",
      "Coordination with partner inspection agencies and duty drawback documentation",
    ],
    idealCargo: [
      "Regulated machinery, electronics, chemicals, and healthcare shipments",
      "High-frequency commercial imports under preferential trade agreements",
      "Multi-SKU retail consignments requiring clean tariff line itemization",
    ],
    benefits: [
      "Reduced customs holds, inspection delays, and unexpected storage penalties",
      "Audit-ready trade documentation archived cleanly per shipment file",
      "Single-team coordination linking freight forwarding directly with brokerage",
    ],
    keyTerms: [
      { term: "HS Code", meaning: "Harmonized System tariff number governing duty rates" },
      { term: "Incoterms 2020", meaning: "International rules defining buyer/seller risk and cost" },
    ],
    quoteMode: "Customs Clearance",
  },
  {
    slug: "project-cargo",
    id: "project-cargo",
    title: "Project Cargo & Heavy Lift",
    shortTitle: "Project Cargo",
    modeTag: "Breakbulk · OOG · Turnkey",
    summary:
      "Engineered transport for oversized, out-of-gauge, and heavy industrial assets from factory floor to project site.",
    description:
      "Industrial expansions and energy installations require far more than standard container booking. Our Project Cargo specialists plan route surveys, lifting engineering, flat-rack/open-top sea freight, breakbulk charters, and police-escorted heavy haulage so complex capital equipment arrives intact and on schedule.",
    image: "/images/project-cargo.jpg",
    imageAlt: "Heavy-lift port crane hoisting oversized turbine machinery onto vessel at dawn",
    capabilities: [
      "Out-of-Gauge (OOG) flat-rack, open-top, Ro-Ro, and breakbulk vessel chartering",
      "Route feasibility studies, bridge/clearance surveys, and lashing plans",
      "Multi-axle hydraulic trailer haulage and port crane rigging coordination",
      "Sequenced job-site delivery synchronized with EPC construction schedules",
    ],
    idealCargo: [
      "Power turbines, transformers, boilers, and substation assemblies",
      "CNC production lines, mining vehicles, and heavy construction plant",
      "Modular plant skids, pipes, and oversized structural steel",
    ],
    benefits: [
      "Dedicated project engineer overseeing technical feasibility and safety",
      "End-to-end multimodal handoffs without fractured vendor accountability",
      "Protected project timelines through proactive permit and port berth planning",
    ],
    keyTerms: [
      { term: "OOG / Breakbulk", meaning: "Cargo exceeding standard container dimensions or shipped unboxed" },
      { term: "Method Statement", meaning: "Engineered lifting, lashing, and route safety plan" },
    ],
    quoteMode: "Project Cargo",
  },
  {
    slug: "supply-chain-solutions",
    id: "supply-chain-solutions",
    title: "Integrated Supply Chain Solutions",
    shortTitle: "Supply Chain Solutions",
    modeTag: "Control Tower · Multimodal · Advisory",
    summary:
      "End-to-end logistics orchestration uniting ocean, air, road, warehousing, and vendor management under one SLA.",
    description:
      "Beyond individual freight legs, nue-Global Logistics designs integrated supply chain programs for growing B2B enterprises. We unify purchase-order consolidation at origin, modal optimization (sea-air hybrids), inventory buffering, and consolidated KPI reporting into a single operational control tower.",
    image: "/images/hero-maritime.jpg",
    imageAlt: "Aerial twilight view of integrated maritime container terminal and supply chain hub",
    capabilities: [
      "Origin vendor consolidation & purchase-order milestone management",
      "Sea-Air multimodal routing for balanced speed and landed freight cost",
      "Single-window control tower visibility and exception-based alerts",
      "Lane benchmarking, packaging optimization, and seasonal capacity planning",
    ],
    idealCargo: [
      "Multi-supplier import/export programs spanning several manufacturing origins",
      "Enterprises transitioning from fragmented brokers to unified 4PL-style oversight",
      "High-growth brands expanding distribution across India and global markets",
    ],
    benefits: [
      "One accountable operational partner across every transport mode and border",
      "Structured quarterly reviews targeting lead-time variance and cost leakage",
      "Scalable processes built to support new trade lanes without adding overhead",
    ],
    keyTerms: [
      { term: "Sea-Air Hybrid", meaning: "Combining ocean cost efficiency with air speed on key legs" },
      { term: "Control Tower", meaning: "Centralized monitoring of bookings, customs, and delivery SLAs" },
    ],
    quoteMode: "Supply Chain Solutions",
  },
];

export const industriesData: IndustryItem[] = [
  {
    slug: "automotive",
    title: "Automotive & Mobility",
    subtitle: "Just-in-time production continuity & aftermarket precision",
    summary:
      "From Tier-1 powertrain components to aftermarket spare parts networks, we build disciplined inbound and outbound freight flows that keep assembly lines moving.",
    challenges:
      "Unplanned stockouts halt production lines within hours, while oversized press tooling and EV battery modules require strict handling and regulatory care.",
    solutions: [
      "Synchronized FCL, Ro-Ro, and air-expedite contingency protocols for JIT manufacturing",
      "Sequenced milk-run trucking and port drayage aligned to plant shift schedules",
      "Dedicated aftermarket warehousing, kitting, and regional dealer replenishment",
    ],
    modalMix: "FCL Ocean · Priority Air · Dedicated FTL",
    highlight: "Line-down risk mitigation with pre-planned air-expedite playbooks.",
  },
  {
    slug: "retail",
    title: "Retail & E-Commerce",
    subtitle: "Seasonal agility from factory consolidation to distribution centers",
    summary:
      "Modern retail demands rapid inventory turnover, clean vendor compliance, and the flexibility to surge capacity during peak launches without eroding margins.",
    challenges:
      "Missed DC delivery windows trigger chargebacks, while multi-vendor sourcing across regions creates fragmented shipments and uneven stock availability.",
    solutions: [
      "Origin buyer's consolidation combining multi-factory POs into full containers",
      "Deconsolidation, barcode labeling, and cross-docking near key consumer markets",
      "Sea-Air hybrid lanes to accelerate hero SKUs ahead of seasonal campaigns",
    ],
    modalMix: "LCL / FCL · Sea-Air · Cross-Dock Fulfillment",
    highlight: "Vendor consolidation and DC-ready labeling prior to dispatch.",
  },
  {
    slug: "manufacturing",
    title: "Industrial & Manufacturing",
    subtitle: "Resilient raw-material inbound & capital equipment outbound",
    summary:
      "Industrial manufacturers rely on steady flows of metals, polymers, sub-assemblies, and finished machinery across domestic plants and export customers.",
    challenges:
      "Heavy unit weights, uneven supplier lead times, and complex export documentation can stall capital equipment handovers and plant utilization.",
    solutions: [
      "Heavy-duty container, open-top, and flat-rack ocean transport for machinery",
      "Bonded and non-bonded raw material buffering near industrial corridors",
      "End-to-end export packing, lashing, and customs compliance coordination",
    ],
    modalMix: "FCL · Breakbulk · Flatbed Road Transport",
    highlight: "Structured inbound raw material continuity & export equipment execution.",
  },
  {
    slug: "pharma",
    title: "Healthcare & Pharma",
    subtitle: "Controlled-environment integrity & strict regulatory documentation",
    summary:
      "Pharmaceuticals, APIs, medical devices, and diagnostic equipment demand unbroken chain-of-custody, thermal discipline, and rapid border release.",
    challenges:
      "Temperature excursions or delayed tarmac customs inspections compromise product efficacy and patient-critical delivery commitments.",
    solutions: [
      "Thermal-validated air freight and reefer ocean routing with milestone alerts",
      "Pre-arrival customs pre-clearance to minimize tarmac and port exposure",
      "Clean, segregated handling protocols for devices, diagnostics, and formulations",
    ],
    modalMix: "Cold-Chain Air · Reefer Ocean · Temperature-Controlled Road",
    highlight: "Pre-alerted border workflows engineered to reduce port dwell.",
  },
  {
    slug: "technology",
    title: "Technology & Electronics",
    subtitle: "High-value security, shock protection & rapid product launches",
    summary:
      "High-density semiconductors, server racks, and consumer electronics require secure custody, anti-static/shock-safe handling, and compressed transit cycles.",
    challenges:
      "Short product lifecycles and high unit value expose shipments to obsolescence risk, theft vulnerability, and strict air-cargo lithium regulations.",
    solutions: [
      "High-security air cargo uplift with sealed tarmac transfers and GPS road escort",
      "Dangerous-goods compliant packaging and documentation for battery-equipped devices",
      "Hub-and-spoke distribution supporting rapid enterprise hardware rollouts",
    ],
    modalMix: "Priority Air · High-Security FTL · Bonded Staging",
    highlight: "Tamper-evident chain of custody for high-value hardware.",
  },
  {
    slug: "energy",
    title: "Energy & Infrastructure",
    subtitle: "Engineered project logistics for power, renewables & utilities",
    summary:
      "Solar arrays, wind components, transformers, and grid infrastructure require meticulous route planning, heavy-lift chartering, and timed site delivery.",
    challenges:
      "Remote project locations, out-of-gauge dimensions, and multi-agency road permits demand precision coordination months before cargo leaves the factory.",
    solutions: [
      "Route engineering surveys, heavy-lift vessel chartering, and port stevedoring",
      "Multi-axle heavy haulage synchronized with site crane availability",
      "Consolidated balance-of-plant container management for multi-phase builds",
    ],
    modalMix: "Project Breakbulk · OOG Flat Rack · Heavy Haulage",
    highlight: "Turnkey method statements from factory floor to project foundation.",
  },
];

export const networkHubs: NetworkHub[] = [
  {
    id: "india-gateway",
    region: "India & South Asia Gateway",
    corridorLabel: "Primary Operations Anchor",
    role: "Core Multimodal & Customs Hub",
    x: 685,
    y: 235,
    modes: ["Ocean Freight", "Air Cargo", "Road & ICDs", "Customs Brokerage"],
    description:
      "Central coordination across major Indian seaports, international air cargo terminals, and inland container depots connecting domestic manufacturing clusters to global markets.",
    tradeLanes: ["India ↔ Europe", "India ↔ Middle East", "India ↔ Asia-Pacific", "India ↔ Americas"],
  },
  {
    id: "middle-east",
    region: "Middle East & Red Sea Corridor",
    corridorLabel: "Strategic Transshipment Link",
    role: "Sea-Air & Regional Distribution Hub",
    x: 590,
    y: 222,
    modes: ["Sea-Air Hybrid", "FCL / LCL", "Project Cargo"],
    description:
      "Agile cross-modal transshipment bridging Indian Ocean maritime lanes with European and African air and ocean connections.",
    tradeLanes: ["Gulf ↔ South Asia", "Gulf ↔ Europe", "Gulf ↔ East Africa"],
  },
  {
    id: "europe",
    region: "Europe & Mediterranean",
    corridorLabel: "Major Consumer & Industrial Corridor",
    role: "Port Gateway & Inland Rail/Road",
    x: 495,
    y: 138,
    modes: ["Deep-Sea FCL", "Express Air", "Bonded Warehousing"],
    description:
      "Structured maritime and air connections linking northern European and Mediterranean port gateways to inland manufacturing and retail networks.",
    tradeLanes: ["Europe ↔ India", "Europe ↔ East Asia", "Trans-Atlantic"],
  },
  {
    id: "east-asia",
    region: "East & Southeast Asia",
    corridorLabel: "Manufacturing & Sourcing Belt",
    role: "Consolidation & Multi-Origin Hub",
    x: 785,
    y: 205,
    modes: ["Buyer Consolidation", "LCL Weekly", "Air Express"],
    description:
      "High-frequency ocean sailings and air cargo consolidations supporting electronics, automotive, and retail procurement across Asian production centers.",
    tradeLanes: ["Intra-Asia", "East Asia ↔ India", "Trans-Pacific"],
  },
  {
    id: "north-america",
    region: "North America",
    corridorLabel: "Trans-Oceanic Trade Lane",
    role: "East & West Coast Port Gateways",
    x: 230,
    y: 165,
    modes: ["FCL Ocean", "Priority Air", "Customs & Drayage"],
    description:
      "Coordinated trans-Atlantic and trans-Pacific container and air freight solutions connecting Indian and Asian exporters with North American distribution centers.",
    tradeLanes: ["India ↔ US East Coast", "Asia ↔ US West Coast", "North America ↔ Europe"],
  },
];

export const insightsData: InsightArticle[] = [
  {
    slug: "sea-air-multimodal-resilience",
    category: "Supply Chain",
    title: "Balancing Speed and Landed Cost with Sea-Air Multimodal Routing",
    excerpt:
      "How B2B shippers combine ocean cost efficiency with regional air transshipment to protect launch schedules during maritime disruption.",
    date: "Trade Briefing · Q4",
    readTime: "4 min read",
    takeaways: [
      "Cut total transit time compared to all-water routes while preserving significant savings versus pure air freight.",
      "Ideal for seasonal apparel, electronics launches, and replenishment buffers.",
      "Requires synchronized customs pre-alerting at the transshipment gateway to avoid dwell.",
    ],
    body: [
      "Global supply chains increasingly face binary choices during port congestion or route diversions: absorb multi-week maritime delays or pay full spot air-freight premiums. Structured Sea-Air routing creates an engineered middle tier.",
      "Under a coordinated Sea-Air plan, cargo departs manufacturing hubs via scheduled ocean sailings toward an intermediate transshipment hub, where pre-cleared containers are devanned, palletized onto aircraft ULDs, and flown to destination markets.",
      "The operational differentiator lies in advance documentation: booking air uplift and filing transit customs entries before the vessel berths ensures cargo transfers across the port-to-airport corridor without losing days to administrative hold-ups.",
    ],
  },
  {
    slug: "pre-arrival-customs-discipline",
    category: "Customs & Compliance",
    title: "Why Pre-Arrival Documentation Discipline Drives Faster Port Release",
    excerpt:
      "Eliminating preventable demurrage and detention starts with harmonized invoice auditing and HS validation prior to vessel departure.",
    date: "Compliance Note · Q4",
    readTime: "5 min read",
    takeaways: [
      "Audit HS tariff codes, Incoterms, and certificates of origin before origin gate-in.",
      "Pre-arrival electronic filing allows customs risk assessment while cargo is still in transit.",
      "Clean paperwork protects container free-time windows and reduces terminal storage exposure.",
    ],
    body: [
      "Most costly port delays originate days before a ship ever leaves the load port. Minor discrepancies between commercial invoices, packing lists, and Bill of Lading descriptions can trigger physical inspections and exhaust terminal free time.",
      "Implementing a pre-departure compliance checklist—verifying HS classifications, preferential origin declarations, and regulatory permits prior to cargo handover—turns customs clearance from a reactive bottleneck into a parallel workflow.",
      "At nue-Global Logistics, our brokerage desk coordinates directly with freight operations so customs entries are staged ahead of arrival, keeping container turnaround predictable.",
    ],
  },
  {
    slug: "fcl-vs-lcl-consolidation-strategy",
    category: "Maritime",
    title: "FCL vs. LCL Consolidation: Structuring Volume Thresholds for Growing Lanes",
    excerpt:
      "A practical operational framework for deciding when consolidated LCL outperforms partial FCL bookings—and when to transition.",
    date: "Maritime Strategy · Q3",
    readTime: "4 min read",
    takeaways: [
      "Evaluate total landed cost including origin CFS, destination deconsolidation, and inland drayage.",
      "Multi-vendor buyer's consolidation unlocks FCL unit economics across smaller supplier POs.",
      "Higher dispatch frequency with LCL can reduce safety-stock holding costs.",
    ],
    body: [
      "Shippers scaling new international lanes often default to either waiting weeks to fill a 40-foot container or overpaying on under-utilized FCL equipment. Understanding the true crossover point between LCL and FCL unlocks immediate working-capital gains.",
      "While LCL charges per cubic meter (CBM) or weight ton, destination port and CFS fees must be modeled alongside inventory carrying costs. Once multi-supplier volumes cross mid-container thresholds, origin consolidation into a single FCL unit dramatically lowers handling touches and damage risk.",
      "Combining weekly LCL replenishment for fast-moving SKUs with planned FCL base loads gives supply chain teams resilience without bloating warehouse stock.",
    ],
  },
];

export const sampleShipments: Record<string, SampleShipment> = {
  "NGL-OCN-88412": {
    trackingId: "NGL-OCN-88412",
    referenceType: "Ocean B/L",
    mode: "Ocean Freight",
    status: "In Transit",
    origin: "Nhava Sheva (INNSA) — Sample Origin",
    destination: "Rotterdam (NLRTM) — Sample Destination",
    vesselOrFlight: "M/V Sample Maritime Voyager · Voy. 2614W",
    estimatedArrival: "Sample ETA: +6 Days (Illustrative Schedule)",
    cargoSummary: "1 × 40ft High Cube (Palletized Industrial Assemblies)",
    weightVolume: "18,450 kg · 54.2 CBM",
    incoterm: "CIF",
    progressPercent: 68,
    events: [
      {
        timestamp: "Day 01 · 09:20",
        location: "Origin Warehouse & ICD",
        status: "Booking Confirmed & Empty Picked Up",
        detail: "Container stuffed, sealed, and verified via export checklist (Sample).",
        completed: true,
      },
      {
        timestamp: "Day 02 · 16:45",
        location: "Origin Port Terminal",
        status: "Export Customs Cleared & Gate-In",
        detail: "Shipping bill released and container loaded onto vessel manifest (Sample).",
        completed: true,
      },
      {
        timestamp: "Day 04 · 04:10",
        location: "Origin Anchorage",
        status: "Vessel Departed",
        detail: "Mainline container vessel departed on scheduled westbound rotation (Sample).",
        completed: true,
      },
      {
        timestamp: "Day 12 · 11:30",
        location: "Transshipment Corridor",
        status: "In Transit — Scheduled Passage",
        detail: "Routine milestone check completed; temperature and seal intact (Sample).",
        completed: true,
      },
      {
        timestamp: "Upcoming",
        location: "Destination Port Gateway",
        status: "Pre-Arrival Customs & Berth Discharge",
        detail: "Awaiting vessel arrival and final terminal gate-out release (Sample).",
        completed: false,
      },
    ],
  },
  "NGL-AIR-40917": {
    trackingId: "NGL-AIR-40917",
    referenceType: "Air Waybill",
    mode: "Air Freight",
    status: "Customs Cleared",
    origin: "Bengaluru Cargo Terminal (BLR) — Sample Origin",
    destination: "Frankfurt Cargo City (FRA) — Sample Destination",
    vesselOrFlight: "Freighter Uplift · Sample Flight NGL-740",
    estimatedArrival: "Sample ETA: +18 Hours (Illustrative Schedule)",
    cargoSummary: "6 Precision Crates (Electronic Control Modules)",
    weightVolume: "1,240 kg · 4.8 CBM",
    incoterm: "DDP",
    progressPercent: 84,
    events: [
      {
        timestamp: "Day 01 · 10:15",
        location: "Origin Shipper Facility",
        status: "Air Freight Picked Up",
        detail: "Shock-monitored crates collected and screened for airworthiness (Sample).",
        completed: true,
      },
      {
        timestamp: "Day 01 · 19:00",
        location: "Origin Air Cargo Terminal",
        status: "Departed Origin Airport",
        detail: "Cargo built onto aircraft ULD and departed on priority uplift (Sample).",
        completed: true,
      },
      {
        timestamp: "Day 02 · 06:40",
        location: "Destination Air Hub",
        status: "Arrived & Import Customs Cleared",
        detail: "Pre-arrival EDI entry released without hold upon aircraft touchdown (Sample).",
        completed: true,
      },
      {
        timestamp: "Upcoming",
        location: "Final Consignee Facility",
        status: "Scheduled Final Mile Delivery",
        detail: "Dedicated Sprinter/FTL dispatch assigned for dock appointment (Sample).",
        completed: false,
      },
    ],
  },
  "NGL-RDT-22605": {
    trackingId: "NGL-RDT-22605",
    referenceType: "Road Consignment",
    mode: "Road Transport",
    status: "Out for Delivery",
    origin: "Chennai Industrial Belt — Sample Origin",
    destination: "Pune Logistics Park — Sample Destination",
    vesselOrFlight: "Dedicated 32ft Closed Body FTL · Unit #408",
    estimatedArrival: "Sample ETA: Today 17:30 Local",
    cargoSummary: "24 Euro Pallets (Packaged Automotive Components)",
    weightVolume: "11,800 kg · Full Truckload",
    incoterm: "DAP",
    progressPercent: 92,
    events: [
      {
        timestamp: "Day 01 · 08:00",
        location: "Origin Plant Dock",
        status: "Loaded & E-Way Documentation Verified",
        detail: "Vehicle sealed with GPS telemetry active (Sample).",
        completed: true,
      },
      {
        timestamp: "Day 02 · 14:20",
        location: "Expressway Transit Checkpoint",
        status: "On-Schedule Linehaul",
        detail: "Passed corridor checkpoint ahead of dock window (Sample).",
        completed: true,
      },
      {
        timestamp: "Day 03 · 09:05",
        location: "Destination City Perimeter",
        status: "Out for Final Dock Delivery",
        detail: "Driver confirmed for scheduled receiving bay slot (Sample).",
        completed: true,
      },
    ],
  },
};

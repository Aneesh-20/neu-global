import { connection, NextResponse } from "next/server";
import { sampleShipments } from "@/data/logistics";
import { listSchedules } from "@/lib/schedule-store";
import { listLiveShipments, lookupShipment, type ShipmentRecord } from "@/lib/tracking-store";

export interface RouteShipmentHit {
  source: "live" | "sample";
  shipment: ShipmentRecord;
}

export async function GET(request: Request) {
  await connection();
  const { searchParams } = new URL(request.url);
  const id = (searchParams.get("id") || "").trim();
  const origin = (searchParams.get("origin") || "").trim();
  const destination = (searchParams.get("destination") || "").trim();

  // Route-based lookup: Origin and/or Destination
  if (origin || destination) {
    const oLower = origin.toLowerCase();
    const dLower = destination.toLowerCase();

    const matchesRoute = (rowOrigin: string, rowDest: string) => {
      const okOrigin = !oLower || rowOrigin.toLowerCase().includes(oLower);
      const okDest = !dLower || rowDest.toLowerCase().includes(dLower);
      return okOrigin && okDest;
    };

    const [allSchedules, liveShipments] = await Promise.all([
      listSchedules(),
      listLiveShipments(),
    ]);

    const matchingSchedules = allSchedules.filter((s) =>
      matchesRoute(s.pol, s.pod)
    );

    const matchingShipments: RouteShipmentHit[] = liveShipments
      .filter((s) => matchesRoute(s.origin, s.destination))
      .map((s) => ({ source: "live", shipment: s }));

    const sampleHits: RouteShipmentHit[] = Object.values(sampleShipments)
      .filter((s) => matchesRoute(s.origin, s.destination))
      .map((s) => ({
        source: "sample",
        shipment: { ...s, updatedAt: "Sample Preview" },
      }));

    return NextResponse.json({
      mode: "route",
      origin,
      destination,
      schedules: matchingSchedules,
      shipments: [...matchingShipments, ...sampleHits],
    });
  }

  // Reference ID lookup
  if (!id) {
    return NextResponse.json(
      { error: "Provide either a shipment reference ID or origin/destination." },
      { status: 400 }
    );
  }

  const result = await lookupShipment(id);
  if (!result) {
    return NextResponse.json({ mode: "id", found: false, shipment: null }, { status: 200 });
  }

  return NextResponse.json({
    mode: "id",
    found: true,
    source: result.source,
    shipment: result.shipment,
  });
}

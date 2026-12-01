import { NextResponse } from "next/server";

export async function GET(request) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;

  const url = new URL(request.url);
  const start = url.searchParams.get("start");
  const end = url.searchParams.get("end");

  if (!start || !end) {
    return NextResponse.json(
      { error: "Start and end addresses are required." },
      { status: 400 }
    );
  }

  // Call Google Directions API
  const googleUrl =
    `https://maps.googleapis.com/maps/api/directions/json?` +
    `origin=${encodeURIComponent(start)}` +
    `&destination=${encodeURIComponent(end)}` +
    `&key=${apiKey}`;

  console.log("Directions URL:", googleUrl);

  try {
    const res = await fetch(googleUrl);
    const data = await res.json();

    // Google error?
    if (data.error_message) {
      return NextResponse.json(
        { error: data.error_message },
        { status: 400 }
      );
    }

    if (!data.routes || data.routes.length === 0) {
      return NextResponse.json(
        { error: "No route found." },
        { status: 400 }
      );
    }

    const route = data.routes[0].legs[0];

    const distanceMeters = route.distance.value; // meters
    const distanceMiles = distanceMeters / 1609.34;

    // -------------------------------
    // BACKEND VALIDATION RULES
    // -------------------------------

    // Rule 1: Start address must be within 60 miles of home
    const startDistMeters = await getDistanceFromHome(start, apiKey);
    const startMiles = startDistMeters / 1609.34;

    if (startMiles > 60) {
      return NextResponse.json(
        {
          error:
            `Pickup address is too far. We only service pickups within 60 miles of Lincoln, CA. (${startMiles.toFixed(1)} miles)`
        },
        { status: 403 }
      );
    }

    // Rule 2: Dropoff must be inside 150 miles
    const endDistMeters = await getDistanceFromHome(end, apiKey);
    const endMiles = endDistMeters / 1609.34;

    if (endMiles > 150) {
      return NextResponse.json(
        {
          error:
            `Dropoff address is too far. Maximum trip distance is 150 miles from Lincoln, CA. (${endMiles.toFixed(1)} miles)`
        },
        { status: 403 }
      );
    }

    // If everything is valid, return the route data
    return NextResponse.json(route);

  } catch (err) {
    console.error("Directions API error:", err);
    return NextResponse.json(
      { error: "Failed to calculate route." },
      { status: 500 }
    );
  }
}

// =====================================
// Helper: Distance from home to address
// =====================================
async function getDistanceFromHome(address, apiKey) {
  const home = "1405 Lincolnshire Cir, Lincoln, CA 95648";

  const url =
    `https://maps.googleapis.com/maps/api/directions/json?` +
    `origin=${encodeURIComponent(home)}` +
    `&destination=${encodeURIComponent(address)}` +
    `&key=${apiKey}`;

  const res = await fetch(url);
  const data = await res.json();

  if (!data.routes || data.routes.length === 0) return Infinity;

  return data.routes[0].legs[0].distance.value; // meters
}

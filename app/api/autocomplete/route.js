import { NextResponse } from "next/server";

export async function GET(request) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY;

  const url = new URL(request.url);
  const input = url.searchParams.get("input");
  const mode = url.searchParams.get("mode"); // "start" or "end"

  if (!input) {
    return NextResponse.json({ predictions: [] });
  }

  // -------------------------------
  // HOME BASE COORDINATES
  // 1405 Lincolnshire Cir, Lincoln, CA 95648
  // -------------------------------
  const homeLat = 38.8860;
  const homeLng = -121.2980;

  // -------------------------------
  // RADIUS BY MODE
  // -------------------------------
 let radius;

if (mode === "start") {
  radius = 96500; // 60 miles
} else if (mode === "end") {
  radius = 241000; // 150 miles
} else {
  radius = 96500; // fallback: match 60 miles
}

  // -------------------------------
  // GOOGLE AUTOCOMPLETE URL
  // NO TYPES FILTER → allows airports, places, businesses, etc.
  // -------------------------------
  const googleUrl =
    `https://maps.googleapis.com/maps/api/place/autocomplete/json?` +
    `input=${encodeURIComponent(input)}` +
    `&location=${homeLat},${homeLng}` +
    `&radius=${radius}` +
    `&components=country:us` + // U.S. only
    `&key=${apiKey}`;

  console.log("Autocomplete Request:", googleUrl);

  try {
    const res = await fetch(googleUrl);
    const data = await res.json();

    if (data.error_message) {
      console.error("Google Autocomplete Error:", data.error_message);
      return NextResponse.json({ error: data.error_message }, { status: 400 });
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error("Autocomplete Server Error:", err);
    return NextResponse.json(
      { error: "Autocomplete failed." },
      { status: 500 }
    );
  }
}

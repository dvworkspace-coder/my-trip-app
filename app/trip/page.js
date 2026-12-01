"use client";

import { useState, useEffect } from "react";

export default function TripPage() {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [distance, setDistance] = useState(null);
  const [duration, setDuration] = useState(null);
  const [cost, setCost] = useState(null);
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [savingTrip, setSavingTrip] = useState(false);

  // Live pricing settings from database (with fallback defaults)
  const [rates, setRates] = useState({
    costPerMile: 2.0,
    costPerMinute: 0.1,
    minimumCharge: 50.0,
  });

  // Customer info
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Autocomplete suggestions
  const [startSuggestions, setStartSuggestions] = useState([]);
  const [endSuggestions, setEndSuggestions] = useState([]);

  useEffect(() => {
    async function loadRates() {
      try {
        const res = await fetch("/api/admin/settings");
        if (res.ok) {
          const data = await res.json();
          setRates({
            costPerMile: Number(data.costPerMile) || 2.0,
            costPerMinute: Number(data.costPerMinute) || 0.1,
            minimumCharge: Number(data.minimumCharge) || 50.0,
          });
        }
      } catch (err) {
        console.error("Failed to load pricing settings:", err);
      }
    }
    loadRates();
  }, []);

  async function handleStartChange(e) {
    const value = e.target.value;
    setStart(value);

    if (value.length < 3) {
      setStartSuggestions([]);
      return;
    }

    const res = await fetch(
      `/api/autocomplete?input=${encodeURIComponent(value)}&mode=start`
    );
    const data = await res.json();
    setStartSuggestions(data.predictions || []);
  }

  async function handleEndChange(e) {
    const value = e.target.value;
    setEnd(value);

    if (value.length < 3) {
      setEndSuggestions([]);
      return;
    }

    const res = await fetch(
      `/api/autocomplete?input=${encodeURIComponent(value)}&mode=end`
    );
    const data = await res.json();
    setEndSuggestions(data.predictions || []);
  }

  function extractMinutes(durationText) {
    let minutes = 0;
    if (durationText.includes("hour")) {
      const hourMatch = durationText.match(/(\d+)\s*hour/);
      if (hourMatch) minutes += parseInt(hourMatch[1], 10) * 60;
    }
    const minMatch = durationText.match(/(\d+)\s*min/);
    if (minMatch) minutes += parseInt(minMatch[1], 10);
    return minutes;
  }

  async function calculateTrip() {
    if (!start || !end) {
      alert("Please enter both pickup and dropoff addresses.");
      return;
    }

    setLoadingQuote(true);
    try {
      const response = await fetch(
        `/api/directions?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`
      );
      const data = await response.json();

      if (data.error) {
        alert(data.error);
        return;
      }

      const miles = data.distance.value / 1609.34;
      const tripDuration = data.duration.text;
      const minutes = extractMinutes(tripDuration);

      const mileageCost = miles * rates.costPerMile;
      const timeCost = minutes * rates.costPerMinute;
      let totalCost = mileageCost + timeCost;

      if (totalCost < rates.minimumCharge) {
        totalCost = rates.minimumCharge;
      }

      setDistance(miles.toFixed(2));
      setDuration(tripDuration);
      setCost(totalCost.toFixed(2));
    } catch (err) {
      console.error("Error calculating trip:", err);
      alert("Trip calculation failed.");
    } finally {
      setLoadingQuote(false);
    }
  }

  async function saveTrip() {
    if (!name || !email || !phone) {
      alert("Please enter your name, email, and phone number.");
      return;
    }

    setSavingTrip(true);
    try {
      const res = await fetch("/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          start,
          end,
          distance: parseFloat(distance),
          duration,
          cost: parseFloat(cost),
        }),
      });

      const saved = await res.json();

      if (saved.error) {
        alert(saved.error);
        return;
      }

      window.location.href = `/schedule?tripId=${saved.id}`;
    } catch (err) {
      console.error("Save trip error:", err);
      alert("Unable to save trip.");
    } finally {
      setSavingTrip(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 py-12 px-4">
      <div className="max-w-xl mx-auto bg-zinc-900 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-xl">
        <div className="mb-6">
          <span className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
            Onyx Ride
          </span>
          <h1 className="text-2xl font-bold mt-1">Get an Instant Quote</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Private chauffeur service within 60 miles of Lincoln, CA.
          </p>
        </div>

        <div className="space-y-4">
          {/* START ADDRESS */}
          <div className="relative">
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Pickup Address
            </label>
            <input
              placeholder="Enter pickup location"
              value={start}
              onChange={handleStartChange}
              className="w-full rounded-lg bg-zinc-950 border border-zinc-700 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
            />
            {startSuggestions.length > 0 && (
              <ul className="absolute z-50 mt-1 w-full bg-zinc-900 border border-zinc-700 rounded-lg shadow-lg max-h-56 overflow-y-auto divide-y divide-zinc-800">
                {startSuggestions.map((s) => (
                  <li
                    key={s.place_id}
                    onClick={() => {
                      setStart(s.description);
                      setStartSuggestions([]);
                    }}
                    className="px-3.5 py-2.5 text-sm text-zinc-200 hover:bg-zinc-800 cursor-pointer"
                  >
                    {s.description}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* END ADDRESS */}
          <div className="relative">
            <label className="block text-xs font-medium text-zinc-400 mb-1">
              Dropoff Address
            </label>
            <input
              placeholder="Enter destination"
              value={end}
              onChange={handleEndChange}
              className="w-full rounded-lg bg-zinc-950 border border-zinc-700 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
            />
            {endSuggestions.length > 0 && (
              <ul className="absolute z-50 mt-1 w-full bg-zinc-900 border border-zinc-700 rounded-lg shadow-lg max-h-56 overflow-y-auto divide-y divide-zinc-800">
                {endSuggestions.map((s) => (
                  <li
                    key={s.place_id}
                    onClick={() => {
                      setEnd(s.description);
                      setEndSuggestions([]);
                    }}
                    className="px-3.5 py-2.5 text-sm text-zinc-200 hover:bg-zinc-800 cursor-pointer"
                  >
                    {s.description}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button
            onClick={calculateTrip}
            disabled={loadingQuote}
            className="w-full rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-semibold py-2.5 text-sm transition cursor-pointer"
          >
            {loadingQuote ? "Calculating Route..." : "Calculate Fare"}
          </button>
        </div>

        {distance && (
          <div className="mt-8 pt-6 border-t border-zinc-800 space-y-6">
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-zinc-400">Estimated Trip</p>
                <p className="text-sm font-medium mt-0.5">
                  {distance} miles &bull; {duration}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-zinc-400">Total Fare</p>
                <p className="text-2xl font-bold text-amber-400">${cost}</p>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-zinc-200">
                Passenger Details
              </h2>
              <input
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
              />
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
              />
              <input
                type="tel"
                placeholder="Mobile Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg bg-zinc-950 border border-zinc-700 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
              />
              <button
                onClick={saveTrip}
                disabled={savingTrip}
                className="w-full rounded-lg bg-white hover:bg-zinc-200 disabled:opacity-50 text-zinc-950 font-semibold py-2.5 text-sm transition cursor-pointer"
              >
                {savingTrip ? "Saving..." : "Continue to Select Date & Time"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
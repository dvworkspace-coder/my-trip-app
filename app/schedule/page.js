"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";

function formatLocalDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function ScheduleContent() {
  const searchParams = useSearchParams();
  const tripIdFromURL = searchParams.get("tripId");

  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState(null);

  const timeSlots = useMemo(() => {
    if (!selectedDate) return [];

    const [year, month, day] = selectedDate.split("-").map(Number);
    const slots = [];
    for (let hour = 9; hour <= 16; hour++) {
      slots.push(new Date(year, month - 1, day, hour, 0, 0, 0));
    }
    return slots;
  }, [selectedDate]);

  useEffect(() => {
    if (!tripIdFromURL) {
      setError("No trip ID provided in the URL.");
      setLoading(false);
      return;
    }

    async function load() {
      try {
        const res = await fetch(`/api/trips/${tripIdFromURL}`);
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || "Failed to load trip details.");
        } else {
          setTrip(data);
        }
      } catch (e) {
        setError("Could not connect to the server or API endpoint.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [tripIdFromURL]);

  async function saveAppointment() {
    if (!selectedSlot) {
      alert("Please select an appointment time.");
      return;
    }

    const start = new Date(selectedSlot);
    const end = new Date(start.getTime() + 60 * 60 * 1000);

    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tripId: parseInt(tripIdFromURL, 10),
        date: start.toISOString(),
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(`Booking failed: ${data.error || "Server error"}`);
      return;
    }

    alert("Appointment successfully booked!");
    window.location.href = `/confirmation?confirmCode=${data.confirmCode}`;
  }

  if (loading) return <p style={{ padding: 20 }}>Loading trip details...</p>;
  if (error) return <p style={{ padding: 20, color: "red" }}>Error: {error}</p>;
  if (!trip) return <p style={{ padding: 20 }}>Trip data not found.</p>;

  const today = new Date();
  const minDateStr = formatLocalDate(today);
  const maxDateObj = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
  const maxDateStr = formatLocalDate(maxDateObj);

  return (
    <div style={{ padding: 20, fontFamily: "sans-serif" }}>
      <h1>Schedule Appointment</h1>

      <div
        style={{
          background: "#f4f4f4",
          padding: "15px",
          borderRadius: "8px",
          marginBottom: "20px",
        }}
      >
        <h3>Trip Summary</h3>
        <p>
          <strong>Passenger:</strong> {trip.user?.name || trip.name || "Guest"}
        </p>
        <p>
          <strong>From:</strong> {trip.start}
        </p>
        <p>
          <strong>To:</strong> {trip.end}
        </p>
        <p>
          <strong>Distance:</strong> {trip.distance} miles
        </p>
        <p>
          <strong>Duration:</strong> {trip.duration}
        </p>
        <p style={{ fontSize: "1.2em", color: "green" }}>
          <strong>Total Cost: ${trip.cost}</strong>
        </p>
      </div>

      <h2>Select a Date</h2>

      <input
        type="date"
        value={selectedDate}
        min={minDateStr}
        max={maxDateStr}
        onChange={(e) => {
          setSelectedDate(e.target.value);
          setSelectedSlot(null);
        }}
        style={{ padding: "8px" }}
      />

      {selectedDate && (
        <>
          <h2>Select a Time Slot</h2>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
              width: "250px",
            }}
          >
            {timeSlots.map((slot) => {
              const iso = slot.toISOString();
              const text = slot.toLocaleString("en-US", { timeStyle: "short" });

              return (
                <button
                  key={iso}
                  onClick={() => setSelectedSlot(iso)}
                  style={{
                    padding: "10px",
                    background: selectedSlot === iso ? "#0070f3" : "lightgray",
                    color: selectedSlot === iso ? "white" : "black",
                    borderRadius: "5px",
                    border: "none",
                    cursor: "pointer",
                    fontWeight: "bold",
                  }}
                >
                  {text}
                </button>
              );
            })}
          </div>
        </>
      )}

      <br />

      <button
        onClick={saveAppointment}
        disabled={!selectedSlot}
        style={{
          padding: "12px",
          marginTop: "20px",
          background: selectedSlot ? "green" : "gray",
          color: "white",
          borderRadius: "5px",
          border: "none",
          cursor: selectedSlot ? "pointer" : "not-allowed",
          fontSize: "16px",
          width: "250px",
        }}
      >
        Confirm Appointment
      </button>
    </div>
  );
}

export default function SchedulePage() {
  return (
    <Suspense fallback={<p style={{ padding: 20 }}>Loading schedule...</p>}>
      <ScheduleContent />
    </Suspense>
  );
}
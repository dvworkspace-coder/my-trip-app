"use client";

import { useState } from "react";

export default function LookupPage() {
  const [confirmCode, setConfirmCode] = useState("");
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleLookup() {
    if (!confirmCode.trim()) {
      setError("Please enter a confirmation code.");
      return;
    }

    setLoading(true);
    setError(null);
    setAppointment(null);

    try {
      const res = await fetch(
        `/api/appointments/search?code=${encodeURIComponent(confirmCode.trim())}`
      );
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Search failed.");
      } else {
        setAppointment(data);
      }
    } catch (err) {
      console.error("Fetch failed:", err);
      setError("Network error. Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  const formatTime = (isoString) => {
    if (!isoString) return "";
    return new Date(isoString)
      .toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
      .replace(/[\u202F\u00A0]/g, " ");
  };

  const formatDate = (isoString) =>
    new Date(isoString).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });

  const trip = appointment?.trip;

  return (
    <div
      style={{
        padding: 20,
        maxWidth: 600,
        margin: "0 auto",
        fontFamily: "sans-serif",
      }}
    >
      <h1>Appointment Lookup</h1>
      <p>Enter your confirmation code to view your trip details.</p>

      <div style={{ display: "flex", gap: 10, marginBottom: 30, marginTop: 20 }}>
        <input
          type="text"
          value={confirmCode}
          onChange={(e) => setConfirmCode(e.target.value)}
          placeholder="Enter Confirmation Code"
          disabled={loading}
          style={{
            padding: "10px",
            flexGrow: 1,
            borderRadius: "5px",
            border: "1px solid #ccc",
          }}
        />
        <button
          onClick={handleLookup}
          disabled={loading || !confirmCode.trim()}
          style={{
            padding: "10px 20px",
            background: "#0070f3",
            color: "white",
            borderRadius: "5px",
            border: "none",
            cursor: "pointer",
          }}
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      {error && (
        <div
          style={{
            padding: "10px",
            background: "#f8d7da",
            color: "#721c24",
            border: "1px solid #f5c6cb",
            borderRadius: "5px",
            marginBottom: 20,
          }}
        >
          {error === "Confirmation code not found."
            ? "The code you entered is invalid."
            : `Error: ${error}`}
        </div>
      )}

      {appointment && trip && (
        <div
          style={{
            border: "1px solid #ddd",
            padding: "20px",
            borderRadius: "8px",
            background: "#f9f9f9",
          }}
        >
          <h2 style={{ color: "#28a745" }}>Booking Found!</h2>

          <p style={{ fontSize: "1.5em", fontWeight: "bold", margin: "15px 0" }}>
            {formatDate(appointment.date)} at {formatTime(appointment.startTime)}
          </p>

          <hr />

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
            <strong>Cost:</strong> ${trip.cost}
          </p>
        </div>
      )}
    </div>
  );
}
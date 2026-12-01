"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const confirmCode = searchParams.get("confirmCode");

  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!confirmCode) {
      setError("No Confirmation Code provided in the URL.");
      setLoading(false);
      return;
    }

    async function loadAppt() {
      try {
        const res = await fetch(
          `/api/appointments/search?code=${encodeURIComponent(confirmCode)}`
        );
        const data = await res.json();

        if (!res.ok) {
          setError(
            data.error || `Failed to fetch appointment (Status: ${res.status})`
          );
          setAppointment(null);
        } else {
          setAppointment(data);
        }
      } catch (err) {
        setError("Could not connect to the server or API endpoint.");
        console.error("Fetch failed:", err);
      } finally {
        setLoading(false);
      }
    }

    loadAppt();
  }, [confirmCode]);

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

  const formatDate = (isoString) => new Date(isoString).toLocaleDateString();

  if (loading) {
    return <p style={{ padding: 20 }}>Loading confirmation...</p>;
  }

  if (error) {
    return (
      <div style={{ padding: 20, color: "red" }}>
        <h1>Error</h1>
        <p>There was an issue loading your appointment: {error}</p>
        <button
          onClick={() => (window.location.href = "/lookup")}
          style={{
            marginTop: "10px",
            padding: "8px 15px",
            background: "#ccc",
            borderRadius: "5px",
            border: "none",
            cursor: "pointer",
          }}
        >
          Try Lookup
        </button>
      </div>
    );
  }

  if (!appointment || !appointment.trip) {
    return (
      <div style={{ padding: 20 }}>
        <h1>Appointment Details Missing</h1>
        <p>We could not find your appointment details.</p>
      </div>
    );
  }

  const date = formatDate(appointment.date);
  const start = formatTime(appointment.startTime);
  const end = formatTime(appointment.endTime);
  const trip = appointment.trip;
  const riderName = trip.user?.name || trip.name || "Guest";
  const riderEmail = trip.user?.email || trip.email || "N/A";
  const riderPhone = trip.user?.phone || trip.phone || "N/A";

  return (
    <div style={{ padding: 20, fontFamily: "sans-serif" }}>
      <h1 style={{ color: "#28a745" }}>Appointment Confirmed!</h1>

      <div
        style={{
          margin: "30px 0",
          border: "2px dashed #0070f3",
          padding: "20px",
          borderRadius: "8px",
          background: "#e3f2fd",
        }}
      >
        <p style={{ fontSize: "1.2em", fontWeight: "bold" }}>
          Your Confirmation Code:
        </p>
        <p
          style={{
            fontSize: "2.5em",
            fontWeight: "900",
            color: "#0070f3",
            letterSpacing: "2px",
          }}
        >
          {appointment.confirmCode}
        </p>
      </div>

      <h2>Your Ride Details</h2>

      <div
        style={{
          background: "#e8f5e9",
          border: "1px solid #c8e6c9",
          padding: "15px",
          borderRadius: "8px",
          marginBottom: "20px",
        }}
      >
        <p>
          <b>Name:</b> {riderName}
        </p>
        <p>
          <b>Email:</b> {riderEmail}
        </p>
        <p>
          <b>Phone:</b> {riderPhone}
        </p>
      </div>

      <hr style={{ margin: "20px 0" }} />

      <p>
        <b>Pickup:</b> {trip.start}
      </p>
      <p>
        <b>Dropoff:</b> {trip.end}
      </p>
      <p>
        <b>Distance:</b> {trip.distance} miles
      </p>
      <p>
        <b>Estimated Duration:</b> {trip.duration}
      </p>
      <p style={{ fontSize: "1.2em", fontWeight: "bold", color: "green" }}>
        <b>Total Cost:</b> ${trip.cost}
      </p>

      <hr style={{ margin: "20px 0" }} />

      <h2>Appointment Time</h2>
      <div
        style={{
          background: "#e3f2fd",
          border: "1px solid #bbdefb",
          padding: "15px",
          borderRadius: "8px",
        }}
      >
        <p>
          <b>Date:</b> {date}
        </p>
        <p style={{ fontSize: "1.3em" }}>
          <b>Time:</b> {start} - {end}
        </p>
      </div>

      <br />

      <button
        onClick={() => (window.location.href = "/")}
        style={{
          padding: "10px 20px",
          marginTop: "20px",
          background: "#0070f3",
          color: "white",
          borderRadius: "8px",
          border: "none",
          cursor: "pointer",
          fontSize: "16px",
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        }}
      >
        Done
      </button>
    </div>
  );
}

export default function ConfirmationPage() {
  return (
    <Suspense fallback={<p style={{ padding: 20 }}>Loading confirmation...</p>}>
      <ConfirmationContent />
    </Suspense>
  );
}
"use client";

import { useEffect, useState } from "react";

const tableHeaderStyle = {
  padding: "10px",
  border: "1px solid #ccc",
  textAlign: "left",
};

const tableCellStyle = {
  padding: "10px",
  border: "1px solid #eee",
};

const tableRowStyle = {
  borderBottom: "1px solid #ddd",
};

export default function AdminPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    async function fetchAppointments() {
      try {
        const res = await fetch("/api/appointments");
        const data = await res.json();

        if (!res.ok) {
          setError(data.error || "Failed to load appointment data.");
        } else {
          setAppointments(data);
        }
      } catch (err) {
        console.error("Fetch failed:", err);
        setError("Network error or server connection failed.");
      } finally {
        setLoading(false);
      }
    }

    fetchAppointments();
  }, []);

  const handleDelete = async (apptId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this appointment and the associated trip? This action cannot be undone."
      )
    ) {
      return;
    }

    setDeletingId(apptId);
    setError(null);

    try {
      const res = await fetch(`/api/appointments/${apptId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const errorText =
          res.headers.get("content-length") === "0"
            ? res.statusText
            : await res.text();
        setError(`Deletion failed: ${errorText}`);
      } else {
        setAppointments((prev) => prev.filter((appt) => appt.id !== apptId));
        alert(`Appointment ID ${apptId} successfully deleted.`);
      }
    } catch (err) {
      setError("Network error during deletion.");
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  const formatDateTime = (isoString) => {
    if (!isoString) return "N/A";
    const date = new Date(isoString);
    return (
      date.toLocaleDateString() +
      " @ " +
      date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
  };

  if (loading) return <div style={{ padding: 20 }}>Loading Admin Dashboard...</div>;
  if (error) return <div style={{ padding: 20, color: "red" }}>Error: {error}</div>;

  return (
    <div style={{ padding: 20, fontFamily: "sans-serif" }}>
      <h1>Admin Dashboard: All Appointments ({appointments.length})</h1>
      <p>
        Total Scheduled Appointments: <strong>{appointments.length}</strong>
      </p>

      {appointments.length === 0 && (
        <p style={{ marginTop: 20, color: "#555" }}>
          No appointments currently scheduled.
        </p>
      )}

      {appointments.length > 0 && (
        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 20 }}>
          <thead>
            <tr style={{ background: "#f0f0f0" }}>
              <th style={tableHeaderStyle}>Code</th>
              <th style={tableHeaderStyle}>Customer</th>
              <th style={tableHeaderStyle}>Pickup Time</th>
              <th style={tableHeaderStyle}>Route</th>
              <th style={tableHeaderStyle}>Cost</th>
              <th style={tableHeaderStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appt) => (
              <tr key={appt.id} style={tableRowStyle}>
                <td style={tableCellStyle}>
                  <strong>{appt.confirmCode}</strong>
                </td>
                <td style={tableCellStyle}>
                  <div>{appt.trip?.user?.name || "Unknown Rider"}</div>
                  {appt.trip?.user?.phone && (
                    <div style={{ fontSize: "0.85em", color: "#555" }}>
                      {appt.trip.user.phone}
                    </div>
                  )}
                </td>
                <td style={tableCellStyle}>{formatDateTime(appt.startTime)}</td>
                <td style={tableCellStyle}>
                  {appt.trip?.start} to {appt.trip?.end}
                </td>
                <td style={tableCellStyle}>${appt.trip?.cost}</td>
                <td style={tableCellStyle}>
                  <button
                    onClick={() => handleDelete(appt.id)}
                    disabled={deletingId === appt.id}
                    style={{
                      padding: "5px 10px",
                      background: "#dc3545",
                      color: "white",
                      border: "none",
                      borderRadius: "4px",
                      cursor: deletingId === appt.id ? "not-allowed" : "pointer",
                      opacity: deletingId === appt.id ? 0.6 : 1,
                    }}
                  >
                    {deletingId === appt.id ? "Deleting..." : "Delete"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
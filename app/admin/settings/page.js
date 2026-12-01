"use client";

import { useEffect, useState } from "react";

export default function AdminSettingsPage() {
  const [costPerMile, setCostPerMile] = useState("0");
  const [costPerMinute, setCostPerMinute] = useState("0");
  const [minimumCharge, setMinimumCharge] = useState("0");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/admin/settings");
      const data = await res.json();

      setCostPerMile(String(data.costPerMile));
      setCostPerMinute(String(data.costPerMinute));
      setMinimumCharge(String(data.minimumCharge));
      setLoaded(true);
    }
    load();
  }, []);

  async function saveSettings() {
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        costPerMile: parseFloat(costPerMile),
        costPerMinute: parseFloat(costPerMinute),
        minimumCharge: parseFloat(minimumCharge),
      }),
    });

    if (!res.ok) {
      alert("Failed to save settings");
      return;
    }

    await res.json();
    alert("Settings updated!");
  }

  if (!loaded) return <p>Loading settings...</p>;

  return (
    <div style={{ padding: 20, maxWidth: 400 }}>
      <h1>Admin Settings</h1>

      <label>Cost Per Mile ($)</label>
      <input
        type="number"
        value={costPerMile}
        onChange={(e) => setCostPerMile(e.target.value)}
      />

      <br /><br />

      <label>Cost Per Minute ($)</label>
      <input
        type="number"
        value={costPerMinute}
        onChange={(e) => setCostPerMinute(e.target.value)}
      />

      <br /><br />

      <label>Minimum Charge ($)</label>
      <input
        type="number"
        value={minimumCharge}
        onChange={(e) => setMinimumCharge(e.target.value)}
      />

      <br /><br />

      <button
        onClick={saveSettings}
        style={{
          padding: "10px",
          background: "blue",
          color: "white",
          borderRadius: "6px",
          border: "none",
          cursor: "pointer",
        }}
      >
        Save Settings
      </button>
    </div>
  );
}

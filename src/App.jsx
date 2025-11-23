// src/App.jsx
import React, { useState } from "react";

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;

function WeatherCard({ data }) {
  if (!data) return null;
  const { name, sys, main, weather, wind } = data;
  const icon = weather?.[0]?.icon;
  const desc = weather?.[0]?.description;
  return (
    <div style={{ padding: 20, borderRadius: 12, boxShadow: "0 6px 18px rgba(0,0,0,0.08)", maxWidth: 480, marginTop: 20 }}>
      <h2>{name}{sys?.country ? `, ${sys.country}` : ""}</h2>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        {icon && <img src={`https://openweathermap.org/img/wn/${icon}@2x.png`} alt={desc} />}
        <div>
          <div style={{ fontSize: 28, fontWeight: 600 }}>{Math.round(main?.temp)}°C</div>
          <div style={{ textTransform: "capitalize" }}>{desc}</div>
        </div>
      </div>
      <div style={{ marginTop: 10, fontSize: 14 }}>
        <div>Feels like: {Math.round(main?.feels_like)}°C</div>
        <div>Humidity: {main?.humidity}%</div>
        <div>Wind: {wind?.speed} m/s</div>
      </div>
    </div>
  );
}

export default function App() {
  const [query, setQuery] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function fetchByCityName(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;
    const res = await fetch(url);
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(txt || "Weather fetch failed");
    }
    return res.json();
  }

  async function handleSearch(e) {
    e?.preventDefault();
    if (!query) return;
    setErr(""); setLoading(true); setWeather(null);
    try {
      const data = await fetchByCityName(query);
      setWeather(data);
    } catch (error) {
      console.error(error);
      // OpenWeather returns JSON string for many errors; attempt to parse
      try {
        const obj = typeof error.message === "string" ? JSON.parse(error.message) : null;
        setErr(obj?.message || error.message || "Something went wrong");
      } catch {
        setErr(error.message || "Something went wrong");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: 24 }}>
      <h1>Weather App</h1>

      <form onSubmit={handleSearch} style={{ display: "flex", gap: 8, maxWidth: 640 }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter city (e.g., Bangalore)"
          style={{ flex: 1, padding: 10, borderRadius: 8, border: "1px solid #ddd" }}
        />
        <button type="submit" style={{ padding: "10px 14px", borderRadius: 8 }}>Search</button>
      </form>

      {loading && <div style={{ marginTop: 12 }}>Loading…</div>}
      {err && <div style={{ marginTop: 12, color: "crimson" }}>{err}</div>}
      {weather && <WeatherCard data={weather} />}

      <div style={{ marginTop: 18, color: "#666", fontSize: 13 }}>
        Data from OpenWeatherMap.
      </div>
    </div>
  );
}

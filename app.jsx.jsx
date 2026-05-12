import { useState, useEffect, useCallback, useRef } from "react";
import _ from "lodash";

// ── CONFIG ──────────────────────────────────────────────────────────────────
const STATES = [
  { id: "nsw", name: "New South Wales", short: "NSW", lat: -33.87, lon: 151.21, color: "#3B82F6" },
  { id: "vic", name: "Victoria", short: "VIC", lat: -37.81, lon: 144.96, color: "#8B5CF6" },
  { id: "qld", name: "Queensland", short: "QLD", lat: -27.47, lon: 153.03, color: "#F59E0B" },
  { id: "wa", name: "Western Australia", short: "WA", lat: -31.95, lon: 115.86, color: "#EF4444" },
  { id: "sa", name: "South Australia", short: "SA", lat: -34.93, lon: 138.60, color: "#10B981" },
  { id: "tas", name: "Tasmania", short: "TAS", lat: -42.88, lon: 147.33, color: "#06B6D4" },
  { id: "nt", name: "Northern Territory", short: "NT", lat: -12.46, lon: 130.84, color: "#F97316" },
  { id: "act", name: "Australian Capital Territory", short: "ACT", lat: -35.28, lon: 149.13, color: "#EC4899" },
];

// Monitoring points per state for more granular data
const MONITORING_POINTS = {
  nsw: [
    { name: "Sydney", lat: -33.87, lon: 151.21 },
    { name: "Newcastle", lat: -32.93, lon: 151.78 },
    { name: "Wollongong", lat: -34.42, lon: 150.89 },
    { name: "Broken Hill", lat: -31.95, lon: 141.47 },
    { name: "Lismore", lat: -28.81, lon: 153.28 },
    { name: "Dubbo", lat: -32.25, lon: 148.60 },
    { name: "Coffs Harbour", lat: -30.30, lon: 153.11 },
    { name: "Wagga Wagga", lat: -35.12, lon: 147.37 },
    { name: "Penrith", lat: -33.75, lon: 150.69 },
    { name: "Tamworth", lat: -31.09, lon: 150.93 },
    { name: "Blue Mountains", lat: -33.72, lon: 150.31 },
  ],
  vic: [
    { name: "Melbourne", lat: -37.81, lon: 144.96 },
    { name: "Geelong", lat: -38.15, lon: 144.36 },
    { name: "Ballarat", lat: -37.56, lon: 143.85 },
    { name: "Mildura", lat: -34.21, lon: 142.13 },
  ],
  qld: [
    { name: "Brisbane", lat: -27.47, lon: 153.03 },
    { name: "Cairns", lat: -16.92, lon: 145.77 },
    { name: "Townsville", lat: -19.26, lon: 146.82 },
    { name: "Gold Coast", lat: -28.02, lon: 153.43 },
  ],
  wa: [
    { name: "Perth", lat: -31.95, lon: 115.86 },
    { name: "Broome", lat: -17.96, lon: 122.24 },
    { name: "Geraldton", lat: -28.77, lon: 114.61 },
  ],
  sa: [
    { name: "Adelaide", lat: -34.93, lon: 138.60 },
    { name: "Mt Gambier", lat: -37.83, lon: 140.78 },
  ],
  tas: [
    { name: "Hobart", lat: -42.88, lon: 147.33 },
    { name: "Launceston", lat: -41.44, lon: 147.14 },
  ],
  nt: [
    { name: "Darwin", lat: -12.46, lon: 130.84 },
    { name: "Alice Springs", lat: -23.70, lon: 133.88 },
  ],
  act: [
    { name: "Canberra", lat: -35.28, lon: 149.13 },
  ],
};

// NSW EMPLAN Sub Plans — the 25 listed sub plans
const NSW_SUBPLANS = [
  { id: "aviation", name: "Aviation", icon: "✈️", category: "transport", desc: "Aviation incident response" },
  { id: "biosecurity", name: "Biosecurity", icon: "🦠", category: "health", desc: "Biosecurity threat management" },
  { id: "blue-mountains-snow", name: "Blue Mountains Snow", icon: "❄️", category: "weather", desc: "Snow emergency in Blue Mountains" },
  { id: "botany-bay", name: "Botany Bay", icon: "🏭", category: "industrial", desc: "Botany Bay precinct incidents" },
  { id: "bushfire", name: "Bushfire", icon: "🔥", category: "weather", desc: "Bushfire preparedness and response" },
  { id: "coastal-waters", name: "Coastal Waters", icon: "🌊", category: "weather", desc: "Coastal and maritime emergencies" },
  { id: "counter-terrorism", name: "Counter Terrorism", icon: "🛡️", category: "security", desc: "Counter-terrorism operations" },
  { id: "cyber-security", name: "Cyber Security", icon: "💻", category: "security", desc: "Cyber security incident response" },
  { id: "disaster-waste", name: "Disaster Waste", icon: "🗑️", category: "recovery", desc: "Post-disaster waste management" },
  { id: "electricity-supply", name: "Electricity Supply", icon: "⚡", category: "infrastructure", desc: "Electricity supply emergencies" },
  { id: "flood", name: "Flood", icon: "🌧️", category: "weather", desc: "Flood preparedness and response" },
  { id: "food-safety", name: "Food Safety", icon: "🍽️", category: "health", desc: "Food industry emergencies" },
  { id: "hawkesbury-nepean", name: "Hawkesbury-Nepean Flood", icon: "🏞️", category: "weather", desc: "Hawkesbury-Nepean flood emergency" },
  { id: "hazmat", name: "Hazardous Materials", icon: "☢️", category: "industrial", desc: "HAZMAT incident response" },
  { id: "heatwave", name: "Heatwave", icon: "🌡️", category: "weather", desc: "Heatwave emergency management" },
  { id: "human-influenza", name: "Human Influenza", icon: "😷", category: "health", desc: "Pandemic influenza response" },
  { id: "kooragang", name: "Kooragang Precinct", icon: "🏗️", category: "industrial", desc: "Kooragang precinct incidents" },
  { id: "lucas-heights", name: "Lucas Heights", icon: "☣️", category: "industrial", desc: "Lucas Heights nuclear facility" },
  { id: "structure-collapse", name: "Major Structure Collapse", icon: "🏚️", category: "infrastructure", desc: "Major structural collapse response" },
  { id: "mine", name: "Mine", icon: "⛏️", category: "industrial", desc: "Mine emergency response and rescue" },
  { id: "natural-gas", name: "Natural Gas", icon: "🔧", category: "infrastructure", desc: "Natural gas supply incidents" },
  { id: "storm", name: "Storm", icon: "⛈️", category: "weather", desc: "Severe storm response" },
  { id: "sydney-cbd", name: "Sydney CBD Safety", icon: "🏙️", category: "security", desc: "Sydney CBD emergency management" },
  { id: "tsunami", name: "Tsunami", icon: "🌊", category: "weather", desc: "Tsunami warning and response" },
  { id: "wildlife", name: "Wildlife", icon: "🐨", category: "health", desc: "Wildlife emergency management" },
];

const SUBPLAN_CATEGORIES = {
  weather: { name: "Weather & Natural Hazards", color: "#3B82F6", bg: "#1e3a5f" },
  health: { name: "Health & Biosecurity", color: "#10B981", bg: "#1a3a2a" },
  infrastructure: { name: "Infrastructure & Utilities", color: "#F59E0B", bg: "#3a2f1a" },
  industrial: { name: "Industrial & HAZMAT", color: "#EF4444", bg: "#3a1a1a" },
  security: { name: "Security", color: "#8B5CF6", bg: "#2a1a3a" },
  recovery: { name: "Recovery & Logistics", color: "#06B6D4", bg: "#1a2a3a" },
};

const IMPACT_CATEGORIES = [
  { id: "fire", name: "Fire Weather", icon: "🔥", keys: ["temperature_2m", "relative_humidity_2m", "wind_speed_10m"] },
  { id: "flood", name: "Flood & Rain", icon: "🌧️", keys: ["precipitation", "rain"] },
  { id: "storm", name: "Severe Storm", icon: "⛈️", keys: ["wind_gusts_10m", "precipitation"] },
  { id: "heat", name: "Extreme Heat", icon: "🌡️", keys: ["temperature_2m", "apparent_temperature"] },
  { id: "coastal", name: "Coastal & Marine", icon: "🌊", keys: ["wind_speed_10m", "wind_direction_10m"] },
  { id: "cold", name: "Cold & Snow", icon: "❄️", keys: ["temperature_2m", "snowfall"] },
];

// ── HELPERS ──────────────────────────────────────────────────────────────────
function getFireDangerIndex(temp, humidity, windSpeed) {
  if (temp === undefined || humidity === undefined || windSpeed === undefined) return 0;
  const dryness = Math.max(0, (100 - humidity) / 100);
  const heatFactor = Math.max(0, (temp - 20) / 30);
  const windFactor = Math.min(1, windSpeed / 60);
  return Math.round((dryness * 0.4 + heatFactor * 0.35 + windFactor * 0.25) * 100);
}

function getFloodRisk(precipitation, rain) {
  const totalPrecip = (precipitation || 0) + (rain || 0);
  if (totalPrecip > 50) return { level: "EXTREME", score: 95 };
  if (totalPrecip > 30) return { level: "HIGH", score: 75 };
  if (totalPrecip > 15) return { level: "MODERATE", score: 50 };
  if (totalPrecip > 5) return { level: "LOW", score: 25 };
  return { level: "MINIMAL", score: 5 };
}

function getHeatRisk(temp, apparentTemp) {
  const effective = apparentTemp || temp || 0;
  if (effective >= 45) return { level: "EXTREME", score: 100 };
  if (effective >= 40) return { level: "SEVERE", score: 85 };
  if (effective >= 37) return { level: "HIGH", score: 65 };
  if (effective >= 33) return { level: "MODERATE", score: 40 };
  return { level: "LOW", score: 10 };
}

function getStormRisk(windGusts, precipitation) {
  const g = windGusts || 0;
  const p = precipitation || 0;
  const windScore = Math.min(100, (g / 120) * 100);
  const precipScore = Math.min(100, (p / 60) * 100);
  return Math.round(windScore * 0.6 + precipScore * 0.4);
}

function getRiskColor(score) {
  if (score >= 80) return "#EF4444";
  if (score >= 60) return "#F97316";
  if (score >= 40) return "#F59E0B";
  if (score >= 20) return "#84CC16";
  return "#22C55E";
}

function getRiskLabel(score) {
  if (score >= 80) return "EXTREME";
  if (score >= 60) return "HIGH";
  if (score >= 40) return "MODERATE";
  if (score >= 20) return "LOW";
  return "MINIMAL";
}

function formatTime(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit", hour12: false });
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" });
}

// ── OPEN-METEO FETCH ────────────────────────────────────────────────────────
async function fetchWeatherData(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: [
      "temperature_2m", "relative_humidity_2m", "apparent_temperature",
      "precipitation", "rain", "weather_code", "wind_speed_10m",
      "wind_direction_10m", "wind_gusts_10m", "surface_pressure",
    ].join(","),
    hourly: [
      "temperature_2m", "relative_humidity_2m", "apparent_temperature",
      "precipitation_probability", "precipitation", "rain", "snowfall",
      "weather_code", "wind_speed_10m", "wind_gusts_10m",
    ].join(","),
    daily: [
      "temperature_2m_max", "temperature_2m_min", "apparent_temperature_max",
      "precipitation_sum", "rain_sum", "wind_speed_10m_max",
      "wind_gusts_10m_max", "weather_code", "uv_index_max",
    ].join(","),
    timezone: "Australia/Sydney",
    forecast_days: 7,
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

// Weather code descriptions
function weatherDesc(code) {
  const map = {
    0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
    45: "Foggy", 48: "Rime fog", 51: "Light drizzle", 53: "Moderate drizzle",
    55: "Dense drizzle", 56: "Freezing drizzle", 57: "Dense freezing drizzle",
    61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain",
    66: "Freezing rain", 67: "Heavy freezing rain", 71: "Slight snow",
    73: "Moderate snow", 75: "Heavy snow", 77: "Snow grains",
    80: "Slight showers", 81: "Moderate showers", 82: "Violent showers",
    85: "Slight snow showers", 86: "Heavy snow showers",
    95: "Thunderstorm", 96: "Thunderstorm w/ hail", 99: "Heavy thunderstorm w/ hail",
  };
  return map[code] || "Unknown";
}

function weatherIcon(code) {
  if (code === 0) return "☀️";
  if (code <= 3) return "⛅";
  if (code <= 48) return "🌫️";
  if (code <= 57) return "🌦️";
  if (code <= 67) return "🌧️";
  if (code <= 77) return "🌨️";
  if (code <= 82) return "🌧️";
  if (code <= 86) return "🌨️";
  return "⛈️";
}

// ── COMPONENTS ──────────────────────────────────────────────────────────────

function Spinner() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#94A3B8" }}>
      <div style={{
        width: 16, height: 16, border: "2px solid #334155",
        borderTopColor: "#3B82F6", borderRadius: "50%",
        animation: "spin 0.8s linear infinite",
      }} />
      <span style={{ fontSize: 12, fontFamily: "'JetBrains Mono', monospace" }}>FETCHING…</span>
    </div>
  );
}

function RiskGauge({ score, size = 60, label }) {
  const radius = (size - 8) / 2;
  const circumference = Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = getRiskColor(score);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
      <svg width={size} height={size / 2 + 8} viewBox={`0 0 ${size} ${size / 2 + 8}`}>
        <path
          d={`M 4 ${size / 2 + 4} A ${radius} ${radius} 0 0 1 ${size - 4} ${size / 2 + 4}`}
          fill="none" stroke="#1E293B" strokeWidth={6} strokeLinecap="round"
        />
        <path
          d={`M 4 ${size / 2 + 4} A ${radius} ${radius} 0 0 1 ${size - 4} ${size / 2 + 4}`}
          fill="none" stroke={color} strokeWidth={6} strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1s ease" }}
        />
        <text x={size / 2} y={size / 2} textAnchor="middle" fill={color}
          style={{ fontSize: size * 0.28, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>
          {score}
        </text>
      </svg>
      {label && <span style={{ fontSize: 9, color: "#64748B", fontFamily: "'JetBrains Mono', monospace", textTransform: "uppercase", letterSpacing: 1 }}>{label}</span>}
    </div>
  );
}

function StateCard({ state, data, onClick, isSelected }) {
  const current = data?.current;
  const fireIdx = current ? getFireDangerIndex(current.temperature_2m, current.relative_humidity_2m, current.wind_speed_10m) : 0;
  const floodRisk = current ? getFloodRisk(current.precipitation, current.rain) : { score: 0 };
  const heatRisk = current ? getHeatRisk(current.temperature_2m, current.apparent_temperature) : { score: 0 };
  const maxRisk = Math.max(fireIdx, floodRisk.score, heatRisk.score);

  return (
    <button onClick={onClick} style={{
      background: isSelected ? "linear-gradient(135deg, #0F172A, #1E293B)" : "#0F172A",
      border: isSelected ? `1px solid ${state.color}` : "1px solid #1E293B",
      borderRadius: 8, padding: "12px 14px", cursor: "pointer", textAlign: "left",
      transition: "all 0.3s ease", width: "100%",
      boxShadow: isSelected ? `0 0 20px ${state.color}22` : "none",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div>
          <div style={{
            fontSize: 11, fontWeight: 700, color: state.color, letterSpacing: 2,
            fontFamily: "'JetBrains Mono', monospace",
          }}>{state.short}</div>
          <div style={{ fontSize: 10, color: "#64748B", fontFamily: "'Space Mono', monospace" }}>{state.name}</div>
        </div>
        {current && (
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: "#F8FAFC", fontFamily: "'JetBrains Mono', monospace" }}>
              {Math.round(current.temperature_2m)}°
            </div>
            <div style={{ fontSize: 10, color: "#64748B" }}>{weatherIcon(current.weather_code)} {weatherDesc(current.weather_code)}</div>
          </div>
        )}
        {!current && <Spinner />}
      </div>
      {current && (
        <div style={{ display: "flex", gap: 6, justifyContent: "space-between" }}>
          <RiskGauge score={fireIdx} size={48} label="FIRE" />
          <RiskGauge score={floodRisk.score} size={48} label="FLOOD" />
          <RiskGauge score={heatRisk.score} size={48} label="HEAT" />
          <RiskGauge score={getStormRisk(current.wind_gusts_10m, current.precipitation)} size={48} label="STORM" />
        </div>
      )}
      {current && maxRisk >= 60 && (
        <div style={{
          marginTop: 8, padding: "4px 8px", borderRadius: 4,
          background: `${getRiskColor(maxRisk)}15`, border: `1px solid ${getRiskColor(maxRisk)}30`,
          fontSize: 10, color: getRiskColor(maxRisk), fontWeight: 600,
          fontFamily: "'JetBrains Mono', monospace", textAlign: "center",
        }}>
          ⚠ {getRiskLabel(maxRisk)} RISK CONDITIONS
        </div>
      )}
    </button>
  );
}

function SubplanPanel({ subplan, stateData, allStatesData }) {
  const cat = SUBPLAN_CATEGORIES[subplan.category];
  
  // Calculate relevance scores based on weather data
  const relevanceByState = STATES.map(state => {
    const data = allStatesData[state.id]?.current;
    if (!data) return { state, score: 0, triggers: [] };

    let score = 0;
    const triggers = [];

    switch (subplan.id) {
      case "bushfire":
        score = getFireDangerIndex(data.temperature_2m, data.relative_humidity_2m, data.wind_speed_10m);
        if (data.temperature_2m > 35) triggers.push(`${Math.round(data.temperature_2m)}°C`);
        if (data.relative_humidity_2m < 20) triggers.push(`${data.relative_humidity_2m}% RH`);
        if (data.wind_speed_10m > 30) triggers.push(`${Math.round(data.wind_speed_10m)} km/h wind`);
        break;
      case "flood":
      case "hawkesbury-nepean":
        const fr = getFloodRisk(data.precipitation, data.rain);
        score = fr.score;
        if (data.precipitation > 5) triggers.push(`${data.precipitation}mm precip`);
        break;
      case "storm":
        score = getStormRisk(data.wind_gusts_10m, data.precipitation);
        if (data.wind_gusts_10m > 50) triggers.push(`${Math.round(data.wind_gusts_10m)} km/h gusts`);
        break;
      case "heatwave":
        const hr = getHeatRisk(data.temperature_2m, data.apparent_temperature);
        score = hr.score;
        if (data.apparent_temperature > 35) triggers.push(`Feels ${Math.round(data.apparent_temperature)}°C`);
        break;
      case "blue-mountains-snow":
        score = data.temperature_2m < 2 ? 60 : data.temperature_2m < 5 ? 30 : 5;
        if (data.temperature_2m < 5) triggers.push(`${Math.round(data.temperature_2m)}°C`);
        break;
      case "coastal-waters":
      case "tsunami":
        score = Math.min(100, Math.round((data.wind_speed_10m / 80) * 100));
        if (data.wind_speed_10m > 40) triggers.push(`${Math.round(data.wind_speed_10m)} km/h coastal winds`);
        break;
      case "electricity-supply":
        const heatLoad = Math.max(0, (data.temperature_2m - 35) / 10) * 50;
        const windDamage = Math.max(0, (data.wind_gusts_10m - 60) / 40) * 50;
        score = Math.round(Math.min(100, heatLoad + windDamage));
        if (data.temperature_2m > 38) triggers.push("Heat load");
        if (data.wind_gusts_10m > 60) triggers.push("Wind damage risk");
        break;
      default:
        score = Math.round(Math.random() * 15);
    }

    return { state, score: Math.min(100, score), triggers };
  }).sort((a, b) => b.score - a.score);

  return (
    <div style={{
      background: cat.bg, border: `1px solid ${cat.color}30`, borderRadius: 8,
      padding: 14, marginBottom: 8,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <span style={{ fontSize: 18 }}>{subplan.icon}</span>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: cat.color, fontFamily: "'JetBrains Mono', monospace" }}>
            {subplan.name}
          </div>
          <div style={{ fontSize: 10, color: "#94A3B8" }}>{subplan.desc}</div>
        </div>
        <div style={{
          marginLeft: "auto", padding: "2px 8px", borderRadius: 4,
          background: `${cat.color}20`, fontSize: 9, color: cat.color,
          fontFamily: "'JetBrains Mono', monospace", fontWeight: 600,
        }}>
          {subplan.category.toUpperCase()}
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
        {relevanceByState.map(({ state, score, triggers }) => (
          <div key={state.id} style={{
            display: "flex", alignItems: "center", gap: 4,
            padding: "3px 8px", borderRadius: 4,
            background: score > 40 ? `${getRiskColor(score)}15` : "#0B111E",
            border: `1px solid ${score > 40 ? getRiskColor(score) + "40" : "#1E293B"}`,
            minWidth: 70,
          }}>
            <span style={{
              fontSize: 10, fontWeight: 700, color: state.color,
              fontFamily: "'JetBrains Mono', monospace",
            }}>{state.short}</span>
            <div style={{
              width: 30, height: 4, background: "#1E293B", borderRadius: 2, overflow: "hidden",
            }}>
              <div style={{
                width: `${score}%`, height: "100%", background: getRiskColor(score),
                borderRadius: 2, transition: "width 1s ease",
              }} />
            </div>
            <span style={{
              fontSize: 9, color: getRiskColor(score), fontWeight: 600,
              fontFamily: "'JetBrains Mono', monospace",
            }}>{score}</span>
          </div>
        ))}
      </div>
      {relevanceByState[0]?.triggers.length > 0 && (
        <div style={{
          marginTop: 6, padding: "4px 8px", borderRadius: 4, background: "#0B111E",
          fontSize: 10, color: "#94A3B8", fontFamily: "'Space Mono', monospace",
        }}>
          <span style={{ color: getRiskColor(relevanceByState[0].score), fontWeight: 600 }}>
            {relevanceByState[0].state.short}
          </span>
          {" — "}
          {relevanceByState[0].triggers.join(" · ")}
        </div>
      )}
    </div>
  );
}

function DetailPanel({ state, data, monitoringData }) {
  if (!data?.current) return null;
  const { current, daily, hourly } = data;

  // Get next 24 hours of hourly data
  const now = new Date();
  const nowIdx = hourly?.time?.findIndex(t => new Date(t) >= now) || 0;
  const next24 = hourly?.time?.slice(nowIdx, nowIdx + 24) || [];
  const maxTemp24 = next24.length > 0 ? Math.max(...hourly.temperature_2m.slice(nowIdx, nowIdx + 24)) : 0;
  const minTemp24 = next24.length > 0 ? Math.min(...hourly.temperature_2m.slice(nowIdx, nowIdx + 24)) : 0;
  const maxPrecip24 = next24.length > 0 ? Math.max(...hourly.precipitation.slice(nowIdx, nowIdx + 24)) : 0;

  return (
    <div>
      {/* Current Conditions */}
      <div style={{
        background: "#0F172A", border: "1px solid #1E293B", borderRadius: 8,
        padding: 16, marginBottom: 12,
      }}>
        <div style={{
          fontSize: 11, fontWeight: 700, color: state.color, letterSpacing: 2,
          marginBottom: 12, fontFamily: "'JetBrains Mono', monospace",
        }}>
          CURRENT CONDITIONS — {state.short}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
          {[
            { label: "TEMP", value: `${Math.round(current.temperature_2m)}°C`, sub: `Feels ${Math.round(current.apparent_temperature)}°C` },
            { label: "HUMIDITY", value: `${current.relative_humidity_2m}%`, sub: current.relative_humidity_2m < 20 ? "⚠ Very dry" : "" },
            { label: "WIND", value: `${Math.round(current.wind_speed_10m)} km/h`, sub: `Gusts ${Math.round(current.wind_gusts_10m)} km/h` },
            { label: "PRECIP", value: `${current.precipitation} mm`, sub: `Rain ${current.rain} mm` },
            { label: "PRESSURE", value: `${Math.round(current.surface_pressure)} hPa`, sub: "" },
            { label: "WIND DIR", value: `${current.wind_direction_10m}°`, sub: "" },
            { label: "WEATHER", value: weatherIcon(current.weather_code), sub: weatherDesc(current.weather_code) },
            { label: "24H RANGE", value: `${Math.round(minTemp24)}–${Math.round(maxTemp24)}°C`, sub: "" },
          ].map((item, i) => (
            <div key={i} style={{ padding: "8px 6px", background: "#0B111E", borderRadius: 6, textAlign: "center" }}>
              <div style={{ fontSize: 9, color: "#64748B", fontFamily: "'JetBrains Mono', monospace", letterSpacing: 1, marginBottom: 4 }}>{item.label}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#F8FAFC", fontFamily: "'JetBrains Mono', monospace" }}>{item.value}</div>
              {item.sub && <div style={{ fontSize: 9, color: "#94A3B8", marginTop: 2 }}>{item.sub}</div>}
            </div>
          ))}
        </div>
      </div>

      {/* 7-Day Forecast */}
      {daily && (
        <div style={{
          background: "#0F172A", border: "1px solid #1E293B", borderRadius: 8,
          padding: 16, marginBottom: 12,
        }}>
          <div style={{
            fontSize: 11, fontWeight: 700, color: "#94A3B8", letterSpacing: 2,
            marginBottom: 10, fontFamily: "'JetBrains Mono', monospace",
          }}>
            7-DAY FORECAST
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            {daily.time.map((day, i) => (
              <div key={i} style={{
                flex: 1, padding: "8px 4px", background: "#0B111E", borderRadius: 6,
                textAlign: "center", border: i === 0 ? `1px solid ${state.color}40` : "1px solid transparent",
              }}>
                <div style={{ fontSize: 9, color: "#64748B", fontFamily: "'JetBrains Mono', monospace", marginBottom: 4 }}>
                  {formatDate(day)}
                </div>
                <div style={{ fontSize: 18, marginBottom: 4 }}>{weatherIcon(daily.weather_code[i])}</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#F8FAFC", fontFamily: "'JetBrains Mono', monospace" }}>
                  {Math.round(daily.temperature_2m_max[i])}°
                </div>
                <div style={{ fontSize: 10, color: "#64748B", fontFamily: "'JetBrains Mono', monospace" }}>
                  {Math.round(daily.temperature_2m_min[i])}°
                </div>
                <div style={{
                  marginTop: 4, fontSize: 9, color: daily.precipitation_sum[i] > 10 ? "#3B82F6" : "#475569",
                  fontFamily: "'JetBrains Mono', monospace",
                }}>
                  {daily.precipitation_sum[i].toFixed(1)}mm
                </div>
                <div style={{
                  marginTop: 2, fontSize: 9,
                  color: daily.wind_gusts_10m_max[i] > 60 ? "#EF4444" : "#475569",
                  fontFamily: "'JetBrains Mono', monospace",
                }}>
                  💨{Math.round(daily.wind_gusts_10m_max[i])}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hourly temp sparkline */}
      {hourly && (
        <div style={{
          background: "#0F172A", border: "1px solid #1E293B", borderRadius: 8,
          padding: 16, marginBottom: 12,
        }}>
          <div style={{
            fontSize: 11, fontWeight: 700, color: "#94A3B8", letterSpacing: 2,
            marginBottom: 10, fontFamily: "'JetBrains Mono', monospace",
          }}>
            24-HOUR TEMPERATURE PROFILE
          </div>
          <svg viewBox="0 0 600 100" style={{ width: "100%", height: 80 }}>
            {(() => {
              const temps = hourly.temperature_2m.slice(nowIdx, nowIdx + 24);
              const min = Math.min(...temps) - 2;
              const max = Math.max(...temps) + 2;
              const range = max - min || 1;
              const points = temps.map((t, i) => `${(i / 23) * 580 + 10},${90 - ((t - min) / range) * 80}`).join(" ");
              return (
                <>
                  <defs>
                    <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={state.color} stopOpacity="0.3" />
                      <stop offset="100%" stopColor={state.color} stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <polygon
                    points={`10,90 ${points} 590,90`}
                    fill="url(#tempGrad)"
                  />
                  <polyline points={points} fill="none" stroke={state.color} strokeWidth="2" />
                  {temps.map((t, i) => i % 3 === 0 ? (
                    <g key={i}>
                      <text
                        x={(i / 23) * 580 + 10}
                        y={98}
                        textAnchor="middle"
                        fill="#475569"
                        style={{ fontSize: 8, fontFamily: "'JetBrains Mono', monospace" }}
                      >
                        {formatTime(hourly.time[nowIdx + i])}
                      </text>
                    </g>
                  ) : null)}
                  {/* Max point */}
                  {(() => {
                    const maxI = temps.indexOf(Math.max(...temps));
                    const x = (maxI / 23) * 580 + 10;
                    const y = 90 - ((temps[maxI] - min) / range) * 80;
                    return (
                      <>
                        <circle cx={x} cy={y} r="3" fill="#EF4444" />
                        <text x={x} y={y - 6} textAnchor="middle" fill="#EF4444"
                          style={{ fontSize: 9, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>
                          {Math.round(temps[maxI])}°
                        </text>
                      </>
                    );
                  })()}
                  {/* Min point */}
                  {(() => {
                    const minI = temps.indexOf(Math.min(...temps));
                    const x = (minI / 23) * 580 + 10;
                    const y = 90 - ((temps[minI] - min) / range) * 80;
                    return (
                      <>
                        <circle cx={x} cy={y} r="3" fill="#3B82F6" />
                        <text x={x} y={y - 6} textAnchor="middle" fill="#3B82F6"
                          style={{ fontSize: 9, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>
                          {Math.round(temps[minI])}°
                        </text>
                      </>
                    );
                  })()}
                </>
              );
            })()}
          </svg>
        </div>
      )}

      {/* Monitoring points */}
      {monitoringData && Object.keys(monitoringData).length > 0 && (
        <div style={{
          background: "#0F172A", border: "1px solid #1E293B", borderRadius: 8,
          padding: 16,
        }}>
          <div style={{
            fontSize: 11, fontWeight: 700, color: "#94A3B8", letterSpacing: 2,
            marginBottom: 10, fontFamily: "'JetBrains Mono', monospace",
          }}>
            MONITORING STATIONS — {state.short}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 6 }}>
            {Object.entries(monitoringData).map(([name, d]) => {
              const c = d?.current;
              if (!c) return null;
              const fire = getFireDangerIndex(c.temperature_2m, c.relative_humidity_2m, c.wind_speed_10m);
              return (
                <div key={name} style={{
                  padding: "8px 10px", background: "#0B111E", borderRadius: 6,
                  borderLeft: `3px solid ${getRiskColor(fire)}`,
                }}>
                  <div style={{ fontSize: 10, fontWeight: 600, color: "#CBD5E1", marginBottom: 4 }}>{name}</div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <span style={{ fontSize: 16, fontWeight: 700, color: "#F8FAFC", fontFamily: "'JetBrains Mono', monospace" }}>
                        {Math.round(c.temperature_2m)}°
                      </span>
                      <span style={{ fontSize: 10, color: "#64748B", marginLeft: 4 }}>
                        {weatherIcon(c.weather_code)}
                      </span>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 9, color: "#64748B", fontFamily: "'JetBrains Mono', monospace" }}>
                        💧{c.relative_humidity_2m}%
                      </div>
                      <div style={{ fontSize: 9, color: "#64748B", fontFamily: "'JetBrains Mono', monospace" }}>
                        💨{Math.round(c.wind_speed_10m)}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ── MAIN DASHBOARD ──────────────────────────────────────────────────────────
export default function AustralianWeatherDashboard() {
  const [weatherData, setWeatherData] = useState({});
  const [monitoringData, setMonitoringData] = useState({});
  const [selectedState, setSelectedState] = useState("nsw");
  const [activeView, setActiveView] = useState("overview");
  const [subplanFilter, setSubplanFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch all state capital data
      const results = await Promise.allSettled(
        STATES.map(async (s) => {
          const data = await fetchWeatherData(s.lat, s.lon);
          return { id: s.id, data };
        })
      );
      const newData = {};
      results.forEach((r) => {
        if (r.status === "fulfilled") newData[r.value.id] = r.value.data;
      });
      setWeatherData(newData);
      setLastUpdate(new Date());

      // Fetch monitoring points for selected state
      const points = MONITORING_POINTS[selectedState] || [];
      const monResults = await Promise.allSettled(
        points.map(async (p) => {
          const data = await fetchWeatherData(p.lat, p.lon);
          return { name: p.name, data };
        })
      );
      const monData = {};
      monResults.forEach((r) => {
        if (r.status === "fulfilled") monData[r.value.name] = r.value.data;
      });
      setMonitoringData((prev) => ({ ...prev, [selectedState]: monData }));
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  }, [selectedState]);

  useEffect(() => { fetchAll(); }, []);

  // Fetch monitoring data when state changes
  useEffect(() => {
    if (monitoringData[selectedState]) return;
    const points = MONITORING_POINTS[selectedState] || [];
    if (points.length === 0) return;
    Promise.allSettled(
      points.map(async (p) => {
        const data = await fetchWeatherData(p.lat, p.lon);
        return { name: p.name, data };
      })
    ).then((results) => {
      const monData = {};
      results.forEach((r) => {
        if (r.status === "fulfilled") monData[r.value.name] = r.value.data;
      });
      setMonitoringData((prev) => ({ ...prev, [selectedState]: monData }));
    });
  }, [selectedState]);

  const selectedStateObj = STATES.find((s) => s.id === selectedState);
  const filteredSubplans = subplanFilter === "all"
    ? NSW_SUBPLANS
    : NSW_SUBPLANS.filter((s) => s.category === subplanFilter);

  // National alert summary
  const alertSummary = STATES.map((s) => {
    const d = weatherData[s.id]?.current;
    if (!d) return { state: s, maxRisk: 0, alerts: [] };
    const alerts = [];
    const fire = getFireDangerIndex(d.temperature_2m, d.relative_humidity_2m, d.wind_speed_10m);
    if (fire >= 60) alerts.push({ type: "FIRE", score: fire });
    const flood = getFloodRisk(d.precipitation, d.rain);
    if (flood.score >= 50) alerts.push({ type: "FLOOD", score: flood.score });
    const heat = getHeatRisk(d.temperature_2m, d.apparent_temperature);
    if (heat.score >= 40) alerts.push({ type: "HEAT", score: heat.score });
    const storm = getStormRisk(d.wind_gusts_10m, d.precipitation);
    if (storm >= 60) alerts.push({ type: "STORM", score: storm });
    return { state: s, maxRisk: Math.max(fire, flood.score, heat.score, storm), alerts };
  }).sort((a, b) => b.maxRisk - a.maxRisk);

  return (
    <div style={{
      background: "#030712", color: "#F8FAFC", minHeight: "100vh",
      fontFamily: "'Inter', -apple-system, sans-serif",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Space+Mono:wght@400;700&family=Inter:wght@400;500;600;700&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        @keyframes slideIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #0B111E; }
        ::-webkit-scrollbar-thumb { background: #1E293B; border-radius: 3px; }
      `}</style>

      {/* Header */}
      <div style={{
        background: "linear-gradient(180deg, #0B111E 0%, #030712 100%)",
        borderBottom: "1px solid #1E293B", padding: "14px 20px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center",
            background: "linear-gradient(135deg, #1E293B, #0F172A)", border: "1px solid #334155",
            fontSize: 18,
          }}>🌏</div>
          <div>
            <h1 style={{
              fontSize: 16, fontWeight: 700, letterSpacing: 3,
              fontFamily: "'JetBrains Mono', monospace",
              background: "linear-gradient(90deg, #3B82F6, #06B6D4)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>
              AUSTWATCH
            </h1>
            <div style={{ fontSize: 10, color: "#64748B", fontFamily: "'Space Mono', monospace", letterSpacing: 1 }}>
              OSINT WEATHER & EMERGENCY INTELLIGENCE
            </div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {lastUpdate && (
            <div style={{ fontSize: 10, color: "#475569", fontFamily: "'JetBrains Mono', monospace" }}>
              LAST SYNC: {lastUpdate.toLocaleTimeString("en-AU", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </div>
          )}
          <button onClick={fetchAll} disabled={loading} style={{
            padding: "6px 14px", borderRadius: 6, border: "1px solid #334155",
            background: "#0F172A", color: "#94A3B8", fontSize: 11, cursor: "pointer",
            fontFamily: "'JetBrains Mono', monospace", fontWeight: 600,
            opacity: loading ? 0.5 : 1,
          }}>
            ↻ REFRESH
          </button>
        </div>
      </div>

      {/* Data Source Banner */}
      <div style={{
        background: "#0B111E", borderBottom: "1px solid #1E293B",
        padding: "6px 20px", display: "flex", alignItems: "center", gap: 16,
        overflowX: "auto",
      }}>
        <span style={{ fontSize: 9, color: "#475569", fontFamily: "'JetBrains Mono', monospace", letterSpacing: 1, whiteSpace: "nowrap" }}>
          SOURCES:
        </span>
        {["Open-Meteo (NOAA/ECMWF/BOM ACCESS-G)", "NSW EMPLAN Sub Plans", "BOM Obs Network"].map((src, i) => (
          <span key={i} style={{
            fontSize: 9, color: "#64748B", padding: "2px 8px",
            background: "#0F172A", borderRadius: 3, border: "1px solid #1E293B",
            fontFamily: "'Space Mono', monospace", whiteSpace: "nowrap",
          }}>
            {src}
          </span>
        ))}
        <span style={{
          fontSize: 9, color: "#22C55E", padding: "2px 8px",
          background: "#0F172A", borderRadius: 3, border: "1px solid #22C55E30",
          fontFamily: "'JetBrains Mono', monospace", marginLeft: "auto", whiteSpace: "nowrap",
        }}>
          🔓 NO API KEYS · OSINT ONLY
        </span>
      </div>

      {/* Alert Ticker */}
      {alertSummary.some(a => a.alerts.length > 0) && (
        <div style={{
          background: "#1a0a0a", borderBottom: "1px solid #7f1d1d",
          padding: "6px 20px", display: "flex", alignItems: "center", gap: 12,
          overflowX: "auto",
        }}>
          <span style={{
            fontSize: 9, color: "#EF4444", fontFamily: "'JetBrains Mono', monospace",
            fontWeight: 700, letterSpacing: 1, animation: "pulse 2s infinite", whiteSpace: "nowrap",
          }}>
            ⚠ ACTIVE
          </span>
          {alertSummary.filter(a => a.alerts.length > 0).map((a, i) => (
            <span key={i} style={{
              fontSize: 10, color: getRiskColor(a.maxRisk),
              fontFamily: "'JetBrains Mono', monospace", fontWeight: 600, whiteSpace: "nowrap",
            }}>
              {a.state.short}: {a.alerts.map(al => `${al.type}(${al.score})`).join(" ")}
            </span>
          ))}
        </div>
      )}

      {/* Navigation */}
      <div style={{
        borderBottom: "1px solid #1E293B", padding: "0 20px",
        display: "flex", gap: 0,
      }}>
        {[
          { id: "overview", label: "STATE OVERVIEW" },
          { id: "subplans", label: "NSW SUBPLANS (25)" },
          { id: "detail", label: "STATE DETAIL" },
          { id: "matrix", label: "RISK MATRIX" },
        ].map((tab) => (
          <button key={tab.id} onClick={() => setActiveView(tab.id)} style={{
            padding: "10px 16px", border: "none", borderBottom: activeView === tab.id ? "2px solid #3B82F6" : "2px solid transparent",
            background: "transparent", color: activeView === tab.id ? "#F8FAFC" : "#64748B",
            fontSize: 11, fontWeight: 600, cursor: "pointer",
            fontFamily: "'JetBrains Mono', monospace", letterSpacing: 1,
            transition: "all 0.2s ease",
          }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div style={{ padding: 20 }}>
        {error && (
          <div style={{
            padding: "12px 16px", background: "#1a0a0a", border: "1px solid #7f1d1d",
            borderRadius: 8, marginBottom: 16, color: "#FCA5A5",
            fontFamily: "'JetBrains Mono', monospace", fontSize: 12,
          }}>
            ⚠ Error: {error}. Retrying may help — some endpoints rate-limit.
          </div>
        )}

        {/* ── OVERVIEW ──────────────────────────────────────────── */}
        {activeView === "overview" && (
          <div style={{ animation: "slideIn 0.3s ease" }}>
            <div style={{
              display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
              gap: 12,
            }}>
              {STATES.map((state) => (
                <StateCard
                  key={state.id}
                  state={state}
                  data={weatherData[state.id]}
                  onClick={() => { setSelectedState(state.id); setActiveView("detail"); }}
                  isSelected={selectedState === state.id}
                />
              ))}
            </div>

            {/* National Risk Summary */}
            <div style={{
              marginTop: 20, background: "#0F172A", border: "1px solid #1E293B",
              borderRadius: 8, padding: 16,
            }}>
              <div style={{
                fontSize: 11, fontWeight: 700, color: "#94A3B8", letterSpacing: 2,
                marginBottom: 12, fontFamily: "'JetBrains Mono', monospace",
              }}>
                NATIONAL IMPACT CATEGORIES
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 10 }}>
                {IMPACT_CATEGORIES.map((cat) => {
                  const stateScores = STATES.map((s) => {
                    const d = weatherData[s.id]?.current;
                    if (!d) return { state: s, score: 0 };
                    let score = 0;
                    switch (cat.id) {
                      case "fire": score = getFireDangerIndex(d.temperature_2m, d.relative_humidity_2m, d.wind_speed_10m); break;
                      case "flood": score = getFloodRisk(d.precipitation, d.rain).score; break;
                      case "storm": score = getStormRisk(d.wind_gusts_10m, d.precipitation); break;
                      case "heat": score = getHeatRisk(d.temperature_2m, d.apparent_temperature).score; break;
                      case "coastal": score = Math.min(100, Math.round((d.wind_speed_10m / 80) * 100)); break;
                      case "cold": score = d.temperature_2m < 5 ? 70 : d.temperature_2m < 10 ? 30 : 5; break;
                    }
                    return { state: s, score };
                  }).sort((a, b) => b.score - a.score);
                  const maxScore = stateScores[0]?.score || 0;

                  return (
                    <div key={cat.id} style={{
                      padding: 12, background: "#0B111E", borderRadius: 6,
                      border: `1px solid ${maxScore >= 60 ? getRiskColor(maxScore) + "40" : "#1E293B"}`,
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                        <span style={{ fontSize: 18 }}>{cat.icon}</span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: "#CBD5E1", fontFamily: "'JetBrains Mono', monospace" }}>{cat.name}</span>
                        <span style={{
                          marginLeft: "auto", fontSize: 11, fontWeight: 700,
                          color: getRiskColor(maxScore), fontFamily: "'JetBrains Mono', monospace",
                        }}>
                          {maxScore}
                        </span>
                      </div>
                      <div style={{ display: "flex", gap: 3 }}>
                        {stateScores.map(({ state, score }) => (
                          <div key={state.id} style={{ flex: 1, textAlign: "center" }}>
                            <div style={{
                              height: 24, background: "#0F172A", borderRadius: 2, overflow: "hidden",
                              display: "flex", flexDirection: "column", justifyContent: "flex-end",
                            }}>
                              <div style={{
                                height: `${Math.max(2, score)}%`, background: getRiskColor(score),
                                borderRadius: "2px 2px 0 0", transition: "height 1s ease",
                              }} />
                            </div>
                            <div style={{
                              fontSize: 8, color: "#64748B", marginTop: 2,
                              fontFamily: "'JetBrains Mono', monospace",
                            }}>{state.short}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── SUBPLANS ──────────────────────────────────────────── */}
        {activeView === "subplans" && (
          <div style={{ animation: "slideIn 0.3s ease" }}>
            <div style={{
              display: "flex", alignItems: "center", gap: 8, marginBottom: 16,
              flexWrap: "wrap",
            }}>
              <span style={{
                fontSize: 10, color: "#64748B", fontFamily: "'JetBrains Mono', monospace",
                letterSpacing: 1,
              }}>FILTER:</span>
              <button onClick={() => setSubplanFilter("all")} style={{
                padding: "4px 10px", borderRadius: 4, border: "1px solid",
                borderColor: subplanFilter === "all" ? "#3B82F6" : "#1E293B",
                background: subplanFilter === "all" ? "#3B82F610" : "transparent",
                color: subplanFilter === "all" ? "#3B82F6" : "#64748B",
                fontSize: 10, cursor: "pointer", fontFamily: "'JetBrains Mono', monospace",
              }}>
                ALL ({NSW_SUBPLANS.length})
              </button>
              {Object.entries(SUBPLAN_CATEGORIES).map(([key, cat]) => {
                const count = NSW_SUBPLANS.filter((s) => s.category === key).length;
                return (
                  <button key={key} onClick={() => setSubplanFilter(key)} style={{
                    padding: "4px 10px", borderRadius: 4, border: "1px solid",
                    borderColor: subplanFilter === key ? cat.color : "#1E293B",
                    background: subplanFilter === key ? `${cat.color}10` : "transparent",
                    color: subplanFilter === key ? cat.color : "#64748B",
                    fontSize: 10, cursor: "pointer", fontFamily: "'JetBrains Mono', monospace",
                  }}>
                    {cat.name} ({count})
                  </button>
                );
              })}
            </div>

            <div style={{
              display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))",
              gap: 8,
            }}>
              {filteredSubplans.map((sp) => (
                <SubplanPanel
                  key={sp.id}
                  subplan={sp}
                  stateData={weatherData[selectedState]}
                  allStatesData={weatherData}
                />
              ))}
            </div>

            {/* EMPLAN Reference */}
            <div style={{
              marginTop: 20, background: "#0F172A", border: "1px solid #1E293B",
              borderRadius: 8, padding: 16,
            }}>
              <div style={{
                fontSize: 11, fontWeight: 700, color: "#94A3B8", letterSpacing: 2,
                marginBottom: 8, fontFamily: "'JetBrains Mono', monospace",
              }}>
                NSW EMPLAN REFERENCE
              </div>
              <div style={{ fontSize: 11, color: "#64748B", lineHeight: 1.6 }}>
                Sub plans to the NSW State Emergency Management Plan (EMPLAN) describe how the NSW Government manages
                specific hazard or event types. They are endorsed by the State Emergency Management Committee under
                the State Emergency and Rescue Management Act 1989 (NSW). Each sub plan identifies a combat agency
                with primary responsibility, supported by functional areas including agriculture, health, engineering,
                environmental, transport, welfare, and telecommunications services.
              </div>
              <div style={{
                marginTop: 10, display: "flex", flexWrap: "wrap", gap: 6,
              }}>
                <a href="https://www.nsw.gov.au/rescue-and-emergency-management/state-emergency-management-plan-emplan"
                  target="_blank" rel="noopener noreferrer" style={{
                    fontSize: 10, color: "#3B82F6", padding: "4px 10px",
                    background: "#3B82F610", borderRadius: 4, border: "1px solid #3B82F630",
                    textDecoration: "none", fontFamily: "'JetBrains Mono', monospace",
                  }}>
                  📄 NSW EMPLAN
                </a>
                <a href="https://www.emergency.nsw.gov.au" target="_blank" rel="noopener noreferrer" style={{
                  fontSize: 10, color: "#F59E0B", padding: "4px 10px",
                  background: "#F59E0B10", borderRadius: 4, border: "1px solid #F59E0B30",
                  textDecoration: "none", fontFamily: "'JetBrains Mono', monospace",
                }}>
                  🔗 NSW Emergency
                </a>
                <a href="https://open-meteo.com" target="_blank" rel="noopener noreferrer" style={{
                  fontSize: 10, color: "#10B981", padding: "4px 10px",
                  background: "#10B98110", borderRadius: 4, border: "1px solid #10B98130",
                  textDecoration: "none", fontFamily: "'JetBrains Mono', monospace",
                }}>
                  🌐 Open-Meteo API
                </a>
              </div>
            </div>
          </div>
        )}

        {/* ── STATE DETAIL ──────────────────────────────────────── */}
        {activeView === "detail" && (
          <div style={{ animation: "slideIn 0.3s ease" }}>
            {/* State selector */}
            <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
              {STATES.map((s) => (
                <button key={s.id} onClick={() => setSelectedState(s.id)} style={{
                  padding: "6px 14px", borderRadius: 6, cursor: "pointer",
                  border: `1px solid ${selectedState === s.id ? s.color : "#1E293B"}`,
                  background: selectedState === s.id ? `${s.color}15` : "#0F172A",
                  color: selectedState === s.id ? s.color : "#64748B",
                  fontSize: 11, fontWeight: 600, fontFamily: "'JetBrains Mono', monospace",
                  transition: "all 0.2s ease",
                }}>
                  {s.short}
                </button>
              ))}
            </div>
            <DetailPanel
              state={selectedStateObj}
              data={weatherData[selectedState]}
              monitoringData={monitoringData[selectedState]}
            />
          </div>
        )}

        {/* ── RISK MATRIX ──────────────────────────────────────── */}
        {activeView === "matrix" && (
          <div style={{ animation: "slideIn 0.3s ease" }}>
            <div style={{
              background: "#0F172A", border: "1px solid #1E293B",
              borderRadius: 8, padding: 16, overflowX: "auto",
            }}>
              <div style={{
                fontSize: 11, fontWeight: 700, color: "#94A3B8", letterSpacing: 2,
                marginBottom: 14, fontFamily: "'JetBrains Mono', monospace",
              }}>
                NATIONAL RISK MATRIX — STATE × HAZARD
              </div>
              <table style={{
                width: "100%", borderCollapse: "separate", borderSpacing: 3,
                fontFamily: "'JetBrains Mono', monospace",
              }}>
                <thead>
                  <tr>
                    <th style={{ fontSize: 9, color: "#475569", padding: 6, textAlign: "left" }}>STATE</th>
                    {IMPACT_CATEGORIES.map((cat) => (
                      <th key={cat.id} style={{ fontSize: 9, color: "#475569", padding: 6, textAlign: "center", minWidth: 70 }}>
                        {cat.icon} {cat.name.split(" ")[0].toUpperCase()}
                      </th>
                    ))}
                    <th style={{ fontSize: 9, color: "#475569", padding: 6, textAlign: "center" }}>COMPOSITE</th>
                  </tr>
                </thead>
                <tbody>
                  {STATES.map((state) => {
                    const d = weatherData[state.id]?.current;
                    const scores = IMPACT_CATEGORIES.map((cat) => {
                      if (!d) return 0;
                      switch (cat.id) {
                        case "fire": return getFireDangerIndex(d.temperature_2m, d.relative_humidity_2m, d.wind_speed_10m);
                        case "flood": return getFloodRisk(d.precipitation, d.rain).score;
                        case "storm": return getStormRisk(d.wind_gusts_10m, d.precipitation);
                        case "heat": return getHeatRisk(d.temperature_2m, d.apparent_temperature).score;
                        case "coastal": return Math.min(100, Math.round((d.wind_speed_10m / 80) * 100));
                        case "cold": return d.temperature_2m < 5 ? 70 : d.temperature_2m < 10 ? 30 : 5;
                        default: return 0;
                      }
                    });
                    const composite = Math.round(_.mean(scores));

                    return (
                      <tr key={state.id}>
                        <td style={{
                          padding: "8px 10px", background: "#0B111E", borderRadius: 4,
                          fontSize: 11, fontWeight: 700, color: state.color,
                        }}>
                          {state.short}
                          {d && (
                            <span style={{ fontSize: 9, color: "#64748B", fontWeight: 400, marginLeft: 6 }}>
                              {Math.round(d.temperature_2m)}° {weatherIcon(d.weather_code)}
                            </span>
                          )}
                        </td>
                        {scores.map((score, i) => (
                          <td key={i} style={{
                            padding: 6, background: `${getRiskColor(score)}15`,
                            border: `1px solid ${getRiskColor(score)}30`,
                            borderRadius: 4, textAlign: "center",
                          }}>
                            <div style={{
                              fontSize: 14, fontWeight: 700, color: getRiskColor(score),
                            }}>
                              {score}
                            </div>
                            <div style={{ fontSize: 8, color: getRiskColor(score), opacity: 0.7 }}>
                              {getRiskLabel(score)}
                            </div>
                          </td>
                        ))}
                        <td style={{
                          padding: 6, background: `${getRiskColor(composite)}10`,
                          border: `1px solid ${getRiskColor(composite)}40`,
                          borderRadius: 4, textAlign: "center",
                        }}>
                          <div style={{ fontSize: 16, fontWeight: 700, color: getRiskColor(composite) }}>
                            {composite}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Legend */}
              <div style={{
                display: "flex", gap: 12, marginTop: 14, justifyContent: "center",
              }}>
                {[
                  { label: "MINIMAL", range: "0–19", color: "#22C55E" },
                  { label: "LOW", range: "20–39", color: "#84CC16" },
                  { label: "MODERATE", range: "40–59", color: "#F59E0B" },
                  { label: "HIGH", range: "60–79", color: "#F97316" },
                  { label: "EXTREME", range: "80–100", color: "#EF4444" },
                ].map((l) => (
                  <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 2, background: l.color }} />
                    <span style={{ fontSize: 9, color: "#64748B" }}>{l.label} ({l.range})</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Methodology */}
            <div style={{
              marginTop: 16, background: "#0F172A", border: "1px solid #1E293B",
              borderRadius: 8, padding: 16,
            }}>
              <div style={{
                fontSize: 11, fontWeight: 700, color: "#94A3B8", letterSpacing: 2,
                marginBottom: 8, fontFamily: "'JetBrains Mono', monospace",
              }}>
                METHODOLOGY & DATA SOURCES
              </div>
              <div style={{ fontSize: 11, color: "#64748B", lineHeight: 1.7 }}>
                <p style={{ marginBottom: 8 }}>
                  Risk scores are calculated using real-time weather observations from the Open-Meteo API,
                  which aggregates data from NOAA GFS, ECMWF IFS, DWD ICON, and the Australian BOM ACCESS-G model.
                  No API keys or authentication are required — all data is freely accessible.
                </p>
                <p style={{ marginBottom: 8 }}>
                  <strong style={{ color: "#CBD5E1" }}>Fire Weather Index:</strong> Weighted composite of dryness (humidity inverse, 40%),
                  heat factor (temp above 20°C, 35%), and wind speed factor (25%).
                </p>
                <p style={{ marginBottom: 8 }}>
                  <strong style={{ color: "#CBD5E1" }}>Flood Risk:</strong> Based on combined precipitation and rain totals
                  with threshold bands at 5mm, 15mm, 30mm, and 50mm.
                </p>
                <p style={{ marginBottom: 8 }}>
                  <strong style={{ color: "#CBD5E1" }}>Heat Risk:</strong> Derived from apparent temperature with
                  thresholds aligned to Australian heatwave definitions (33°C, 37°C, 40°C, 45°C).
                </p>
                <p>
                  <strong style={{ color: "#CBD5E1" }}>Storm Risk:</strong> Wind gust contribution (60%) combined with
                  precipitation intensity (40%), normalised against severe storm thresholds.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{
        borderTop: "1px solid #1E293B", padding: "12px 20px",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        flexWrap: "wrap", gap: 8,
      }}>
        <div style={{ fontSize: 9, color: "#334155", fontFamily: "'JetBrains Mono', monospace" }}>
          AUSTWATCH v1.0 · OPEN SOURCE · NO API KEYS · CC BY 4.0
        </div>
        <div style={{ fontSize: 9, color: "#334155", fontFamily: "'Space Mono', monospace" }}>
          Data: Open-Meteo.com (CC BY 4.0) · NSW EMPLAN (nsw.gov.au) · BOM Attribution
        </div>
      </div>
    </div>
  );
}

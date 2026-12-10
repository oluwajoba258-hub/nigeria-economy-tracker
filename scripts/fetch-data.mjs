import { writeFileSync } from "node:fs";

const INDICATORS = {
  inflation: "FP.CPI.TOTL.ZG",
  gdpGrowth: "NY.GDP.MKTP.KD.ZG",
  unemployment: "SL.UEM.TOTL.ZS",
  officialFx: "PA.NUS.FCRF",
  reserves: "FI.RES.TOTL.CD",
  population: "SP.POP.TOTL",
  gdp: "NY.GDP.MKTP.CD",
  currentAccount: "BN.CAB.XOKA.GD.ZS",
};

async function fetchIndicator(id) {
  const url = `https://api.worldbank.org/v2/country/NGA/indicator/${id}?format=json&per_page=100&date=2010:2026`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${id}: HTTP ${res.status}`);
  const [meta, rows] = await res.json();
  const series = (rows || [])
    .filter((r) => r.value !== null)
    .map((r) => [Number(r.date), r.value])
    .sort((a, b) => a[0] - b[0]);
  return { series, lastupdated: meta?.lastupdated ? String(meta.lastupdated).slice(0, 10) : "" };
}

const indicatorData = {};
for (const [key, id] of Object.entries(INDICATORS)) {
  indicatorData[key] = { id, ...(await fetchIndicator(id)) };
  const last = indicatorData[key].series.at(-1);
  console.log(key, "->", last);
}

let fxLive = null;
try {
  const res = await fetch("https://open.er-api.com/v6/latest/USD");
  const json = await res.json();
  if (json.result === "success" && json.rates?.NGN) {
    fxLive = {
      rate: json.rates.NGN,
      updatedUtc: json.time_last_update_utc,
    };
    console.log("fxLive ->", fxLive);
  }
} catch (e) {
  console.warn("fxLive failed:", e.message);
}

const snapshot = {
  fetchedAt: new Date().toISOString(),
  source: "World Bank Open Data",
  indicators: indicatorData,
  fxLive,
};

writeFileSync(
  new URL("../snapshot.js", import.meta.url),
  `window.SNAPSHOT = ${JSON.stringify(snapshot)};\n`
);
console.log("wrote snapshot.js");

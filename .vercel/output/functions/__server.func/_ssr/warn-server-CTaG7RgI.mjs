import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { t as authMiddleware } from "./middleware-nEwqix8i.mjs";
import { wr as lookupZip } from "./budget-BlvxvT4g.mjs";
import { n as openMeteoUrl, t as fetchJson } from "./weather-refresh-Dv9tBHc0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/warn-server-CTaG7RgI.js
var WARN_UA = "FieldView (jdp1133.grok.me, jpemailforwebsites@gmail.com)";
var FORECAST_MS = 18e5;
var ALERT_MS = 6e5;
var forecastCache = /* @__PURE__ */ new Map();
var alertCache = /* @__PURE__ */ new Map();
function num(value) {
	if (typeof value === "number" && Number.isFinite(value)) return value;
	if (typeof value === "string" && value.trim() !== "") {
		const n = Number(value);
		return Number.isFinite(n) ? n : null;
	}
	return null;
}
function hourStamp(raw) {
	const text = raw.slice(0, 16);
	return text.length >= 13 ? `${text.slice(0, 13)}:00` : text;
}
function parseForecast(raw) {
	const body = raw && typeof raw === "object" ? raw : {};
	const hourly = body.hourly ?? {};
	const times = Array.isArray(hourly.time) ? hourly.time : [];
	const temps = Array.isArray(hourly.temperature_2m) ? hourly.temperature_2m : [];
	const gusts = Array.isArray(hourly.wind_gusts_10m) ? hourly.wind_gusts_10m : [];
	const pops = Array.isArray(hourly.precipitation_probability) ? hourly.precipitation_probability : [];
	const pins = Array.isArray(hourly.precipitation) ? hourly.precipitation : [];
	const hours = [];
	times.forEach((time, index) => {
		if (typeof time !== "string") return;
		hours.push({
			t: hourStamp(time),
			f: num(temps[index]),
			gust: num(gusts[index]),
			pop: num(pops[index]),
			pin: num(pins[index])
		});
	});
	const daily = body.daily ?? {};
	const dates = Array.isArray(daily.time) ? daily.time : [];
	const maxF = Array.isArray(daily.temperature_2m_max) ? daily.temperature_2m_max : [];
	const minF = Array.isArray(daily.temperature_2m_min) ? daily.temperature_2m_min : [];
	const precip = Array.isArray(daily.precipitation_sum) ? daily.precipitation_sum : [];
	const gust = Array.isArray(daily.wind_gusts_10m_max) ? daily.wind_gusts_10m_max : [];
	const pop = Array.isArray(daily.precipitation_probability_max) ? daily.precipitation_probability_max : [];
	const days = [];
	dates.forEach((date, index) => {
		if (typeof date !== "string") return;
		days.push({
			date: date.slice(0, 10),
			maxF: num(maxF[index]),
			minF: num(minF[index]),
			precipIn: num(precip[index]),
			gustMph: num(gust[index]),
			pop: num(pop[index])
		});
	});
	return {
		hourly: hours,
		daily: days
	};
}
function clip(value, max) {
	return typeof value === "string" ? value.trim().slice(0, max) : "";
}
function parseAlerts(raw) {
	const features = raw && typeof raw === "object" && Array.isArray(raw.features) ? raw.features : [];
	const alerts = [];
	for (const feature of features) {
		if (!feature || typeof feature !== "object") continue;
		const props = feature.properties;
		if (!props || typeof props !== "object") continue;
		const row = props;
		if (row.status !== "Actual" || row.messageType === "Cancel") continue;
		const id = typeof row.id === "string" && row.id ? row.id : typeof feature.id === "string" ? String(feature.id) : "";
		if (!id) continue;
		alerts.push({
			id: id.slice(0, 120),
			event: clip(row.event, 80) || "Weather alert",
			headline: clip(row.headline, 180),
			onset: typeof (row.onset ?? row.effective) === "string" ? String(row.onset ?? row.effective) : null,
			ends: typeof (row.ends ?? row.expires) === "string" ? String(row.ends ?? row.expires) : null,
			description: clip(row.description, 600),
			instruction: clip(row.instruction, 400),
			sender: clip(row.senderName, 80)
		});
	}
	return alerts;
}
async function loadForecast(lat, lon, tz) {
	const key = `${lat.toFixed(3)},${lon.toFixed(3)},${tz}`;
	const hit = forecastCache.get(key);
	if (hit && Date.now() - hit.at < FORECAST_MS) return hit.value;
	try {
		const value = parseForecast(await fetchJson(openMeteoUrl("forecast", lat, lon, tz, {
			hourly: "temperature_2m,wind_gusts_10m,precipitation,precipitation_probability",
			daily: "temperature_2m_max,temperature_2m_min,precipitation_sum,wind_gusts_10m_max,precipitation_probability_max",
			forecast_days: "8",
			past_days: "1"
		}), 15e3));
		forecastCache.set(key, {
			at: Date.now(),
			value
		});
		return value;
	} catch {
		return null;
	}
}
async function loadAlerts(lat, lon, tz) {
	const key = `${lat.toFixed(3)},${lon.toFixed(3)},${tz}`;
	const hit = alertCache.get(key);
	if (hit && Date.now() - hit.at < ALERT_MS) return hit.value;
	try {
		const value = parseAlerts(await fetchJson(`https://api.weather.gov/alerts/active?point=${lat.toFixed(4)},${lon.toFixed(4)}`, 1e4, {
			Accept: "application/geo+json",
			"User-Agent": WARN_UA
		}));
		alertCache.set(key, {
			at: Date.now(),
			value
		});
		return value;
	} catch {
		return null;
	}
}
var warnForecast_createServerFn_handler = createServerRpc({
	id: "5c67241aa07ad4339d1833ee064aa2933605c80e4539c5809a2945af06a543ac",
	name: "warnForecast",
	filename: "src/lib/field/warn-server.ts"
}, (opts) => warnForecast.__executeServer(opts));
var warnForecast = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(warnForecast_createServerFn_handler, async ({ data }) => {
	const timezone = typeof data?.timezone === "string" && data.timezone.length < 64 ? data.timezone : "America/Phoenix";
	let lat = typeof data?.lat === "number" && data.lat >= -90 && data.lat <= 90 ? data.lat : null;
	let lon = typeof data?.lon === "number" && data.lon >= -180 && data.lon <= 180 ? data.lon : null;
	if ((lat == null || lon == null) && data?.zip && /^\d{5}$/.test(data.zip)) {
		const looked = await lookupZip(data.zip);
		if (looked) {
			lat = looked.lat;
			lon = looked.lon;
		}
	}
	if (lat == null || lon == null) return {
		ok: false,
		reason: "Set a field location or ZIP to get weather warnings."
	};
	const [forecast, alerts] = await Promise.all([loadForecast(lat, lon, timezone), loadAlerts(lat, lon, timezone)]);
	return {
		ok: true,
		fetchedAt: (/* @__PURE__ */ new Date()).toISOString(),
		lat,
		lon,
		timezone,
		forecastOk: forecast != null,
		alertsOk: alerts != null,
		hourly: forecast?.hourly ?? [],
		daily: forecast?.daily ?? [],
		alerts: alerts ?? []
	};
});
//#endregion
export { warnForecast_createServerFn_handler };

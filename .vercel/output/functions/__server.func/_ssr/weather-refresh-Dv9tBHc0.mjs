import { Ar as milesBetween, H as azmetById, Mr as nearestAzmet, R as arrangeStations, Ri as resolveFieldPoint, Sa as stationsAtField, Zr as parseAzmet, ca as shiftDate, ja as todayInZone, kr as mergeDays, ni as parseOpenMeteo, vi as pointKey } from "./budget-BlvxvT4g.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/weather-refresh-Dv9tBHc0.js
var UA = "FieldView vineyard field book";
var DAILY = "temperature_2m_max,temperature_2m_min,precipitation_sum,et0_fao_evapotranspiration,relative_humidity_2m_mean,wind_speed_10m_max";
var OVERALL_MS = 8e3;
var CALL_MS = 4e3;
async function fetchJson(url, ms, headers, signal) {
	const ctrl = new AbortController();
	const timer = setTimeout(() => ctrl.abort(), ms);
	const onAbort = () => ctrl.abort();
	if (signal) {
		if (signal.aborted) ctrl.abort();
		else signal.addEventListener("abort", onAbort, { once: true });
	}
	try {
		const response = await fetch(url, {
			signal: ctrl.signal,
			headers
		});
		if (!response.ok) throw new Error(String(response.status));
		return await response.json();
	} finally {
		clearTimeout(timer);
		signal?.removeEventListener("abort", onAbort);
	}
}
function openMeteoUrl(kind, lat, lon, timezone, extra) {
	const url = new URL(kind === "forecast" ? "https://api.open-meteo.com/v1/forecast" : "https://archive-api.open-meteo.com/v1/archive");
	url.searchParams.set("latitude", String(lat));
	url.searchParams.set("longitude", String(lon));
	url.searchParams.set("temperature_unit", "fahrenheit");
	url.searchParams.set("precipitation_unit", "inch");
	url.searchParams.set("wind_speed_unit", "mph");
	url.searchParams.set("timezone", timezone);
	for (const [key, value] of Object.entries(extra)) url.searchParams.set(key, value);
	return url.toString();
}
async function nearestAsos(lat, lon, limit = 3, signal) {
	const headers = {
		Accept: "application/geo+json",
		"User-Agent": UA
	};
	const points = await fetchJson(`https://api.weather.gov/points/${lat.toFixed(4)},${lon.toFixed(4)}`, 8e3, headers, signal);
	const state = points.properties?.relativeLocation?.properties?.state ?? null;
	const listUrl = points.properties?.observationStations;
	if (!listUrl || !listUrl.startsWith("https://api.weather.gov/")) return {
		hits: [],
		state
	};
	const geo = await fetchJson(listUrl, 8e3, headers, signal);
	const hits = [];
	for (const feature of geo.features ?? []) {
		const coords = feature.geometry?.coordinates;
		const id = feature.properties?.stationIdentifier;
		if (!id || !/^[A-Z0-9]{3,6}$/.test(id) || !coords || coords.length < 2) continue;
		const lonS = coords[0];
		const latS = coords[1];
		if (!Number.isFinite(latS) || !Number.isFinite(lonS)) continue;
		hits.push({
			kind: "asos",
			id,
			name: (feature.properties?.name || id).slice(0, 80),
			lat: latS,
			lon: lonS,
			miles: milesBetween(lat, lon, latS, lonS)
		});
		if (hits.length >= limit) break;
	}
	return {
		hits,
		state
	};
}
async function stationListFor(lat, lon, zip, point, signal) {
	const fieldPoint = await resolveFieldPoint(lat, lon, zip);
	if (!fieldPoint) return [];
	const { hits, state } = await nearestAsos(fieldPoint.lat, fieldPoint.lon, 4, signal);
	return arrangeStations(nearestAzmet(fieldPoint.lat, fieldPoint.lon, 4), hits, fieldPoint.lat, fieldPoint.lon, state, point);
}
async function fetchAzmet(id, start, end, signal) {
	const station = azmetById(id);
	if (!station || start > end) return [];
	const days = [];
	let cursor = start;
	while (cursor <= end) {
		const stop = shiftDate(cursor, 119);
		const endDay = stop < end ? stop : end;
		let span = 1;
		let probe = cursor;
		while (probe < endDay && span < 130) {
			probe = shiftDate(probe, 1);
			span += 1;
		}
		const raw = await fetchJson(`https://api.azmet.arizona.edu/v1/observations/daily/${station.id}/${cursor}T00:00/P${span}D`, CALL_MS, {
			Accept: "application/json",
			"User-Agent": UA
		}, signal);
		days.push(...parseAzmet(raw));
		cursor = shiftDate(endDay, 1);
	}
	return days;
}
function failReason(err) {
	const name = err instanceof Error ? err.name : "Error";
	const status = err?.status ?? err?.cause?.status ?? "";
	return `refreshWeather failed: ${status ? `${name} ${status}` : name}`;
}
/** Forecast, archive, and stations together. Never throws. Stations survive a forecast failure. */
async function refreshCore(input) {
	const data = input.data;
	const fieldId = typeof data?.fieldId === "string" ? data.fieldId.slice(0, 80) : "";
	const timezone = typeof data?.timezone === "string" && data.timezone.length < 64 ? data.timezone : "America/Phoenix";
	const point = data?.point?.kind === "grid" || data?.point?.kind === "azmet" || data?.point?.kind === "asos" ? data.point : { kind: "grid" };
	const givenLat = typeof data?.lat === "number" && data.lat >= -90 && data.lat <= 90 ? data.lat : null;
	const givenLon = typeof data?.lon === "number" && data.lon >= -180 && data.lon <= 180 ? data.lon : null;
	const fieldPoint = await resolveFieldPoint(givenLat, givenLon, typeof data?.zip === "string" ? data.zip : null);
	const stationPicked = point.kind === "azmet" || point.kind === "asos";
	if (!fieldId || !fieldPoint && !stationPicked) return {
		ok: false,
		reason: "Set a field location or ZIP before weather can load.",
		snapshot: null
	};
	const lat = fieldPoint?.lat ?? null;
	const lon = fieldPoint?.lon ?? null;
	let fetchLat = lat;
	let fetchLon = lon;
	let label = "Open-Meteo grid at the field";
	let azmetId = null;
	if (point.kind === "azmet") {
		const station = azmetById(point.id);
		if (station) {
			fetchLat = station.lat;
			fetchLon = station.lon;
			azmetId = station.id;
			label = `AZMET ${station.name}`;
		}
	} else if (point.kind === "asos") {
		fetchLat = point.lat;
		fetchLon = point.lon;
		label = `Open-Meteo at ${point.name}`;
	}
	if (fetchLat == null || fetchLon == null) return {
		ok: false,
		reason: "Set a field location or ZIP before weather can load.",
		snapshot: null
	};
	const today = todayInZone(timezone);
	const archiveStart = `${Number(today.slice(0, 4)) - 1}-01-01`;
	const archiveEnd = shiftDate(today, -1);
	const key = pointKey(point, lat, lon);
	let warning = null;
	try {
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), OVERALL_MS);
		const signal = controller.signal;
		const forecastP = fetchJson(openMeteoUrl("forecast", fetchLat, fetchLon, timezone, {
			daily: `${DAILY},precipitation_probability_max`,
			current: "temperature_2m",
			past_days: "16",
			forecast_days: "7"
		}), CALL_MS, void 0, signal).catch(() => {
			warning = warning ? `${warning} Forecast did not answer.` : "Forecast did not answer.";
			return null;
		});
		const archiveP = archiveStart <= archiveEnd ? fetchJson(openMeteoUrl("archive", fetchLat, fetchLon, timezone, {
			daily: DAILY,
			start_date: archiveStart,
			end_date: archiveEnd
		}), CALL_MS, void 0, signal).catch(() => {
			warning = warning ? `${warning} Last year did not load.` : "Last year did not load. Degree days may be short.";
			return null;
		}) : Promise.resolve(null);
		const stationsP = fieldPoint ? stationListFor(fieldPoint.lat, fieldPoint.lon, data?.zip, point, signal).catch(() => {
			warning = warning ? `${warning} weather.gov stations did not answer.` : "weather.gov stations did not answer.";
			return arrangeStations(nearestAzmet(fieldPoint.lat, fieldPoint.lon, 4), [], fieldPoint.lat, fieldPoint.lon, null, point);
		}) : Promise.resolve([]);
		const [forecastRaw, archiveRaw, stations] = await Promise.all([
			forecastP,
			archiveP,
			stationsP
		]);
		let azmet = [];
		if (azmetId) try {
			azmet = await fetchAzmet(azmetId, archiveStart, today, signal);
			label = `AZMET ${azmetById(azmetId)?.name ?? azmetId}. Forecast is still Open-Meteo.`;
		} catch {
			warning = warning ? `${warning} The AZMET station did not answer.` : "The AZMET station did not answer. Showing the Open-Meteo grid.";
		}
		clearTimeout(timer);
		const forecast = forecastRaw ? parseOpenMeteo(forecastRaw) : {
			days: [],
			currentF: null
		};
		const archive = archiveRaw ? parseOpenMeteo(archiveRaw).days : [];
		const observed = mergeDays([
			forecast.days.filter((day) => day.date < today),
			archive,
			azmet.filter((day) => day.date < today)
		]);
		const running = mergeDays([forecast.days.filter((day) => day.date >= today), azmet.filter((day) => day.date >= today)]);
		const days = mergeDays([observed, running]);
		const snapshot = {
			fieldId,
			pointKey: key,
			fetchedAt: (/* @__PURE__ */ new Date()).toISOString(),
			currentF: forecast.currentF,
			days,
			stations: fieldPoint ? stationsAtField(stations, fieldPoint.lat, fieldPoint.lon, point) : [],
			label
		};
		if (days.length === 0 && stations.length === 0) return {
			ok: false,
			reason: warning ?? "Weather did not answer.",
			snapshot
		};
		return {
			ok: true,
			snapshot,
			warning
		};
	} catch (err) {
		return {
			ok: false,
			reason: failReason(err),
			snapshot: null
		};
	}
}
//#endregion
export { stationListFor as i, openMeteoUrl as n, refreshCore as r, fetchJson as t };

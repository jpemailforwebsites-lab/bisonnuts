import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { a as fieldInFarm, d as memberCanRead, t as activeFarmOf } from "./farm-access-D9Dy4xIs.mjs";
import { H as azmetById, Mr as nearestAzmet, Nn as guessTimezone, Nt as daysToStore, P as archiveDaysToStore, R as arrangeStations, Ri as resolveFieldPoint, Sa as stationsAtField, V as azmetByCode, ba as stationFace, ca as shiftDate, ja as todayInZone, jr as nearbyLine, ni as parseOpenMeteo, vi as pointKey, wr as lookupZip } from "./budget-BlvxvT4g.mjs";
import { i as stationListFor, n as openMeteoUrl, r as refreshCore, t as fetchJson } from "./weather-refresh-Dv9tBHc0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/weather-server-DGaiZvWm.js
var UA = "FieldView vineyard field book";
var FRESH_MS = 18e5;
async function getSql() {
	const { getSql: open } = await import("./db-hj5oi4D6.mjs").then((n) => n.n).then((n) => n.n);
	return open();
}
function num(value) {
	if (value == null || value === "") return null;
	const n = typeof value === "number" ? value : Number(value);
	return Number.isFinite(n) ? n : null;
}
async function readSnapshot(fieldId) {
	const sql = await getSql();
	const row = (await sql`select point_key, label, current_f, stations, fetched_at::text as fetched_at from weather_meta where field_id = ${fieldId}`)[0];
	if (!row) return null;
	const days = await sql`select date::text as date, tmax_f, tmin_f, precip_in, et0_mm, humidity_pct, rain_chance_pct, wind_mph, source
      from weather_days where field_id = ${fieldId} order by date asc`;
	let stations = [];
	const rawStations = typeof row.stations === "string" ? JSON.parse(row.stations) : row.stations;
	if (Array.isArray(rawStations)) stations = rawStations;
	return {
		fieldId,
		pointKey: row.point_key,
		fetchedAt: row.fetched_at,
		currentF: num(row.current_f),
		label: row.label,
		stations,
		days: days.map((day) => ({
			date: day.date,
			tmaxF: num(day.tmax_f),
			tminF: num(day.tmin_f),
			precipIn: num(day.precip_in),
			et0Mm: num(day.et0_mm),
			humidityPct: num(day.humidity_pct),
			rainChancePct: num(day.rain_chance_pct),
			windMph: num(day.wind_mph),
			source: day.source === "azmet" ? "azmet" : "open-meteo"
		}))
	};
}
async function writeDays(fieldId, days, today, mode = "refresh") {
	const sql = await getSql();
	const stored = (await sql`select date::text as date, tmax_f, tmin_f, precip_in, et0_mm, humidity_pct, rain_chance_pct, wind_mph, source
      from weather_days where field_id = ${fieldId}`).map((row) => ({
		date: String(row.date).slice(0, 10),
		tmaxF: num(row.tmax_f),
		tminF: num(row.tmin_f),
		precipIn: num(row.precip_in),
		et0Mm: num(row.et0_mm),
		humidityPct: num(row.humidity_pct),
		rainChancePct: num(row.rain_chance_pct),
		windMph: num(row.wind_mph),
		source: row.source === "azmet" ? "azmet" : "open-meteo"
	}));
	const write = mode === "archive" ? archiveDaysToStore(stored, days, today) : daysToStore(stored, days, today);
	if (write.length === 0) return;
	const size = 40;
	for (let i = 0; i < write.length; i += size) {
		const slice = write.slice(i, i + size);
		const params = [];
		const tuples = slice.map((day) => {
			const base = params.length;
			params.push(fieldId, day.date, day.tmaxF, day.tminF, day.precipIn, day.et0Mm, day.humidityPct, day.rainChancePct, day.windMph, day.source);
			const p = (n) => `$${base + n}`;
			return `(${p(1)}, ${p(2)}::date, ${p(3)}, ${p(4)}, ${p(5)}, ${p(6)}, ${p(7)}, ${p(8)}, ${p(9)}, ${p(10)})`;
		});
		await sql.query(`insert into weather_days (field_id, date, tmax_f, tmin_f, precip_in, et0_mm, humidity_pct, rain_chance_pct, wind_mph, source)
       values ${tuples.join(",")}
       on conflict (field_id, date) do update set
         tmax_f = excluded.tmax_f,
         tmin_f = excluded.tmin_f,
         precip_in = excluded.precip_in,
         et0_mm = excluded.et0_mm,
         humidity_pct = excluded.humidity_pct,
         rain_chance_pct = excluded.rain_chance_pct,
         wind_mph = excluded.wind_mph,
         source = excluded.source`, params);
	}
}
function cleanPoint(raw) {
	if (!raw || raw.kind === "grid") return { kind: "grid" };
	if (raw.kind === "azmet" && azmetById(raw.id)) return {
		kind: "azmet",
		id: raw.id
	};
	if (raw.kind === "asos" && typeof raw.id === "string" && /^[A-Z0-9]{3,6}$/.test(raw.id) && Number.isFinite(raw.lat) && Number.isFinite(raw.lon)) return {
		kind: "asos",
		id: raw.id,
		name: String(raw.name || raw.id).slice(0, 80),
		lat: raw.lat,
		lon: raw.lon
	};
	return { kind: "grid" };
}
async function refreshWeatherCore(context, data) {
	const userId = context?.userId;
	const fieldId = typeof data?.fieldId === "string" ? data.fieldId.slice(0, 80) : "";
	if (!fieldId) return {
		ok: false,
		reason: "That field is missing.",
		snapshot: null
	};
	if (userId) {
		const farm = await activeFarmOf(userId, void 0, data.farmId);
		if (!farm || !memberCanRead(farm.access) || !await fieldInFarm(fieldId, farm.farmId)) return {
			ok: false,
			reason: "That field is missing.",
			snapshot: null
		};
	}
	const timezone = typeof data.timezone === "string" && data.timezone.length < 64 ? data.timezone : "America/Phoenix";
	const point = cleanPoint(data.point);
	let lat = typeof data.lat === "number" && data.lat >= -90 && data.lat <= 90 ? data.lat : null;
	let lon = typeof data.lon === "number" && data.lon >= -180 && data.lon <= 180 ? data.lon : null;
	if ((lat == null || lon == null) && data.zip && /^\d{5}$/.test(data.zip)) {
		const looked = await lookupZip(data.zip);
		if (looked) {
			lat = looked.lat;
			lon = looked.lon;
		}
	}
	const fieldPoint = await resolveFieldPoint(lat, lon, data.zip);
	const aim = (snapshot) => {
		if (!snapshot || !fieldPoint || !snapshot.stations) return snapshot;
		return {
			...snapshot,
			stations: stationsAtField(snapshot.stations, fieldPoint.lat, fieldPoint.lon, point)
		};
	};
	const stored = userId ? await readSnapshot(fieldId).catch(() => null) : null;
	const key = pointKey(point, lat, lon);
	if (stored && !data.force && stored.pointKey === key && Date.now() - Date.parse(stored.fetchedAt) < FRESH_MS && stored.days.length > 0) {
		const painted = aim(stored);
		if (painted) return {
			ok: true,
			snapshot: painted,
			warning: null
		};
	}
	const stationPicked = point.kind === "azmet" || point.kind === "asos";
	if ((lat == null || lon == null) && !stationPicked) return {
		ok: false,
		reason: "Set a field location or ZIP before weather can load.",
		snapshot: aim(stored)
	};
	const today = todayInZone(timezone);
	try {
		const built = await refreshCore({ data: {
			fieldId,
			lat,
			lon,
			timezone,
			point,
			zip: data.zip,
			force: data.force
		} });
		if (!built.ok || !built.snapshot) return {
			ok: false,
			reason: built.ok ? "Weather did not answer." : built.reason,
			snapshot: aim(built.snapshot ?? stored)
		};
		if (userId) {
			await writeDays(fieldId, built.snapshot.days, today);
			await (await getSql())`insert into weather_meta (field_id, point_key, label, current_f, stations, fetched_at)
          values (${fieldId}, ${built.snapshot.pointKey}, ${built.snapshot.label}, ${built.snapshot.currentF}, ${JSON.stringify(built.snapshot.stations)}::jsonb, now())
          on conflict (field_id) do update set
            point_key = excluded.point_key,
            label = excluded.label,
            current_f = excluded.current_f,
            stations = excluded.stations,
            fetched_at = now()`;
			const painted = aim(await readSnapshot(fieldId) ?? built.snapshot);
			if (!painted) return {
				ok: false,
				reason: "Weather did not answer.",
				snapshot: aim(stored)
			};
			return {
				ok: true,
				snapshot: painted,
				warning: built.warning
			};
		}
		return {
			ok: true,
			snapshot: aim(built.snapshot) ?? built.snapshot,
			warning: built.warning
		};
	} catch (err) {
		const name = err instanceof Error ? err.name : "Error";
		const status = err?.status ?? err?.cause?.status ?? "";
		return {
			ok: false,
			reason: `refreshWeather failed: ${status ? `${name} ${status}` : name}`,
			snapshot: aim(stored)
		};
	}
}
var refreshWeatherServer_createServerFn_handler = createServerRpc({
	id: "c3a58f6c9802c4a6086f2130147295969df82a463d380bf556f3d1a9ce77f3be",
	name: "refreshWeatherServer",
	filename: "src/lib/field/weather-server.ts"
}, (opts) => refreshWeatherServer.__executeServer(opts));
var refreshWeatherServer = createServerFn({ method: "POST" }).validator((input) => input).handler(refreshWeatherServer_createServerFn_handler, async ({ context, data }) => refreshWeatherCore(context, data));
async function ensureArchiveTable() {
	await (await getSql())`create table if not exists weather_archive (
    field_id text not null,
    year integer not null,
    point_key text not null,
    through_date date not null,
    primary key (field_id, year)
  )`;
}
/** Nearest airport daily history. Used only when the Open-Meteo archive does not answer. */
async function fetchStationDaily(lat, lon, start, end) {
	const headers = {
		Accept: "application/geo+json",
		"User-Agent": UA
	};
	const points = await fetchJson(`https://api.weather.gov/points/${lat.toFixed(4)},${lon.toFixed(4)}`, 8e3, headers);
	const state = points.properties?.relativeLocation?.properties?.state;
	const stationsUrl = points.properties?.observationStations;
	if (!state || !stationsUrl) return [];
	const identifier = (await fetchJson(stationsUrl, 8e3, headers)).features?.[0]?.properties?.stationIdentifier ?? "";
	const station = identifier.length === 4 && identifier.startsWith("K") ? identifier.slice(1) : identifier;
	if (!station) return [];
	const [y1, m1, d1] = start.split("-");
	const [y2, m2, d2] = end.split("-");
	const url = new URL("https://mesonet.agron.iastate.edu/cgi-bin/request/daily.py");
	url.searchParams.set("network", `${state}_ASOS`);
	url.searchParams.set("stations", station);
	url.searchParams.set("year1", y1);
	url.searchParams.set("month1", String(Number(m1)));
	url.searchParams.set("day1", String(Number(d1)));
	url.searchParams.set("year2", y2);
	url.searchParams.set("month2", String(Number(m2)));
	url.searchParams.set("day2", String(Number(d2)));
	url.searchParams.append("var", "max_temp_f");
	url.searchParams.append("var", "min_temp_f");
	url.searchParams.append("var", "precip_in");
	url.searchParams.set("format", "json");
	const raw = await fetchJson(url.toString(), 2e4, { "User-Agent": UA });
	if (!Array.isArray(raw)) return [];
	const days = [];
	for (const row of raw) {
		if (!row || typeof row !== "object") continue;
		const item = row;
		const date = typeof item.day === "string" ? item.day.slice(0, 10) : "";
		if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
		days.push({
			date,
			tmaxF: num(item.max_temp_f),
			tminF: num(item.min_temp_f),
			precipIn: num(item.precip_in),
			et0Mm: null,
			humidityPct: null,
			rainChancePct: null,
			windMph: null,
			source: "open-meteo"
		});
	}
	return days;
}
/** Open-Meteo archive for one calendar year. Station days and yesterday/today stay as recorded. */
async function backfillWeatherYearCore(context, data) {
	const userId = context?.userId;
	const fieldId = typeof data?.fieldId === "string" ? data.fieldId.slice(0, 80) : "";
	const year = Number(data?.year);
	if (!fieldId || !Number.isInteger(year)) return {
		ok: false,
		reason: "That year is missing.",
		snapshot: null,
		empty: true
	};
	if (userId) {
		const farm = await activeFarmOf(userId, void 0, data.farmId);
		if (!farm || !memberCanRead(farm.access) || !await fieldInFarm(fieldId, farm.farmId)) return {
			ok: false,
			reason: "That year is missing.",
			snapshot: null,
			empty: true
		};
	}
	const timezone = typeof data.timezone === "string" && data.timezone.length < 64 ? data.timezone : "America/Phoenix";
	const today = todayInZone(timezone);
	const thisYear = Number(today.slice(0, 4));
	if (year > thisYear || year < thisYear - 10) return {
		ok: false,
		reason: "That year is out of range.",
		snapshot: null,
		empty: true
	};
	const point = cleanPoint(data.point);
	let lat = typeof data.lat === "number" && data.lat >= -90 && data.lat <= 90 ? data.lat : null;
	let lon = typeof data.lon === "number" && data.lon >= -180 && data.lon <= 180 ? data.lon : null;
	if ((lat == null || lon == null) && data.zip && /^\d{5}$/.test(data.zip)) {
		const looked = await lookupZip(data.zip);
		if (looked) {
			lat = looked.lat;
			lon = looked.lon;
		}
	}
	let fetchLat = lat;
	let fetchLon = lon;
	if (point.kind === "azmet") {
		const station = azmetById(point.id);
		if (station) {
			fetchLat = station.lat;
			fetchLon = station.lon;
		}
	} else if (point.kind === "asos") {
		fetchLat = point.lat;
		fetchLon = point.lon;
	}
	const stored = userId ? await readSnapshot(fieldId).catch(() => null) : null;
	if (fetchLat == null || fetchLon == null) return {
		ok: false,
		reason: "Set a field location or ZIP before weather can load.",
		snapshot: stored,
		empty: true
	};
	const key = pointKey(point, lat, lon);
	const start = `${year}-01-01`;
	const end = year < thisYear ? `${year}-12-31` : shiftDate(today, -1);
	let sql = null;
	if (userId) {
		await ensureArchiveTable();
		sql = await getSql();
		const mark = (await sql`
        select point_key, through_date::text as through_date from weather_archive where field_id = ${fieldId} and year = ${year}`)[0];
		const lag = shiftDate(today, -5);
		if (mark && mark.point_key === key && (year < thisYear || String(mark.through_date).slice(0, 10) >= lag)) return {
			ok: true,
			reason: null,
			snapshot: stored,
			empty: false
		};
	}
	if (start > end) return {
		ok: true,
		reason: null,
		snapshot: stored,
		empty: !stored?.days.some((day) => day.date.startsWith(`${year}-`))
	};
	const daily = "temperature_2m_max,temperature_2m_min,precipitation_sum,et0_fao_evapotranspiration,relative_humidity_2m_mean,wind_speed_10m_max";
	const load = async (stop) => {
		const raw = await fetchJson(openMeteoUrl("archive", fetchLat, fetchLon, timezone, {
			daily,
			start_date: start,
			end_date: stop
		}), 2e4);
		return parseOpenMeteo(raw).days;
	};
	let days = [];
	let answered = false;
	try {
		days = await load(end);
		answered = true;
	} catch {
		const older = shiftDate(today, -5);
		const stop = older < end ? older : end;
		if (stop >= start) try {
			days = await load(stop);
			answered = true;
		} catch {
			answered = false;
		}
	}
	if (!answered) try {
		days = await fetchStationDaily(fetchLat, fetchLon, start, end);
		answered = true;
	} catch {
		return {
			ok: false,
			reason: "Weather history did not answer.",
			snapshot: stored,
			empty: false
		};
	}
	const yearDays = days.filter((day) => day.date.startsWith(`${year}-`) && day.date < today);
	yearDays.sort((a, b) => a.date < b.date ? -1 : 1);
	if (userId && sql) {
		try {
			await writeDays(fieldId, yearDays, today, "archive");
			const through = yearDays.length ? yearDays[yearDays.length - 1].date : end;
			await sql`insert into weather_archive (field_id, year, point_key, through_date)
          values (${fieldId}, ${year}, ${key}, ${through})
          on conflict (field_id, year) do update set point_key = excluded.point_key, through_date = excluded.through_date`;
			await sql`insert into weather_meta (field_id, point_key, label, stations)
          values (${fieldId}, ${key}, ${"Open-Meteo archive"}, ${JSON.stringify([])}::jsonb)
          on conflict (field_id) do nothing`;
		} catch {
			return {
				ok: false,
				reason: "Weather history did not save.",
				snapshot: stored,
				empty: yearDays.length === 0
			};
		}
		const fresh = await readSnapshot(fieldId).catch(() => stored);
		return {
			ok: true,
			reason: null,
			snapshot: fresh,
			empty: !(fresh?.days.some((day) => day.date.startsWith(`${year}-`) && day.date < today && (day.tmaxF != null || day.precipIn != null)) ?? false) && yearDays.length === 0
		};
	}
	return {
		ok: true,
		reason: null,
		snapshot: {
			fieldId,
			pointKey: key,
			fetchedAt: (/* @__PURE__ */ new Date()).toISOString(),
			currentF: null,
			days: yearDays,
			stations: [],
			label: "Open-Meteo archive"
		},
		empty: yearDays.length === 0
	};
}
var backfillWeatherYearServer_createServerFn_handler = createServerRpc({
	id: "00bc2a963ce111997e352a417218b7655c27b29d6c34a03a10d33ed3ad7342ab",
	name: "backfillWeatherYearServer",
	filename: "src/lib/field/weather-server.ts"
}, (opts) => backfillWeatherYearServer.__executeServer(opts));
var backfillWeatherYearServer = createServerFn({ method: "POST" }).validator((input) => input).handler(backfillWeatherYearServer_createServerFn_handler, async ({ context, data }) => backfillWeatherYearCore(context, data));
var resolvePlace_createServerFn_handler = createServerRpc({
	id: "2c82bb961aa715bae867de1f42a3e36541af3405b181ce4e98b2686d7c10d348",
	name: "resolvePlace",
	filename: "src/lib/field/weather-server.ts"
}, (opts) => resolvePlace.__executeServer(opts));
var resolvePlace = createServerFn({ method: "POST" }).validator((input) => input).handler(resolvePlace_createServerFn_handler, async ({ data }) => {
	let lat = typeof data.lat === "number" && Number.isFinite(data.lat) ? data.lat : null;
	let lon = typeof data.lon === "number" && Number.isFinite(data.lon) ? data.lon : null;
	if ((lat == null || lon == null) && data.zip && /^\d{5}$/.test(data.zip)) {
		const found = await lookupZip(data.zip);
		if (found) {
			lat = found.lat;
			lon = found.lon;
		}
	}
	if (lat == null || lon == null) return {
		ok: false,
		reason: "Enter a 5-digit ZIP or pick a station."
	};
	try {
		const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&timezone=auto&forecast_days=1&current=temperature_2m`;
		const body = await fetchJson(url, 8e3);
		const meters = typeof body.elevation === "number" ? body.elevation : null;
		const zone = typeof body.timezone === "string" && body.timezone.length > 0 ? body.timezone : guessTimezone(lat, lon);
		return {
			ok: true,
			lat,
			lon,
			elevationFt: meters == null ? null : Math.round(meters * 3.280839895),
			timezone: zone
		};
	} catch {
		return {
			ok: true,
			lat,
			lon,
			elevationFt: null,
			timezone: guessTimezone(lat, lon)
		};
	}
});
var findStationCode_createServerFn_handler = createServerRpc({
	id: "7e00870df598aad80b772875c1275b0a67de8309691aa3586da896007b490cc3",
	name: "findStationCode",
	filename: "src/lib/field/weather-server.ts"
}, (opts) => findStationCode.__executeServer(opts));
var findStationCode = createServerFn({ method: "POST" }).validator((input) => input).handler(findStationCode_createServerFn_handler, async ({ data }) => {
	const raw = typeof data.code === "string" ? data.code : "";
	const local = azmetByCode(raw);
	if (local) {
		const point = {
			kind: "azmet",
			id: local.id
		};
		return {
			ok: true,
			point,
			label: stationFace(point)
		};
	}
	const id = raw.trim().toUpperCase();
	if (!/^[A-Z0-9]{3,5}$/.test(id)) return {
		ok: false,
		reason: "That station code was not found."
	};
	try {
		const body = await fetchJson(`https://api.weather.gov/stations/${encodeURIComponent(id)}`, 8e3, {
			Accept: "application/geo+json",
			"User-Agent": UA
		});
		const coords = body.geometry?.coordinates;
		const lat = coords?.[1];
		const lon = coords?.[0];
		if (typeof lat !== "number" || typeof lon !== "number" || !Number.isFinite(lat) || !Number.isFinite(lon)) return {
			ok: false,
			reason: "That station code was not found."
		};
		const stationId = (body.properties?.stationIdentifier || id).toUpperCase();
		const point = {
			kind: "asos",
			id: stationId,
			name: (body.properties?.name || stationId).slice(0, 80),
			lat,
			lon
		};
		return {
			ok: true,
			point,
			label: stationFace(point)
		};
	} catch {
		return {
			ok: false,
			reason: "That station code was not found."
		};
	}
});
var listNearbyStations_createServerFn_handler = createServerRpc({
	id: "a6f3aa2a319b9dcdb09dfd2e0838dac39e7cc6171118c4ca99db4663a26f5dbc",
	name: "listNearbyStations",
	filename: "src/lib/field/weather-server.ts"
}, (opts) => listNearbyStations.__executeServer(opts));
var listNearbyStations = createServerFn({ method: "POST" }).validator((input) => input).handler(listNearbyStations_createServerFn_handler, async ({ data }) => {
	const fieldPoint = await resolveFieldPoint(data.lat, data.lon, data.zip);
	if (!fieldPoint) return [];
	let arranged = [];
	try {
		arranged = await stationListFor(fieldPoint.lat, fieldPoint.lon, null, { kind: "grid" });
	} catch {
		arranged = arrangeStations(nearestAzmet(fieldPoint.lat, fieldPoint.lon, 4), [], fieldPoint.lat, fieldPoint.lon, null, { kind: "grid" });
	}
	return arranged.filter((h) => !h.far).map((h) => ({
		kind: h.kind,
		id: h.id,
		name: h.name,
		lat: h.lat,
		lon: h.lon,
		miles: h.miles,
		line: nearbyLine(h.id, h.name, h.miles)
	}));
});
//#endregion
export { backfillWeatherYearServer_createServerFn_handler, findStationCode_createServerFn_handler, listNearbyStations_createServerFn_handler, refreshWeatherServer_createServerFn_handler, resolvePlace_createServerFn_handler };

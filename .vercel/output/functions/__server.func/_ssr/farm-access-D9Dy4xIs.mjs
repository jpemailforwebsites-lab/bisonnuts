import { i as DEFAULT_SETTINGS } from "./types-CwWmwDU-.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/farm-access-D9Dy4xIs.js
/** Trimmed, at most 60 characters. Missing or non-text reads as "". */
function cleanFarmName(value) {
	if (typeof value !== "string") return "";
	const trimmed = value.trim();
	return trimmed.length > 60 ? trimmed.slice(0, 60) : trimmed;
}
/** One settings row, including books saved before farm_name existed. */
function settingsFromRow(row) {
	if (!row) return { ...DEFAULT_SETTINGS };
	return {
		timezone: row.timezone || DEFAULT_SETTINGS.timezone,
		areaUnit: row.area_unit === "ha" ? "ha" : "acres",
		volumeUnit: row.volume_unit === "L" ? "L" : "gal",
		tempUnit: row.temp_unit === "C" ? "C" : "F",
		lengthUnit: row.length_unit === "m" ? "m" : "ft",
		waterSeasonStart: row.water_season_start || "01-01",
		laborSeasonStart: row.labor_season_start || "01-01",
		headlandFt: Number(row.headland_ft),
		farmName: cleanFarmName(row.farm_name)
	};
}
function memberAccess(row, opts) {
	if (!row || row.removed_at) return "none";
	const userId = opts?.userId ?? null;
	const ownerUserId = opts?.ownerUserId ?? null;
	if (userId && ownerUserId && userId === ownerUserId) return "owner";
	if (row.role === "owner") return "owner";
	if (row.role === "admin") return "editor";
	if (row.role === "editor") return "editor";
	return "viewer";
}
/** Reads (history, export, lab files): any active member of the farm. */
function memberCanRead(access) {
	return access !== "none";
}
/** Writes (import, device, send, stock, stage, settings, field edits): editor or owner. */
function memberCanWrite(access) {
	return access === "editor" || access === "owner";
}
/** People, invites and share links: the farm owner only. */
function memberCanManage(access) {
	return access === "owner";
}
async function loadSql() {
	const { getSql } = await import("./db-hj5oi4D6.mjs").then((n) => n.n).then((n) => n.n);
	return getSql();
}
function needsFarmName(args) {
	if (args.role !== "owner") return false;
	if (!args.farmId || args.farmId === "farm-legacy") return false;
	if ((args.name ?? "").trim() !== "Farm") return false;
	if (args.liveFieldCount > 0) return false;
	return true;
}
function asRole(access) {
	if (access === "owner" || access === "editor" || access === "viewer") return access;
	return null;
}
async function lockUser(sql, userId) {
	try {
		await sql`select pg_advisory_lock(('x' || substr(md5(${userId}), 1, 16))::bit(64)::bigint)`;
	} catch {
		await sql.query("select pg_advisory_lock(('x' || substr(md5($1), 1, 16))::bit(64)::bigint)", [userId]);
	}
}
async function unlockUser(sql, userId) {
	try {
		await sql`select pg_advisory_unlock(('x' || substr(md5(${userId}), 1, 16))::bit(64)::bigint)`;
	} catch {
		try {
			await sql.query("select pg_advisory_unlock(('x' || substr(md5($1), 1, 16))::bit(64)::bigint)", [userId]);
		} catch {}
	}
}
async function actorName(sql, userId) {
	try {
		return (await sql`select name from "user" where id = ${userId} limit 1`)[0]?.name || "Editor";
	} catch {
		return "Editor";
	}
}
async function userEmail(sql, userId) {
	try {
		return ((await sql`select email from "user" where id = ${userId} limit 1`)[0]?.email ?? "").trim().toLowerCase();
	} catch {
		return "";
	}
}
function standingFrom(row, userId) {
	const access = memberAccess({
		role: row.role,
		removed_at: row.removed_at
	}, {
		userId,
		ownerUserId: row.owner_user_id
	});
	const role = asRole(access);
	if (!role) return null;
	return {
		farmId: row.farm_id,
		access,
		role,
		ownerUserId: row.owner_user_id,
		paid: !!row.paid,
		name: row.name
	};
}
async function listActive(sql, userId) {
	return sql`
    select m.farm_id,
           m.role,
           m.removed_at::text as removed_at,
           f.owner_user_id,
           f.paid,
           f.name,
           f.created_at::text as farm_created,
           m.created_at::text as member_created
      from members m
      join farms f on f.id = m.farm_id
     where m.user_id = ${userId}
       and m.removed_at is null
     order by f.created_at asc, m.farm_id asc`;
}
/** First owned farm (by created_at, then id), else the earliest active membership. */
function pickActiveFarm(rows, userId) {
	const active = rows.map((row) => ({
		row,
		standing: standingFrom(row, userId)
	})).filter((item) => item.standing);
	const owned = active.filter((item) => item.row.owner_user_id === userId).sort((a, b) => {
		const byDate = a.row.farm_created.localeCompare(b.row.farm_created);
		return byDate !== 0 ? byDate : a.row.farm_id.localeCompare(b.row.farm_id);
	});
	if (owned[0]?.standing) return owned[0].standing;
	return [...active].sort((a, b) => {
		const byDate = a.row.member_created.localeCompare(b.row.member_created);
		return byDate !== 0 ? byDate : a.row.farm_id.localeCompare(b.row.farm_id);
	})[0]?.standing ?? null;
}
function resolvePreferredFarm(rows, userId, preferredFarmId) {
	const pref = (preferredFarmId ?? "").trim();
	if (pref) {
		const hit = rows.find((r) => r.farm_id === pref);
		if (hit) {
			const standing = standingFrom(hit, userId);
			if (standing) return standing;
		}
	}
	return pickActiveFarm(rows, userId);
}
async function consumeInvites(sql, userId) {
	const email = await userEmail(sql, userId);
	if (!email) return 0;
	const name = await actorName(sql, userId);
	const invited = await sql`
    select i.farm_id, i.role, f.paid
      from invites i
      join farms f on f.id = i.farm_id
     where lower(i.email) = ${email}`;
	let joined = 0;
	for (const row of invited) {
		if (!row.paid) continue;
		const role = row.role === "editor" || row.role === "admin" ? "editor" : "viewer";
		await sql`insert into members (farm_id, user_id, role, display_name, email)
      values (${row.farm_id}, ${userId}, ${role}, ${name}, ${email})
      on conflict (farm_id, user_id) do update set
        role = case
          when members.removed_at is not null then excluded.role
          when members.role in ('owner', 'admin', 'editor') then members.role
          else excluded.role
        end,
        display_name = excluded.display_name,
        email = case when excluded.email <> '' then excluded.email else members.email end,
        removed_at = null`;
		await sql`delete from invites where farm_id = ${row.farm_id} and lower(email) = ${email}`;
		joined += 1;
	}
	return joined;
}
/**
* G-5b. Joins every paid farm this person's email has a pending invite to. Runs on the sign-in check (myRole), also for people who already have a farm. Never changes the active farm. Invites to unpaid farms stay pending.
*/
async function joinInvitedFarms(userId, sql) {
	if (!userId) return 0;
	const db = sql ?? await loadSql();
	await lockUser(db, userId);
	try {
		return await consumeInvites(db, userId);
	} finally {
		await unlockUser(db, userId);
	}
}
async function createEmptyFarm(sql, userId) {
	const farmId = `farm-${crypto.randomUUID()}`;
	const name = await actorName(sql, userId);
	const email = await userEmail(sql, userId);
	await sql`insert into farms (id, name, owner_user_id, paid)
    values (${farmId}, ${"Farm"}, ${userId}, ${false})`;
	await sql`insert into members (farm_id, user_id, role, display_name, email)
    values (${farmId}, ${userId}, ${"owner"}, ${name}, ${email})`;
	await sql`insert into settings (id, farm_id, timezone, area_unit, volume_unit, temp_unit, length_unit,
      water_season_start, labor_season_start, headland_ft, farm_name)
    values (
      ${1}, ${farmId}, ${"America/Phoenix"}, ${"acres"}, ${"gal"}, ${"F"}, ${"ft"},
      ${"01-01"}, ${"01-01"}, ${12}, ${"Farm"}
    )`;
	return {
		farmId,
		access: "owner",
		role: "owner",
		ownerUserId: userId,
		paid: false,
		name: "Farm"
	};
}
/**
* The caller's server-side active farm.
* First owned farm, else first active membership, else consume a pending
* invite to a paid farm, else create a new empty unpaid farm (Owner, name Farm).
* No client farm id is trusted in G-2. G-4 adds fv.activeFarm::<uid>.
*/
async function activeFarmOf(userId, sql, preferredFarmId) {
	if (!userId) return null;
	const db = sql ?? await loadSql();
	await lockUser(db, userId);
	try {
		const preferred = resolvePreferredFarm(await listActive(db, userId), userId, preferredFarmId);
		if (preferred) return preferred;
		await consumeInvites(db, userId);
		const after = resolvePreferredFarm(await listActive(db, userId), userId, preferredFarmId);
		if (after) return after;
		return await createEmptyFarm(db, userId);
	} finally {
		await unlockUser(db, userId);
	}
}
/** Membership on one named farm. Does not create a farm. */
async function farmStanding(userId, farmId, sql) {
	if (!userId || !farmId) return null;
	const row = (await (sql ?? await loadSql())`
    select m.farm_id,
           m.role,
           m.removed_at::text as removed_at,
           f.owner_user_id,
           f.paid,
           f.name,
           f.created_at::text as farm_created,
           m.created_at::text as member_created
      from members m
      join farms f on f.id = m.farm_id
     where m.user_id = ${userId} and m.farm_id = ${farmId}
     limit 1`)[0];
	return row ? standingFrom(row, userId) : null;
}
async function removedFrom(userId, farmId, sql) {
	if (!userId || !farmId) return null;
	const row = (await (sql ?? await loadSql()).query("select f.id, f.name, m.removed_at::text as removed_at from members m join farms f on f.id = m.farm_id where m.user_id = $1 and m.farm_id = $2 limit 1", [userId, farmId]))[0];
	if (!row || !row.removed_at) return null;
	return {
		id: row.id,
		name: row.name
	};
}
async function fieldInFarm(fieldId, farmId, sql) {
	if (!fieldId || !farmId) return false;
	return !!(await (sql ?? await loadSql())`
    select id from fields where id = ${fieldId} and farm_id = ${farmId} limit 1`)[0];
}
async function nameFarmCore(sql, userId, data, preferredFarmId) {
	const farm = await activeFarmOf(userId, sql, preferredFarmId);
	if (!farm || farm.role !== "owner") return {
		ok: false,
		reason: "View only"
	};
	const name = cleanFarmName(data.name);
	if (!name) return {
		ok: false,
		reason: "Not saved"
	};
	await lockUser(sql, userId);
	try {
		await sql`update farms set name = ${name} where id = ${farm.farmId} and owner_user_id = ${userId}`;
		await sql`update settings set farm_name = ${name} where farm_id = ${farm.farmId}`;
	} finally {
		await unlockUser(sql, userId);
	}
	return {
		ok: true,
		name,
		settings: { farmName: (await sql`select farm_name from settings where farm_id = ${farm.farmId}`)[0]?.farm_name ?? name }
	};
}
async function myRoleFarmShape(sql, farm) {
	const rows = await sql`select count(*)::int as n from fields where farm_id = ${farm.farmId} and deleted_at is null and coalesce(is_sample, false) = false`;
	const n = Number(rows[0]?.n ?? 0);
	return {
		id: farm.farmId,
		name: farm.name,
		paid: farm.paid,
		needsName: needsFarmName({
			role: farm.role,
			farmId: farm.farmId,
			name: farm.name,
			liveFieldCount: n
		})
	};
}
async function listActiveFarms(sql, userId) {
	return (await listActive(sql, userId)).map((row) => standingFrom(row, userId)).filter((s) => s != null);
}
//#endregion
export { unlockUser as _, fieldInFarm as a, lockUser as c, memberCanRead as d, memberCanWrite as f, settingsFromRow as g, removedFrom as h, farmStanding as i, memberAccess as l, nameFarmCore as m, cleanFarmName as n, joinInvitedFarms as o, myRoleFarmShape as p, createEmptyFarm as r, listActiveFarms as s, activeFarmOf as t, memberCanManage as u };

import { a as getSql } from "./db-hj5oi4D6.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { t as authMiddleware } from "./middleware-nEwqix8i.mjs";
import { i as DEFAULT_SETTINGS } from "./types-CwWmwDU-.mjs";
import { _ as unlockUser, a as fieldInFarm, c as lockUser, d as memberCanRead, g as settingsFromRow, h as removedFrom, l as memberAccess, m as nameFarmCore, n as cleanFarmName, o as joinInvitedFarms, p as myRoleFarmShape, r as createEmptyFarm, s as listActiveFarms, t as activeFarmOf, u as memberCanManage } from "./farm-access-D9Dy4xIs.mjs";
import { t as memberAccessOf } from "./member-access-QMaInae5.mjs";
import { Gr as omitDropped, Lr as normalizeDoc, Wt as droppedIdSet } from "./budget-BlvxvT4g.mjs";
import { i as noteWrite, o as repairBlankLabor, s as restoreClearedVines } from "./proof.server-48BlI4eY.mjs";
import { x as unionSends } from "./send-union-XzHdWszg.mjs";
import { _ as summarizeOp, c as laborCategoryOrDateMissing, h as sameLaborEntry, n as applyPaintNewest, o as isStructural, t as applyOp, v as touchedCells } from "./ops-BbqoI7Nb.mjs";
import { l as replayAppliedWithoutRow, o as opRowsForField, t as appliedOpRepeat } from "./order-8-De19BrOj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/server-l6J57DCF.js
var PAID_LOCK_LINE = "Apply and Plan open once your farm is upgraded.";
var APPLY_PLAN_WRITES = /* @__PURE__ */ new Set([
	"fert.upsert",
	"fert.delete",
	"spray.upsert",
	"spray.delete"
]);
/** Server check. Null when the write may proceed. Apply and Plan ops only. */
function unpaidApplyPlanReason(paid, opType) {
	if (paid !== false) return null;
	return APPLY_PLAN_WRITES.has(opType) ? PAID_LOCK_LINE : null;
}
function laborWrite(op) {
	return op.type === "labor.upsert" || op.type === "labor.add" || op.type === "labor.update";
}
function laborMissing(op) {
	if (laborWrite(op)) return laborCategoryOrDateMissing(op.entry);
	if (op.type === "labor.bulkAdd") return op.entries.some((entry) => laborCategoryOrDateMissing(entry));
	return false;
}
async function persistLabor(sql, fieldId, entry, at, userId, deviceId) {
	const valve = entry.category === "irrigation" ? entry.valveId ?? "" : "";
	const projectId = entry.projectId ?? "";
	const projectName = entry.projectName ?? "";
	await sql`insert into labor_revs (entry_id, field_id, hours, updated_at, user_id, device_id, category, work_date, varietal_id, valve_id, project_id, project_name, deleted_at)
    values (${entry.id}, ${fieldId}, ${entry.hours}, ${at}, ${userId}, ${deviceId}, ${entry.category ?? ""}, ${entry.date}, ${entry.varietalId ?? ""}, ${valve}, ${projectId}, ${projectName}, null)
    on conflict (entry_id) do update set
      hours = excluded.hours,
      updated_at = excluded.updated_at,
      field_id = excluded.field_id,
      user_id = excluded.user_id,
      device_id = excluded.device_id,
      category = excluded.category,
      work_date = excluded.work_date,
      varietal_id = excluded.varietal_id,
      valve_id = excluded.valve_id,
      project_id = excluded.project_id,
      project_name = excluded.project_name,
      deleted_at = null
    where labor_revs.updated_at <= excluded.updated_at`;
}
function asDoc(value) {
	const doc = typeof value === "string" ? JSON.parse(value) : value;
	return normalizeDoc(doc);
}
async function readSettings(farmId) {
	const rows = await (await getSql())`select timezone, area_unit, volume_unit, temp_unit, length_unit, water_season_start, labor_season_start, headland_ft, farm_name from settings where farm_id = ${farmId}`;
	return settingsFromRow(rows[0]);
}
async function readFields(farmId) {
	const rows = await (await getSql())`select id, doc, version, deleted_at::text as deleted_at from fields where farm_id = ${farmId} and coalesce(is_sample, false) = false order by name asc`;
	const docs = [];
	for (const row of rows) {
		const doc = asDoc(row.doc);
		doc.id = row.id;
		doc.version = Number(row.version);
		doc.deletedAt = row.deleted_at;
		docs.push(doc);
	}
	return docs;
}
async function ensureDailyBackups(farmId) {
	const sql = await getSql();
	const rows = await sql`select id, doc from fields where farm_id = ${farmId} and deleted_at is null`;
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	for (const row of rows) {
		const doc = asDoc(row.doc);
		await sql`insert into field_backups (field_id, day, states, labor)
      values (${row.id}, ${today}, ${JSON.stringify(doc.states)}::jsonb, ${JSON.stringify(doc.labor ?? [])}::jsonb)
      on conflict (field_id, day) do nothing`;
	}
	await sql`delete from field_backups where day < (current_date - interval '30 days')
    and field_id in (select id from fields where farm_id = ${farmId})`;
}
function revMillis(value) {
	if (value instanceof Date) return value.getTime();
	const ms = Date.parse(String(value ?? ""));
	return Number.isFinite(ms) ? ms : NaN;
}
async function actorName(userId) {
	const sql = await getSql();
	try {
		return (await sql`select name from "user" where id = ${userId} limit 1`)[0]?.name || "Editor";
	} catch {
		return "Editor";
	}
}
async function userEmail(userId) {
	const sql = await getSql();
	try {
		return ((await sql`select email from "user" where id = ${userId} limit 1`)[0]?.email ?? "").trim().toLowerCase();
	} catch {
		return "";
	}
}
function isRole(value) {
	return value === "editor" || value === "viewer";
}
function cleanEmail(value) {
	const email = value.trim().toLowerCase();
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return null;
	return email;
}
var listBook_createServerFn_handler = createServerRpc({
	id: "337beaea64ec4fee0d69feaaf9997ce1c9135db6c7532157bd3f208e9a53fe26",
	name: "listBook",
	filename: "src/lib/field/server.ts"
}, (opts) => listBook.__executeServer(opts));
var listBook = createServerFn({ method: "GET" }).validator((input) => ({ farmId: input?.farmId ?? "" })).handler(listBook_createServerFn_handler, async ({ data }) => {
	const { getSessionUser } = await import("./verify.server-DJy4DL_o.mjs");
	const user = await getSessionUser().catch(() => null);
	if (!user) return {
		settings: { ...DEFAULT_SETTINGS },
		fields: [],
		access: "none"
	};
	const farm = await activeFarmOf(user.id, void 0, data.farmId);
	if (!farm) return {
		settings: { ...DEFAULT_SETTINGS },
		fields: [],
		access: "none"
	};
	await ensureDailyBackups(farm.farmId).catch(() => void 0);
	const [settings, fields] = await Promise.all([readSettings(farm.farmId), readFields(farm.farmId)]);
	return {
		settings,
		fields,
		access: "member"
	};
});
var myRole_createServerFn_handler = createServerRpc({
	id: "1914e5dcfeb1e955080dabadc5703eb268ead69dab2eaa8a8670d2232013b65c",
	name: "myRole",
	filename: "src/lib/field/server.ts"
}, (opts) => myRole.__executeServer(opts));
var myRole = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => ({ farmId: input?.farmId ?? "" })).handler(myRole_createServerFn_handler, async ({ context, data }) => {
	try {
		try {
			await joinInvitedFarms(context.userId);
		} catch {}
		const farm = await activeFarmOf(context.userId, void 0, data.farmId);
		if (!farm) return {
			role: "viewer",
			removed: false,
			removedFrom: null,
			members: [],
			invites: [],
			ownerId: null,
			requestStatus: "none",
			requests: [],
			lastActive: {},
			farm: null
		};
		const sql = await getSql();
		const removed = false;
		const removedFromValue = data.farmId ? await removedFrom(context.userId, data.farmId, sql) : null;
		const members = (await sql`
        select user_id, role, display_name, email from members
        where removed_at is null and farm_id = ${farm.farmId}
        order by created_at asc`).map((person) => ({
			user_id: person.user_id,
			role: memberAccess({
				role: person.role,
				removed_at: null
			}, {
				userId: person.user_id,
				ownerUserId: farm.ownerUserId
			}),
			display_name: person.display_name,
			email: person.email
		}));
		const manage = memberCanManage(farm.access);
		const invites = manage ? await sql`select email, role, created_at::text as created_at from invites where farm_id = ${farm.farmId} order by created_at asc` : [];
		let requestStatus = "none";
		try {
			const status = (await sql`select status from access_requests where farm_id = ${farm.farmId} and user_id = ${context.userId}`)[0]?.status;
			if (status === "pending" || status === "approved" || status === "declined") requestStatus = status;
		} catch {
			requestStatus = "none";
		}
		let requests = [];
		if (manage) try {
			requests = await sql`select user_id, display_name, email, created_at::text as created_at from access_requests where farm_id = ${farm.farmId} and status = 'pending' order by created_at asc`;
		} catch {
			requests = [];
		}
		const lastActive = {};
		if (manage) try {
			const active = await sql`
            select distinct on (actor_id) actor_id, created_at::text as at, summary
            from applied_ops
            where farm_id = ${farm.farmId}
            order by actor_id, created_at desc`;
			for (const row of active) lastActive[row.actor_id] = {
				at: row.at,
				summary: row.summary
			};
		} catch {}
		const farmShape = await myRoleFarmShape(sql, farm);
		const farms = await listActiveFarms(sql, context.userId);
		return {
			role: farm.role,
			removed,
			removedFrom: removedFromValue,
			members,
			invites,
			ownerId: farm.ownerUserId,
			requestStatus,
			requests,
			lastActive,
			farm: farmShape,
			farms: farms.map((f) => ({
				id: f.farmId,
				name: f.name,
				role: f.role,
				paid: f.paid
			}))
		};
	} catch {
		return {
			role: "viewer",
			removed: false,
			removedFrom: null,
			members: [],
			invites: [],
			ownerId: null,
			requestStatus: "none",
			requests: [],
			lastActive: {},
			farm: null
		};
	}
});
var saveSettings_createServerFn_handler = createServerRpc({
	id: "85457be9d7ab40d2d4e683e8e24e40076ba3cf7449ec274e69e8cbe7d75c1167",
	name: "saveSettings",
	filename: "src/lib/field/server.ts"
}, (opts) => saveSettings.__executeServer(opts));
var saveSettings = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveSettings_createServerFn_handler, async ({ context, data }) => {
	const farm = await activeFarmOf(context.userId, void 0, data.farmId);
	const role = farm?.role ?? "viewer";
	if (!farm) return {
		ok: false,
		reason: "View only"
	};
	if (role === "viewer") return {
		ok: false,
		reason: "View only"
	};
	const sql = await getSql();
	const stored = await readSettings(farm.farmId);
	const cleaned = typeof data.farmName === "string" ? cleanFarmName(data.farmName) : null;
	await sql`update settings set
      timezone = ${data.timezone},
      area_unit = ${data.areaUnit},
      volume_unit = ${data.volumeUnit},
      temp_unit = ${data.tempUnit},
      length_unit = ${data.lengthUnit},
      water_season_start = ${data.waterSeasonStart},
      labor_season_start = ${data.laborSeasonStart},
      headland_ft = ${data.headlandFt},
      farm_name = ${cleanFarmName(data.farmName)}
      where farm_id = ${farm.farmId}`;
	if (cleaned && cleaned !== stored.farmName) await sql`update farms set name = ${cleaned} where id = ${farm.farmId}`;
	return {
		ok: true,
		settings: await readSettings(farm.farmId)
	};
});
var nameFarm_createServerFn_handler = createServerRpc({
	id: "d9d88133506e54f9f5f6a8af9cbfe14d7e79d811f7ca2e8a1be7e8640e97de80",
	name: "nameFarm",
	filename: "src/lib/field/server.ts"
}, (opts) => nameFarm.__executeServer(opts));
var nameFarm = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(nameFarm_createServerFn_handler, async ({ data, context }) => {
	const userId = context.userId;
	if (!userId) return {
		ok: false,
		reason: "View only"
	};
	const sql = await getSql();
	return nameFarmCore(sql, userId, { name: data.name }, data.farmId || void 0);
});
var createFarm_createServerFn_handler = createServerRpc({
	id: "85024b15939f50456653ef4b2b6330c9eabe1dd356e44e149b254d9fd4f1fdc8",
	name: "createFarm",
	filename: "src/lib/field/server.ts"
}, (opts) => createFarm.__executeServer(opts));
var createFarm = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createFarm_createServerFn_handler, async ({ context }) => {
	const sql = await getSql();
	await lockUser(sql, context.userId);
	try {
		return await createEmptyFarm(sql, context.userId);
	} finally {
		await unlockUser(sql, context.userId);
	}
});
var setMemberRole_createServerFn_handler = createServerRpc({
	id: "fb4a7fc60e941f795662266c8a0f5f82b3d6b23bb8e81d36383631c65fdf85b5",
	name: "setMemberRole",
	filename: "src/lib/field/server.ts"
}, (opts) => setMemberRole.__executeServer(opts));
var setMemberRole = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(setMemberRole_createServerFn_handler, async ({ context, data }) => {
	const farm = await activeFarmOf(context.userId, void 0, data.farmId);
	if (!farm || !memberCanManage(farm.access)) return {
		ok: false,
		reason: "Only the owner can manage people."
	};
	if (!farm.paid) return {
		ok: false,
		reason: "Invites open once your farm is upgraded."
	};
	if (!isRole(data.role)) return {
		ok: false,
		reason: "Unknown role."
	};
	if (data.userId === farm.ownerUserId) return {
		ok: false,
		reason: "The book needs one admin."
	};
	if ((await (await getSql())`update members set role = ${data.role} where farm_id = ${farm.farmId} and user_id = ${data.userId} returning user_id`).length === 0) return {
		ok: false,
		reason: "That person is not on the book."
	};
	return { ok: true };
});
var inviteMember_createServerFn_handler = createServerRpc({
	id: "4d657fcc60b14186345939381be8156d000a78891b3c7e8772b6ea805737a11e",
	name: "inviteMember",
	filename: "src/lib/field/server.ts"
}, (opts) => inviteMember.__executeServer(opts));
var inviteMember = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(inviteMember_createServerFn_handler, async ({ context, data }) => {
	const farm = await activeFarmOf(context.userId, void 0, data.farmId);
	if (!farm || !memberCanManage(farm.access)) return {
		ok: false,
		reason: "Only the owner can manage people."
	};
	if (!farm.paid) return {
		ok: false,
		reason: "Invites open once your farm is upgraded."
	};
	const email = cleanEmail(data.email);
	if (!email) return {
		ok: false,
		reason: "Enter a full email address."
	};
	if (!isRole(data.role)) return {
		ok: false,
		reason: "Unknown role."
	};
	const sql = await getSql();
	const existing = await sql`select user_id from members where farm_id = ${farm.farmId} and lower(email) = ${email} limit 1`;
	if (existing[0]) {
		if (existing[0].user_id === farm.ownerUserId) return {
			ok: false,
			reason: "The book needs one admin."
		};
		await sql`update members set role = ${data.role}, removed_at = null where farm_id = ${farm.farmId} and user_id = ${existing[0].user_id}`;
		await sql`delete from invites where farm_id = ${farm.farmId} and lower(email) = ${email}`;
		return { ok: true };
	}
	await sql`insert into invites (farm_id, email, role) values (${farm.farmId}, ${email}, ${data.role})
      on conflict (farm_id, email) do update set role = excluded.role`;
	return { ok: true };
});
var removeAccess_createServerFn_handler = createServerRpc({
	id: "242f543b3c9b29e8dc761466fccc451485060fcf9730a6b0228a64e2c64fb0fe",
	name: "removeAccess",
	filename: "src/lib/field/server.ts"
}, (opts) => removeAccess.__executeServer(opts));
var removeAccess = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(removeAccess_createServerFn_handler, async ({ context, data }) => {
	const farm = await activeFarmOf(context.userId, void 0, data.farmId);
	if (!farm || !memberCanManage(farm.access)) return {
		ok: false,
		reason: "Only the owner can manage people."
	};
	if (!farm.paid) return {
		ok: false,
		reason: "Invites open once your farm is upgraded."
	};
	const sql = await getSql();
	if (data.email) {
		const email = cleanEmail(data.email);
		if (!email) return {
			ok: false,
			reason: "Enter a full email address."
		};
		await sql`delete from invites where farm_id = ${farm.farmId} and lower(email) = ${email}`;
	}
	if (data.userId) {
		if (data.userId === farm.ownerUserId) return {
			ok: false,
			reason: "The book needs one admin."
		};
		await sql`update members set role = 'viewer', removed_at = now() where farm_id = ${farm.farmId} and user_id = ${data.userId}`;
	}
	return { ok: true };
});
var requestEditor_createServerFn_handler = createServerRpc({
	id: "5fbc2de0a1343ee55bb059a06af455cdde90e6530668bd5730f5626b16b3bbe9",
	name: "requestEditor",
	filename: "src/lib/field/server.ts"
}, (opts) => requestEditor.__executeServer(opts));
var requestEditor = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({ farmId: input?.farmId ?? "" })).handler(requestEditor_createServerFn_handler, async ({ context, data }) => {
	const farm = await activeFarmOf(context.userId, void 0, data.farmId);
	const role = farm?.role ?? "viewer";
	if (!farm) return {
		ok: false,
		reason: "Only the owner can manage people."
	};
	if (!farm.paid) return {
		ok: false,
		reason: "Invites open once your farm is upgraded."
	};
	if (role !== "viewer") return {
		ok: false,
		reason: "Only a viewer can ask."
	};
	const sql = await getSql();
	const name = await actorName(context.userId);
	const email = await userEmail(context.userId);
	await sql`insert into access_requests (farm_id, user_id, display_name, email, status, created_at)
      values (${farm.farmId}, ${context.userId}, ${name}, ${email}, 'pending', now())
      on conflict (farm_id, user_id) do update set
        display_name = excluded.display_name,
        email = case when excluded.email <> '' then excluded.email else access_requests.email end,
        status = 'pending',
        created_at = now(),
        decided_by = null,
        decided_at = null`;
	return { ok: true };
});
var decideRequest_createServerFn_handler = createServerRpc({
	id: "8a4f2b3753b7b29478024c6cccb336c08b34dcd24802db09bf225f3381089a54",
	name: "decideRequest",
	filename: "src/lib/field/server.ts"
}, (opts) => decideRequest.__executeServer(opts));
var decideRequest = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(decideRequest_createServerFn_handler, async ({ context, data }) => {
	const farm = await activeFarmOf(context.userId, void 0, data.farmId);
	if (!farm || !memberCanManage(farm.access)) return {
		ok: false,
		reason: "Only the owner can manage people."
	};
	if (!farm.paid) return {
		ok: false,
		reason: "Invites open once your farm is upgraded."
	};
	const sql = await getSql();
	if (data.approve) {
		if (data.userId === farm.ownerUserId) return {
			ok: false,
			reason: "The book needs one admin."
		};
		if ((await sql`update members set role = 'editor' where farm_id = ${farm.farmId} and user_id = ${data.userId} returning user_id`).length === 0) return {
			ok: false,
			reason: "That person is not on the book."
		};
		await sql`update access_requests set status = 'approved', decided_by = ${context.userId}, decided_at = now() where farm_id = ${farm.farmId} and user_id = ${data.userId}`;
	} else if ((await sql`update access_requests set status = 'declined', decided_by = ${context.userId}, decided_at = now() where farm_id = ${farm.farmId} and user_id = ${data.userId} returning user_id`).length === 0) return {
		ok: false,
		reason: "No request."
	};
	return { ok: true };
});
var personRecent_createServerFn_handler = createServerRpc({
	id: "c6b8e99e895ea2b5e33a64a2a7a7cb4f6766027772ed41f4a7a1bd2c9b219da7",
	name: "personRecent",
	filename: "src/lib/field/server.ts"
}, (opts) => personRecent.__executeServer(opts));
var personRecent = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(personRecent_createServerFn_handler, async ({ context, data }) => {
	try {
		const farm = await activeFarmOf(context.userId, void 0, data.farmId);
		if (!farm || !memberCanManage(farm.access)) return {
			ok: false,
			reason: "Only the owner can manage people.",
			rows: []
		};
		return {
			ok: true,
			rows: await (await getSql())`
        select summary, created_at::text as created_at
        from applied_ops
        where actor_id = ${data.userId} and farm_id = ${farm.farmId}
        order by created_at desc
        limit 3`
		};
	} catch {
		return {
			ok: false,
			reason: "Hidden",
			rows: []
		};
	}
});
var syncBatch_createServerFn_handler = createServerRpc({
	id: "4ba30f6bbd0a472b1a399067e828f51a0d52a5337a55b2f198e83c98df0e95fa",
	name: "syncBatch",
	filename: "src/lib/field/server.ts"
}, (opts) => syncBatch.__executeServer(opts));
var syncBatch = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(syncBatch_createServerFn_handler, async ({ context, data }) => {
	const farm = await activeFarmOf(context.userId, void 0, data.farmId);
	const role = farm?.role ?? "viewer";
	if (!farm) return {
		ok: false,
		reason: "View only"
	};
	if (role === "viewer") return {
		ok: false,
		reason: "View only"
	};
	if (!Array.isArray(data.ops) || data.ops.length > 50) return {
		ok: false,
		reason: "Send at most 50 edits at a time."
	};
	const sql = await getSql();
	await repairBlankLabor(sql, farm.farmId).catch(() => void 0);
	await restoreClearedVines(sql, farm.farmId).catch(() => void 0);
	const name = await actorName(context.userId);
	for (const op of data.ops) if (!op || typeof op.id !== "string" || typeof op.fieldId !== "string" || typeof op.type !== "string") return {
		ok: false,
		reason: "An edit was incomplete."
	};
	if (data.ops.some((op) => laborMissing(op))) throw new Response(JSON.stringify({ error: "Category and date required" }), {
		status: 400,
		headers: {
			"content-type": "application/json; charset=utf-8",
			"cache-control": "no-store"
		}
	});
	const applied = [];
	const rejected = [];
	let conflict = false;
	const conflictReason = "A newer edit is already saved.";
	for (const original of data.ops) {
		let op = original;
		const unpaid = unpaidApplyPlanReason(farm.paid, op.type);
		if (unpaid) {
			rejected.push({
				id: op.id,
				reason: unpaid
			});
			continue;
		}
		const clientId = "clientId" in op && typeof op.clientId === "string" ? op.clientId : "";
		const located = await sql`select farm_id from fields where id = ${op.fieldId} limit 1`;
		if (located[0] && located[0].farm_id !== farm.farmId) {
			rejected.push({
				id: op.id,
				reason: "That field is not on this phone."
			});
			continue;
		}
		const raw = await sql`
        select op_id, status, reason, field_id from applied_ops
        where farm_id = ${farm.farmId} and (op_id = ${op.id} or (${clientId} <> '' and op_id = ${clientId}))`;
		const existing = opRowsForField(raw, op.fieldId);
		const exact = existing.find((row) => row.op_id === op.id);
		const prior = exact ?? existing[0];
		if (appliedOpRepeat(existing, op.id, clientId, laborWrite(op))) {
			const row = await sql`select id from fields where id = ${op.fieldId} and farm_id = ${farm.farmId}`;
			if (!replayAppliedWithoutRow(op, !!row[0])) {
				applied.push(op.id);
				continue;
			}
		}
		if (op.type === "paint" && op.proofKind === "clear") {
			await sql`insert into applied_ops
          (farm_id, op_id, field_id, actor_id, actor_name, op_type, base_version, touched, structural, status, summary)
          values (${farm.farmId}, ${op.id}, ${op.fieldId}, ${context.userId}, ${name}, ${op.type}, ${op.baseVersion}, ${JSON.stringify([])}::jsonb, false, 'applied', ${summarizeOp(op)})
          on conflict (op_id) do nothing`;
			applied.push(op.id);
			continue;
		}
		if (exact?.status === "rejected" || !exact && prior?.status === "rejected") {
			const rejectedRow = exact?.status === "rejected" ? exact : prior;
			if (rejectedRow?.reason === "That field is not on this phone.") await sql`delete from applied_ops where farm_id = ${farm.farmId} and op_id = ${op.id}`;
			else if (exact?.status === "rejected" || !laborWrite(op)) {
				rejected.push({
					id: op.id,
					reason: rejectedRow?.reason || "Rejected"
				});
				continue;
			}
		}
		const rows = await sql`select id, doc, version, deleted_at::text as deleted_at from fields where id = ${op.fieldId} and farm_id = ${farm.farmId}`;
		let doc = rows[0] ? asDoc(rows[0].doc) : null;
		if (doc && rows[0]) {
			doc.id = rows[0].id;
			doc.version = Number(rows[0].version);
			doc.deletedAt = rows[0].deleted_at;
		}
		if (laborWrite(op) && doc) {
			const laborOp = op;
			const prev = doc.labor.find((item) => item.id === laborOp.entry.id);
			if (prev && sameLaborEntry(prev, laborOp.entry)) {
				await sql`insert into applied_ops
            (farm_id, op_id, field_id, actor_id, actor_name, op_type, base_version, touched, structural, status, summary)
            values (${farm.farmId}, ${op.id}, ${op.fieldId}, ${context.userId}, ${name}, ${op.type}, ${op.baseVersion}, ${JSON.stringify([])}::jsonb, false, 'applied', ${summarizeOp(op)})
            on conflict (op_id) do nothing`;
				applied.push(op.id);
				continue;
			}
		}
		const at = "at" in op && typeof op.at === "string" && !Number.isNaN(Date.parse(op.at)) ? op.at : (/* @__PURE__ */ new Date()).toISOString();
		if (laborWrite(op)) op = {
			...op,
			entry: {
				...op.entry,
				userId: context.userId,
				savedBy: name,
				updatedAt: at,
				deviceId: op.deviceId || op.entry.deviceId || "",
				deviceLabel: op.deviceLabel || op.entry.deviceLabel || ""
			}
		};
		if (op.type === "labor.bulkAdd") op = {
			...op,
			entries: op.entries.map((entry) => ({
				...entry,
				userId: context.userId,
				savedBy: name,
				updatedAt: entry.updatedAt || at,
				deviceId: op.deviceId || entry.deviceId || "",
				deviceLabel: op.deviceLabel || entry.deviceLabel || ""
			}))
		};
		if (op.type === "paint") op = {
			...op,
			savedBy: name
		};
		if (op.type === "paint" && doc) {
			const revRows = await sql`
          select row_n, vine_n, updated_at from vine_marks
          where field_id = ${op.fieldId} and deleted_at is null
          order by updated_at asc`;
			const revs = /* @__PURE__ */ new Map();
			for (const row of revRows) {
				const ms = revMillis(row.updated_at);
				if (Number.isFinite(ms)) revs.set(`${row.row_n}:${row.vine_n}`, new Date(ms).toISOString());
			}
			const merged = applyPaintNewest(doc, {
				...op,
				at
			}, revs);
			if (merged.skipped.length) {
				conflict = true;
				await sql`insert into applied_ops
            (farm_id, op_id, field_id, actor_id, actor_name, op_type, base_version, touched, structural, status, reason, summary)
            values (${farm.farmId}, ${op.id}, ${op.fieldId}, ${context.userId}, ${name}, ${op.type}, ${op.baseVersion}, ${JSON.stringify(merged.skipped)}::jsonb, false, 'rejected', ${conflictReason}, ${summarizeOp(op)})
            on conflict (op_id) do nothing`;
				rejected.push({
					id: op.id,
					reason: conflictReason
				});
				await noteWrite(sql, {
					op,
					doc,
					userId: context.userId,
					result: "409_conflict"
				});
				continue;
			}
			op = {
				...op,
				at,
				cells: merged.kept
			};
		}
		if (laborWrite(op)) {
			const prior = await sql`select updated_at from labor_revs where entry_id = ${op.entry.id}`;
			const prevMs = prior[0] ? revMillis(prior[0].updated_at) : NaN;
			if (Number.isFinite(prevMs) && prevMs > Date.parse(at)) {
				conflict = true;
				await sql`insert into applied_ops
            (farm_id, op_id, field_id, actor_id, actor_name, op_type, base_version, touched, structural, status, reason, summary)
            values (${farm.farmId}, ${op.id}, ${op.fieldId}, ${context.userId}, ${name}, ${op.type}, ${op.baseVersion}, ${JSON.stringify([])}::jsonb, false, 'rejected', ${conflictReason}, ${summarizeOp(op)})
            on conflict (op_id) do nothing`;
				rejected.push({
					id: op.id,
					reason: conflictReason
				});
				await noteWrite(sql, {
					op,
					doc,
					userId: context.userId,
					result: "409_conflict"
				});
				continue;
			}
		}
		if (op.type === "field.replace" && doc && op.baseVersion === 0 && doc.version > 0) {
			const incoming = normalizeDoc(op.doc);
			const prior = normalizeDoc(doc);
			const dropped = /* @__PURE__ */ new Set([...droppedIdSet(prior), ...droppedIdSet(incoming)]);
			const fertilizers = omitDropped(unionSends(prior.fertilizers, incoming.fertilizers), dropped);
			const sprays = omitDropped(unionSends(prior.sprays, incoming.sprays), dropped);
			const droppedSends = unionSends(prior.droppedSends, incoming.droppedSends);
			const sameIds = (left, right) => left.length === right.length && left.every((row, index) => row.id === right[index]?.id);
			if (!sameIds(fertilizers, prior.fertilizers) || !sameIds(sprays, prior.sprays) || droppedSends.length !== (prior.droppedSends?.length ?? 0)) {
				const version = prior.version + 1;
				const next = {
					...prior,
					fertilizers,
					sprays
				};
				if (droppedSends.length) next.droppedSends = droppedSends;
				else delete next.droppedSends;
				next.version = version;
				next.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
				next.updatedBy = name;
				const deviceId = typeof op.deviceId === "string" ? op.deviceId.slice(0, 80) : "";
				await sql`update fields set name = ${next.name}, version = ${version},
            deleted_at = ${next.deletedAt}, user_id = ${context.userId}, device_id = ${deviceId}, doc = ${JSON.stringify(next)}::jsonb, updated_at = now()
            where id = ${op.fieldId} and farm_id = ${farm.farmId}`;
				await sql`insert into applied_ops
            (farm_id, op_id, field_id, actor_id, actor_name, op_type, base_version, version_after, touched, structural, status, summary)
            values (${farm.farmId}, ${op.id}, ${op.fieldId}, ${context.userId}, ${name}, ${op.type}, ${op.baseVersion}, ${version}, ${JSON.stringify([])}::jsonb, true, 'applied', ${summarizeOp(op)})
            on conflict (op_id) do nothing`;
			}
			applied.push(op.id);
			continue;
		}
		const result = applyOp(doc, op);
		if (!result.ok) {
			if (result.reason !== "That field is not on this phone.") await sql`insert into applied_ops
            (farm_id, op_id, field_id, actor_id, actor_name, op_type, base_version, touched, structural, status, reason, summary)
            values (${farm.farmId}, ${op.id}, ${op.fieldId}, ${context.userId}, ${name}, ${op.type}, ${op.baseVersion}, ${JSON.stringify([])}::jsonb, false, 'rejected', ${result.reason}, ${summarizeOp(op)})
            on conflict (op_id) do nothing`;
			rejected.push({
				id: op.id,
				reason: result.reason
			});
			continue;
		}
		const version = (doc?.version ?? 0) + 1;
		result.doc.version = version;
		result.doc.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
		result.doc.updatedBy = name;
		const touched = touchedCells(doc, op);
		const structural = isStructural(op);
		const deviceId = typeof op.deviceId === "string" ? op.deviceId.slice(0, 80) : "";
		if (rows[0]) await sql`update fields set name = ${result.doc.name}, version = ${version},
          deleted_at = ${result.doc.deletedAt}, user_id = ${context.userId}, device_id = ${deviceId}, doc = ${JSON.stringify(result.doc)}::jsonb, updated_at = now()
          where id = ${op.fieldId} and farm_id = ${farm.farmId}`;
		else if (op.type !== "field.purge") await sql`insert into fields (farm_id, id, name, version, deleted_at, user_id, device_id, doc)
          values (${farm.farmId}, ${result.doc.id}, ${result.doc.name}, ${version}, ${result.doc.deletedAt}, ${context.userId}, ${deviceId}, ${JSON.stringify(result.doc)}::jsonb)`;
		if (op.type === "paint") {
			const marks = JSON.stringify(op.cells.map((cell) => ({
				row_n: cell.r,
				vine_n: cell.v,
				state: cell.state
			})));
			await sql`update vine_marks set deleted_at = ${at}::timestamptz
          where field_id = ${op.fieldId}
            and deleted_at is null
            and (row_n, vine_n) in (
              select x.row_n, x.vine_n
              from jsonb_to_recordset(${marks}::jsonb) as x(row_n int, vine_n int, state text)
            )`;
			await sql`insert into vine_marks (field_id, row_n, vine_n, state, updated_at, user_id, device_id, deleted_at)
          select ${op.fieldId}, x.row_n, x.vine_n, x.state, ${at}::timestamptz, ${context.userId}, ${deviceId}, null
          from jsonb_to_recordset(${marks}::jsonb) as x(row_n int, vine_n int, state text)`;
		}
		if (laborWrite(op)) await persistLabor(sql, op.fieldId, op.entry, at, context.userId, deviceId);
		if (op.type === "labor.bulkAdd") for (const entry of op.entries) await persistLabor(sql, op.fieldId, entry, at, context.userId, deviceId);
		if (op.type === "labor.delete") await sql`update labor_revs set deleted_at = ${at}::timestamptz, updated_at = ${at}::timestamptz, user_id = ${context.userId}, device_id = ${deviceId}
          where entry_id = ${op.entryId} and (deleted_at is null or deleted_at < ${at}::timestamptz)`;
		await sql`insert into applied_ops
        (farm_id, op_id, field_id, actor_id, actor_name, op_type, base_version, version_after, touched, structural, status, summary)
        values (${farm.farmId}, ${op.id}, ${op.fieldId}, ${context.userId}, ${name}, ${op.type}, ${op.baseVersion}, ${version}, ${JSON.stringify(touched)}::jsonb, ${structural}, 'applied', ${summarizeOp(op)})
        on conflict (op_id) do nothing`;
		if (clientId && clientId !== op.id && (op.type === "paint" || laborWrite(op) || op.type === "labor.bulkAdd")) await sql`insert into applied_ops
          (farm_id, op_id, field_id, actor_id, actor_name, op_type, base_version, touched, structural, status, summary)
          values (${farm.farmId}, ${clientId}, ${op.fieldId}, ${context.userId}, ${name}, ${op.type}, ${op.baseVersion}, ${JSON.stringify([])}::jsonb, false, 'applied', ${summarizeOp(op)})
          on conflict (op_id) do nothing`;
		applied.push(op.id);
		await noteWrite(sql, {
			op,
			doc,
			userId: context.userId,
			result: "ok"
		});
	}
	await ensureDailyBackups(farm.farmId).catch(() => void 0);
	await repairBlankLabor(sql, farm.farmId).catch(() => void 0);
	await restoreClearedVines(sql, farm.farmId).catch(() => void 0);
	return {
		ok: true,
		paused: false,
		stale: conflict,
		applied,
		rejected,
		fields: await readFields(farm.farmId)
	};
});
var fieldHistory_createServerFn_handler = createServerRpc({
	id: "c8e7c67b7c650e59279942a24f81e13d6dac925ea1935bc3ab8f17d075ca5036",
	name: "fieldHistory",
	filename: "src/lib/field/server.ts"
}, (opts) => fieldHistory.__executeServer(opts));
var fieldHistory = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => {
	if (typeof input === "string") return {
		fieldId: input.slice(0, 80),
		farmId: ""
	};
	return {
		fieldId: (input?.fieldId ?? "").slice(0, 80),
		farmId: input?.farmId ?? ""
	};
}).handler(fieldHistory_createServerFn_handler, async ({ context, data }) => {
	const fieldId = data.fieldId;
	if (!fieldId) return [];
	if (!memberCanRead(await memberAccessOf(context.userId, void 0, data.farmId))) return [];
	const farm = await activeFarmOf(context.userId, void 0, data.farmId);
	if (!farm || !await fieldInFarm(fieldId, farm.farmId)) return [];
	try {
		return await (await getSql())`select op_id, actor_name, summary, status, reason, created_at::text as created_at
        from applied_ops where field_id = ${fieldId} and farm_id = ${farm.farmId}
        order by created_at desc limit 200`;
	} catch {
		return [];
	}
});
//#endregion
export { createFarm_createServerFn_handler, decideRequest_createServerFn_handler, fieldHistory_createServerFn_handler, inviteMember_createServerFn_handler, listBook_createServerFn_handler, myRole_createServerFn_handler, nameFarm_createServerFn_handler, personRecent_createServerFn_handler, removeAccess_createServerFn_handler, requestEditor_createServerFn_handler, saveSettings_createServerFn_handler, setMemberRole_createServerFn_handler, syncBatch_createServerFn_handler };

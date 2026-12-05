import { Y as notFound } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as getSql } from "./db-hj5oi4D6.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { c as handleMasterRequest, l as handleSetFarmPaid, o as handleMasterAccess, s as handleMasterFarms } from "./handler-Cmp9MdH9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/master-fns-DDv7lVNk.js
async function loadMasterFarms(sql) {
	return (await sql.query("select f.id, f.name, f.paid, coalesce(u.name, '') as owner_name, (select count(*)::int from fields x where x.farm_id = f.id and x.deleted_at is null and coalesce(x.is_sample, false) = false) as fields, (select count(*)::int from members m where m.farm_id = f.id and m.removed_at is null) as people from farms f left join \"user\" u on u.id = f.owner_user_id order by f.created_at asc, f.id asc")).map((row) => ({
		id: row.id,
		name: row.name.trim() || "Farm",
		paid: !!row.paid,
		ownerName: row.owner_name,
		fields: Number(row.fields),
		people: Number(row.people)
	}));
}
async function flipFarmPaid(sql, farmId, paid, userId) {
	if ((await sql.query("with flipped as (update farms set paid = $1 where id = $2 and paid is distinct from $1 returning id, name) insert into owner_audit (user_id, action, path, detail) select $3, 'paid', '/master', jsonb_build_object('farmId', id, 'name', name, 'paid', $1::boolean) from flipped returning id", [
		paid,
		farmId,
		userId
	])).length > 0) return {
		ok: true,
		farmId,
		paid,
		changed: true
	};
	const rows = await sql.query("select paid from farms where id = $1", [farmId]);
	if (rows.length === 0) return {
		ok: false,
		reason: "No such farm."
	};
	return {
		ok: true,
		farmId,
		paid: !!rows[0].paid,
		changed: false
	};
}
/** Signed-out (or auth off / failing) is nulls, never a throw: /master must 404, not 401. */
async function sessionUser() {
	const { getSessionUser } = await import("./verify.server-DJy4DL_o.mjs");
	const user = await getSessionUser().catch(() => null);
	return {
		id: user?.id ?? null,
		email: user?.email ?? null
	};
}
/** SELECT only. Columns follow the live migrations, not the GitHub guesses. */
async function loadMasterInput(sql) {
	const [users] = await sql`select count(*)::int as n from "user"`;
	const fields = await sql`
    select id, doc, (deleted_at is not null) as deleted, coalesce(is_sample, false) as sample from fields`;
	const sends = await sql`
    select id, field_id, (deleted_at is not null) as deleted, body from send_records`;
	const stock = await sql`
    select id, kind, (deleted_at is not null) as deleted, body from stock_records`;
	const device = await sql`
    select store, id, field_id, (deleted_at is not null) as deleted, body from device_records where store = 'lab-report'`;
	const stages = await sql`
    select id, field_id, (deleted_at is not null) as deleted, season from stage_records`;
	const writes = await sql`
    select actor_id as user_id, created_at::text as at from applied_ops
    union all
    select null::text as user_id, "at"::text as at from write_events`;
	const obj = (value) => {
		const parsed = typeof value === "string" ? JSON.parse(value) : value;
		return parsed && typeof parsed === "object" ? parsed : {};
	};
	return {
		accounts: Number(users?.n ?? 0),
		fields: fields.map((row) => {
			const doc = obj(row.doc);
			return {
				id: row.id,
				lat: typeof doc.lat === "number" ? doc.lat : null,
				deleted: row.deleted,
				sample: row.sample,
				doc
			};
		}),
		sends: sends.map((row) => {
			const entry = obj(obj(row.body).entry);
			return {
				id: row.id,
				fieldId: row.field_id,
				deleted: row.deleted,
				entry: {
					date: typeof entry.date === "string" ? entry.date : null,
					planSeason: typeof entry.planSeason === "number" ? entry.planSeason : null
				}
			};
		}),
		stages: stages.map((row) => ({
			id: row.id,
			fieldId: row.field_id,
			deleted: row.deleted,
			season: typeof row.season === "number" ? row.season : null
		})),
		stock: stock.map((row) => {
			const body = obj(row.body);
			return {
				id: row.id,
				kind: row.kind,
				deleted: row.deleted,
				date: typeof body.date === "string" ? body.date : null
			};
		}),
		device: device.map((row) => ({
			store: row.store,
			id: row.id,
			fieldId: row.field_id,
			deleted: row.deleted,
			body: obj(row.body)
		})),
		writes: writes.map((row) => ({
			userId: row.user_id,
			at: row.at
		}))
	};
}
async function insertOwnerAudit(sql, row) {
	await sql`insert into owner_audit (user_id, action, path, detail)
    values (${row.userId}, ${row.action}, ${row.path}, ${JSON.stringify(row.detail)}::jsonb)`;
}
var getMasterTotals_createServerFn_handler = createServerRpc({
	id: "7551789034345a878d7e546c7fcbd93d6c33535d65e858c65da03205f5ab46e4",
	name: "getMasterTotals",
	filename: "src/lib/master/master-fns.ts"
}, (opts) => getMasterTotals.__executeServer(opts));
var getMasterTotals = createServerFn({ method: "GET" }).handler(getMasterTotals_createServerFn_handler, async () => {
	const sql = await getSql();
	const session = await sessionUser();
	const result = await handleMasterRequest({
		userId: session.id,
		userEmail: session.email,
		now: (/* @__PURE__ */ new Date()).toISOString(),
		loadInput: () => loadMasterInput(sql),
		insertAudit: (row) => insertOwnerAudit(sql, row)
	});
	if (result.status === 404) throw notFound();
	return result.totals;
});
var getMasterFarms_createServerFn_handler = createServerRpc({
	id: "f76876246e621a8489cf481018be19493332b19bbc8e9e764efdd212a39e640d",
	name: "getMasterFarms",
	filename: "src/lib/master/master-fns.ts"
}, (opts) => getMasterFarms.__executeServer(opts));
var getMasterFarms = createServerFn({ method: "GET" }).handler(getMasterFarms_createServerFn_handler, async () => {
	const sql = await getSql();
	const session = await sessionUser();
	const result = await handleMasterFarms({
		userId: session.id,
		userEmail: session.email,
		loadFarms: () => loadMasterFarms(sql)
	});
	if (result.status === 404) throw notFound();
	return result.farms;
});
var setFarmPaid_createServerFn_handler = createServerRpc({
	id: "08c96f12d29c9455fe0fd1dd70d320c928daab726039ac5515c5ed396cbccd06",
	name: "setFarmPaid",
	filename: "src/lib/master/master-fns.ts"
}, (opts) => setFarmPaid.__executeServer(opts));
var setFarmPaid = createServerFn({ method: "POST" }).validator((input) => input).handler(setFarmPaid_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	const session = await sessionUser();
	const result = await handleSetFarmPaid({
		userId: session.id,
		userEmail: session.email,
		farmId: data.farmId,
		paid: data.paid,
		flip: (farmId, paid, userId) => flipFarmPaid(sql, farmId, paid, userId)
	});
	if (result.status === 404) throw notFound();
	return result.result;
});
var masterAccess_createServerFn_handler = createServerRpc({
	id: "ed528591967dbef9a9427a59b9faceba245d38dd6085876481ded99bd8afd6be",
	name: "masterAccess",
	filename: "src/lib/master/master-fns.ts"
}, (opts) => masterAccess.__executeServer(opts));
var masterAccess = createServerFn({ method: "GET" }).handler(masterAccess_createServerFn_handler, async () => {
	const session = await sessionUser();
	return handleMasterAccess({ userEmail: session.email });
});
//#endregion
export { getMasterFarms_createServerFn_handler, getMasterTotals_createServerFn_handler, masterAccess_createServerFn_handler, setFarmPaid_createServerFn_handler };

import { a as getSql } from "./db-hj5oi4D6.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { t as authMiddleware } from "./middleware-nEwqix8i.mjs";
import { d as memberCanRead, f as memberCanWrite, t as activeFarmOf } from "./farm-access-D9Dy4xIs.mjs";
import { t as memberAccessOf } from "./member-access-QMaInae5.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/device-sync-Di2OyAib.js
function asRecord(value) {
	if (!value || typeof value !== "object") return null;
	const row = value;
	if (typeof row.store !== "string" || !row.store) return null;
	if (typeof row.id !== "string" || !row.id) return null;
	if (typeof row.updatedAt !== "string" || !row.updatedAt) return null;
	const body = row.body && typeof row.body === "object" ? row.body : {};
	return {
		store: row.store.slice(0, 80),
		id: row.id.slice(0, 200),
		fieldId: typeof row.fieldId === "string" ? row.fieldId.slice(0, 200) : "",
		body,
		updatedAt: row.updatedAt,
		deletedAt: typeof row.deletedAt === "string" && row.deletedAt ? row.deletedAt : null
	};
}
/** G-0: true for anyone who may not write (viewer, removed, or no members row). The name is kept for its callers. */
async function viewer(userId, preferredFarmId) {
	return !memberCanWrite(await memberAccessOf(userId, void 0, preferredFarmId));
}
/** Signed-in device settings. A newer stamp replaces the row. Tombstones stay. */
var syncDeviceRecords_createServerFn_handler = createServerRpc({
	id: "be2d6707e0c6c11aac2e0948b626ea9761a0f7d9efc424b6c935152821b27efb",
	name: "syncDeviceRecords",
	filename: "src/lib/field/device-sync.ts"
}, (opts) => syncDeviceRecords.__executeServer(opts));
var syncDeviceRecords = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(syncDeviceRecords_createServerFn_handler, async ({ context, data }) => {
	if (await viewer(context.userId, data.farmId)) return {
		ok: false,
		reason: "View only",
		records: []
	};
	const farm = await activeFarmOf(context.userId, void 0, data.farmId);
	if (!farm) return {
		ok: false,
		reason: "View only",
		records: []
	};
	const sql = await getSql();
	const deviceId = typeof data.deviceId === "string" ? data.deviceId.slice(0, 80) : "";
	const incoming = (Array.isArray(data.records) ? data.records : []).slice(0, 400).map(asRecord).filter((row) => row != null);
	for (const rec of incoming) {
		const deleted = rec.deletedAt;
		await sql`insert into device_records (farm_id, store, id, field_id, body, updated_at, deleted_at, user_id, device_id)
        values (${farm.farmId}, ${rec.store}, ${rec.id}, ${rec.fieldId}, ${JSON.stringify(rec.body)}::jsonb, ${rec.updatedAt}, ${deleted}, ${context.userId}, ${deviceId})
        on conflict (farm_id, store, id) do update set
          field_id = excluded.field_id,
          body = excluded.body,
          updated_at = excluded.updated_at,
          deleted_at = excluded.deleted_at,
          user_id = excluded.user_id,
          device_id = excluded.device_id
        where device_records.updated_at < excluded.updated_at`;
	}
	return {
		ok: true,
		records: (await sql`
      select store, id, field_id, body, updated_at::text as updated_at, deleted_at::text as deleted_at
      from device_records
      where farm_id = ${farm.farmId}
      order by updated_at asc`).map((row) => ({
			store: row.store,
			id: row.id,
			fieldId: row.field_id ?? "",
			body: row.body,
			updatedAt: row.updated_at,
			deletedAt: row.deleted_at
		}))
	};
});
var saveDeviceSnapshot_createServerFn_handler = createServerRpc({
	id: "ec885748f940320be47d6f2d60a946514e470226bebf573edd9a06046cee2a0c",
	name: "saveDeviceSnapshot",
	filename: "src/lib/field/device-sync.ts"
}, (opts) => saveDeviceSnapshot.__executeServer(opts));
var saveDeviceSnapshot = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveDeviceSnapshot_createServerFn_handler, async ({ context, data }) => {
	if (await viewer(context.userId, data.farmId)) return {
		ok: false,
		reason: "View only",
		id: ""
	};
	const farm = await activeFarmOf(context.userId, void 0, data.farmId);
	if (!farm) return {
		ok: false,
		reason: "View only",
		id: ""
	};
	const id = typeof data.id === "string" ? data.id.slice(0, 200) : "";
	if (!id) return {
		ok: false,
		reason: "Missing snapshot",
		id: ""
	};
	const deviceId = typeof data.deviceId === "string" ? data.deviceId.slice(0, 80) : "";
	const keys = data.keys && typeof data.keys === "object" ? data.keys : {};
	const bytes = JSON.stringify(keys).length;
	const sql = await getSql();
	const existing = await sql`select farm_id from device_snapshots where id = ${id} limit 1`;
	if (existing[0]) return existing[0].farm_id === farm.farmId ? {
		ok: true,
		id
	} : {
		ok: true,
		id
	};
	await sql`insert into device_snapshots (farm_id, id, device_id, user_id, bytes, keys)
      values (${farm.farmId}, ${id}, ${deviceId}, ${context.userId}, ${bytes}, ${JSON.stringify(keys)}::jsonb)
      on conflict (id) do nothing`;
	return {
		ok: true,
		id
	};
});
var putLabFile_createServerFn_handler = createServerRpc({
	id: "85c7fd328590df8606dc45ffd12ab461263bc19f5decd59005fc2e1a896db687",
	name: "putLabFile",
	filename: "src/lib/field/device-sync.ts"
}, (opts) => putLabFile.__executeServer(opts));
var putLabFile = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(putLabFile_createServerFn_handler, async ({ context, data }) => {
	if (await viewer(context.userId, data.farmId)) return {
		ok: false,
		reason: "View only",
		reportId: ""
	};
	const farm = await activeFarmOf(context.userId, void 0, data.farmId);
	if (!farm) return {
		ok: false,
		reason: "View only",
		reportId: ""
	};
	const reportId = typeof data.reportId === "string" ? data.reportId.slice(0, 200) : "";
	const fileData = typeof data.data === "string" ? data.data : "";
	if (!reportId || !fileData) return {
		ok: false,
		reason: "Missing file",
		reportId
	};
	const fileName = typeof data.fileName === "string" ? data.fileName.slice(0, 200) : "";
	const updatedAt = typeof data.updatedAt === "string" && data.updatedAt ? data.updatedAt : (/* @__PURE__ */ new Date()).toISOString();
	const sql = await getSql();
	const existing = await sql`select farm_id from lab_files where report_id = ${reportId} limit 1`;
	if (existing[0] && existing[0].farm_id !== farm.farmId) return {
		ok: false,
		reason: "Missing file",
		reportId
	};
	await sql`insert into lab_files (farm_id, report_id, file_name, data, updated_at)
      values (${farm.farmId}, ${reportId}, ${fileName}, ${fileData}, ${updatedAt})
      on conflict (report_id) do update set
        file_name = excluded.file_name,
        data = excluded.data,
        updated_at = excluded.updated_at,
        deleted_at = null
      where lab_files.updated_at < excluded.updated_at and lab_files.farm_id = ${farm.farmId}`;
	return {
		ok: true,
		reportId
	};
});
var getLabFile_createServerFn_handler = createServerRpc({
	id: "0286ba80e73d53e64862bcc2c97315f81fda157f73416965f0b807ded974fb2a",
	name: "getLabFile",
	filename: "src/lib/field/device-sync.ts"
}, (opts) => getLabFile.__executeServer(opts));
var getLabFile = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(getLabFile_createServerFn_handler, async ({ context, data }) => {
	const reportId = typeof data.reportId === "string" ? data.reportId.slice(0, 200) : "";
	if (!reportId) return {
		ok: false,
		reason: "Missing file"
	};
	if (!memberCanRead(await memberAccessOf(context.userId, void 0, data.farmId))) return {
		ok: false,
		reason: "Missing file"
	};
	const farm = await activeFarmOf(context.userId, void 0, data.farmId);
	if (!farm) return {
		ok: false,
		reason: "Missing file"
	};
	const row = (await (await getSql())`
      select report_id, file_name, data, deleted_at::text as deleted_at
      from lab_files
      where report_id = ${reportId} and farm_id = ${farm.farmId}
      limit 1`)[0];
	if (!row || row.deleted_at) return {
		ok: false,
		reason: "Missing file"
	};
	return {
		ok: true,
		reportId: row.report_id,
		fileName: row.file_name,
		data: row.data
	};
});
//#endregion
export { getLabFile_createServerFn_handler, putLabFile_createServerFn_handler, saveDeviceSnapshot_createServerFn_handler, syncDeviceRecords_createServerFn_handler };

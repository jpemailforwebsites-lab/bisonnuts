import { a as getSql } from "./db-hj5oi4D6.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { t as authMiddleware } from "./middleware-nEwqix8i.mjs";
import { f as memberCanWrite, t as activeFarmOf } from "./farm-access-D9Dy4xIs.mjs";
import { t as memberAccessOf } from "./member-access-QMaInae5.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/send-sync-tCMrHhDx.js
function asSend(value) {
	if (!value || typeof value !== "object") return null;
	const row = value;
	if (typeof row.id !== "string" || !row.id) return null;
	if (row.kind !== "soil" && row.kind !== "foliar") return null;
	if (typeof row.fieldId !== "string" || !row.fieldId) return null;
	const entry = row.entry;
	if (!entry || typeof entry !== "object" || typeof entry.id !== "string") return null;
	return {
		id: row.id.slice(0, 80),
		fieldId: row.fieldId.slice(0, 80),
		kind: row.kind,
		updatedAt: typeof row.updatedAt === "string" && row.updatedAt ? row.updatedAt : "1970-01-01T00:00:00.000Z",
		deletedAt: typeof row.deletedAt === "string" ? row.deletedAt : null,
		recovered: row.recovered === true,
		stockId: typeof row.stockId === "string" && row.stockId ? row.stockId.slice(0, 80) : row.id.slice(0, 80),
		entry
	};
}
/** Signed-in sends. Upsert only when the incoming stamp is newer. A repeat upload is a no-op. */
var syncSends_createServerFn_handler = createServerRpc({
	id: "3bf4fa5ed69a1b4b2da25dc27f23bf2ff42c655296f0fd7050d97515354083ec",
	name: "syncSends",
	filename: "src/lib/field/send-sync.ts"
}, (opts) => syncSends.__executeServer(opts));
var syncSends = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(syncSends_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	if (!memberCanWrite(await memberAccessOf(context.userId, void 0, data.farmId))) return {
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
	const allowedRows = await sql`select id from fields where farm_id = ${farm.farmId} and deleted_at is null`;
	const allowed = new Set(allowedRows.map((row) => row.id));
	const incoming = (Array.isArray(data.records) ? data.records : []).map(asSend).filter((row) => row != null && allowed.has(row.fieldId));
	for (const rec of incoming) {
		const kind = rec.kind;
		await sql`insert into send_records (farm_id, id, field_id, kind, body, updated_at, deleted_at)
        values (${farm.farmId}, ${rec.id}, ${rec.fieldId}, ${kind}, ${JSON.stringify(rec)}::jsonb, ${rec.updatedAt}, ${rec.deletedAt})
        on conflict (id) do update set
          field_id = excluded.field_id,
          kind = excluded.kind,
          body = excluded.body,
          updated_at = excluded.updated_at,
          deleted_at = excluded.deleted_at
        where send_records.farm_id = ${farm.farmId} and send_records.updated_at < excluded.updated_at`;
	}
	return {
		ok: true,
		records: (await sql`
      select id, field_id, kind, body, updated_at::text as updated_at, deleted_at::text as deleted_at
      from send_records
      where farm_id = ${farm.farmId}
      order by updated_at asc`).map((row) => asSend(row.body)).filter((row) => row != null)
	};
});
//#endregion
export { syncSends_createServerFn_handler };

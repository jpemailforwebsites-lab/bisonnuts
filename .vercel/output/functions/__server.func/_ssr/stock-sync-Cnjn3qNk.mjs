import { a as getSql } from "./db-hj5oi4D6.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { t as authMiddleware } from "./middleware-nEwqix8i.mjs";
import { f as memberCanWrite, t as activeFarmOf } from "./farm-access-D9Dy4xIs.mjs";
import { t as memberAccessOf } from "./member-access-QMaInae5.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/stock-sync-Cnjn3qNk.js
function asRecord(value) {
	if (!value || typeof value !== "object") return null;
	const row = value;
	if (typeof row.id !== "string" || !row.id) return null;
	if (row.kind !== "movement" && row.kind !== "lot" && row.kind !== "bottle") return null;
	const updatedAt = typeof row.updatedAt === "string" && row.updatedAt ? row.updatedAt : "1970-01-01T00:00:00.000Z";
	return {
		id: row.id.slice(0, 80),
		kind: row.kind,
		updatedAt,
		deletedAt: typeof row.deletedAt === "string" ? row.deletedAt : null,
		body: row.body ?? {}
	};
}
/** Signed-in stock. Upsert only when the incoming stamp is newer, so a repeat upload is a no-op. */
var syncStock_createServerFn_handler = createServerRpc({
	id: "8abd3e001f09f18d8bbc6ae9f2c6aa30723e1c3e93dd7a954013995ee3e14638",
	name: "syncStock",
	filename: "src/lib/stock/stock-sync.ts"
}, (opts) => syncStock.__executeServer(opts));
var syncStock = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(syncStock_createServerFn_handler, async ({ context, data }) => {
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
	const incoming = (Array.isArray(data.records) ? data.records : []).slice(0, 500).map(asRecord).filter((row) => row != null);
	for (const rec of incoming) {
		const deleted = rec.deletedAt;
		await sql`insert into stock_records (farm_id, id, kind, body, updated_at, deleted_at)
        values (${farm.farmId}, ${rec.id}, ${rec.kind}, ${JSON.stringify(rec.body)}::jsonb, ${rec.updatedAt}, ${deleted})
        on conflict (id) do update set
          kind = excluded.kind,
          body = excluded.body,
          updated_at = excluded.updated_at,
          deleted_at = excluded.deleted_at
        where stock_records.farm_id = ${farm.farmId} and stock_records.updated_at < excluded.updated_at`;
	}
	return {
		ok: true,
		records: (await sql`
      select id, kind, body, updated_at::text as updated_at, deleted_at::text as deleted_at
      from stock_records
      where farm_id = ${farm.farmId}
      order by updated_at asc`).map((row) => ({
			id: row.id,
			kind: row.kind,
			updatedAt: row.updated_at,
			deletedAt: row.deleted_at,
			body: row.body
		}))
	};
});
//#endregion
export { syncStock_createServerFn_handler };

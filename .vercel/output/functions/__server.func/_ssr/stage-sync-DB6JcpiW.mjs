import { a as getSql } from "./db-hj5oi4D6.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
import { t as authMiddleware } from "./middleware-nEwqix8i.mjs";
import { f as memberCanWrite, t as activeFarmOf } from "./farm-access-D9Dy4xIs.mjs";
import { t as memberAccessOf } from "./member-access-QMaInae5.mjs";
import { i as isoStamp, n as asStage, t as asSnapshot } from "./stage-keys-DKn9iZyZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/stage-sync-DB6JcpiW.js
/** Signed-in stage advances + snapshots. Upsert only when the incoming stamp is newer. Author stamped server-side. */
var syncStages_createServerFn_handler = createServerRpc({
	id: "06a541cd9549ae36d3b7d03307a04d3479b0838dbf339fe39fbc8a0ffcb99212",
	name: "syncStages",
	filename: "src/lib/field/stage-sync.ts"
}, (opts) => syncStages.__executeServer(opts));
var syncStages = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(syncStages_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	if (!memberCanWrite(await memberAccessOf(context.userId, void 0, data.farmId))) return {
		ok: false,
		reason: "View only or no access",
		records: [],
		snapshots: []
	};
	const farm = await activeFarmOf(context.userId, void 0, data.farmId);
	if (!farm) return {
		ok: false,
		reason: "View only or no access",
		records: [],
		snapshots: []
	};
	const fieldRows = await sql`select id from fields where farm_id = ${farm.farmId} and deleted_at is null`;
	const allowedFields = new Set(fieldRows.map((r) => r.id));
	const incoming = (Array.isArray(data.records) ? data.records : []).map(asStage).filter((row) => row != null && allowedFields.has(row.fieldId));
	for (const rec of incoming) await sql`insert into stage_records (farm_id, id, field_id, varietal_id, season, from_stage, to_stage, advanced_at, author_user_id, updated_at, deleted_at)
        values (${farm.farmId}, ${rec.id}, ${rec.fieldId}, ${rec.varietalId}, ${rec.season}, ${rec.fromStage}, ${rec.toStage}, ${rec.advancedAt}, ${context.userId}, ${rec.updatedAt}, ${rec.deletedAt})
        on conflict (id) do update set
          field_id = excluded.field_id,
          varietal_id = excluded.varietal_id,
          season = excluded.season,
          from_stage = excluded.from_stage,
          to_stage = excluded.to_stage,
          advanced_at = excluded.advanced_at,
          author_user_id = excluded.author_user_id,
          updated_at = excluded.updated_at,
          deleted_at = excluded.deleted_at
        where stage_records.farm_id = ${farm.farmId} and stage_records.updated_at < excluded.updated_at`;
	const snaps = (Array.isArray(data.snapshots) ? data.snapshots : []).map(asSnapshot).filter((row) => row != null && allowedFields.has(row.fieldId));
	for (const snap of snaps) await sql`insert into season_snapshots (farm_id, id, field_id, varietal_id, season, kind, stage, taken_at, author_user_id, payload, updated_at, deleted_at)
        values (${farm.farmId}, ${snap.id}, ${snap.fieldId}, ${snap.varietalId}, ${snap.season}, ${snap.kind}, ${snap.stage}, ${snap.takenAt}, ${context.userId}, ${JSON.stringify(snap.payload)}::jsonb, ${snap.updatedAt}, ${snap.deletedAt ?? null})
        on conflict (id) do update set
          field_id = excluded.field_id,
          varietal_id = excluded.varietal_id,
          season = excluded.season,
          kind = excluded.kind,
          stage = excluded.stage,
          taken_at = case when excluded.deleted_at is not null then season_snapshots.taken_at else excluded.taken_at end,
          author_user_id = excluded.author_user_id,
          payload = case when excluded.deleted_at is not null then season_snapshots.payload else excluded.payload end,
          updated_at = excluded.updated_at,
          deleted_at = excluded.deleted_at
        where season_snapshots.farm_id = ${farm.farmId} and season_snapshots.updated_at < excluded.updated_at`;
	return {
		ok: true,
		records: (await sql`
      select id, field_id, varietal_id, season, from_stage, to_stage, advanced_at::text as advanced_at, author_user_id, updated_at::text as updated_at, deleted_at::text as deleted_at
      from stage_records
      where field_id = any(${[...allowedFields]}) and farm_id = ${farm.farmId}
      order by updated_at asc`).map((row) => ({
			id: row.id,
			fieldId: row.field_id,
			varietalId: row.varietal_id,
			season: row.season,
			fromStage: row.from_stage,
			toStage: row.to_stage,
			advancedAt: row.advanced_at,
			authorUserId: row.author_user_id,
			updatedAt: row.updated_at,
			deletedAt: row.deleted_at
		})),
		snapshots: (await sql`
      select id, field_id, varietal_id, season, kind, stage, taken_at::text as taken_at, updated_at::text as updated_at, deleted_at::text as deleted_at
      from season_snapshots
      where field_id = any(${[...allowedFields]}) and farm_id = ${farm.farmId}
      order by updated_at asc`).map((row) => ({
			id: row.id,
			fieldId: row.field_id,
			varietalId: row.varietal_id,
			season: row.season,
			kind: row.kind,
			stage: row.stage,
			takenAt: isoStamp(row.taken_at, row.taken_at),
			updatedAt: isoStamp(row.updated_at, row.updated_at),
			deletedAt: row.deleted_at ? isoStamp(row.deleted_at, row.deleted_at) : null
		}))
	};
});
//#endregion
export { syncStages_createServerFn_handler };

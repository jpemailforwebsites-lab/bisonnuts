import { n as createMiddleware } from "./ssr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/middleware-nEwqix8i.js
/** Neon is the permanent database. PGLite is the temporary in-memory one. */
function databaseLive(source) {
	return source === "neon" ? "permanent" : "temporary";
}
function healthPayload(input) {
	const sha = input.sha.trim();
	const source = input.source.trim();
	const builtAt = input.builtAt.trim();
	if (!sha || !source || !builtAt) throw new Error("Build stamp is missing");
	if (input.database !== "permanent" && input.database !== "temporary") throw new Error("Database is missing");
	return {
		ok: input.db === "up",
		db: input.db,
		database: input.database,
		sha,
		source,
		builtAt,
		migrations: [...input.migrations]
	};
}
function signInToSaveBody() {
	return { error: "Sign in to save" };
}
function signInToSaveResponse() {
	return new Response(JSON.stringify(signInToSaveBody()), {
		status: 401,
		headers: {
			"content-type": "application/json; charset=utf-8",
			"cache-control": "no-store"
		}
	});
}
/**
* Auth middleware for server functions — the standard way to get the caller's
* verified user id. When deployed the session cookie is same-origin and rides
* along automatically. In the live preview the client also forwards the bearer
* token (partitioned cookies) via the `.client` hook below — call sites do not
* thread it themselves.
*
*   import { createServerFn } from "@tanstack/react-start";
*   import { getSql } from "@/lib/db";
*   import { authMiddleware } from "@/lib/auth/middleware";
*
*   export const listTodos = createServerFn({ method: "GET" })
*     .middleware([authMiddleware])
*     .handler(async ({ context }) => {
*       const sql = await getSql();
*       return sql`select * from todos where user_id = ${context.userId}`;
*     });
*
* Signed out with auth on (live preview included) -> throws `UnauthorizedError`
* (see `verify.server.ts`). With auth disabled (`VITE_AUTH_ENABLED=false`, the
* shipped default) it resolves the shared dev user — but throws instead when a
* `DATABASE_URL` is also set, so an app without sign-in must not use this at
* all. On the auth-on path, use it on every server function that touches
* per-user data and scope every query by `context.userId`.
*/
var authMiddleware = createMiddleware({ type: "function" }).client(async ({ next }) => {
	const { getBearerToken } = await import("./client-B_6lM7Ww.mjs").then((n) => n.n).then((n) => n.n);
	return next({ sendContext: { bearerToken: getBearerToken() ?? void 0 } });
}).server(async ({ next, context }) => {
	const { assertSameSiteRequest } = await import("./isolation.server-CGNg1r0B.mjs");
	const { requireUserId, UnauthorizedError } = await import("./verify.server-DJy4DL_o.mjs");
	assertSameSiteRequest();
	try {
		return next({ context: { userId: await requireUserId(context.bearerToken) } });
	} catch (err) {
		if (err instanceof UnauthorizedError) throw signInToSaveResponse();
		throw err;
	}
});
//#endregion
export { signInToSaveResponse as i, databaseLive as n, healthPayload as r, authMiddleware as t };

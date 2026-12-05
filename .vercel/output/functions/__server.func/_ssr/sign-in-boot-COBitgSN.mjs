import { l as signInBoot } from "./sign-in-return-CA37seIh.mjs";
import { r as createServerFn } from "./ssr.mjs";
import { t as createServerRpc } from "./createServerRpc-CcvdN_gc.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sign-in-boot-COBitgSN.js
/** Cookie check stays on the server. The client route only receives true or false. */
var readSignInReturning_createServerFn_handler = createServerRpc({
	id: "7bc4b257b2bac8fa2d5d21f7df227e3b21c59c50f34465339b42643e45749dea",
	name: "readSignInReturning",
	filename: "src/lib/auth/sign-in-boot.ts"
}, (opts) => readSignInReturning.__executeServer(opts));
var readSignInReturning = createServerFn({ method: "GET" }).validator((search) => typeof search === "string" ? search : "").handler(readSignInReturning_createServerFn_handler, async ({ data }) => {
	const { getRequest } = await import("./ssr.mjs").then((n) => n.s).then((n) => n.t);
	const cookie = getRequest()?.headers.get("cookie") ?? "";
	return signInBoot(data, cookie).returning;
});
//#endregion
export { readSignInReturning_createServerFn_handler };

import { i as farmStanding, t as activeFarmOf } from "./farm-access-D9Dy4xIs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/member-access-QMaInae5.js
/**
* G-2: the caller's standing on a farm. With no farmId, uses the server-side
* active farm (first owned, else first membership, else a new empty farm).
* Reads only when a farm is named; resolving the active farm may create one.
*/
async function memberAccessOf(userId, farmId, preferredFarmId) {
	if (!userId) return "none";
	if (farmId) return (await farmStanding(userId, farmId))?.access ?? "none";
	return (await activeFarmOf(userId, void 0, preferredFarmId))?.access ?? "none";
}
//#endregion
export { memberAccessOf as t };

//#region node_modules/.nitro/vite/services/ssr/assets/gate-B2WEYWu8.js
function isMasterOwner(email) {
	const user = typeof email === "string" ? email.trim().toLowerCase() : "";
	return user.length > 0 && user === "jpemailforwebsites@gmail.com";
}
//#endregion
export { isMasterOwner as t };

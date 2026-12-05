//#region node_modules/.nitro/vite/services/ssr/assets/sign-in-return-CA37seIh.js
/** Pure sign-in return helpers. No session, no storage writes. */
var SIGN_IN_ERROR_CALLBACK = "/?signin=failed";
var SIGN_IN_RETURN_COOKIE = "fv_signin";
var SIGN_IN_RETURN_KEY = "fv.signin.return";
var SIGN_IN_PROVIDER_KEY = "fv.signin.provider";
var SIGN_IN_FAIL_LINE = "Sign-in timed out. Try again";
var SIGNING_IN_LINE = "Signing you in…";
function signInFailed(search) {
	const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
	if (params.get("signin") === "failed") return true;
	const error = params.get("error");
	if (error && error !== "0") return true;
	if (params.get("error_description")) return true;
	return false;
}
function stripSignInParams(href) {
	const url = new URL(href, "https://fieldview.local");
	url.searchParams.delete("signin");
	url.searchParams.delete("error");
	url.searchParams.delete("error_description");
	const query = url.searchParams.toString();
	return `${url.pathname}${query ? `?${query}` : ""}${url.hash}`;
}
function cookieHas(cookie, name) {
	return cookie.split(";").some((part) => part.trim().startsWith(`${name}=`));
}
function knownProvider(stored) {
	if (stored === "grok-google" || stored === "grok-x") return stored;
	return "grok-google";
}
function lastSignInProvider() {
	if (typeof window === "undefined") return "grok-google";
	try {
		return knownProvider(window.localStorage.getItem(SIGN_IN_PROVIDER_KEY));
	} catch {
		return "grok-google";
	}
}
function clearSignInReturn() {
	if (typeof window === "undefined") return;
	try {
		window.sessionStorage.removeItem(SIGN_IN_RETURN_KEY);
	} catch {}
	document.cookie = `${SIGN_IN_RETURN_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}
/** A return in progress is the short-lived cookie, unless this URL is already a failure. */
function signInBoot(search, cookie) {
	const failed = signInFailed(search);
	return {
		failed,
		returning: !failed && cookieHas(cookie, "fv_signin")
	};
}
//#endregion
export { SIGN_IN_RETURN_COOKIE as a, lastSignInProvider as c, stripSignInParams as d, SIGN_IN_PROVIDER_KEY as i, signInBoot as l, SIGN_IN_ERROR_CALLBACK as n, SIGN_IN_RETURN_KEY as o, SIGN_IN_FAIL_LINE as r, clearSignInReturn as s, SIGNING_IN_LINE as t, signInFailed as u };

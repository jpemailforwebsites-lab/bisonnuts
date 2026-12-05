import { S as require_jsx_runtime, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/privacy-NJBFUme9.js
var import_jsx_runtime = require_jsx_runtime();
function PrivacyPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "app-shell",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "page",
			"aria-label": "Privacy",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "t-eyebrow",
					children: "FieldView"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "page-title",
					children: "Privacy"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The field book on this phone is yours until you sign in. After that, edits sync to the shared book for people you invited." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "section",
					children: "What stays here"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Vine states, water, labor hours, sprays, and photos you attach stay in this browser until they sync. Labor cost, pay, and overtime are not stored." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "section",
					children: "What is not cached"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The app file cache stores scripts, styles, and icons so the book can open with no signal. It does not store sign-in, account, or field API answers. A response that sets a cookie is never saved." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "section",
					children: "Sign out"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Sign out deletes the book on this phone and wipes every browser cache before it leaves the account. The next person on a shared phone does not see your fields. If the network drops, the book is already gone. Sign out again when you have a signal so the account cookie is cleared too." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "section",
					children: "People"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The farm owner invites by email. Roles are Owner, Editor, and Viewer." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					className: "btn btn-ghost btn-lg",
					children: "Back to the field"
				})
			]
		})
	});
}
//#endregion
export { PrivacyPage as component };

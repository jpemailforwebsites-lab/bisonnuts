import { o as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, X as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import "./client-B_6lM7Ww.mjs";
import "./server-CprcGWHY.mjs";
import { n as showTestSignInButton } from "./router-_JNSZxbE.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/login-B9yDzEur.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var BEARER_KEY = "grok-auth.bearer-token";
var LOGIN_CSS = `
.login-page{min-height:100dvh;background:#0b100c;color:#f2efe6;font-family:Outfit,system-ui,sans-serif}
.login-page .login-card{width:min(440px,100%);margin:0 auto;padding:48px 16px 24px;display:flex;flex-direction:column;align-items:stretch;gap:12px;box-sizing:border-box}
.login-page .eyebrow{display:block;margin:0;color:#e0b84c;font:600 13px/18px Outfit,system-ui,sans-serif;letter-spacing:.04em}
.login-page h1{margin:0;color:#f2efe6;font:600 32px/38px "Source Serif 4",Georgia,serif}
.login-page .note{margin:0;color:#a9b5aa;font:400 15px/22px Outfit,system-ui,sans-serif}
.login-page .btn{width:100%;height:48px;min-height:48px;display:flex;align-items:center;justify-content:center;border:0;border-radius:12px;background:#e0b84c;color:#0b100c;font:600 16px/1 Outfit,system-ui,sans-serif;cursor:pointer}
.login-page .btn:disabled{opacity:.6}
.login-page .btn.is-secondary{background:transparent;color:#e0b84c;border:1.5px solid #e0b84c}
`;
function Login() {
	const [testSignIn, setTestSignIn] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		setTestSignIn(showTestSignInButton(window.location.hostname));
	}, []);
	const startTest = async () => {
		setBusy(true);
		setError("");
		try {
			const response = await fetch("/api/test-sign-in", {
				method: "POST",
				credentials: "include"
			});
			if (response.status === 404) {
				setError("Not available on this site.");
				return;
			}
			if (!response.ok) {
				setError("Could not sign in.");
				return;
			}
			const body = await response.json();
			if (body.token) window.sessionStorage.setItem(BEARER_KEY, body.token);
			window.localStorage.setItem("fv.activePick", "field-n-test-editor");
			window.location.assign("/");
		} catch {
			setError("Could not sign in.");
		} finally {
			setBusy(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "app-shell login-page",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: LOGIN_CSS }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "login-card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "eyebrow",
					children: "FieldView"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "serif-line",
					children: "Sign in"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "note",
					children: "Sign in with Google or X to open your farm."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "note",
					children: "Sign-in is disabled."
				}),
				testSignIn ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn",
					disabled: busy,
					onClick: () => void startTest(),
					children: "Test sign-in"
				}) : null,
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "note",
					children: error
				}) : null
			]
		})]
	});
}
//#endregion
export { Login as component };

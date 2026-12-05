import { o as __toESM } from "../_runtime.mjs";
import { s as clearSignInReturn, t as SIGNING_IN_LINE } from "./sign-in-return-CA37seIh.mjs";
import { S as require_jsx_runtime, X as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as Route$12 } from "./router-_JNSZxbE.mjs";
import { n as useCurrentUserState, t as FieldApp } from "./field-app-eGEnsSU8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BwO-S6Gw.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function BootSplash({ signingIn }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "app-shell",
		style: {
			minHeight: "100dvh",
			padding: "28px 20px",
			color: "#EDE4D4",
			background: "#0B100C"
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			style: {
				margin: 0,
				letterSpacing: "0.18em",
				fontSize: 13
			},
			children: "FIELDVIEW"
		}), signingIn ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			style: {
				margin: "10px 0 0",
				color: "#a9b5aa",
				font: "400 14px/20px Outfit, system-ui, sans-serif"
			},
			children: SIGNING_IN_LINE
		}) : null]
	});
}
function Home() {
	const data = Route$12.useLoaderData();
	const session = useCurrentUserState();
	const [mounted, setMounted] = (0, import_react.useState)(false);
	const [hold, setHold] = (0, import_react.useState)(data.signingIn);
	(0, import_react.useEffect)(() => {
		setMounted(true);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!data.signingIn) return;
		if (!session.isPending) {
			clearSignInReturn();
			setHold(false);
		}
	}, [data.signingIn, session.isPending]);
	(0, import_react.useEffect)(() => {
		if (!data.signingIn) return;
		const timer = window.setTimeout(() => setHold(false), 12e3);
		return () => window.clearTimeout(timer);
	}, [data.signingIn]);
	if (!mounted || data.signingIn && hold) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BootSplash, { signingIn: data.signingIn });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldApp, { seed: data });
}
//#endregion
export { Home as component };

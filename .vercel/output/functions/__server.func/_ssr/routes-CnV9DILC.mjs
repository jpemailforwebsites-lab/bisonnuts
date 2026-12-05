import { S as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as isUnreachable, a as AppErrorComponent, w as emptyBook } from "./router-_JNSZxbE.mjs";
import { t as FieldApp } from "./field-app-eGEnsSU8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-CnV9DILC.js
var import_jsx_runtime = require_jsx_runtime();
function OfflineOrError(props) {
	if (!isUnreachable(props.error)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppErrorComponent, { ...props });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldApp, { seed: emptyBook() });
}
//#endregion
export { OfflineOrError as errorComponent };

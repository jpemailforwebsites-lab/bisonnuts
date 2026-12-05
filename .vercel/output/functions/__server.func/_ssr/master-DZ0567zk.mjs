import { o as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, X as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { on as setFarmPaid, r as Route$10 } from "./router-_JNSZxbE.mjs";
import { b as paidOffLine, i as farmSubLine } from "./handler-Cmp9MdH9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/master-DZ0567zk.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TYPES = [
	{
		key: "applies",
		label: "Applies",
		color: "#C9A227"
	},
	{
		key: "water",
		label: "Water",
		color: "#3EC4D8"
	},
	{
		key: "labor",
		label: "Labor",
		color: "#C8D0C4"
	},
	{
		key: "stages",
		label: "Stages",
		color: "#5FA85A"
	},
	{
		key: "labs",
		label: "Labs",
		color: "#7D9A6A"
	},
	{
		key: "harvest",
		label: "Harvest",
		color: "#A58BFF"
	},
	{
		key: "scouts",
		label: "Scouts",
		color: "#FF8A3D"
	},
	{
		key: "stock",
		label: "Stock",
		color: "#e0b84c"
	}
];
var count = (n) => n.toLocaleString("en-US");
function lastSyncText(iso) {
	if (!iso) return "No synced writes yet";
	return "Last sync " + new Date(iso).toLocaleString(void 0, {
		month: "short",
		day: "numeric",
		hour: "numeric",
		minute: "2-digit"
	});
}
function MasterPage({ totals, farms }) {
	const [rows, setRows] = (0, import_react.useState)(farms);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const [confirm, setConfirm] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)("");
	async function save(farm, paid) {
		setBusy(farm.id);
		setNote("");
		try {
			const result = await setFarmPaid({ data: {
				farmId: farm.id,
				paid
			} });
			if (result.ok) {
				setRows((current) => current.map((row) => row.id === farm.id ? {
					...row,
					paid: result.paid
				} : row));
				try {
					localStorage.setItem("fv.paid." + farm.id, result.paid ? "1" : "0");
					window.dispatchEvent(new CustomEvent("fv-paid-change", { detail: {
						farmId: farm.id,
						paid: result.paid
					} }));
				} catch {}
			} else setNote(result.reason);
		} catch {
			setNote("Could not save. Try again.");
		} finally {
			setBusy(null);
		}
	}
	function tap(farm) {
		if (farm.paid) setConfirm(farm);
		else save(farm, true);
	}
	const kpis = [
		{
			label: "Accounts",
			value: totals.accounts
		},
		{
			label: "Active · 30 days",
			value: totals.active30
		},
		{
			label: "Fields",
			value: totals.fields
		},
		{
			label: "Records · " + totals.season,
			value: totals.recordsThisSeason
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mp-page",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "mp-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mp-mark",
					"aria-hidden": "true",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
						viewBox: "0 0 24 24",
						fill: "none",
						stroke: "#1b1507",
						strokeWidth: "2",
						strokeLinecap: "round",
						strokeLinejoin: "round",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 21c0-6 0-9 0-12" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M12 12c-4 0-6-2.5-6-6 4 0 6 2.5 6 6z",
								fill: "#1b1507",
								fillOpacity: ".18"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M12 9c3.5 0 5.5-2 5.5-5.5C14 3.5 12 5.5 12 9z",
								fill: "#1b1507",
								fillOpacity: ".18"
							})
						]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mp-title",
					children: "Master"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mp-sub",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mp-lock",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
							width: "10",
							height: "11",
							viewBox: "0 0 10 11",
							"aria-hidden": "true",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
								x: "1",
								y: "5",
								width: "8",
								height: "5.5",
								rx: "1.5",
								fill: "currentColor"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								d: "M3 5V3.5a2 2 0 0 1 4 0V5",
								stroke: "currentColor",
								strokeWidth: "1.4",
								fill: "none"
							})]
						}), "Owner only"]
					}), "Paid farms"]
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "mp-kpis",
				children: kpis.map((kpi) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mp-card mp-kpi",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mp-eyebrow",
						children: kpi.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mp-value",
						children: count(kpi.value)
					})]
				}, kpi.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "mp-types",
				children: TYPES.map((type) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "mp-chip",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { style: { background: type.color } }),
						type.label,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: count(totals.byType[type.key]) })
					]
				}, type.key))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mp-farms",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mp-eyebrow",
						children: "Farms"
					}),
					rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mp-farm-sub",
						children: "No farms yet"
					}) : rows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mp-card mp-farm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", {
							className: "mp-farm-name",
							children: row.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mp-farm-sub",
							children: farmSubLine(row)
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "switch",
							"aria-checked": row.paid,
							"aria-label": "Paid for " + row.name,
							className: row.paid ? "mp-toggle is-on" : "mp-toggle",
							disabled: busy === row.id,
							onClick: () => tap(row),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "mp-knob" })
						})]
					}, row.id)),
					note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mp-farm-note",
						children: note
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
				className: "mp-foot",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: lastSyncText(totals.lastSync) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Every view and Paid change is logged to the owner audit · signed-out users aren’t included" })]
			}),
			confirm ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mp-scrim",
				role: "presentation",
				onClick: () => setConfirm(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mp-sheet",
					role: "dialog",
					"aria-label": "Turn off Paid",
					onClick: (event) => event.stopPropagation(),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mp-grab",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mp-confirm",
							children: paidOffLine(confirm.name)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mp-confirm-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "mp-textbtn",
								onClick: () => setConfirm(null),
								children: "Cancel"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "mp-textbtn is-danger",
								onClick: () => {
									const farm = confirm;
									setConfirm(null);
									save(farm, false);
								},
								children: "Turn off"
							})]
						})
					]
				})
			}) : null
		]
	});
}
function MasterRoute() {
	const data = Route$10.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MasterPage, {
		totals: data.totals,
		farms: data.farms
	});
}
//#endregion
export { MasterRoute as component };

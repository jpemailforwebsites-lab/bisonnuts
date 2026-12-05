import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { formatLabAmount, labAppliedRate, labLeftAmount, type LabLedger } from "@/lib/lab-analyzer/applied";
import { theoryAcres } from "@/lib/field/plan-basis";
import { pkSoilClassAndBudget } from "@/lib/field/season-plan";
import { analyzeSample, getStatus, nextStep, noteFor, nutrientName, type BudgetAmount, type LabBudgetContext, type LabSheet, type SheetAnalysis } from "@/lib/lab-analyzer/engine";
import { reportToSheet } from "@/lib/lab-analyzer/from-report";
import type { PlanLabChip } from "@/lib/lab-analyzer/plan-chips";
import type { LabReport } from "@/lib/field/plan-evidence";
import { NutrientBadge } from "./element-mark";
import { stageIconSrc } from "@/lib/field/phenology";
import "@/lab-results.css";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatSampleDate(date: string): string {
  const iso = date.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  const slash = date.match(/(\d{1,2})\/(\d{1,2})/);
  const month = iso ? Number(iso[2]) : slash ? Number(slash[1]) : 0;
  const day = iso ? Number(iso[3]) : slash ? Number(slash[2]) : 0;
  if (!month || !day) return date;
  const mon = MONTHS[month - 1] || String(month);
  return `${mon} ${day}`;
}

function prettyStage(stage: string): string {
  const clean = stage.trim();
  if (!clean) return "Sample";
  return clean.replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
}

export function sheetForReport(report: LabReport, variety?: string): LabSheet {
  const sheet = reportToSheet(report);
  if (variety) {
    sheet.name = variety;
    sheet.variety = variety;
  }
  return sheet;
}

function statusClass(status: "LOW" | "OK" | "HIGH" | "BORDERLINE"): string {
  if (status === "LOW") return "is-low";
  if (status === "HIGH") return "is-high";
  if (status === "BORDERLINE") return "is-borderline";
  return "is-ok";
}

function StatusBar({ status }: { status: "LOW" | "OK" | "HIGH" | "BORDERLINE" }) {
  return (
    <div className="lab-bar" aria-hidden="true">
      <i className={statusClass(status)} />
    </div>
  );
}

export function LabResults(props: {
  sheet: LabSheet;
  analysis: SheetAnalysis;
  onDone: () => void;
  onAddToPlan?: () => void;
  blocked?: boolean;
  ledger?: LabLedger | null;
}) {
  const { sheet, analysis } = props;
  const added = useRef(false);
  const [leaveAsk, setLeaveAsk] = useState(false);
  const requestDone = () => {
    if (props.onAddToPlan && !added.current) {
      setLeaveAsk(true);
      return;
    }
    props.onDone();
  };
  const stage = sheet.stage || (sheet.type === "soil" ? "Soil" : "Petiole");
  const who = sheet.variety || sheet.name;
  const when = formatSampleDate(sheet.date).trim();
  const labShown = (sheet.lab || "").trim();
  const identity = [who, prettyStage(stage), when, labShown].filter((part) => part.length > 0).join(" · ");
  const ordered = analysis.allNutrients;
  const foliarDefs = ordered.filter((n) => getStatus(n) === "LOW");
  const foliarOpps = ordered.filter((n) => getStatus(n) === "OK" && n.key === "B");
  const budgetOrder = ["N", "P", "K", "Ca", "Mg", "S", "Zn", "B", "Mn", "Fe", "Cu"];
  const acres = props.ledger ? theoryAcres(props.ledger.doc, props.ledger.scopeId) : 0;
  const blockOf = (rate: number) => (acres > 0 ? rate * acres : rate);
  const amountText = (total: number) => `${formatLabAmount(total)} lb`;
  const rateText = (rate: number) => `${formatLabAmount(rate)} lb/ac`;
  const pkBudget: Record<string, number> = {};
  for (const n of analysis.allNutrients) {
    if (n.key !== "P" && n.key !== "K") continue;
    const method = sheet.values[n.key]?.method ?? "";
    const matched = n.key === "P" ? /olsen|^o\s*-?\s*p$/i.test(method) : /ammonium acetate|nh4\s*-?\s*oac/i.test(method);
    if (!matched) continue;
    pkBudget[n.key] = pkSoilClassAndBudget(n.key, n.value, null).lbPerAc;
  }
  const budgetSource = { ...analysis.budget.soil, ...pkBudget };
  const budgetRows = Object.keys(budgetSource)
    .sort((a, b) => {
      const ia = budgetOrder.indexOf(a);
      const ib = budgetOrder.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    })
    .map((key) => {
      const amt = budgetSource[key];
      if (amt === 0 || amt === null || amt === undefined) return null;
      const n = analysis.allNutrients.find((x) => x.key === key);
      const neededRate = typeof amt === "number" ? amt : null;
      const appliedRate = props.ledger ? labAppliedRate(props.ledger.doc, props.ledger.scopeId, props.ledger.season, key) ?? 0 : 0;
      const neededBlock = neededRate != null ? blockOf(neededRate) : null;
      const appliedBlock = blockOf(appliedRate);
      const leftBlock = neededBlock != null ? labLeftAmount(neededBlock, appliedBlock) : null;
      const leftRate = neededRate != null ? labLeftAmount(neededRate, appliedRate) : null;
      const needed = neededBlock != null ? amountText(neededBlock) : String(amt);
      const applied = amountText(appliedBlock);
      const left = leftBlock != null ? amountText(leftBlock) : needed;
      return {
        key, needed, neededRate: neededRate != null ? rateText(neededRate) : "",
        applied, appliedRate: rateText(appliedRate),
        left, leftRate: leftRate != null ? rateText(leftRate) : "",
        next: nextStep(key, n, amt as BudgetAmount),
      };
    })
    .filter((row): row is { key: string; needed: string; neededRate: string; applied: string; appliedRate: string; left: string; leftRate: string; next: string } => !!row);

  return (
    <>
    <section className="lab-results" aria-label="Lab results">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
        <div>
          <h1>Lab results</h1>
          <p className="lab-id">{identity}</p>
          <p className="lab-sub">Sample values</p>
        </div>
        <button type="button" className="lab-done" onClick={requestDone}>Done</button>
      </div>
      {leaveAsk ? (
        <p role="alert" style={{ margin: "10px 0 0", display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <span>Not added to plan</span>
          <button type="button" className="lab-done" onClick={() => props.onDone()}>Close</button>
          <button type="button" className="lab-done" onClick={() => setLeaveAsk(false)}>Cancel</button>
        </p>
      ) : null}
      <div className="lab-rows">
        {ordered.map((n) => {
          const status = getStatus(n);
          const note = noteFor(n);
          return (
            <div key={n.key} className="lab-row">
              <div className="lab-row-line">
                <NutrientBadge nutrient={n.key} />
                <span className="lab-name" style={{ flex: "0 0 auto", maxWidth: "none", overflow: "visible", textOverflow: "clip", whiteSpace: "nowrap" }}>{nutrientName(n.key)}</span>
                <span className="lab-value" style={{ whiteSpace: "nowrap", flex: "1 1 0", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis" }}>{n.value} {n.unit}</span>
                <span className="lab-range">{n.rangeText}</span>
                <span className={`lab-status ${statusClass(status)}`} style={{ whiteSpace: "nowrap", flexShrink: 0, width: "auto" }}>{status}</span>
                <StatusBar status={status} />
              </div>
              {note ? <p className="lab-note">{note}</p> : null}
            </div>
          );
        })}
      </div>
      {foliarDefs.length > 0 ? (
        <div className="lab-section">
          <h2>Foliar deficiencies</h2>
          {foliarDefs.map((n) => (
            <div key={n.key} className="lab-foliar">
              <b className="is-low">{nutrientName(n.key)}</b>
              <p>
                {n.key === "N"
                  ? "Low now. A leaf spray gives a quick boost while soil N catches up. Spray before bloom."
                  : noteFor(n) || "Low now. A foliar spray can help while soil levels catch up."}
              </p>
            </div>
          ))}
        </div>
      ) : null}
      {foliarOpps.length > 0 ? (
        <div className="lab-section">
          <h2>Foliar opportunities</h2>
          {foliarOpps.map((n) => (
            <div key={n.key} className="lab-foliar">
              <b className="is-ok">{nutrientName(n.key)}</b>
              <p>OK now. A light spray helps fruit set. Before bloom.</p>
            </div>
          ))}
        </div>
      ) : null}
      {budgetRows.length > 0 ? (
        <div className="lab-section">
          <h2>Season budget</h2>
          <div style={{ overflowX: "auto" }}>
            <table className="lab-budget">
              <thead>
                <tr>
                  <th />
                  <th>Needed</th>
                  <th>Applied</th>
                  <th>Left</th>
                  <th>lb/ac</th>
                </tr>
              </thead>
              <tbody>
                {budgetRows.map((row) => (
                  <tr key={row.key}>
                    <td>{nutrientName(row.key)}</td>
                    <td><span>{row.needed}</span>{row.neededRate ? <small className="lab-rate">{row.neededRate}</small> : null}</td>
                    <td><span>{row.applied}</span><small className="lab-rate">{row.appliedRate}</small></td>
                    <td><span>{row.left}</span>{row.leftRate ? <small className="lab-rate">{row.leftRate}</small> : null}</td>
                    <td>{row.next}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </section>
    {props.onAddToPlan ? (
      <div className="lab-add-bar">
        <button type="button" className="lab-add" disabled={props.blocked} onClick={() => { added.current = true; props.onAddToPlan?.(); }}>Add to plan</button>
        {props.blocked ? <p>Double-check the method and units before posting.</p> : null}
      </div>
    ) : null}
    </>
  );
}

export function LabAnalyzing() {
  return (
    <div className="lab-analyzing" role="status" aria-label="Analyzing your lab report">
      <h1>Analyzing your lab report</h1>
      <p>Comparing values to published ranges…</p>
      <div className="lab-indeterminate" aria-hidden="true"><span /></div>
    </div>
  );
}

const BRIEF_MS = 1100;

export function LabAnalyzeGate(props: {
  sheet: LabSheet;
  onDone: () => void;
  onAddToPlan?: () => void;
  blocked?: boolean;
  budget?: LabBudgetContext;
  ledger?: LabLedger | null;
}) {
  const [ready, setReady] = useState(false);
  const analysis = useMemo(() => analyzeSample(props.sheet, props.budget), [props.sheet, props.budget]);
  useEffect(() => {
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => setReady(true), reduce ? 0 : BRIEF_MS);
    return () => window.clearTimeout(timer);
  }, [props.sheet.id]);
  if (!ready) return <LabAnalyzing />;
  return <LabResults sheet={props.sheet} analysis={analysis} onDone={props.onDone} onAddToPlan={props.onAddToPlan} blocked={props.blocked} ledger={props.ledger} />;
}

type FlightFrame = {
  lineX: number;
  lineTop: number;
  lineHeight: number;
  origin: number;
  items: { key: string; label: string; status: PlanLabChip["status"]; x: number; y: number; maxWidth: number; delay: number; drop: number }[];
};

/** One-shot. Chips travel down a guide line onto each plan row, then the settled pills show. */
export function PlanChipFlight(props: { chips: PlanLabChip[]; foliar?: boolean; onDone: () => void }) {
  const { chips, onDone } = props;
  const [frame, setFrame] = useState<FlightFrame | null>(null);
  useEffect(() => {
    const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      onDone();
      return;
    }
    let alive = true;
    const measure = () => {
      if (!alive) return;
      const placed = chips.flatMap((chip, index) => {
        const el = document.querySelector(`[data-plan-chip="${CSS.escape(chip.key)}"]`);
        if (!el) return [];
        const rect = el.getBoundingClientRect();
        const rowEl = el.closest("[data-plan-nutrient]");
        const nameCol = rowEl?.querySelector(".sp-name")?.getBoundingClientRect();
        const title = rowEl?.querySelector(".sp-title")?.getBoundingClientRect();
        const nums = rowEl?.querySelector(".sp-num")?.getBoundingClientRect();
        const left = nameCol?.left ?? rect.left;
        const nameRight = nameCol?.right ?? rect.right;
        const right = nums ? Math.min(nameRight, nums.left - 6) : nameRight;
        return [{
          chip,
          index,
          rect,
          x: left,
          y: (title?.bottom ?? rect.bottom) + 2,
          maxWidth: Math.max(36, right - left),
        }];
      });
      if (!placed.length) {
        onDone();
        return;
      }
      const top = Math.min(...placed.map((row) => row.y));
      const items = placed.map((row) => ({
        key: row.chip.key,
        label: row.chip.label,
        status: row.chip.status,
        x: row.x,
        y: row.y,
        maxWidth: row.maxWidth,
        delay: row.index * 110,
        drop: 0,
      }));
      const bottom = Math.max(...items.map((item) => item.y));
      setFrame({
        lineX: Math.min(...items.map((item) => item.x)),
        lineTop: top,
        lineHeight: Math.max(18, bottom - top + 18),
        origin: top,
        items,
      });
    };
    const first = chips.map((chip) => document.querySelector(`[data-plan-chip="${CSS.escape(chip.key)}"]`)).find(Boolean);
    first?.scrollIntoView({ block: "center", inline: "nearest" });
    const id = requestAnimationFrame(() => requestAnimationFrame(measure));
    return () => {
      alive = false;
      cancelAnimationFrame(id);
    };
  }, [chips, onDone]);
  useEffect(() => {
    if (!frame) return;
    const nodes = document.querySelectorAll<HTMLElement>(".pl-fly");
    nodes.forEach((node) => {
      const drop = Number(node.dataset.drop || "0");
      const delay = Number(node.dataset.delay || "0");
      node.animate(
        [
          { transform: `translateY(${drop}px)`, opacity: 0 },
          { transform: `translateY(${drop}px)`, opacity: 1, offset: 0.14 },
          { transform: "translateY(0)", opacity: 1 },
        ],
        { duration: 700, delay, easing: "cubic-bezier(.16,.84,.28,1)", fill: "both" },
      );
    });
    const last = frame.items.reduce((max, item) => Math.max(max, item.delay), 0);
    const timer = window.setTimeout(onDone, 700 + last + 80);
    return () => window.clearTimeout(timer);
  }, [frame, onDone]);
  if (!frame) return null;
  return (
    <div className="pl-flight" aria-hidden="true" style={{ visibility: "hidden" }}>
      <i className="pl-guide" style={{ left: frame.lineX, top: frame.lineTop, height: frame.lineHeight }} />
      {frame.items.map((item) => (
        <span
          key={item.key}
          className={`pl-fly is-${item.status.toLowerCase()}`}
          data-drop={item.drop}
          data-delay={item.delay}
          style={{ left: item.x, top: item.y, maxWidth: item.maxWidth, overflow: "hidden", textOverflow: "ellipsis", transform: `translateY(${item.drop}px)`, opacity: 0 } as CSSProperties}
        >
          {props.foliar ? <img src={stageIconSrc("Shoot")} alt="" width={14} height={14} /> : null}
          <em style={{ color: item.status === "OK" ? "#3dba6a" : "#e07060", fontStyle: "normal" }}>{props.foliar ? item.label.replace(/ (LOW|OK|HIGH)$/, "") : item.label}</em>
        </span>
      ))}
    </div>
  );
}

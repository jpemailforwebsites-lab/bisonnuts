import { useEffect, useRef, useState } from "react";
import { MACRO, MICRO, seasonOf, type BudgetKind, type Nutrient } from "@/lib/field/budget";
import { seasonAcreLines, appliedRead, type AcreLine } from "@/lib/field/nutrient-ledger";
import { DISPLAY_STAGES, type DisplayStage } from "@/lib/field/phenology";
import { ELEMENT_COLOR } from "@/components/field/element-mark";
import { ELEMENT_NAME } from "@/lib/field/soil-status";
import { formatPlanShown, formatScopeTotal, formattedExceeds, missingYields, soilPicture, yieldAskLabel, applyCue, needOf, timingLine, stripModel, scopeCrop, scopeSummary, seasonTable, shownMet, metParts, overPrints, factFor, PACE, type RowCue, type SeasonRow } from "@/lib/field/season-plan";
import { reportsFor } from "@/lib/field/plan-evidence";
import { coldSite, collapsedCue, foliarRowVisible, foliarWindow, fullSource, petioleSays, sourceButton, type FoliarWindow } from "@/lib/field/foliar-windows";
import { HeatStrip, MetRead } from "@/components/field/heat-strip";
import { GRAMS_PER_LB } from "@/lib/field/grape-metrics";
import { BABY_STAGES, babyLb, babyMemo, babyOz, blockStageOf, effectiveAge, isBaby, oneDecimal, ozFromLb, ozVineText, type BabyStage } from "@/lib/field/baby-block";
import type { FieldCaps, FieldDoc } from "@/lib/field/types";
import { type StockBottle } from "@/lib/field/stock";
import { capView, formatGramAmount, pendingOpens, type CapElement, type CapView } from "@/lib/field/caps";
import { displayedNitrogenLeft, plannedNitrogenAfterWater, wellWaterSuppliesLine } from "@/lib/field/water-credit";
import { theoryAcres } from "@/lib/field/plan-basis";
import { StageRail } from "./stage-rail";
import { CapPanel, CapRing, CapSheet } from "./cap-track";
import { InsightLockCard } from "@/components/insight/InsightLockCard";

const NUTRIENTS = [...MACRO, ...MICRO] as const;

function acreUnit(unit: "lb" | "g", nutrient: Nutrient): string {
  if (unit === "g") return "g/ac";
  if (nutrient === "Zn" || nutrient === "Mn") return "lb/ac";
  return (MICRO as readonly Nutrient[]).includes(nutrient) ? "oz/ac" : "lb/ac";
}

/** Hundredths, then drop a trailing zero so 2.499999 prints 2.5 and 9.999999 prints 10. */
function clean(n: number): string {
  const rounded = Math.round(n * 100) / 100;
  if (Number.isInteger(rounded)) return String(rounded);
  return rounded.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}

/** Soil uses Plan's shown number and unit. Foliar display converts the same pounds to grams. Stored values stay put. */
function showRate(n: number | null | undefined, nutrient: Nutrient, unit: "lb" | "g"): string {
  if (unit === "g") {
    if (n == null || !Number.isFinite(n)) return "—";
    return formatGramAmount(n * GRAMS_PER_LB);
  }
  return formatPlanShown(n, nutrient);
}

/** Label percent as elemental pounds. 1.5 lb of 0-44-0 is 0.66 lb (~299 g) of P. Credit is unchanged. */
function foliarPLabel(loads: { amount: number; analysis: { P?: number } }[] | undefined): string {
  if (!loads?.length) return "";
  let elemental = 0;
  for (const row of loads) {
    const amount = row.amount;
    const analysis = row.analysis;
    elemental += amount * (analysis.P ?? 0) / 100;
  }
  if (!(elemental > 0)) return "";
  const shown = `${clean(elemental)} lb (${Math.round(elemental * GRAMS_PER_LB)} g)`;
  return shown;
}

export function FoliarBudget(props: {
  kind: BudgetKind;
  doc: FieldDoc;
  /** Whole field, or the varietals currently on screen. */
  scope: "field" | string[];
  varietalIds: string[];
  acres: number;
  today: string;
  season?: number;
  pending: Partial<Record<Nutrient, number>>;
  /** Fertigation and Broadcast read soil cues. Foliar reads the foliar call. */
  designation: "soil" | "foliar";
  viewed: DisplayStage;
  nowStage: DisplayStage;
  onView: (stage: DisplayStage) => void;
  bottles: StockBottle[];
  capPending: { product: string; cuG: number; bG: number }[];
  onSaveCaps: (caps: FieldCaps) => void;
  insightUnlocked?: boolean;
  onUnlock?: () => void;
  onOpenVarietal?: (id: string, seg?: "crop" | "tests") => void;
  /** Loaded products. Foliar P prints elemental pounds from the label percent. Not used for credit. */
  pLoads?: { amount: number; analysis: { P?: number } }[];
}) {
  const [open, setOpen] = useState<Nutrient | null>(null);
  const [capSheet, setCapSheet] = useState<CapElement | null>(null);
  const [sources, setSources] = useState<string[] | null>(null);
  const [dismissed, setDismissed] = useState("");
  const armed = useRef("");
  useEffect(() => { setOpen(null); }, [props.designation]);
  const capScope = props.scope === "field" || props.scope.length === 0 ? "field" as const : props.scope;
  const tankKey = `${props.designation}|${props.nowStage}|${props.capPending.map((row) => `${row.product}:${row.cuG}:${row.bG}`).join("|")}`;
  const capFor = (element: CapElement): CapView => capView({
    doc: props.doc,
    bottles: props.bottles,
    element,
    scope: capScope,
    asOf: props.today,
    stage: props.nowStage,
    pending: props.capPending.flatMap((row) => {
      const grams = element === "Cu" ? row.cuG : row.bG;
      return grams > 0 ? [{ product: row.product, route: props.designation, grams }] : [];
    }),
  });
  const cuView = capFor("Cu");
  const bView = capFor("B");
  useEffect(() => {
    if (pendingOpens(cuView) && dismissed !== `Cu:${tankKey}` && armed.current !== `Cu:${tankKey}`) {
      armed.current = `Cu:${tankKey}`;
      setOpen("Cu");
      return;
    }
    if (pendingOpens(bView) && dismissed !== `B:${tankKey}` && armed.current !== `B:${tankKey}`) {
      armed.current = `B:${tankKey}`;
      setOpen("B");
    }
  }, [cuView, bView, tankKey, dismissed]);
  const acres = props.acres;
  const heading = "Budget";
  const season = props.season ?? seasonOf(props.today, props.doc.lat);
  const lines = seasonAcreLines(props.doc, "soil", props.scope, season);
  const tableScope = props.scope === "field" || props.scope.length === 0 ? "field" : props.scope.length === 1 ? props.scope[0]! : "field";
  const seasonRows = seasonTable(props.doc, tableScope, season);
  const byNutrient = new Map(lines.map((line) => [line.nutrient, line]));
  const waterScope = props.scope === "field" || props.scope.length !== 1 ? "field" : props.scope[0]!;
  const nRow = seasonRows.find((row) => row.nutrient === "N");
  const nLedger = nRow?.leftLb != null && acres > 0 ? nRow.leftLb / acres : byNutrient.get("N")?.left ?? null;
  const nWater = props.designation === "soil"
    ? displayedNitrogenLeft(props.doc, waterScope, season, theoryAcres(props.doc, waterScope), nLedger)
    : null;
  const nitrateIds = props.scope === "field" ? ["field"] : props.scope;
  const nitrateLines = [...new Set(nitrateIds.map((id) => soilPicture(props.doc, id).nitrate).filter((text): text is string => !!text))];
  const nitrate = nitrateLines.length === 1 ? nitrateLines[0] : null;
  const ask = yieldAskLabel(missingYields(props.doc, props.scope, season));
  const babyId = props.scope !== "field" && props.scope.length === 1 ? props.scope[0]! : "";
  const babyVarietal = babyId ? props.doc.varietals.find((item) => item.id === babyId && !item.deletedAt) ?? null : null;
  const babyCls = babyVarietal ? effectiveAge(babyVarietal, season) : null;
  const baby = babyVarietal && babyCls && isBaby(babyCls) ? babyCls : null;
  const [babyView, setBabyView] = useState<BabyStage | null>(null);
  const babyNow = baby && babyVarietal ? blockStageOf(babyVarietal, season, props.nowStage) : null;
  const babyShown = babyView ?? babyNow;

  if (baby && babyVarietal && babyShown && babyNow) {
    const vines = scopeSummary(props.doc, babyVarietal.id).vines;
    const oz = babyOz(babyVarietal, season, baby);
    const sentLb = appliedRead(props.doc, "soil", babyVarietal.id, "N", season).amount;
    const sentOz = ozFromLb(sentLb, vines);
    const leftOz = Math.max(0, oz - sentOz);
    const overOz = Math.max(0, sentOz - oz);
    const planText = ozVineText(oz);
    const sentText = ozVineText(sentOz);
    const leftFace = ozVineText(leftOz);
    const met = oz > 1e-9 && leftFace === "0" && !formattedExceeds(sentText, planText);
    const overLook = !met && oz > 1e-9 && formattedExceeds(sentText, planText);
    const fill = met || overLook ? 1 : oz > 0 ? Math.min(1, sentOz / oz) : 0;
    const stageTick = Math.max(0, BABY_STAGES.indexOf(babyShown));
    const memo = babyMemo("n", babyShown);
    return (
      <>
        <StageRail
          stages={BABY_STAGES}
          now={babyNow}
          viewed={babyShown}
          onView={(stage) => setBabyView(stage === babyNow ? null : stage as BabyStage)}
        />
        <article className="fk-card fb-card" data-route={props.kind}>
          <div className="sp-label bb-label">
            <span>Baby · N oz/vine</span>
            <span>Plan</span>
            <span>Sent</span>
            <span>Left</span>
            <span />
          </div>
          <div className="sp-row bb-row">
            <span className="sp-name">
              <i className="fb-sym" style={{ color: ELEMENT_COLOR.N }}>N</i>
              <span>
                <span className="sp-title"><b>Nitrogen</b></span>
                {met ? <small className="is-met">Met</small> : memo ? <small>Baby · <em className="bb-good">Good time</em></small> : null}
                <small className="bb-math">{planText} oz × {vines} vines = {oneDecimal(babyLb(oz, vines))} lb N</small>
              </span>
            </span>
            <span className="sp-num is-plan">{planText}</span>
            <span className="sp-num">{sentText}</span>
            <span className="sp-left">{met ? (
              <span className="met-stack">
                <MetRead amount={`${sentText} oz/vine`} place={`on ${vines} vines`} color="#3E9A62" />
              </span>
            ) : overLook ? (
              <small className="sp-over">+{ozVineText(overOz)} over</small>
            ) : <span className="sp-num is-left">{leftFace}</span>}</span>
            <span />
            <span className="bb-strip" aria-hidden="true">
              <i className="bb-fill" style={{ width: `${fill * 100}%` }} />
              {overLook ? <i className="bb-glow" /> : null}
              <i className="bb-tick" style={{ left: `${((stageTick + 0.5) / 4) * 100}%` }} />
              <i className="bb-bubble" style={{ left: `clamp(0px, calc(${fill * 100}% - 7px), calc(100% - 14px))` }} />
            </span>
          </div>
          <div className="sp-row bb-row">
            <span className="sp-name">
              <i className="fb-sym" style={{ color: "#8f988c" }}>…</i>
              <span>
                <span className="sp-title"><b>Others</b></span>
                <small className="is-skip">nothing due · P · K · Ca · Mg · micros</small>
              </span>
            </span>
            <span className="sp-num is-unset">—</span>
            <span className="sp-num is-unset">—</span>
            <span className="sp-num is-unset">—</span>
            <span />
          </div>
        </article>
      </>
    );
  }

  const cold = props.designation === "foliar" && coldSite(props.doc);
  const evidenceScope = props.scope === "field" || props.scope.length !== 1 ? "field" : props.scope[0]!;
  const petioleReports = props.designation === "foliar" ? reportsFor(props.doc.id, evidenceScope) : [];
  const ordered = NUTRIENTS.flatMap((nutrient) => {
    const line = byNutrient.get(nutrient);
    const pending = acres > 0 ? (props.pending[nutrient] ?? 0) / acres : 0;
    const cue = applyCue(props.doc, props.scope, season, nutrient, props.designation, props.viewed);
    const seasonRow = seasonRows.find((row) => row.nutrient === nutrient);
    const fact = factFor(props.doc, tableScope, season, nutrient);
    const shared = fact.unit === "lb/100 gal";
    const foliarLb = props.designation === "foliar"
      ? appliedRead(props.doc, "foliar", tableScope, nutrient, season).amount / GRAMS_PER_LB
      : null;
    const plannedLb = seasonRow?.plannedLb ?? null;
    const shownRow = seasonRow
      ? {
          ...seasonRow,
          plan: shared
            ? { ...seasonRow.plan, lbPerAc: fact.lbPerAc, unit: "lb/100 gal" as const, basis: fact.basis }
            : seasonRow.plan,
          ...(foliarLb == null ? {} : {
            appliedLb: foliarLb,
            leftLb: plannedLb == null ? null : Math.max(0, plannedLb - foliarLb),
            overLb: plannedLb != null && plannedLb > 0 && foliarLb > plannedLb ? foliarLb - plannedLb : null,
          }),
        }
      : seasonRow;
    const cap = nutrient === "Cu" ? cuView : nutrient === "B" ? bView : null;
    const win = props.designation === "foliar" ? foliarWindow(nutrient, props.viewed, cold) : null;
    let kind: "kept" | "window" = "kept";
    if (props.designation === "foliar") {
      const lowTest = seasonRow?.plan.level === "Low" && seasonRow.plan.from === "tissue";
      const rate = (seasonRow?.plan.lbPerAc ?? 0) > 1e-9;
      const capAlert = !!cap && !cap.hidden && (cap.level !== "none" || cap.pendingG > 0);
      const visible = capAlert ? "kept" as const : foliarRowVisible({ rate, lowTest, state: win?.state ?? null });
      if (visible === "hidden" && !(nutrient === "P" && foliarPLabel(props.pLoads))) return [];
      kind = visible === "hidden" ? "kept" : visible;
    }
    return [{
      nutrient, line, pending, cue, seasonRow: shownRow, cap, win, kind,
      testLine: props.designation === "foliar" ? petioleSays(petioleReports, season, props.doc.lat ?? null, nutrient) : "",
    }];
  });
  const shownRows = [...ordered.filter((row) => row.kind === "kept"), ...ordered.filter((row) => row.kind === "window")];
  const headerUnit = props.designation === "foliar"
    ? (() => {
        const units = [...new Set(shownRows.map((row) => row.seasonRow?.plan.unit || "lb/ac"))];
        return units.length === 1 ? units[0]! : "";
      })()
    : "lb/ac";

  return (
    <>
      <StageRail stages={DISPLAY_STAGES} now={props.nowStage} viewed={props.viewed} onView={(stage) => props.onView(stage as DisplayStage)} />
      <article className="fk-card fb-card" data-route={props.kind}>
        <header className="fk-card-head">
          <h2>{heading}{headerUnit ? <span className="fb-basis"> · {headerUnit}</span> : null}</h2>
        </header>
        <div>
          {nitrate ? <p className="sp-meta">{nitrate}</p> : null}
          {ask ? <button type="button" className="fb-ask" onClick={() => { const missing = missingYields(props.doc, props.scope, season); const id = missing[0]?.id; if (id) props.onOpenVarietal?.(id, "crop"); }}>{ask}</button> : null}
          {(() => {
            const locked = props.insightUnlocked === false;
            const nRow = shownRows.find((r) => r.nutrient === "N");
            const rest = shownRows.filter((r) => r.nutrient !== "N");
            const pFace = props.designation === "foliar" ? foliarPLabel(props.pLoads) : "";
            const renderRow = (row: typeof shownRows[number]) => (
              <BudgetRow
                key={row.nutrient}
                line={row.line}
                cue={row.cue}
                nutrient={row.nutrient}
                pending={row.pending}
                designation={props.designation}
                seasonRow={row.seasonRow}
                stage={props.viewed}
                crop={scopeCrop(props.doc, tableScope)}
                open={locked && row.nutrient !== "N" ? false : open === row.nutrient}
                acres={acres}
                cap={row.cap}
                win={row.win}
                cold={cold}
                testLine={row.testLine}
                windowOnly={row.kind === "window"}
                pShown={row.nutrient === "P" ? pFace : ""}
                waterLeft={row.nutrient === "N" && nWater?.water != null ? nWater.left : undefined}
                waterLb={row.nutrient === "N" ? nWater?.water ?? null : null}
                onToggle={() => {
                  if (locked && row.nutrient !== "N") return;
                  if (open === row.nutrient) {
                    if (row.cap && pendingOpens(row.cap)) setDismissed(`${row.nutrient}:${tankKey}`);
                    setOpen(null);
                  } else setOpen(row.nutrient);
                }}
                onCapSource={row.cap && !row.cap.hidden ? () => setCapSheet(row.nutrient as CapElement) : undefined}
                onSources={row.win && row.win.src.length ? () => setSources(row.win!.src.map(fullSource)) : undefined}
              />
            );
            return (
              <>
                {nRow ? renderRow(nRow) : null}
                {rest.length ? (
                  <div className={locked ? "insight-lock-wrap" : undefined}>
                    <div className={locked ? "insight-blur-rows" : undefined}>
                      {rest.map(renderRow)}
                    </div>
                    {locked && props.onUnlock ? <InsightLockCard onUnlock={props.onUnlock} /> : null}
                  </div>
                ) : null}
              </>
            );
          })()}
        </div>
      </article>
      {capSheet ? (
        <CapSheet
          element={capSheet}
          setting={props.doc.caps?.[capSheet]}
          sourceLine={capSheet === "Cu" ? cuView.sourceLine : bView.sourceLine}
          onClose={() => setCapSheet(null)}
          onSave={(setting) => {
            const next = { ...(props.doc.caps ?? {}), [capSheet]: setting };
            props.onSaveCaps(next);
            setCapSheet(null);
          }}
        />
      ) : null}
      {sources ? (
        <div className="cap-sheet" role="dialog" aria-modal="true" aria-label="Sources" onClick={() => setSources(null)}>
          <div className="cap-sheet-card" onClick={(event) => event.stopPropagation()}>
            <header>
              <b>Sources</b>
              <button type="button" aria-label="Close" onClick={() => setSources(null)}>×</button>
            </header>
            <ul className="fb-sources">
              {sources.map((name) => <li key={name}>{name}</li>)}
            </ul>
          </div>
        </div>
      ) : null}
    </>
  );
}

function totalLine(total: number | null, nutrient: Nutrient, acres: number, label: string, unit: "lb" | "g"): string | null {
  if (total == null || !(acres > 0)) return null;
  if (unit === "g") {
    const printed = formatScopeTotal(total, nutrient, acres);
    const place = printed.includes(" on ") ? printed.slice(printed.lastIndexOf(" on ")) : "";
    return `${label} ${formatGramAmount(total * GRAMS_PER_LB)} g${place}`;
  }
  return `${label} ${formatScopeTotal(total, nutrient, acres)}`;
}

function BudgetRow(props: {
  line: AcreLine | undefined;
  cue: RowCue;
  nutrient: Nutrient;
  pending: number;
  designation: "soil" | "foliar";
  seasonRow: SeasonRow | undefined;
  stage: string;
  crop: ReturnType<typeof scopeCrop>;
  open: boolean;
  acres: number;
  cap: CapView | null;
  win: FoliarWindow | null;
  cold: boolean;
  testLine: string;
  windowOnly: boolean;
  waterLeft?: number | null;
  waterLb?: number | null;
  onToggle: () => void;
  onCapSource?: () => void;
  onSources?: () => void;
  pShown?: string;
}) {
  const line = props.line;
  const plannedRaw = line?.planned ?? null;
  const planned = props.seasonRow && needOf(props.seasonRow) === "skip" ? null : plannedRaw;
  const applied = line?.applied ?? null;
  const color = ELEMENT_COLOR[props.nutrient];
  const massUnit = props.designation === "foliar" ? "g" : "lb";
  const rateUnit = acreUnit(massUnit, props.nutrient);
  const plan = props.seasonRow?.plan;
  const unit = plan?.unit ?? "lb/ac";
  const boronRate = plan?.lbPerAc ?? 0;
  const planAmountRaw = props.nutrient === "B" ? (plan ? boronRate : null) : props.designation === "soil" ? (line?.planned ?? plan?.lbPerAc ?? null) : (plan?.lbPerAc ?? null);
  const planAmount = props.nutrient === "N" && props.designation === "soil"
    ? plannedNitrogenAfterWater(planAmountRaw, props.waterLb ?? null)
    : planAmountRaw;
  const foliar = props.designation === "foliar";
  const appliedForRow = foliar
    ? (props.acres > 0 ? (props.seasonRow?.appliedLb ?? 0) / props.acres : 0)
    : applied;
  const appliedNow = foliar ? appliedForRow : applied;
  const zeroPlan = (plan?.lbPerAc ?? planned ?? null) != null && (plan?.lbPerAc ?? planned ?? 0) <= 1e-9;
  const totalOver = !foliar && zeroPlan && (props.seasonRow?.overLb ?? 0) > 0 ? props.seasonRow!.overLb! : null;
  const overShown = totalOver != null
    ? totalOver
    : planned != null && appliedNow != null && appliedNow > planned ? appliedNow - planned : null;
  const leftForRow = foliar
    ? (props.acres > 0 && props.seasonRow?.leftLb != null ? props.seasonRow.leftLb / props.acres : props.seasonRow?.leftLb ?? null)
    : line?.left;
  const appliedText = showRate(foliar ? appliedForRow : applied, props.nutrient, massUnit);
  const rateOver = !foliar && overShown != null && (zeroPlan || formattedExceeds(appliedText, formatPlanShown(planned, props.nutrient)));
  const overTotal = foliar
    ? (props.seasonRow?.overLb ?? 0)
    : line?.plannedTotal != null ? Math.max(0, line.appliedTotal - line.plannedTotal) : props.seasonRow?.overLb ?? 0;
  const printsOver = overPrints(overTotal);
  const met = foliar
    ? shownMet(planAmount, leftForRow, props.nutrient, appliedForRow)
    : shownMet(planned, line?.left, props.nutrient, applied) || (planned ?? 0) > 1e-9 && (line?.left ?? 1) <= 1e-9 && overTotal > 0 && !printsOver;
  const overLook = !met && rateOver && printsOver && planned != null && planned > 1e-9;
  const metRead = met ? metParts(line?.appliedTotal, props.nutrient, props.acres) : null;
  const metFace = foliar && met
    ? { amount: `${formatGramAmount((props.seasonRow?.appliedLb ?? 0) * GRAMS_PER_LB)} g`, place: metRead?.place ?? "" }
    : metRead;
  const cue = props.cue;
  const status = plan?.basis === "No sourced rate" || (plan?.lbPerAc ?? 0) <= 0 ? "" : cue.line;
  const rateKnown = line?.planned ?? plan?.lbPerAc ?? null;
  const quietZero = (props.nutrient === "B" || props.nutrient === "Mg" || props.nutrient === "Fe") && (plan?.basis === "No sourced rate" || (rateKnown != null && rateKnown <= 0));
  const plannedText = quietZero
    ? "0"
    : planAmount == null
      ? "—"
      : `${clean(planAmount)} ${unit}`;
  const leftText = plannedText;
  const plannedTotalNet = props.nutrient === "N" && props.waterLb != null && props.waterLb > 0 && line?.plannedTotal != null && props.acres > 0
    ? Math.max(0, line.plannedTotal - props.waterLb * props.acres)
    : line?.plannedTotal ?? null;
  const plannedLine = totalLine(plannedTotalNet, props.nutrient, props.acres, "Planned", massUnit);
  const appliedLine = line?.appliedTotal != null && line.appliedTotal > 1e-9
    ? totalLine(line.appliedTotal, props.nutrient, props.acres, "Applied", massUnit)
    : null;
  const winState = props.win?.state ?? null;
  const foliarBase = met ? "" : quietZero ? "" : (status || (cue.tag ? "" : "Skip"));
  const sub = quietZero ? "" : foliar ? collapsedCue(met ? "Met" : foliarBase, winState) : cue.tag ? `${cue.tag.word}${cue.tag.trail ? ` ${cue.tag.trail}` : ""}` : status;
  const stripModelRow = props.seasonRow ? stripModel(props.seasonRow, props.stage, props.crop, props.designation, props.cold) : null;
  const strip = stripModelRow ? { ...stripModelRow, met, fill: met || overLook ? 1 : stripModelRow.fill } : null;
  const plannedRate = planned != null && planned > 0 ? planned : 0;
  const boronCounts = props.designation === "foliar" && props.nutrient === "B" && props.seasonRow?.plan.level === "Low" && props.seasonRow.plan.from === "tissue";
  const pendingLb = props.designation === "foliar" ? boronCounts ? props.pending / GRAMS_PER_LB : 0 : props.pending;
  const pendingFrac = plannedRate > 0 && pendingLb > 0 ? pendingLb / plannedRate : 0;
  const elementalLb = props.designation === "foliar" ? (props.pending ?? 0) / GRAMS_PER_LB : (props.pending ?? 0);
  const elementalG = Math.round(elementalLb * GRAMS_PER_LB);
  const foliarNote = props.designation === "foliar" && props.pending > 0 && !boronCounts
    ? `+${formatGramAmount(elementalG)} g/ac foliar · not in Left`
    : null;
  const overAmount = line?.appliedTotal != null && line?.plannedTotal != null ? Math.max(0, line.appliedTotal - line.plannedTotal) : line?.over;
  const cap = props.cap && !props.cap.hidden ? props.cap : null;
  const capOver = !!cap && cap.level === "over";
  const shown = props.nutrient === "P" && props.designation === "foliar" && props.pShown ? props.pShown : "";
  return (
    <div className={capOver ? "fb-item is-cap-over" : props.windowOnly ? "fb-item is-window" : "fb-item"} style={shown ? { overflow: "visible" } : undefined}>
      <button type="button" className={props.open ? "fb-row is-open" : "fb-row"} aria-expanded={props.open} onClick={props.onToggle} style={shown ? { overflow: "visible" } : undefined}>
        <i className="fb-sym" style={{ color }}>{props.nutrient}</i>
        <span className="fb-name">
          <b>{ELEMENT_NAME[props.nutrient]}</b>
          <small className={met ? "fb-sub" : !foliar && status === "Skip" && !cue.tag ? "fb-sub is-skip" : foliar && foliarBase === "Skip" && !met ? "fb-sub is-skip" : "fb-sub"} title={met && !foliar ? "Met" : sub} style={shown ? { overflow: "visible", textOverflow: "clip", whiteSpace: "nowrap" } : undefined}>
            {foliar ? (
              <>
                {met ? <em className="sp-tag is-good">Met</em> : foliarBase}
                {winState ? <span className={`fb-win is-${winState.toLowerCase()}`}>{met || foliarBase ? " - " : ""}{winState}</span> : null}
              </>
            ) : quietZero ? null : met ? <em className="sp-tag is-good">Met</em> : cue.tag ? (
              <>
                {cue.tag.word === "Good time" || cue.tag.word === "Spray now" ? null : null}
                <em className={`sp-tag is-${cue.tag.tone === "off" ? "late" : cue.tag.tone}`}>{cue.tag.word}</em>
                {cue.tag.trail ? <span className="sp-tag-note">{cue.tag.trail}</span> : null}
              </>
            ) : status}
            {shown ? <span style={{ overflow: "visible", whiteSpace: "nowrap" }}> {shown}</span> : null}
            {props.designation !== "foliar" && props.pending > 0 ? <em className="fb-plus">+{showRate(props.pending, props.nutrient, "lb")} {props.nutrient === "Mn" || props.nutrient === "B" ? unit : rateUnit}</em> : null}
            {foliarNote ? <em className="fb-plus is-quiet"> {foliarNote}</em> : null}
          </small>
        </span>
        <span className={planned == null || props.windowOnly ? "fb-left is-muted" : cap?.level === "near" ? "fb-left is-near" : capOver ? "fb-left is-over" : "fb-left"} style={planned == null || metFace || props.windowOnly ? undefined : { color: capOver ? "#c45c4a" : cap?.level === "near" ? "#e08a3c" : "#e0b84c" }}>
          {props.windowOnly ? (cap ? <CapRing ring={cap.ring} level={cap.level} /> : null) : metFace ? (
            <span className="met-stack">
              <span className="fb-left-row">{cap ? <CapRing ring={cap.ring} level={cap.level} /> : null}<MetRead amount={metFace.amount} place={metFace.place} color={color} /></span>
              {overLook ? <small className="fb-over">+{showRate(overAmount, props.nutrient, massUnit)} over</small> : null}
            </span>
          ) : <span className="fb-left-row">{cap ? <CapRing ring={cap.ring} level={cap.level} /> : null}{leftText}</span>}
          {!props.windowOnly && !metFace && rateOver ? <small className="fb-over">+{showRate(overShown, props.nutrient, massUnit)} over</small> : null}
        </span>
        <svg className="fb-chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2.2 8 6 4 9.8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
      </button>
      {strip && !props.windowOnly ? <div className="fb-heat"><HeatStrip model={strip} stage={props.stage} height={8} pending={pendingFrac} /></div> : null}
      {props.open && foliar && (props.win || props.testLine) ? (
        <div className="fb-detail">
          {winState && props.win ? <p><span className={`fb-win is-${winState.toLowerCase()}`}>{winState}</span> {props.win.shown}</p> : null}
          {props.win?.low ? <p>{`Low ${ELEMENT_NAME[props.nutrient]} now: ${props.win.low}`}</p> : null}
          {props.testLine ? <p>{props.testLine}</p> : null}
          {props.win && props.win.src.length && props.onSources ? <button type="button" className="fb-src" onClick={props.onSources}>{sourceButton(props.win.src)}</button> : null}
        </div>
      ) : null}
      {props.open && cap && props.onCapSource ? <CapPanel view={cap} onSource={props.onCapSource} /> : null}
      {props.open && line && !cap && !props.windowOnly ? (
        <div className="fb-detail">
          {strip || foliar ? null : PACE[props.nutrient].tap ? <p>{PACE[props.nutrient].tap}</p> : null}
          {!foliar && cue.source ? <p>{cue.source}</p> : null}
          {!foliar && cue.tag ? <p>{timingLine(cue.tag)}</p> : null}
          {plannedLine ? <p>{plannedLine}</p> : null}
          {appliedLine ? <p>{appliedLine}</p> : null}
          {props.waterLb != null && props.waterLb > 0 ? <p>{wellWaterSuppliesLine(props.waterLb)}</p> : null}
        </div>
      ) : null}
    </div>
  );
}

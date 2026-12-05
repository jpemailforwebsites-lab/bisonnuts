import { useMemo, useState } from "react";
import { seasonOf } from "@/lib/field/budget";
import type { FieldDoc, JarTestEntry, NitrateUnits, Op, WaterSourceType, WaterTest } from "@/lib/field/types";
import { jarNeedLine } from "@/lib/field/saf";
import { NITRATE_UNITS, WATER_SOURCE_TYPES } from "@/lib/field/types";
import { formatDay } from "@/lib/field/units";
import { blankWaterNumber, waterSheetModel, waterTestIssues } from "@/lib/field/water-test";
import { Confirm, Sheet } from "./panels";

const SOURCE_LABEL: Record<WaterSourceType, string> = {
  well: "Well",
  city: "City",
  surface: "Surface",
  recycled: "Recycled",
  other: "Other",
};

const MORE: { key: MoreKey; label: string }[] = [
  { key: "ph", label: "pH" },
  { key: "ecDsM", label: "EC dS/m" },
  { key: "tdsPpm", label: "TDS ppm" },
  { key: "bicarbonateMeq", label: "Bicarbonate meq" },
  { key: "carbonateMeq", label: "Carbonate meq" },
  { key: "boronPpm", label: "Boron ppm" },
  { key: "chloridePpm", label: "Chloride ppm" },
  { key: "sodiumPpm", label: "Sodium ppm" },
  { key: "sar", label: "SAR" },
  { key: "nh4nPpm", label: "NH4-N ppm" },
];

type MoreKey = "ph" | "ecDsM" | "tdsPpm" | "bicarbonateMeq" | "carbonateMeq" | "boronPpm" | "chloridePpm" | "sodiumPpm" | "sar" | "nh4nPpm";

type ConcUnit = "meq/L" | "ppm";

type Draft = {
  id: string;
  date: string;
  sourceType: WaterSourceType;
  sourceName: string;
  nitrate: string;
  units: NitrateUnits;
  labName: string;
  method: "" | "lab" | "meter";
  note: string;
  picked: boolean;
  chlorideUnit: ConcUnit;
  sodiumUnit: ConcUnit;
  calcium: string;
  calciumUnit: ConcUnit;
  magnesium: string;
  magnesiumUnit: ConcUnit;
  sulfate: string;
  sulfateUnit: ConcUnit;
  jarTests: JarTestEntry[];
  jarDate: string;
  jarSource: string;
  jarProducts: string;
} & Record<MoreKey, string>;

function blank(date: string): Draft {
  return {
    id: crypto.randomUUID(),
    date,
    sourceType: "well",
    sourceName: "Well",
    nitrate: "",
    units: "NO3-N",
    labName: "",
    method: "",
    note: "",
    picked: false,
    chlorideUnit: "ppm",
    sodiumUnit: "ppm",
    calcium: "",
    calciumUnit: "meq/L",
    magnesium: "",
    magnesiumUnit: "meq/L",
    sulfate: "",
    sulfateUnit: "meq/L",
    jarTests: [],
    jarDate: date,
    jarSource: "Well",
    jarProducts: "",
    ph: "",
    ecDsM: "",
    tdsPpm: "",
    bicarbonateMeq: "",
    carbonateMeq: "",
    boronPpm: "",
    chloridePpm: "",
    sodiumPpm: "",
    sar: "",
    nh4nPpm: "",
  };
}

function fromTest(test: WaterTest): Draft {
  const draft = blank(test.date);
  draft.id = test.id;
  draft.sourceType = test.sourceType;
  draft.sourceName = test.sourceName;
  draft.nitrate = String(test.nitratePpm);
  draft.units = test.nitrateUnits;
  draft.labName = test.labName ?? "";
  draft.method = test.method ?? "";
  draft.note = test.note ?? "";
  draft.picked = test.picked === true;
  draft.chlorideUnit = test.chlorideUnit ?? "ppm";
  draft.sodiumUnit = test.sodiumUnit ?? "ppm";
  draft.calcium = test.calcium == null ? "" : String(test.calcium);
  draft.calciumUnit = test.calciumUnit ?? "meq/L";
  draft.magnesium = test.magnesium == null ? "" : String(test.magnesium);
  draft.magnesiumUnit = test.magnesiumUnit ?? "meq/L";
  draft.sulfate = test.sulfate == null ? "" : String(test.sulfate);
  draft.sulfateUnit = test.sulfateUnit ?? "meq/L";
  draft.jarTests = test.jarTests ? test.jarTests.map((entry) => ({ ...entry })) : [];
  draft.jarDate = test.date;
  draft.jarSource = test.sourceName;
  for (const row of MORE) {
    const value = test[row.key];
    draft[row.key] = value == null ? "" : String(value);
  }
  return draft;
}

function optionalNum(value: string): number | undefined {
  return blankWaterNumber(value);
}

function toTest(draft: Draft): WaterTest {
  const test: WaterTest = {
    id: draft.id,
    date: draft.date,
    sourceType: draft.sourceType,
    sourceName: draft.sourceName.trim(),
    nitratePpm: Number(draft.nitrate),
    nitrateUnits: draft.units,
  };
  if (draft.labName.trim()) test.labName = draft.labName.trim();
  if (draft.method) test.method = draft.method;
  if (draft.note.trim()) test.note = draft.note.trim();
  const calcium = optionalNum(draft.calcium);
  const magnesium = optionalNum(draft.magnesium);
  const sulfate = optionalNum(draft.sulfate);
  if (calcium != null) {
    test.calcium = calcium;
    test.calciumUnit = draft.calciumUnit;
  }
  if (magnesium != null) {
    test.magnesium = magnesium;
    test.magnesiumUnit = draft.magnesiumUnit;
  }
  if (sulfate != null) {
    test.sulfate = sulfate;
    test.sulfateUnit = draft.sulfateUnit;
  }
  if (draft.jarTests.length) test.jarTests = draft.jarTests.map((entry) => ({ ...entry }));
  for (const row of MORE) {
    const value = optionalNum(draft[row.key]);
    if (value != null) test[row.key] = value;
  }
  if (test.chloridePpm != null) test.chlorideUnit = draft.chlorideUnit;
  if (test.sodiumPpm != null) test.sodiumUnit = draft.sodiumUnit;
  if (draft.picked) test.picked = true;
  return test;
}

function testsFor(doc: FieldDoc, season: number): WaterTest[] {
  return (doc.waterTests ?? [])
    .filter((test) => seasonOf(test.date, doc.lat) === season)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.id < b.id ? -1 : 1));
}

function startDraft(rows: WaterTest[], today: string): Draft {
  return rows[0] ? fromTest(rows[0]) : blank(today);
}

export function WaterTests(props: {
  doc: FieldDoc;
  season: number;
  today: string;
  writable: boolean;
  onClose: () => void;
  onCommit?: (op: Op) => unknown;
}) {
  const tests = useMemo(() => testsFor(props.doc, props.season), [props.doc, props.season]);
  const seasonKey = `${props.doc.id}:${props.season}`;
  const [key, setKey] = useState(seasonKey);
  const [draft, setDraft] = useState<Draft>(() => startDraft(testsFor(props.doc, props.season), props.today));
  const [error, setError] = useState("");
  const [ask, setAsk] = useState(false);
  const [jarOpen, setJarOpen] = useState(false);
  if (key !== seasonKey) {
    setKey(seasonKey);
    setDraft(startDraft(testsFor(props.doc, props.season), props.today));
    setError("");
    setJarOpen(false);
    setAsk(false);
  }

  function edit(test?: WaterTest) {
    if (!test && !props.writable) return;
    setDraft(test ? fromTest(test) : blank(props.today));
    setError("");
    setJarOpen(false);
  }

  function save() {
    if (!props.writable || !props.onCommit) return;
    const test = toTest(draft);
    const reason = waterTestIssues(test);
    if (reason) {
      setError(reason);
      return;
    }
    props.onCommit({
      id: crypto.randomUUID(),
      fieldId: props.doc.id,
      type: "waterTest.upsert",
      baseVersion: props.doc.version,
      test,
    });
  }

  function remove() {
    if (!props.onCommit) return;
    props.onCommit({
      id: crypto.randomUUID(),
      fieldId: props.doc.id,
      type: "waterTest.delete",
      baseVersion: props.doc.version,
      testId: draft.id,
    });
    const rest = tests.filter((test) => test.id !== draft.id);
    setAsk(false);
    setJarOpen(false);
    setDraft(rest[0] ? fromTest(rest[0]) : blank(props.today));
  }

  const locked = !props.writable;
  const sheet = waterSheetModel({ tests: tests.length, jars: draft.jarTests.length, writable: props.writable && !!props.onCommit });
  const existing = tests.some((test) => test.id === draft.id);
  const addJar = (passed: boolean) => {
    const products = draft.jarProducts.trim();
    const source = draft.jarSource.trim();
    if (!products || !source || !draft.jarDate) return;
    const entry: JarTestEntry = { date: draft.jarDate, source, products, passed };
    setDraft({ ...draft, jarTests: [...draft.jarTests, entry], jarProducts: "" });
    setJarOpen(false);
  };

  return (
    <Sheet title="Water test" onClose={props.onClose} className="wt-sheet" backOnly aside={<span className="wt-year">{props.season}</span>}>
      <div className="wt-form">
        <div className="wt-methods" role="group" aria-label="How it was measured">
          <button type="button" disabled={locked} aria-pressed={draft.method !== "meter"} onClick={() => setDraft({ ...draft, method: "lab" })}>Lab</button>
          <button type="button" disabled={locked} aria-pressed={draft.method === "meter"} onClick={() => setDraft({ ...draft, method: "meter" })}>Pen or strip <em className="wt-badge">heads-up</em></button>
        </div>
        <div className="wt-pair">
          <label className="wt-line">
            <span>Date</span>
            <input type="date" readOnly={locked} value={draft.date} onChange={(event) => setDraft({ ...draft, date: event.target.value })} />
          </label>
          <label className="wt-line">
            <span>Source</span>
            <select disabled={locked} value={draft.sourceType} onChange={(event) => {
              const sourceType = event.target.value as WaterSourceType;
              const label = SOURCE_LABEL[sourceType];
              const keep = draft.sourceName && !Object.values(SOURCE_LABEL).includes(draft.sourceName);
              setDraft({ ...draft, sourceType, sourceName: keep ? draft.sourceName : label });
            }}>
              {WATER_SOURCE_TYPES.map((id) => <option key={id} value={id}>{SOURCE_LABEL[id]}</option>)}
            </select>
          </label>
        </div>
        <div className="wt-nitrate">
          <label>
            <span>Nitrate</span>
            <input readOnly={locked} inputMode="decimal" value={draft.nitrate} onChange={(event) => setDraft({ ...draft, nitrate: event.target.value })} />
          </label>
          <span>ppm</span>
          <div className="wt-units" role="group" aria-label="Nitrate units">
            {NITRATE_UNITS.map((unit) => (
              <button key={unit} type="button" disabled={locked} aria-pressed={draft.units === unit} onClick={() => setDraft({ ...draft, units: unit })}>{unit}</button>
            ))}
          </div>
        </div>
        <p className="wt-opt">Optional · skip any</p>
        <div className="wt-grid">
          <label className="wt-line"><span>pH</span><input readOnly={locked} inputMode="decimal" value={draft.ph} onChange={(event) => setDraft({ ...draft, ph: event.target.value })} /></label>
          <label className="wt-line"><span>EC</span><input readOnly={locked} inputMode="decimal" value={draft.ecDsM} onChange={(event) => setDraft({ ...draft, ecDsM: event.target.value })} /></label>
          <label className="wt-line"><span>TDS</span><input readOnly={locked} inputMode="decimal" value={draft.tdsPpm} onChange={(event) => setDraft({ ...draft, tdsPpm: event.target.value })} /></label>
          <label className="wt-line"><span>B</span><input readOnly={locked} inputMode="decimal" value={draft.boronPpm} onChange={(event) => setDraft({ ...draft, boronPpm: event.target.value })} /></label>
          <label className="wt-line"><span>Cl</span><input readOnly={locked} inputMode="decimal" value={draft.chloridePpm} onChange={(event) => setDraft({ ...draft, chloridePpm: event.target.value })} /><select aria-label="Chloride unit" disabled={locked} value={draft.chlorideUnit} onChange={(event) => setDraft({ ...draft, chlorideUnit: event.target.value === "meq/L" ? "meq/L" : "ppm" })}><option value="ppm">ppm</option><option value="meq/L">meq/L</option></select></label>
          <label className="wt-line"><span>Na</span><input readOnly={locked} inputMode="decimal" value={draft.sodiumPpm} onChange={(event) => setDraft({ ...draft, sodiumPpm: event.target.value })} /><select aria-label="Sodium unit" disabled={locked} value={draft.sodiumUnit} onChange={(event) => setDraft({ ...draft, sodiumUnit: event.target.value === "meq/L" ? "meq/L" : "ppm" })}><option value="ppm">ppm</option><option value="meq/L">meq/L</option></select></label>
          <label className="wt-line"><span>Ca</span><input readOnly={locked} inputMode="decimal" value={draft.calcium} onChange={(event) => setDraft({ ...draft, calcium: event.target.value })} /><select aria-label="Calcium unit" disabled={locked} value={draft.calciumUnit} onChange={(event) => setDraft({ ...draft, calciumUnit: event.target.value === "ppm" ? "ppm" : "meq/L" })}><option value="meq/L">meq/L</option><option value="ppm">ppm</option></select></label>
          <label className="wt-line"><span>Mg</span><input readOnly={locked} inputMode="decimal" value={draft.magnesium} onChange={(event) => setDraft({ ...draft, magnesium: event.target.value })} /><select aria-label="Magnesium unit" disabled={locked} value={draft.magnesiumUnit} onChange={(event) => setDraft({ ...draft, magnesiumUnit: event.target.value === "ppm" ? "ppm" : "meq/L" })}><option value="meq/L">meq/L</option><option value="ppm">ppm</option></select></label>
          <label className="wt-line"><span>SO4</span><input readOnly={locked} inputMode="decimal" value={draft.sulfate} onChange={(event) => setDraft({ ...draft, sulfate: event.target.value })} /><select aria-label="Sulfate unit" disabled={locked} value={draft.sulfateUnit} onChange={(event) => setDraft({ ...draft, sulfateUnit: event.target.value === "ppm" ? "ppm" : "meq/L" })}><option value="meq/L">meq/L</option><option value="ppm">ppm</option></select></label>
          <label className="wt-line"><span>SAR</span><input readOnly={locked} inputMode="decimal" value={draft.sar} onChange={(event) => setDraft({ ...draft, sar: event.target.value })} /></label>
          <label className="wt-line"><span>HCO3</span><input readOnly={locked} inputMode="decimal" value={draft.bicarbonateMeq} onChange={(event) => setDraft({ ...draft, bicarbonateMeq: event.target.value })} /></label>
          <label className="wt-line"><span>CO3</span><input readOnly={locked} inputMode="decimal" value={draft.carbonateMeq} onChange={(event) => setDraft({ ...draft, carbonateMeq: event.target.value })} /></label>
          <label className="wt-line"><span>NH4-N</span><input readOnly={locked} inputMode="decimal" value={draft.nh4nPpm} onChange={(event) => setDraft({ ...draft, nh4nPpm: event.target.value })} /></label>
          <label className="wt-line"><span>Lab</span><input readOnly={locked} value={draft.labName} onChange={(event) => setDraft({ ...draft, labName: event.target.value })} /></label>
          <label className="wt-line"><span>Note</span><input readOnly={locked} value={draft.note} onChange={(event) => setDraft({ ...draft, note: event.target.value })} /></label>
        </div>
        <p className="wt-opt">Jar test log</p>
        {sheet.jarEmpty ? <p className="wt-opt">{sheet.jarEmpty}</p> : null}
        {draft.jarTests.map((entry, index) => {
          const need = entry.passed ? "" : jarNeedLine(entry.products, entry.source, draft.jarTests);
          return <p key={`${entry.date}-${entry.products}-${index}`} className="wt-opt">{entry.date} · {entry.source} · {entry.products} · {entry.passed ? "passed" : "not passed"}{need ? ` · ${need}` : ""}</p>;
        })}
        {sheet.jarAdd ? <button type="button" className="wt-add" onClick={() => setJarOpen(true)}>{sheet.jarAdd}</button> : null}
        {jarOpen ? (
          <>
            <div className="wt-grid">
              <label className="wt-line"><span>Date</span><input type="date" value={draft.jarDate} onChange={(event) => setDraft({ ...draft, jarDate: event.target.value })} /></label>
              <label className="wt-line"><span>Source</span><input value={draft.jarSource} onChange={(event) => setDraft({ ...draft, jarSource: event.target.value })} /></label>
              <label className="wt-line"><span>Products</span><input value={draft.jarProducts} onChange={(event) => setDraft({ ...draft, jarProducts: event.target.value })} /></label>
            </div>
            <div className="wt-methods" role="group" aria-label="Jar test result">
              <button type="button" onClick={() => addJar(true)}>Passed</button>
              <button type="button" onClick={() => addJar(false)}>Not passed</button>
            </div>
          </>
        ) : null}
        <button type="button" className="wt-pick" disabled={locked} aria-pressed={draft.picked} onClick={() => setDraft({ ...draft, picked: !draft.picked })}>
          {draft.picked ? "Using this test" : "Use this test"}
        </button>
        {error ? <p className="wt-error">{error}</p> : null}
        {sheet.save ? <button type="button" className="wt-save" onClick={save}>Save</button> : null}
        {existing && props.writable ? <button type="button" className="wt-delete" onClick={() => setAsk(true)}>Delete</button> : null}
        {tests.filter((test) => test.id !== draft.id).map((test) => (
          <button key={test.id} type="button" className="wt-row" onClick={() => edit(test)}>
            <b>{test.sourceName}</b>
            <span>{formatDay(test.date)} · {SOURCE_LABEL[test.sourceType]}</span>
            <em>{test.nitratePpm} {test.nitrateUnits}</em>
          </button>
        ))}
        {props.writable && existing ? <button type="button" className="wt-add" onClick={() => edit()}>Add water test</button> : null}
      </div>
      {ask ? <Confirm title="Delete this water test?" body="The irrigation line drops this test." onCancel={() => setAsk(false)} onConfirm={remove} /> : null}
    </Sheet>
  );
}

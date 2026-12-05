/**
 * Apply mix kept while the Apply tab is unmounted, and across a reload.
 * Apply this adds a product here. Send still goes through ApplyComposer.
 */
export type ApplyMethod = "fertigation" | "broadcast" | "foliar";
export type ApplyLoaded = { id: string; qty: string };

export type ApplyDraft = {
  token: number;
  fieldId: string;
  loaded: ApplyLoaded[];
  method: ApplyMethod;
  whole: boolean;
  picked: string[];
  /** The next Apply open should select Whole field. Cleared after that open. */
  wholeForced: boolean;
};

const APPLY_DRAFT_KEY = "fv.apply.draft.v1";

function emptyApplyDraft(): ApplyDraft {
  return { token: 0, fieldId: "", loaded: [], method: "fertigation", whole: true, picked: [], wholeForced: false };
}

function isMethod(value: unknown): value is ApplyMethod {
  return value === "fertigation" || value === "broadcast" || value === "foliar";
}

function cloneDraft(next: ApplyDraft): ApplyDraft {
  return { ...next, loaded: next.loaded.map((row) => ({ ...row })), picked: [...next.picked] };
}

function storedDraft(): ApplyDraft | null {
  try {
    if (typeof localStorage === "undefined") return null;
    const raw = localStorage.getItem(APPLY_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ApplyDraft>;
    if (!parsed || typeof parsed !== "object" || !isMethod(parsed.method)) return null;
    const loaded = Array.isArray(parsed.loaded)
      ? parsed.loaded.flatMap((row) => {
        if (!row || typeof row !== "object") return [];
        const item = row as Partial<ApplyLoaded>;
        return typeof item.id === "string" && typeof item.qty === "string" ? [{ id: item.id, qty: item.qty }] : [];
      })
      : [];
    const picked = Array.isArray(parsed.picked) ? parsed.picked.filter((id): id is string => typeof id === "string") : [];
    return {
      token: typeof parsed.token === "number" ? parsed.token : 0,
      fieldId: typeof parsed.fieldId === "string" ? parsed.fieldId : "",
      loaded,
      method: parsed.method,
      whole: parsed.whole !== false,
      picked,
      wholeForced: parsed.wholeForced === true,
    };
  } catch {
    return null;
  }
}

function persistDraft(next: ApplyDraft) {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(APPLY_DRAFT_KEY, JSON.stringify(next));
  } catch {
    /* the in-memory mix still applies */
  }
}

let draft: ApplyDraft = storedDraft() ?? emptyApplyDraft();

export function readApplyDraft(): ApplyDraft {
  const stored = storedDraft();
  if (stored) draft = stored;
  return cloneDraft(draft);
}

export function writeApplyDraft(next: ApplyDraft) {
  draft = cloneDraft(next);
  persistDraft(draft);
}

export function resetApplyDraft() {
  draft = emptyApplyDraft();
  try {
    if (typeof localStorage !== "undefined") localStorage.removeItem(APPLY_DRAFT_KEY);
  } catch {
    /* already empty */
  }
}

/** Add this product to the current mix. Does not clear other products or write a send. */
export function queueApplyProduct(input: { id: string; route: "soil" | "foliar" | null; form?: "dry" | "liquid" | null }) {
  const current = readApplyDraft();
  const loaded = current.loaded.some((row) => row.id === input.id)
    ? current.loaded
    : [...current.loaded, { id: input.id, qty: "" }];
  let method = current.method;
  if (input.route === "foliar") method = "foliar";
  else if (input.route === "soil" && input.form === "dry") method = "broadcast";
  else if (input.route === "soil" && input.form === "liquid") method = "fertigation";
  else if (input.route === "soil" && method === "foliar") method = "fertigation";
  writeApplyDraft({
    ...current,
    token: current.token + 1,
    loaded,
    method,
    whole: true,
    picked: [],
    wholeForced: true,
  });
}
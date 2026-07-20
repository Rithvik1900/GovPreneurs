export type Volume = 1 | 2 | 3;
export type SectionKey = "mgmt" | "tech" | "past" | "price";
export type RowStatus = "not-drafted" | "needs-input" | "addressed" | "doesnt-apply";

export interface MatrixRow {
  id: string; // citation, e.g. "L.3.2.1"
  cite: string;
  requirement: string;
  factorTag: string; // e.g. "M.2 — Technical approach"
  scored: boolean; // false => "Gate only — not scored"
  volume: Volume;
  section: SectionKey;
  sourceQuote: string;
  sourceCite: string;
  status: RowStatus;
  naReason?: string;
}

export type ThemeState = "proposed" | "accepted" | "rejected";

export interface Theme {
  id: string;
  title: string;
  quote?: string;
  quoteSource?: string;
  evidence?: string;
  evidenceOffered?: string; // for the pre-rejected card
  wins: string[]; // "Wins L.3.2.1" tag texts
  ghost?: string; // ghost tag text
  sourcePanel?: string;
  sourceCite?: string;
  newlyMined?: boolean;
  state: ThemeState;
  rejectReason?: string;
}

export type ClaimState = "sourced" | "flagged" | "resolved-edited" | "deleted";

export interface Claim {
  id: string;
  label: string;
  source: string;
  state: ClaimState;
  rowId?: string; // matrix row this claim closes when sourced/resolved
}

export interface Paragraph {
  id: string;
  // raw html-ish text is composed at render time from claim data; we just track claim ids in order
  claimIds: string[];
  themeTags: string[]; // data-theme targets present in this paragraph
}

export interface DraftSectionState {
  drafted: boolean;
  claims: Claim[];
}

export interface Finding {
  id: string;
  factor: "tech" | "mgmt" | "past" | "price";
  text: string;
  themeNote?: string;
  resolved: boolean;
}

export interface GatesState {
  pagesFixed: boolean;
  naConfirmed: string[]; // row ids confirmed
  certsChecked: boolean[]; // length 4
}

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Claim,
  ClaimState,
  DraftSectionState,
  Finding,
  GatesState,
  MatrixRow,
  RowStatus,
  SectionKey,
  Theme,
  ThemeState,
} from "./types";
import {
  SEED_SCORE_HISTORY,
  mineNewTheme,
  seedClaims,
  seedFindings,
  seedMatrixRows,
  seedThemes,
} from "./seeds";

interface RedTeamState {
  history: number[];
  currentFindings: Finding[];
  pendingFixCount: number;
}

interface AppState {
  hasHydrated: boolean;
  justReset: boolean;

  parseComplete: boolean;
  matrixLeft: boolean;
  matrixIntroPlayed: boolean;
  draftLeft: boolean;
  redTeamVisited: boolean;

  matrixRows: MatrixRow[];

  themes: Theme[];
  mineCount: number;

  draftSections: Record<SectionKey, DraftSectionState>;

  redTeam: RedTeamState;

  gates: GatesState;

  // actions
  setHasHydrated: (v: boolean) => void;
  clearJustReset: () => void;
  completeParse: () => void;
  markMatrixLeft: () => void;
  markMatrixIntroPlayed: () => void;
  markDraftLeft: () => void;
  markRedTeamVisited: () => void;

  cycleRowStatus: (id: string) => void;
  setNaReason: (id: string, text: string) => void;

  setThemeState: (id: string, state: ThemeState, rejectReason?: string) => void;
  editThemeTitle: (id: string, title: string) => void;
  addMinedTheme: () => void;

  draftSection: (key: SectionKey) => void;
  resolveClaim: (
    section: SectionKey,
    claimId: string,
    mode: "evidence" | "edit" | "delete",
    source?: string
  ) => void;

  resolveFinding: (id: string) => void;
  rerunRedTeam: () => void;

  fixPages: () => void;
  toggleNaConfirm: (rowId: string) => void;
  toggleCert: (index: number) => void;

  resetDemo: () => void;
}

function initialDraftSections(): Record<SectionKey, DraftSectionState> {
  return {
    tech: { drafted: false, claims: [] },
    mgmt: { drafted: false, claims: [] },
    past: { drafted: false, claims: [] },
    price: { drafted: false, claims: [] },
  };
}

function freshState() {
  return {
    hasHydrated: false,
    parseComplete: false,
    matrixLeft: false,
    matrixIntroPlayed: false,
    draftLeft: false,
    redTeamVisited: false,
    matrixRows: seedMatrixRows(),
    themes: seedThemes(),
    mineCount: 0,
    draftSections: initialDraftSections(),
    redTeam: { history: [], currentFindings: seedFindings(), pendingFixCount: 0 },
    gates: { pagesFixed: false, naConfirmed: [], certsChecked: [false, false, false, false] },
  };
}

export function isRowClosed(row: MatrixRow): boolean {
  if (row.status === "addressed") return true;
  if (row.status === "doesnt-apply")
    return Boolean(row.naReason && row.naReason.trim().length > 0);
  return false;
}

// Manual pill-click cycle is 3-state; "needs-input" is AI-set only. A row
// currently at "needs-input" advances to "addressed" — the user manually
// resolving the gap — by treating it as sitting just before "addressed" here.
const ROW_STATUS_ORDER: RowStatus[] = ["not-drafted", "addressed", "doesnt-apply"];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...freshState(),
      justReset: false,

      setHasHydrated: (v) => set({ hasHydrated: v }),
      clearJustReset: () => set({ justReset: false }),

      completeParse: () => set({ parseComplete: true }),
      markMatrixLeft: () => set({ matrixLeft: true }),
      markMatrixIntroPlayed: () => set({ matrixIntroPlayed: true }),
      markDraftLeft: () => {
        const anyDrafted = Object.values(get().draftSections).some((s) => s.drafted);
        if (anyDrafted) set({ draftLeft: true });
      },
      markRedTeamVisited: () => set({ redTeamVisited: true }),

      cycleRowStatus: (id) =>
        set((state) => ({
          matrixRows: state.matrixRows.map((row) => {
            if (row.id !== id) return row;
            const next: RowStatus =
              row.status === "needs-input"
                ? "addressed"
                : ROW_STATUS_ORDER[
                    (ROW_STATUS_ORDER.indexOf(row.status) + 1) % ROW_STATUS_ORDER.length
                  ];
            return { ...row, status: next };
          }),
        })),

      setNaReason: (id, text) =>
        set((state) => ({
          matrixRows: state.matrixRows.map((row) =>
            row.id === id ? { ...row, naReason: text } : row
          ),
        })),

      setThemeState: (id, themeState, rejectReason) =>
        set((state) => ({
          themes: state.themes.map((t) =>
            t.id === id ? { ...t, state: themeState, rejectReason } : t
          ),
        })),

      editThemeTitle: (id, title) =>
        set((state) => ({
          themes: state.themes.map((t) => (t.id === id ? { ...t, title } : t)),
        })),

      addMinedTheme: () =>
        set((state) => {
          const n = state.mineCount + 1;
          return { themes: [...state.themes, mineNewTheme(n)], mineCount: n };
        }),

      draftSection: (key) =>
        set((state) => {
          const claims = seedClaims(key);
          // Rows tied to a sourced claim are addressed. Rows tied to a still-flagged
          // claim, or with no matching claim at all, need the user's input — same
          // bucket, since in both cases nothing verified covers that requirement yet.
          const addressedRowIds = new Set(
            claims.filter((c) => c.state === "sourced" && c.rowId).map((c) => c.rowId as string)
          );
          const matrixRows = state.matrixRows.map((row) => {
            if (row.section !== key) return row;
            if (row.status === "doesnt-apply") return row;
            if (addressedRowIds.has(row.id)) return { ...row, status: "addressed" as RowStatus };
            return { ...row, status: "needs-input" as RowStatus };
          });
          const draftSections = {
            ...state.draftSections,
            [key]: { drafted: true, claims },
          };
          return { matrixRows, draftSections };
        }),

      resolveClaim: (section, claimId, mode, source) =>
        set((state) => {
          const sectionState = state.draftSections[section];
          const claim = sectionState.claims.find((c) => c.id === claimId);
          if (!claim) return {};

          let nextState: ClaimState;
          let nextSource = claim.source;
          if (mode === "evidence") {
            nextState = "sourced";
            nextSource = source ?? claim.source;
          } else if (mode === "edit") {
            nextState = "resolved-edited";
            nextSource = "Edited — no longer an unverified claim";
          } else {
            nextState = "deleted";
          }

          const claims: Claim[] = sectionState.claims.map((c) =>
            c.id === claimId ? { ...c, state: nextState, source: nextSource } : c
          );

          const matrixRows = claim.rowId
            ? state.matrixRows.map((row) =>
                row.id === claim.rowId && row.status !== "doesnt-apply"
                  ? { ...row, status: "addressed" as RowStatus }
                  : row
              )
            : state.matrixRows;

          return {
            draftSections: { ...state.draftSections, [section]: { ...sectionState, claims } },
            matrixRows,
          };
        }),

      resolveFinding: (id) =>
        set((state) => ({
          redTeam: {
            ...state.redTeam,
            currentFindings: state.redTeam.currentFindings.map((f) =>
              f.id === id ? { ...f, resolved: true } : f
            ),
            pendingFixCount: state.redTeam.pendingFixCount + 1,
          },
        })),

      rerunRedTeam: () =>
        set((state) => {
          const baseHistory =
            state.redTeam.history.length > 0 ? state.redTeam.history : SEED_SCORE_HISTORY;
          const current = baseHistory[baseHistory.length - 1];
          const next = Math.min(97, current + 4 + state.redTeam.pendingFixCount * 3);
          return {
            redTeam: {
              ...state.redTeam,
              history: [...baseHistory, next],
              pendingFixCount: 0,
            },
          };
        }),

      fixPages: () => set((state) => ({ gates: { ...state.gates, pagesFixed: true } })),

      toggleNaConfirm: (rowId) =>
        set((state) => {
          const has = state.gates.naConfirmed.includes(rowId);
          return {
            gates: {
              ...state.gates,
              naConfirmed: has
                ? state.gates.naConfirmed.filter((id) => id !== rowId)
                : [...state.gates.naConfirmed, rowId],
            },
          };
        }),

      toggleCert: (index) =>
        set((state) => {
          const certsChecked = [...state.gates.certsChecked];
          certsChecked[index] = !certsChecked[index];
          return { gates: { ...state.gates, certsChecked } };
        }),

      resetDemo: () => set({ ...freshState(), hasHydrated: true, justReset: true }),
    }),
    {
      name: "govpreneurs-demo",
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

export function scoreBand(score: number): { cls: "band-good" | "band-ok" | "band-weak"; label: string } {
  if (score >= 85) return { cls: "band-good", label: "Good" };
  if (score >= 70) return { cls: "band-ok", label: "Acceptable" };
  return { cls: "band-weak", label: "Marginal" };
}

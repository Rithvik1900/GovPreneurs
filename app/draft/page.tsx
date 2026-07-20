"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";
import {
  DRAFT_SUBTITLES,
  EVIDENCE_PICKER_OPTIONS,
  SECTION_ORDER,
  SECTION_TITLES,
  SECTION_TOTALS,
  SEED_PARAGRAPHS,
} from "@/lib/seeds";
import type { Segment } from "@/lib/seeds";
import { isRowClosed, useAppStore } from "@/lib/store";
import type { Claim, SectionKey } from "@/lib/types";

const THEME_KEY_BY_ID: Record<string, string> = {
  "theme-transition": "transition",
  "theme-rapid": "rapid",
  "theme-continuity": "continuity",
};
const SHORT_THEME_LABEL: Record<string, string> = {
  "theme-transition": "Zero-transition-risk team",
  "theme-rapid": "Boots on base in 30 min",
  "theme-continuity": "Workforce continuity",
};

const REFINE_CONFIG: Record<string, { concise: boolean; tieTheme: boolean }> = {
  "tech-p1": { concise: true, tieTheme: true },
  "tech-p2": { concise: true, tieTheme: false },
};

function fullText(segments: Segment[]): string {
  return segments.map((s) => ("value" in s ? s.value : "")).join("");
}

function firstSentence(text: string): string {
  const idx = text.indexOf(".");
  return idx === -1 ? text : text.slice(0, idx + 1);
}

export default function DraftPage() {
  const router = useRouter();
  const matrixRows = useAppStore((s) => s.matrixRows);
  const themes = useAppStore((s) => s.themes);
  const draftSections = useAppStore((s) => s.draftSections);
  const draftSection = useAppStore((s) => s.draftSection);
  const resolveClaim = useAppStore((s) => s.resolveClaim);

  const [activeSection, setActiveSection] = useState<SectionKey>("tech");
  const [generating, setGenerating] = useState<Partial<Record<SectionKey, boolean>>>({});
  const [genLinesShown, setGenLinesShown] = useState(0);
  const [onThemes, setOnThemes] = useState<Set<string>>(new Set());
  const [highlighted, setHighlighted] = useState<Set<string>>(new Set());
  const [flagOpen, setFlagOpen] = useState<Record<string, boolean>>({});
  const [pickerOpen, setPickerOpen] = useState<Record<string, boolean>>({});
  const [refineOpen, setRefineOpen] = useState<Record<string, boolean>>({});
  const [paraOverride, setParaOverride] = useState<Record<string, string>>({});
  const [themeNoteAppended, setThemeNoteAppended] = useState<Record<string, boolean>>({});

  const acceptedThemes = useMemo(() => themes.filter((t) => t.state === "accepted"), [themes]);

  function sectionCount(key: SectionKey) {
    const closed = matrixRows.filter((r) => r.section === key && isRowClosed(r)).length;
    return { closed, total: SECTION_TOTALS[key] };
  }

  function toggleTheme(themeKey: string) {
    setOnThemes((prev) => {
      const next = new Set(prev);
      if (next.has(themeKey)) next.delete(themeKey);
      else next.add(themeKey);
      return next;
    });
  }

  function toggleHighlight(claimId: string) {
    setHighlighted((prev) => {
      const next = new Set(prev);
      if (next.has(claimId)) next.delete(claimId);
      else next.add(claimId);
      return next;
    });
  }

  function startDrafting(key: SectionKey) {
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      draftSection(key);
      return;
    }

    setGenerating((prev) => ({ ...prev, [key]: true }));
    setGenLinesShown(0);
    const lineCount = 3;
    for (let i = 0; i < lineCount; i++) {
      setTimeout(() => setGenLinesShown((n) => Math.max(n, i + 1)), 300 + i * 450);
    }
    setTimeout(() => {
      draftSection(key);
      setGenerating((prev) => ({ ...prev, [key]: false }));
    }, 300 + lineCount * 450 + 400);
  }

  function ClaimMarker({ id }: { id: string }) {
    const isHl = highlighted.has(id);
    return (
      <button
        type="button"
        className={[styles.claimMarker, isHl ? styles.activeHl : ""].join(" ")}
        title="Sourced"
        onClick={() => toggleHighlight(id)}
      >
        ●
      </button>
    );
  }

  function renderSegment(seg: Segment, idx: number, claims: Claim[]) {
    if (seg.type === "text") {
      return <span key={idx}>{seg.value}</span>;
    }
    if (seg.type === "theme") {
      const isHl = onThemes.has(seg.themeKey);
      return (
        <span
          key={idx}
          className={isHl ? styles.themeHl : ""}
          data-theme={seg.themeKey}
        >
          {seg.value}
        </span>
      );
    }
    // claim or flag segment
    const claim = claims.find((c) => c.id === seg.claimId);
    if (!claim || claim.state === "deleted") return null;
    if (claim.state === "flagged") {
      return (
        <button
          key={idx}
          type="button"
          className={styles.flagSentence}
          onClick={() =>
            setFlagOpen((prev) => ({ ...prev, [claim.id]: !prev[claim.id] }))
          }
        >
          {seg.type === "flag" ? seg.value : ""}
        </button>
      );
    }
    if (claim.state === "resolved-edited") {
      return (
        <span key={idx} className={styles.editedSpan}>
          {seg.type === "flag" ? seg.value : ""}
        </span>
      );
    }
    // sourced
    return (
      <span key={idx}>
        {seg.type === "flag" ? seg.value : ""}
        <ClaimMarker id={claim.id} />
      </span>
    );
  }

  function renderParagraph(pid: string, segments: Segment[], claims: Claim[]) {
    const flaggedClaim = segments
      .filter((s): s is Extract<Segment, { type: "flag" }> => s.type === "flag")
      .map((s) => claims.find((c) => c.id === s.claimId))
      .find((c) => c && c.state === "flagged");

    const override = paraOverride[pid];
    const config = REFINE_CONFIG[pid];
    const appended = themeNoteAppended[pid];

    return (
      <div className={styles.paraWrap} key={pid}>
        {config && (
          <button
            type="button"
            className={styles.refineBtn}
            onClick={() => setRefineOpen((prev) => ({ ...prev, [pid]: !prev[pid] }))}
          >
            Refine
          </button>
        )}
        <div className={styles.paraText}>
          {override
            ? override
            : segments.map((seg, i) => renderSegment(seg, i, claims))}
          {appended && (
            <>
              {" "}
              <span
                className={onThemes.has("transition") ? styles.themeHl : ""}
                data-theme="transition"
              >
                This is the same continuity the evaluator is scoring for under M.2.
              </span>
            </>
          )}
        </div>

        {flaggedClaim && (
          <>
            <div
              className={[
                styles.flagActions,
                flagOpen[flaggedClaim.id] ? styles.open : "",
              ].join(" ")}
            >
              <button
                type="button"
                className="mini-btn evidence"
                onClick={() =>
                  setPickerOpen((prev) => ({ ...prev, [flaggedClaim.id]: !prev[flaggedClaim.id] }))
                }
              >
                Add evidence
              </button>
              <button
                type="button"
                className="mini-btn"
                onClick={() => resolveClaim(activeSection, flaggedClaim.id, "edit")}
              >
                Edit
              </button>
              <button
                type="button"
                className="mini-btn danger"
                onClick={() => resolveClaim(activeSection, flaggedClaim.id, "delete")}
              >
                Delete
              </button>
            </div>
            <div
              className={[
                styles.evidencePicker,
                pickerOpen[flaggedClaim.id] ? styles.open : "",
              ].join(" ")}
            >
              {EVIDENCE_PICKER_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => resolveClaim(activeSection, flaggedClaim.id, "evidence", opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
          </>
        )}

        {config && (
          <div className={[styles.refineBox, refineOpen[pid] ? styles.open : ""].join(" ")}>
            {config.concise && (
              <button
                type="button"
                className={styles.chipBtn}
                onClick={() =>
                  setParaOverride((prev) => ({
                    ...prev,
                    [pid]: firstSentence(prev[pid] ?? fullText(segments)),
                  }))
                }
              >
                More concise
              </button>
            )}
            {config.tieTheme && (
              <button
                type="button"
                className={styles.chipBtn}
                onClick={() => setThemeNoteAppended((prev) => ({ ...prev, [pid]: true }))}
              >
                Tie to transition-risk theme
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  const section = draftSections[activeSection];
  const isGenerating = Boolean(generating[activeSection]);
  const genLineTexts = [
    "Pulling matching evidence from your files…",
    "Checking claims against past performance…",
    "Writing first pass…",
  ];

  const activeClaims = section.claims.filter((c) => c.state !== "deleted");
  const unresolvedCount = section.claims.filter((c) => c.state === "flagged").length;

  return (
    <div className={styles.draftShell}>
      <div className={styles.workspace}>
        <aside className={styles.outline}>
          {SECTION_ORDER.map((entry, idx) => {
            const showVolLabel =
              idx === 0 || SECTION_ORDER[idx - 1].volLabel !== entry.volLabel;
            const { closed, total } = sectionCount(entry.key as SectionKey);
            const isActive = activeSection === entry.key;
            return (
              <div key={entry.key}>
                {showVolLabel && <div className={styles.outlineVol}>{entry.volLabel}</div>}
                <button
                  type="button"
                  className={[
                    styles.outlineItem,
                    isActive ? styles.active : "",
                    closed === total ? styles.complete : "",
                  ].join(" ")}
                  onClick={() => setActiveSection(entry.key as SectionKey)}
                >
                  <span className={styles.t}>{SECTION_TITLES[entry.key]}</span>
                  <span className={styles.c}>
                    {closed} of {total} rows closed
                  </span>
                </button>
              </div>
            );
          })}
        </aside>

        <main className={styles.draftpane}>
          <h2>{SECTION_TITLES[activeSection]}</h2>
          <p className={styles.sub}>
            {DRAFT_SUBTITLES[activeSection]} · {sectionCount(activeSection).closed} of{" "}
            {sectionCount(activeSection).total} matrix rows closed
          </p>

          {!section.drafted && !isGenerating && (
            <div className={styles.emptyState}>
              <p>Nothing drafted yet for this section.</p>
              <button type="button" className="cta ready" onClick={() => startDrafting(activeSection)}>
                Draft this section
              </button>
            </div>
          )}

          {isGenerating && (
            <div className={styles.emptyState}>
              <div className="gen-lines">
                {genLineTexts.map((text, i) => (
                  <div key={text} className={i < genLinesShown ? "show" : ""}>
                    {text}
                  </div>
                ))}
              </div>
            </div>
          )}

          {section.drafted &&
            !isGenerating &&
            SEED_PARAGRAPHS[activeSection].map((p) =>
              renderParagraph(p.id, p.segments, section.claims)
            )}
        </main>

        <aside className={styles.evidenceRail}>
          <div className={styles.railTitle}>Win themes — click to trace</div>
          {acceptedThemes.length === 0 && (
            <div className={styles.noThemes}>No themes accepted yet</div>
          )}
          {acceptedThemes.map((t) => {
            const key = THEME_KEY_BY_ID[t.id] ?? t.id;
            return (
              <button
                key={t.id}
                type="button"
                className={[styles.themeChip, onThemes.has(key) ? styles.on : ""].join(" ")}
                onClick={() => toggleTheme(key)}
              >
                {SHORT_THEME_LABEL[t.id] ?? t.title}
              </button>
            );
          })}

          <div className={styles.claimsBlock}>
            <div className={styles.railTitle}>Claims in this section</div>
            {activeClaims.map((c) => (
              <button
                key={c.id}
                type="button"
                className={[
                  styles.claimItem,
                  c.state === "flagged" ? styles.flagged : styles.sourced,
                  highlighted.has(c.id) ? styles.activeHl : "",
                ].join(" ")}
                onClick={() => toggleHighlight(c.id)}
              >
                <span className={styles.lbl}>{c.label}</span>
                <span className={styles.src}>{c.source}</span>
              </button>
            ))}
          </div>
        </aside>
      </div>

      <div className={styles.footbar}>
        <span
          className={[
            styles.note,
            section.drafted && unresolvedCount === 0 ? styles.noteClear : "",
          ].join(" ")}
        >
          {!section.drafted
            ? "Draft this section to begin tracking claims"
            : unresolvedCount > 0
            ? `${unresolvedCount} claim${unresolvedCount > 1 ? "s" : ""} still ${
                unresolvedCount > 1 ? "need" : "needs"
              } evidence before this section is clean`
            : "Every claim in this section is sourced or resolved"}
        </span>
        <button type="button" className="cta ready" onClick={() => router.push("/red-team")}>
          Send to red team →
        </button>
      </div>
    </div>
  );
}

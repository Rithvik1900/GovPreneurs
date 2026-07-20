"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";
import { VOLUME_TITLES, VOLUME_TOTALS } from "@/lib/seeds";
import { isRowClosed, useAppStore } from "@/lib/store";
import type { MatrixRow, Volume } from "@/lib/types";

const TOTAL_ROWS = 52;
const COUNTER_DURATION_MS = 1200;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export default function MatrixPage() {
  const router = useRouter();
  const matrixRows = useAppStore((s) => s.matrixRows);
  const cycleRowStatus = useAppStore((s) => s.cycleRowStatus);
  const setNaReason = useAppStore((s) => s.setNaReason);
  const matrixIntroPlayed = useAppStore((s) => s.matrixIntroPlayed);
  const markMatrixIntroPlayed = useAppStore((s) => s.markMatrixIntroPlayed);

  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [showCounter, setShowCounter] = useState(
    () => !matrixIntroPlayed && !prefersReducedMotion()
  );
  const [catalogCount, setCatalogCount] = useState(() =>
    matrixIntroPlayed || prefersReducedMotion() ? TOTAL_ROWS : 0
  );
  const [revealedSections, setRevealedSections] = useState(() =>
    matrixIntroPlayed || prefersReducedMotion() ? 3 : 0
  );

  useEffect(() => {
    if (matrixIntroPlayed) return;

    if (prefersReducedMotion()) {
      setShowCounter(false);
      setCatalogCount(TOTAL_ROWS);
      setRevealedSections(3);
      markMatrixIntroPlayed();
      return;
    }

    let cancelled = false;
    let rafId = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const start = performance.now();

    function tick(now: number) {
      if (cancelled) return;
      const ratio = Math.min(1, (now - start) / COUNTER_DURATION_MS);
      setCatalogCount(Math.round(ratio * TOTAL_ROWS));
      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      setShowCounter(false);
      timers.push(
        setTimeout(() => {
          if (!cancelled) setRevealedSections(1);
        }, 0),
        setTimeout(() => {
          if (!cancelled) setRevealedSections(2);
        }, 250),
        setTimeout(() => {
          if (!cancelled) {
            setRevealedSections(3);
            markMatrixIntroPlayed();
          }
        }, 500)
      );
    }
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      timers.forEach(clearTimeout);
    };
    // Intentionally runs once on mount only — markMatrixIntroPlayed() flips
    // matrixIntroPlayed to true once the reveal completes, which would
    // otherwise re-trigger and cancel this same effect mid-animation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const byVolume = useMemo(() => {
    const groups: Record<Volume, MatrixRow[]> = { 1: [], 2: [], 3: [] };
    matrixRows.forEach((row) => groups[row.volume].push(row));
    ([1, 2, 3] as Volume[]).forEach((v) => {
      groups[v].sort((a, b) => a.cite.localeCompare(b.cite));
    });
    return groups;
  }, [matrixRows]);

  function volumeClosed(v: Volume): number {
    return byVolume[v].filter(isRowClosed).length;
  }

  const overallClosed = ([1, 2, 3] as Volume[]).reduce((sum, v) => sum + volumeClosed(v), 0);
  const overallTotal = TOTAL_ROWS;

  return (
    <main className="stage">
      <div className="col">
        <div className="head">
          <h1>Compliance matrix</h1>
          <p>
            Every shall-statement from Section L, grouped by where it must be answered — not
            where it happened to appear
          </p>
        </div>

        <div className={styles.badgeCard}>
          <div className={styles.badgeCount}>
            <span>{overallClosed}</span> of {overallTotal} closed
          </div>
          <div className={styles.progressTrack}>
            <div
              className={styles.progressFill}
              style={{ width: `${(overallClosed / overallTotal) * 100}%` }}
            />
          </div>
        </div>

        {showCounter && (
          <div className={styles.introLine}>
            <div className="gen-lines">
              <div className="show">
                Cataloging requirements… {catalogCount} of {TOTAL_ROWS}
              </div>
            </div>
          </div>
        )}

        {([1, 2, 3] as Volume[]).map((v, index) => {
          const closed = volumeClosed(v);
          const isRevealed = index < revealedSections;
          return (
            <div
              className={[styles.vol, isRevealed ? styles.volShow : styles.volHidden].join(" ")}
              key={v}
            >
              <div className={styles.volHead}>
                <h2>{VOLUME_TITLES[v]}</h2>
                <span className={styles.mini}>
                  {closed}/{VOLUME_TOTALS[v]} closed
                </span>
              </div>

              {byVolume[v].map((row) => {
                const isOpen = Boolean(expanded[row.id]);
                const showNaField = row.status === "doesnt-apply";
                return (
                  <div className={styles.row} key={row.id}>
                    <div className={styles.rowTop}>
                      <button
                        type="button"
                        className={styles.expandTrigger}
                        onClick={() =>
                          setExpanded((prev) => ({ ...prev, [row.id]: !prev[row.id] }))
                        }
                        aria-expanded={isOpen}
                      >
                        <span className={styles.rowCite}>{row.cite}</span>
                        <span className={styles.rowMain}>
                          <span className={styles.rowReq}>{row.requirement}</span>
                          <span className={styles.rowTags}>
                            <span className={`tag${row.scored ? " scored" : " gate"}`}>
                              {row.factorTag}
                            </span>
                          </span>
                        </span>
                      </button>
                      <button
                        type="button"
                        className="status-pill"
                        data-state={row.status}
                        aria-pressed={row.status !== "not-drafted"}
                        onClick={() => cycleRowStatus(row.id)}
                      >
                        {row.status === "not-drafted"
                          ? "Not drafted"
                          : row.status === "needs-input"
                          ? "Needs your input"
                          : row.status === "addressed"
                          ? "Addressed"
                          : "Doesn't apply"}
                      </button>
                    </div>
                    <div className={[styles.expand, isOpen || showNaField ? styles.open : ""].join(" ")}>
                      <div className={styles.expandInner}>
                        <div className={styles.sourceQuote}>
                          &quot;{row.sourceQuote}&quot;
                          <cite>{row.sourceCite}</cite>
                        </div>
                        <div className={[styles.naField, showNaField ? styles.show : ""].join(" ")}>
                          <label htmlFor={`na-${row.id}`} className="visually-hidden">
                            Why doesn&apos;t {row.cite} apply?
                          </label>
                          <textarea
                            id={`na-${row.id}`}
                            placeholder="Why doesn't this apply? (required to close this row as Doesn't apply)"
                            value={row.naReason ?? ""}
                            onChange={(e) => setNaReason(row.id, e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {byVolume[v].length < VOLUME_TOTALS[v] && (
                <div className={styles.moreRow}>
                  + {VOLUME_TOTALS[v] - byVolume[v].length} more rows in this volume
                </div>
              )}
            </div>
          );
        })}

        <div className="foot">
          <span className="foot-note">
            This matrix stays live — the draft closes rows automatically as it&apos;s written
          </span>
          <button type="button" className="cta ready" onClick={() => router.push("/themes")}>
            Build win themes →
          </button>
        </div>
      </div>
    </main>
  );
}

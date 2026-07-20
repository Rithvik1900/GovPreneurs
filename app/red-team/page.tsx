"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";
import {
  COMPETITOR_LENS_TEXT,
  FACTOR_META,
  FACTOR_ORDER,
  SEED_SCORE_HISTORY,
} from "@/lib/seeds";
import { scoreBand, useAppStore } from "@/lib/store";

function barColor(score: number): string {
  if (score >= 85) return "var(--cleared)";
  if (score >= 70) return "var(--gold)";
  return "var(--stamp-red)";
}

export default function RedTeamPage() {
  const router = useRouter();
  const history = useAppStore((s) => s.redTeam.history);
  const findings = useAppStore((s) => s.redTeam.currentFindings);
  const resolveFinding = useAppStore((s) => s.resolveFinding);
  const rerunRedTeam = useAppStore((s) => s.rerunRedTeam);

  const displayHistory = history.length > 0 ? history : SEED_SCORE_HISTORY;
  const overall = displayHistory[displayHistory.length - 1];
  const band = scoreBand(overall);
  const bandLabel = `${band.label}${overall < 90 ? ", trending Good" : ", hold this line"}`;

  const [barsAnimated, setBarsAnimated] = useState(false);
  const [lensOpen, setLensOpen] = useState(false);
  const [rerunning, setRerunning] = useState(false);
  const [footMessage, setFootMessage] = useState("Re-run after fixing a finding to see if the score moves");
  const [fixedSinceRun, setFixedSinceRun] = useState(0);

  useEffect(() => {
    const t = requestAnimationFrame(() => setBarsAnimated(true));
    return () => cancelAnimationFrame(t);
  }, []);

  function handleFix(id: string) {
    resolveFinding(id);
    setFixedSinceRun((n) => n + 1);
  }

  function handleRerun() {
    const before = overall;
    const fixCount = fixedSinceRun;
    setRerunning(true);
    setFootMessage("Re-scoring sections touched since last pass…");
    setTimeout(() => {
      setFootMessage("Comparing against Section M weighting…");
    }, 600);
    setTimeout(() => {
      rerunRedTeam();
      const after = useAppStore.getState().redTeam.history;
      const next = after[after.length - 1];
      setFootMessage(
        `Score moved from ${before} to ${next} after ${fixCount} fix${
          fixCount !== 1 ? "es" : ""
        } — re-run again anytime`
      );
      setFixedSinceRun(0);
      setRerunning(false);
    }, 1300);
  }

  return (
    <main className="stage">
      <div className="col">
        <div className={styles.caveat}>
          This is our best simulation of evaluator behavior, calibrated against public FAR
          guidance and past award patterns — not a guarantee of outcome.
        </div>

        <div className="head">
          <h1>Red team</h1>
          <p>Scored the way a source selection board would read it — not a grammar check</p>
        </div>

        <div className={styles.scorePanel}>
          <div className={styles.scoreBand}>
            <div
              className={`${styles.num} ${
                band.cls === "band-good"
                  ? styles.bandGood
                  : band.cls === "band-ok"
                  ? styles.bandOk
                  : styles.bandWeak
              }`}
            >
              {overall}
            </div>
            <div className={styles.lbl}>{bandLabel}</div>
          </div>
          <div className={styles.history}>
            {displayHistory.map((score, i) => (
              <div className={styles.barWrap} key={i}>
                <span className={styles.n}>{score}</span>
                <div
                  className={styles.bar}
                  style={{
                    height: barsAnimated ? `${score}%` : "0%",
                    background: barColor(score),
                  }}
                />
                <span className={styles.p}>Pass {i + 1}</span>
              </div>
            ))}
          </div>
        </div>

        {FACTOR_ORDER.map((factor) => {
          const meta = FACTOR_META[factor];
          const factorFindings = findings.filter((f) => f.factor === factor);
          return (
            <div className={[styles.factor, styles[meta.band]].join(" ")} key={factor}>
              <div className={styles.factorHead}>
                <h2>{meta.title}</h2>
                <span className={styles.factorMeta}>{meta.meta}</span>
              </div>
              {factorFindings.length === 0 && (
                <div className={styles.noFinding}>{meta.noFindingText}</div>
              )}
              {factorFindings.map((f) => (
                <div
                  className={[styles.finding, f.resolved ? styles.resolved : ""].join(" ")}
                  key={f.id}
                >
                  <div>
                    <span className={styles.ftext}>{f.text}</span>
                    {f.themeNote && <span className={styles.themeNote}>{f.themeNote}</span>}
                  </div>
                  <button
                    type="button"
                    className={[styles.fixBtn, f.resolved ? styles.done : ""].join(" ")}
                    disabled={f.resolved}
                    onClick={() => handleFix(f.id)}
                  >
                    {f.resolved ? "Fixed" : "Fix this"}
                  </button>
                </div>
              ))}
            </div>
          );
        })}

        <button
          type="button"
          className={styles.lensToggle}
          onClick={() => setLensOpen((v) => !v)}
        >
          + Show a plausible competitor read (speculative)
        </button>
        <div className={[styles.lensPanel, lensOpen ? styles.open : ""].join(" ")}>
          <span className={styles.speculative}>
            Speculative — inferred from public award history, not the incumbent&apos;s actual
            proposal
          </span>
          {COMPETITOR_LENS_TEXT}
        </div>

        <div className="foot">
          <span className="foot-note">{footMessage}</span>
          <div style={{ display: "flex", gap: 10 }}>
            <button
              type="button"
              className={styles.rerunBtn}
              disabled={rerunning}
              onClick={handleRerun}
            >
              ↻ Re-run red team
            </button>
            <button type="button" className="cta ready" onClick={() => router.push("/gates")}>
              Continue to final gates →
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

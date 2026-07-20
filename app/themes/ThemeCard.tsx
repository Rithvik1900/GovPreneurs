"use client";

import { useState } from "react";
import styles from "./page.module.css";
import type { Theme } from "@/lib/types";
import { useAppStore } from "@/lib/store";

export default function ThemeCard({ theme }: { theme: Theme }) {
  const setThemeState = useAppStore((s) => s.setThemeState);
  const editThemeTitle = useAppStore((s) => s.editThemeTitle);

  const [editing, setEditing] = useState(false);
  const [sourceOpen, setSourceOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectDraft, setRejectDraft] = useState("");
  const [rejectError, setRejectError] = useState(false);

  if (theme.state === "rejected") {
    return (
      <div className={styles.themeCard} data-state="rejected">
        <div className={styles.themeHead}>
          <div className={styles.themeTitle}>{theme.title}</div>
          <span className="status-pill" data-state="rejected">
            Rejected
          </span>
        </div>
        <div className={styles.themeEvidence}>
          <b>{theme.evidenceOffered ? "Evidence offered:" : "Evidence:"}</b>{" "}
          {theme.evidenceOffered ?? theme.evidence}
        </div>
        {theme.rejectReason && (
          <div className={styles.rejectReason}>
            Rejected — reason: &quot;{theme.rejectReason}&quot;
          </div>
        )}
        <div className={styles.themeActions}>
          <span className="foot-note">
            Rejected themes stay visible — Red Team checks the draft never quietly reintroduces
            this claim
          </span>
        </div>
      </div>
    );
  }

  function confirmReject() {
    if (rejectDraft.trim().length === 0) {
      setRejectError(true);
      return;
    }
    setThemeState(theme.id, "rejected", rejectDraft.trim());
  }

  return (
    <div className={styles.themeCard} data-state={theme.state}>
      <div className={styles.themeHead}>
        {editing ? (
          <input
            className={`${styles.themeTitle} ${styles.themeTitleEditing}`}
            value={theme.title}
            onChange={(e) => editThemeTitle(theme.id, e.target.value)}
            autoFocus
          />
        ) : (
          <div className={styles.themeTitle}>{theme.title}</div>
        )}
        <span className="status-pill" data-state={theme.state}>
          {theme.state.charAt(0).toUpperCase() + theme.state.slice(1)}
        </span>
      </div>

      {theme.quote && (
        <div className={styles.themeQuote}>
          &quot;{theme.quote}&quot;
          <cite>{theme.quoteSource}</cite>
        </div>
      )}

      <div className={styles.themeEvidence}>
        <b>Evidence:</b> {theme.evidence}
      </div>

      <div className={styles.themeTags}>
        {theme.wins.map((w) => (
          <span className="tag scored" key={w}>
            {w}
          </span>
        ))}
        {theme.ghost && <span className="tag ghost">{theme.ghost}</span>}
      </div>

      {theme.newlyMined && (
        <div style={{ marginBottom: 10 }}>
          <span className="foot-note">Newly mined — review before relying on it</span>
        </div>
      )}

      {theme.sourcePanel && (
        <div className={[styles.sourcePanel, sourceOpen ? styles.open : ""].join(" ")}>
          <div className={styles.sourcePanelInner}>
            &quot;{theme.sourcePanel}&quot;
            <cite>{theme.sourceCite}</cite>
          </div>
        </div>
      )}

      <div className={[styles.rejectField, rejectOpen ? styles.open : ""].join(" ")}>
        <label htmlFor={`reject-${theme.id}`} className="visually-hidden">
          Why doesn&apos;t this theme work?
        </label>
        <textarea
          id={`reject-${theme.id}`}
          placeholder="Why doesn't this theme work? (required)"
          value={rejectDraft}
          onChange={(e) => {
            setRejectDraft(e.target.value);
            setRejectError(false);
          }}
          style={rejectError ? { borderColor: "var(--stamp-red)" } : undefined}
        />
        <button type="button" className="mini-btn confirm" onClick={confirmReject}>
          Confirm reject
        </button>
      </div>

      <div className={styles.themeActions}>
        {theme.sourcePanel ? (
          <button
            type="button"
            className={styles.linkBtn}
            onClick={() => setSourceOpen((v) => !v)}
          >
            Where did this come from?
          </button>
        ) : (
          <span />
        )}
        <div className={styles.btnGroup}>
          <button
            type="button"
            className="mini-btn accept"
            onClick={() => setThemeState(theme.id, "accepted")}
          >
            Accept
          </button>
          <button
            type="button"
            className="mini-btn"
            onClick={() => setEditing((v) => !v)}
          >
            {editing ? "Save" : "Edit"}
          </button>
          <button
            type="button"
            className="mini-btn reject"
            onClick={() => {
              setRejectOpen(true);
              setSourceOpen(false);
            }}
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
}

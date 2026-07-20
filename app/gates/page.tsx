"use client";

import { useState } from "react";
import styles from "./page.module.css";
import { CERTIFICATIONS, PACKAGE_FILES } from "@/lib/seeds";
import { useAppStore } from "@/lib/store";

export default function GatesPage() {
  const matrixRows = useAppStore((s) => s.matrixRows);
  const findings = useAppStore((s) => s.redTeam.currentFindings);
  const gates = useAppStore((s) => s.gates);
  const fixPages = useAppStore((s) => s.fixPages);
  const toggleNaConfirm = useAppStore((s) => s.toggleNaConfirm);
  const toggleCert = useAppStore((s) => s.toggleCert);

  const [fixingPages, setFixingPages] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [prepStep, setPrepStep] = useState("");
  const [packageShown, setPackageShown] = useState(false);

  const naRows = matrixRows.filter((r) => r.status === "doesnt-apply");
  const openFindings = findings.filter((f) => !f.resolved);

  const complianceFails = gates.pagesFixed ? 0 : 1;
  const certsCheckedCount = gates.certsChecked.filter(Boolean).length;
  const totalCerts = CERTIFICATIONS.length;
  const ready = complianceFails === 0 && certsCheckedCount === totalCerts;

  function handleFixPages() {
    setFixingPages(true);
    setTimeout(() => {
      fixPages();
      setFixingPages(false);
    }, 700);
  }

  function handlePrepPackage() {
    if (!ready) return;
    setPreparing(true);
    setPrepStep("Assembling volumes in Section L order…");
    setTimeout(() => {
      setPrepStep("Naming files per solicitation instructions…");
    }, 500);
    setTimeout(() => {
      setPackageShown(true);
      setPreparing(false);
    }, 1100);
  }

  let footText: string;
  if (packageShown) {
    footText = "Package prepared — review the files below";
  } else if (preparing) {
    footText = prepStep;
  } else if (ready) {
    footText = "All gates cleared — ready to prepare your package";
  } else {
    const parts: string[] = [];
    if (complianceFails > 0) parts.push(`${complianceFails} hard-compliance failure`);
    parts.push(`${certsCheckedCount} of ${totalCerts} certifications checked`);
    footText = `Blocked — ${parts.join(", ")}`;
  }
  const footClear = packageShown || (ready && !preparing);

  return (
    <main className="stage">
      <div className="col">
        <div className="head">
          <h1>Final gates</h1>
          <p>Everything here is pass or fail — quality was already your call, this is just format and law</p>
        </div>

        <div className={styles.sectionLabel}>Hard compliance — re-checked against Section L</div>
        <div className={styles.card}>
          <div className={styles.gateRow}>
            <div className={styles.gateLeft}>
              <span
                className={[styles.gateMark, gates.pagesFixed ? styles.pass : styles.fail].join(
                  " "
                )}
              >
                {gates.pagesFixed ? "PASS" : "FAIL"}
              </span>
              <span className={styles.gateText}>
                Page count
                <span className={styles.gateDetail}>
                  {gates.pagesFixed ? "11 of 12 pages allowed" : "14 of 12 pages allowed"}
                </span>
              </span>
            </div>
            {!gates.pagesFixed && (
              <button type="button" className={styles.fixLink} onClick={handleFixPages}>
                {fixingPages ? "Returning to draft…" : "Fix in draft →"}
              </button>
            )}
          </div>
          <div className={styles.gateRow}>
            <div className={styles.gateLeft}>
              <span className={[styles.gateMark, styles.pass].join(" ")}>PASS</span>
              <span className={styles.gateText}>
                Font and margins
                <span className={styles.gateDetail}>
                  Times New Roman 12pt, 1&quot; margins throughout
                </span>
              </span>
            </div>
          </div>
          <div className={styles.gateRow}>
            <div className={styles.gateLeft}>
              <span className={[styles.gateMark, styles.pass].join(" ")}>PASS</span>
              <span className={styles.gateText}>
                Required attachments
                <span className={styles.gateDetail}>6 of 6 present</span>
              </span>
            </div>
          </div>
          <div className={styles.gateRow}>
            <div className={styles.gateLeft}>
              <span className={[styles.gateMark, styles.pass].join(" ")}>PASS</span>
              <span className={styles.gateText}>
                File naming
                <span className={styles.gateDetail}>Matches SAM.gov submission instructions</span>
              </span>
            </div>
          </div>
          <div className={styles.gateRow}>
            <div className={styles.gateLeft}>
              <span className={[styles.gateMark, styles.pass].join(" ")}>PASS</span>
              <span className={styles.gateText}>
                File size
                <span className={styles.gateDetail}>Under the portal&apos;s upload limit</span>
              </span>
            </div>
          </div>
        </div>

        <div className={styles.sectionLabel}>
          Rows marked &quot;Doesn&apos;t apply&quot; from your compliance matrix — one last look
        </div>
        <div className={styles.card}>
          {naRows.length === 0 && (
            <div className={styles.naRow}>No rows are currently marked &quot;Doesn&apos;t apply.&quot;</div>
          )}
          {naRows.map((row) => {
            const confirmed = gates.naConfirmed.includes(row.id);
            return (
              <div className={styles.naRow} key={row.id}>
                <button
                  type="button"
                  className={[styles.naConfirm, confirmed ? styles.on : ""].join(" ")}
                  onClick={() => toggleNaConfirm(row.id)}
                >
                  {confirmed ? "Confirmed" : "Confirm"}
                </button>
                <span className={styles.cite}>{row.cite}</span>
                {row.requirement}
                <span className={styles.reason}>
                  Marked doesn&apos;t apply — reason on file: &quot;{row.naReason}&quot;
                </span>
              </div>
            );
          })}
        </div>

        <div className={styles.advisory}>
          {openFindings.length > 0 ? (
            <>
              {openFindings.length} red team finding{openFindings.length > 1 ? "s" : ""} remain
              open — you may still proceed, here&apos;s what an evaluator would likely flag
              <ul className={styles.advisoryList}>
                {openFindings.map((f) => (
                  <li key={f.id}>{f.text}</li>
                ))}
              </ul>
            </>
          ) : (
            "No red team findings remain open."
          )}
        </div>

        <div className={styles.sectionLabel}>Certifications — check each individually</div>
        <div className={styles.card}>
          {CERTIFICATIONS.map((text, i) => {
            const checked = gates.certsChecked[i];
            return (
              <button
                type="button"
                className={styles.certRow}
                key={text}
                onClick={() => toggleCert(i)}
                aria-pressed={checked}
              >
                <span className={[styles.certBox, checked ? styles.checked : ""].join(" ")} />
                <span className={styles.certText}>{text}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.footWrap}>
          <span className={[styles.footNote, footClear ? styles.clear : ""].join(" ")}>
            {footText}
          </span>
          <button
            type="button"
            className={`cta${ready ? " ready" : ""}`}
            disabled={!ready}
            onClick={handlePrepPackage}
          >
            Prepare final submission package
          </button>

          <div className={[styles.package, packageShown ? styles.show : ""].join(" ")}>
            <h3>Package ready</h3>
            {PACKAGE_FILES.map((f) => (
              <div className={styles.file} key={f}>
                {f}
              </div>
            ))}
            <div className={styles.warn}>
              This tool does not submit to SAM.gov on your behalf. Submission is a deliberate step
              you take yourself, when you&apos;re ready.
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

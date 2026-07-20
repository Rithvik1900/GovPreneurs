"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";
import { PARSE_ITEMS } from "@/lib/seeds";
import { useAppStore } from "@/lib/store";

export default function ParsePage() {
  const router = useRouter();
  const parseComplete = useAppStore((s) => s.parseComplete);
  const completeParse = useAppStore((s) => s.completeParse);

  const [revealedCount, setRevealedCount] = useState(parseComplete ? PARSE_ITEMS.length : 0);
  const [confirmedFlags, setConfirmedFlags] = useState<Record<number, boolean>>({});
  const [done, setDone] = useState(parseComplete);
  const [showStamp, setShowStamp] = useState(parseComplete);

  useEffect(() => {
    if (parseComplete) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      setRevealedCount(PARSE_ITEMS.length);
      setDone(true);
      setShowStamp(true);
      return;
    }

    let i = 0;
    let cancelled = false;
    function step() {
      if (cancelled) return;
      if (i < PARSE_ITEMS.length) {
        i++;
        setRevealedCount(i);
        setTimeout(step, 520);
      } else {
        setDone(true);
        setTimeout(() => setShowStamp(true), 200);
      }
    }
    const t = setTimeout(step, 350);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [parseComplete]);

  const statusText = done
    ? "Nothing missed"
    : `${revealedCount} of ${PARSE_ITEMS.length} checks complete`;

  function handleContinue() {
    completeParse();
    router.push("/matrix");
  }

  return (
    <main className="stage">
      <div className={styles.ledgerCard}>
        <div className={styles.ledgerHead}>
          <h1>Reading your bid</h1>
          <p>Ingesting the solicitation, its attachments, and everything on file for your business</p>
        </div>

        <div className={styles.ledgerRows}>
          {PARSE_ITEMS.map((item, index) => {
            const visible = index < revealedCount;
            const num = String(index + 1).padStart(2, "0");
            const confirmed = confirmedFlags[index];
            return (
              <div
                key={item.text}
                className={[
                  styles.row,
                  item.flag ? styles.flag : styles.ok,
                  visible ? styles.show : "",
                ].join(" ")}
              >
                <span className={styles.n}>{num}</span>
                <span className={styles.txt}>
                  {item.text}
                  {item.flag && (
                    <button
                      type="button"
                      className={styles.confirmChip}
                      disabled={confirmed}
                      onClick={() => setConfirmedFlags((prev) => ({ ...prev, [index]: true }))}
                    >
                      {confirmed ? "Confirmed" : "Confirm"}
                    </button>
                  )}
                </span>
                <span className={styles.mark}>{item.flag ? "FLAG" : "OK"}</span>
              </div>
            );
          })}
        </div>

        <div className={styles.ledgerFoot}>
          <div className={[styles.stamp, showStamp ? styles.show : ""].join(" ")}>
            CLEARED
            <br />
            FOR DRAFTING
          </div>
          <div className={styles.statusLine}>{statusText}</div>
          <button
            type="button"
            className={`cta${done ? " ready" : ""}`}
            disabled={!done}
            onClick={handleContinue}
          >
            See your game plan →
          </button>
        </div>
      </div>
    </main>
  );
}

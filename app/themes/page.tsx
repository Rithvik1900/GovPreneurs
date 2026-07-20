"use client";

import { useRouter } from "next/navigation";
import styles from "./page.module.css";
import ThemeCard from "./ThemeCard";
import { useAppStore } from "@/lib/store";

export default function ThemesPage() {
  const router = useRouter();
  const themes = useAppStore((s) => s.themes);
  const addMinedTheme = useAppStore((s) => s.addMinedTheme);

  const accepted = themes.filter((t) => t.state === "accepted").length;
  const rejected = themes.filter((t) => t.state === "rejected").length;
  const proposed = themes.filter((t) => t.state === "proposed").length;
  const ready = accepted > 0;

  return (
    <main className="stage">
      <div className="col">
        <div className="head">
          <h1>Win themes</h1>
          <p>
            What you&apos;re actually arguing — mined from your mentor sessions, your Grant
            conversation, and your past performance
          </p>
        </div>

        <div className={styles.tally}>
          <span className={styles.accepted}>
            Accepted <b>{accepted}</b>
          </span>
          <span className={styles.rejected}>
            Rejected <b>{rejected}</b>
          </span>
          <span className={styles.proposed}>
            Proposed <b>{proposed}</b>
          </span>
        </div>

        <div>
          {themes.map((theme) => (
            <ThemeCard theme={theme} key={theme.id} />
          ))}
        </div>

        <button type="button" className={styles.findMore} onClick={() => addMinedTheme()}>
          + Find me a theme I haven&apos;t thought of
        </button>

        <div className="foot">
          <span className="foot-note">
            {ready
              ? `${accepted} theme${accepted > 1 ? "s" : ""} will anchor your draft`
              : "Accept at least one theme to start the draft"}
          </span>
          <button
            type="button"
            className={`cta${ready ? " ready" : ""}`}
            disabled={!ready}
            onClick={() => router.push("/draft")}
          >
            Start the draft →
          </button>
        </div>
      </div>
    </main>
  );
}

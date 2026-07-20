"use client";

import { useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { CASE_FILE_DESC, CASE_FILE_ID } from "@/lib/seeds";

export default function Topbar() {
  const router = useRouter();
  const resetDemo = useAppStore((s) => s.resetDemo);

  function handleReset() {
    if (typeof window !== "undefined") {
      const confirmed = window.confirm(
        "Reset the demo? This clears all progress and returns to the start."
      );
      if (!confirmed) return;
    }
    resetDemo();
    router.push("/parse");
  }

  return (
    <div className="topbar">
      <div className="wordmark">
        GOV<span>PRENEURS</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div className="casefile">
          Case file <b>{CASE_FILE_ID}</b>
          <br />
          {CASE_FILE_DESC}
        </div>
        <button type="button" className="reset-btn" onClick={handleReset}>
          Reset demo
        </button>
      </div>
    </div>
  );
}

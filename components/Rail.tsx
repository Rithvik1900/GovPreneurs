"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { STAGES } from "@/lib/stages";

export default function Rail() {
  const pathname = usePathname();
  const parseComplete = useAppStore((s) => s.parseComplete);
  const matrixLeft = useAppStore((s) => s.matrixLeft);
  const draftLeft = useAppStore((s) => s.draftLeft);
  const redTeamHasHistory = useAppStore((s) => s.redTeam.history.length > 0);
  const redTeamVisited = useAppStore((s) => s.redTeamVisited);
  const themesAccepted = useAppStore((s) => s.themes.some((t) => t.state === "accepted"));

  const done: Record<string, boolean> = {
    "/parse": parseComplete,
    "/matrix": matrixLeft,
    "/themes": themesAccepted,
    "/draft": draftLeft,
    "/red-team": redTeamHasHistory && redTeamVisited,
    "/gates": false,
  };

  const unlocked: Record<string, boolean> = {
    "/parse": true,
    "/matrix": parseComplete,
    "/themes": matrixLeft,
    "/draft": themesAccepted,
    "/red-team": draftLeft,
    "/gates": redTeamVisited,
  };

  return (
    <nav className="rail" aria-label="Proposal drafting stages">
      {STAGES.map((stage) => {
        const isActive = pathname === stage.path;
        const isDone = done[stage.path];
        const isUnlocked = unlocked[stage.path];
        const classes = ["rail-item"];
        if (isDone) classes.push("done");
        if (isActive) classes.push("active");

        if (isUnlocked) {
          return (
            <Link
              key={stage.path}
              href={stage.path}
              className={classes.join(" ")}
              aria-current={isActive ? "step" : undefined}
            >
              <span className="n">{stage.n}</span>
              <span className="label">{stage.label}</span>
              <span className="check">{isDone ? "✓" : ""}</span>
            </Link>
          );
        }
        return (
          <span
            key={stage.path}
            className={classes.join(" ")}
            style={{ opacity: 0.45, cursor: "not-allowed" }}
            aria-disabled="true"
          >
            <span className="n">{stage.n}</span>
            <span className="label">{stage.label}</span>
            <span className="check">{isDone ? "✓" : ""}</span>
          </span>
        );
      })}
    </nav>
  );
}

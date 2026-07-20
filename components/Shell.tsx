"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Topbar from "./Topbar";
import Rail from "./Rail";
import { useAppStore } from "@/lib/store";

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const prevPath = useRef<string | null>(null);
  const hasHydrated = useAppStore((s) => s.hasHydrated);
  const justReset = useAppStore((s) => s.justReset);
  const clearJustReset = useAppStore((s) => s.clearJustReset);
  const markMatrixLeft = useAppStore((s) => s.markMatrixLeft);
  const markDraftLeft = useAppStore((s) => s.markDraftLeft);
  const markRedTeamVisited = useAppStore((s) => s.markRedTeamVisited);

  // Reset redirects to /parse from whatever page was active, which would
  // otherwise look like the user "left" /matrix or /draft and re-trigger the
  // effect below, re-marking that stage done right after resetDemo() cleared
  // it. Drop the stale previous-path so that navigation isn't tracked.
  useEffect(() => {
    if (justReset) {
      prevPath.current = null;
      clearJustReset();
    }
  }, [justReset, clearJustReset]);

  useEffect(() => {
    const previous = prevPath.current;
    if (previous && previous !== pathname) {
      if (previous === "/matrix") markMatrixLeft();
      if (previous === "/draft") markDraftLeft();
    }
    if (pathname === "/red-team") markRedTeamVisited();
    prevPath.current = pathname;
  }, [pathname, markMatrixLeft, markDraftLeft, markRedTeamVisited]);

  if (!hasHydrated) {
    return <div className="app" aria-hidden="true" />;
  }

  return (
    <div className="app">
      <Topbar />
      <div className="shell">
        <Rail />
        {children}
      </div>
    </div>
  );
}

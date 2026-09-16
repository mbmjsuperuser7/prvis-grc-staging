"use client";

import ProgrammeProductionPage from "../_Client";

// This page is the same real programme experience (same milestone table,
// same edit/reorder/history behaviour, same design system) as /programme
// itself -- just locked to a single project instead of showing the
// 3-project switcher and cross-project rollup. Not a separate page with
// its own invented look; same component, one prop.
export default function ProjectPage() {
  return <ProgrammeProductionPage lockedProjectKey="iso" />;
}

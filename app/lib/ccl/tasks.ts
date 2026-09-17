export type Task = { id: string; name: string; type: string };

// Tasks generated 1:1 per control today (fixed count) -- CCL_GOALS_VIKAS.md
// point 2-4 is explicit this is wrong; task count should follow the control's
// actual complexity (SOA-line-item model, 1 to many). Every CCL page renders
// however many tasks this returns rather than assuming a fixed number, so
// only this generator needs to change once that content work happens.
export function tasksFor(controlId: string, name: string): Task[] {
  return [
    { id: "T1", name: `Confirm scope and accountable owner for ${name.toLowerCase()}`, type: "Setup" },
    { id: "T2", name: `Implement ${name.toLowerCase()}`, type: "Implementation" },
    { id: "T3", name: "Verify operation and retain evidence", type: "Verification" },
  ];
}

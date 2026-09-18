export type Task = { id: string; name: string; type: string };

// Real, individually-authored tasks per control -- replaces the earlier
// mechanical "3 generic tasks for every control" generator. Task count
// follows each control's actual distinct activities, not a formula.
//
// Two controls are flagged rather than force-fit into "N tasks": their
// current scope is too broad to be one control at all (CC-GOV-001 alone
// spans 39 ISO Annex A clauses -- policy, contact with authorities, asset
// labelling, physical security, clock sync, and more; CC-PRI-004 spans all
// six GDPR data-subject rights). The task lists below are a reasonable
// interim breakdown of that real breadth, not a fix -- these controls
// should be split into several narrower controls. See CCL_GOALS_VIKAS.md.
export const controlsNeedingSplit = new Set(["CC-GOV-001", "CC-PRI-004"]);

const realTasks: Record<string, Task[]> = {
  "CC-GOV-002": [{ id: "T1", name: "Define and assign named security roles and responsibilities", type: "Setup" }, { id: "T2", name: "Communicate the accountability structure to all stakeholders", type: "Implementation" }],
  "CC-PRI-010": [{ id: "T1", name: "Identify processing of special-category, criminal-record or children's data", type: "Setup" }, { id: "T2", name: "Apply enhanced safeguards for each identified category", type: "Implementation" }, { id: "T3", name: "Document the legal basis and conditions relied on per category", type: "Verification" }],
  "CC-ASM-001": [{ id: "T1", name: "Maintain a complete inventory of information assets", type: "Implementation" }, { id: "T2", name: "Classify and label assets per the acceptable-use policy", type: "Verification" }],
  "CC-PRI-009": [{ id: "T1", name: "Identify all cross-border personal-data transfers", type: "Setup" }, { id: "T2", name: "Implement an approved transfer mechanism (SCCs, adequacy, BCRs) per transfer", type: "Implementation" }, { id: "T3", name: "Monitor transfers for regulatory changes affecting the chosen mechanism", type: "Verification" }],
  "CC-DAT-001": [{ id: "T1", name: "Define retention periods per data/record type", type: "Setup" }, { id: "T2", name: "Enforce disposal at the end of the retention period", type: "Implementation" }, { id: "T3", name: "Retain disposal evidence", type: "Verification" }],
  "CC-INC-003": [{ id: "T1", name: "Report incidents through the defined internal and (where required) regulatory channel", type: "Implementation" }, { id: "T2", name: "Capture lessons learned and feed them back into controls", type: "Verification" }],
  "CC-SDL-001": [{ id: "T1", name: "Apply secure-development requirements across the SDLC", type: "Implementation" }, { id: "T2", name: "Review and update secure-development standards periodically", type: "Verification" }],
  "CC-SDL-003": [{ id: "T1", name: "Perform code review before merge", type: "Verification" }, { id: "T2", name: "Run security testing before release", type: "Verification" }],
  "CC-TPR-002": [{ id: "T1", name: "Include required security and privacy terms in supplier contracts", type: "Setup" }, { id: "T2", name: "Review contracts on renewal for continued adequacy", type: "Verification" }],
  "CC-PRI-008": [{ id: "T1", name: "Appoint a DPO or accountable privacy owner where required", type: "Setup" }, { id: "T2", name: "Maintain the privacy governance structure and reporting line", type: "Implementation" }],
  "CC-AUD-001": [{ id: "T1", name: "Define the audit programme and schedule", type: "Setup" }, { id: "T2", name: "Execute audits per schedule", type: "Implementation" }, { id: "T3", name: "Report findings and track remediation to closure", type: "Verification" }],
  "CC-CRY-001": [{ id: "T1", name: "Define approved algorithms and key-management requirements", type: "Setup" }, { id: "T2", name: "Implement encryption for data at rest and in transit per policy", type: "Implementation" }, { id: "T3", name: "Rotate and protect keys per the key-management schedule", type: "Verification" }],
  "CC-HRS-001": [{ id: "T1", name: "Define screening requirements by role sensitivity", type: "Setup" }, { id: "T2", name: "Conduct and document screening before the start date", type: "Verification" }],
  "CC-HRS-002": [{ id: "T1", name: "Deliver security-awareness training at onboarding and on a recurring cadence", type: "Implementation" }, { id: "T2", name: "Track completion and follow up on gaps", type: "Verification" }],
  "CC-INC-001": [{ id: "T1", name: "Maintain a documented incident-response process", type: "Setup" }, { id: "T2", name: "Execute the process when an incident is declared", type: "Implementation" }, { id: "T3", name: "Close out with a post-incident review", type: "Verification" }],
  "CC-NET-001": [{ id: "T1", name: "Define network security architecture and segmentation", type: "Setup" }, { id: "T2", name: "Implement perimeter and segmentation controls", type: "Implementation" }, { id: "T3", name: "Review firewall/network rules periodically", type: "Verification" }],
  "CC-OPS-001": [{ id: "T1", name: "Define secure baseline configurations", type: "Setup" }, { id: "T2", name: "Apply baselines to new and existing systems", type: "Implementation" }, { id: "T3", name: "Detect and remediate configuration drift", type: "Verification" }],
  "CC-PRI-003": [{ id: "T1", name: "Publish a privacy notice covering all required disclosures", type: "Setup" }, { id: "T2", name: "Update the notice when processing purposes change", type: "Verification" }],
  "CC-RSK-001": [{ id: "T1", name: "Define the risk assessment methodology", type: "Setup" }, { id: "T2", name: "Run risk assessments on the defined cadence", type: "Implementation" }, { id: "T3", name: "Track treatment actions to closure", type: "Verification" }],
  "CC-TPR-001": [{ id: "T1", name: "Assess supplier security/privacy posture before onboarding", type: "Setup" }, { id: "T2", name: "Re-assess on a periodic or risk-triggered basis", type: "Verification" }],
  "CC-BCM-001": [{ id: "T1", name: "Define the business-continuity plan and recovery objectives", type: "Setup" }, { id: "T2", name: "Maintain the plan as the business changes", type: "Implementation" }],
  "CC-OPS-004": [{ id: "T1", name: "Define what is logged and for how long", type: "Setup" }, { id: "T2", name: "Monitor logs/alerts for anomalous activity", type: "Implementation" }, { id: "T3", name: "Retain logs to meet evidentiary and legal requirements", type: "Verification" }],
  "CC-OPS-005": [{ id: "T1", name: "Define backup schedule and retention", type: "Setup" }, { id: "T2", name: "Run backups per schedule", type: "Implementation" }, { id: "T3", name: "Test restoration periodically", type: "Verification" }],
  "CC-PRI-001": [{ id: "T1", name: "Document the lawful basis for each processing activity", type: "Setup" }, { id: "T2", name: "Apply data-minimisation and purpose-limitation in practice", type: "Implementation" }, { id: "T3", name: "Review lawful basis when processing changes", type: "Verification" }],
  "CC-PRI-012": [{ id: "T1", name: "Define controller/processor roles and responsibilities per engagement", type: "Setup" }, { id: "T2", name: "Execute Article 28-compliant processor agreements", type: "Implementation" }, { id: "T3", name: "Review processor compliance periodically", type: "Verification" }],
  "CC-SDL-002": [{ id: "T1", name: "Require approval before changes reach production", type: "Setup" }, { id: "T2", name: "Log and retain change records", type: "Implementation" }, { id: "T3", name: "Review emergency changes after the fact", type: "Verification" }],
  "CC-OPS-002": [{ id: "T1", name: "Scan for vulnerabilities on a defined cadence", type: "Implementation" }, { id: "T2", name: "Remediate per severity-based SLAs", type: "Verification" }],
  "CC-PRI-002": [{ id: "T1", name: "Capture consent through a compliant mechanism", type: "Implementation" }, { id: "T2", name: "Allow withdrawal of consent as easily as it was given", type: "Verification" }],
  "CC-PRI-006": [{ id: "T1", name: "Apply privacy-by-design at the start of new projects/systems", type: "Setup" }, { id: "T2", name: "Default configurations to the most privacy-protective setting", type: "Implementation" }],
  "CC-PRI-007": [{ id: "T1", name: "Screen new processing for DPIA triggers", type: "Setup" }, { id: "T2", name: "Complete a DPIA and consult the supervisory authority where required", type: "Implementation" }],
  "CC-PRI-011": [{ id: "T1", name: "Detect and assess personal-data breaches", type: "Implementation" }, { id: "T2", name: "Notify the supervisory authority and affected individuals within statutory deadlines", type: "Verification" }],
  "CC-IAM-003": [{ id: "T1", name: "Route access requests through an approval workflow", type: "Setup" }, { id: "T2", name: "Enforce least privilege and segregation of duties", type: "Implementation" }, { id: "T3", name: "Recertify access on a periodic basis", type: "Verification" }],
  "CC-ASM-002": [{ id: "T1", name: "Classify information per the classification scheme and label accordingly", type: "Implementation" }],
  "CC-BCM-002": [{ id: "T1", name: "Conduct and document periodic BC/DR test exercises", type: "Verification" }],
  "CC-COR-001": [{ id: "T1", name: "Track corrective actions from audits and incidents to closure with an owner and due date", type: "Implementation" }],
  "CC-GOV-003": [{ id: "T1", name: "Conduct periodic management review of the security/privacy programme", type: "Verification" }],
  "CC-IAM-001": [{ id: "T1", name: "Enforce MFA for all privileged and remote-access accounts", type: "Implementation" }],
  "CC-PRI-005": [{ id: "T1", name: "Maintain a Record of Processing Activities per Article 30 and keep it current", type: "Implementation" }],
  "CC-HRS-003": [{ id: "T1", name: "Provision access on joining per role", type: "Implementation" }, { id: "T2", name: "Adjust access on role change", type: "Verification" }, { id: "T3", name: "Revoke access immediately on leaving", type: "Verification" }],
  "CC-GOV-001": [{ id: "T1", name: "Maintain and communicate information security policies", type: "Setup" }, { id: "T2", name: "Maintain contact with authorities and special-interest groups", type: "Implementation" }, { id: "T3", name: "Embed security requirements in project management", type: "Implementation" }, { id: "T4", name: "Classify and label information per policy", type: "Implementation" }, { id: "T5", name: "Control information transfer (physical, electronic, verbal)", type: "Implementation" }, { id: "T6", name: "Secure equipment siting and environmental protection", type: "Implementation" }, { id: "T7", name: "Synchronise clocks across systems", type: "Verification" }, { id: "T8", name: "Control installation of software on operational systems", type: "Verification" }],
  "CC-PRI-004": [{ id: "T1", name: "Handle data-subject access requests (Art. 15)", type: "Implementation" }, { id: "T2", name: "Handle rectification and erasure requests (Art. 16-17)", type: "Implementation" }, { id: "T3", name: "Handle restriction-of-processing requests (Art. 18)", type: "Implementation" }, { id: "T4", name: "Provide data in a portable format on request (Art. 20)", type: "Implementation" }, { id: "T5", name: "Handle objections and automated-decision-making requests (Art. 21-22)", type: "Implementation" }, { id: "T6", name: "Track and meet the statutory one-month response deadline for all rights requests", type: "Verification" }]
};

export function tasksFor(controlId: string, name: string): Task[] {
  const real = realTasks[controlId];
  if (real) return real;
  // Fallback for any control not yet individually authored -- visibly
  // generic on purpose, so it's obvious in the UI which controls still
  // need real task content rather than looking finished.
  return [{ id: "T1", name: `[Not yet authored] Define real tasks for ${name}`, type: "Pending" }];
}

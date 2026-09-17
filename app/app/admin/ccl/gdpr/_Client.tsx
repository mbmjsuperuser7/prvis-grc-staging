"use client";

import CclFrameworkView, { type ControlMeta, type Requirement } from "@/components/ccl-framework-view";
import { cclFrameworkList } from "@/lib/ccl/framework-list";
import { tasksFor } from "@/lib/ccl/tasks";

// Real data -- same source as app/lib/control-library/gdpr.ts (99 articles,
// unchanged). Article headings transcribed from the public regulation;
// control mappings are PRVIS proposals pending legal review (see the
// source file's own comment). Control metadata matches the 29 PRVIS common
// controls that currently map to them.
const requirements: Requirement[] = [
  { id: "GDPR-01", theme: "Chapter I \u00b7 General provisions", title: "Subject-matter and objectives", controlIds: [] },
  { id: "GDPR-02", theme: "Chapter I \u00b7 General provisions", title: "Material scope", controlIds: [] },
  { id: "GDPR-03", theme: "Chapter I \u00b7 General provisions", title: "Territorial scope", controlIds: [] },
  { id: "GDPR-04", theme: "Chapter I \u00b7 General provisions", title: "Definitions", controlIds: [] },
  { id: "GDPR-05", theme: "Chapter II \u00b7 Principles", title: "Principles relating to processing of personal data", controlIds: ["CC-PRI-001", "CC-DAT-001", "CC-ASM-002"] },
  { id: "GDPR-06", theme: "Chapter II \u00b7 Principles", title: "Lawfulness of processing", controlIds: ["CC-PRI-001"] },
  { id: "GDPR-07", theme: "Chapter II \u00b7 Principles", title: "Conditions for consent", controlIds: ["CC-PRI-002"] },
  { id: "GDPR-08", theme: "Chapter II \u00b7 Principles", title: "Conditions applicable to child\u2019s consent in relation to information society services", controlIds: ["CC-PRI-002", "CC-PRI-010"] },
  { id: "GDPR-09", theme: "Chapter II \u00b7 Principles", title: "Processing of special categories of personal data", controlIds: ["CC-PRI-010"] },
  { id: "GDPR-10", theme: "Chapter II \u00b7 Principles", title: "Processing of personal data relating to criminal convictions and offences", controlIds: ["CC-PRI-010"] },
  { id: "GDPR-11", theme: "Chapter II \u00b7 Principles", title: "Processing which does not require identification", controlIds: ["CC-PRI-004"] },
  { id: "GDPR-12", theme: "Chapter III \u00b7 Rights of the data subject", title: "Transparent information, communication and modalities for the exercise of the rights of the data subject", controlIds: ["CC-PRI-003", "CC-PRI-004"] },
  { id: "GDPR-13", theme: "Chapter III \u00b7 Rights of the data subject", title: "Information to be provided where personal data are collected from the data subject", controlIds: ["CC-PRI-003"] },
  { id: "GDPR-14", theme: "Chapter III \u00b7 Rights of the data subject", title: "Information to be provided where personal data have not been obtained from the data subject", controlIds: ["CC-PRI-003"] },
  { id: "GDPR-15", theme: "Chapter III \u00b7 Rights of the data subject", title: "Right of access by the data subject", controlIds: ["CC-PRI-004"] },
  { id: "GDPR-16", theme: "Chapter III \u00b7 Rights of the data subject", title: "Right to rectification", controlIds: ["CC-PRI-004"] },
  { id: "GDPR-17", theme: "Chapter III \u00b7 Rights of the data subject", title: "Right to erasure (\u2018right to be forgotten\u2019)", controlIds: ["CC-PRI-004", "CC-DAT-001"] },
  { id: "GDPR-18", theme: "Chapter III \u00b7 Rights of the data subject", title: "Right to restriction of processing", controlIds: ["CC-PRI-004"] },
  { id: "GDPR-19", theme: "Chapter III \u00b7 Rights of the data subject", title: "Notification obligation regarding rectification or erasure of personal data or restriction of processing", controlIds: ["CC-PRI-004"] },
  { id: "GDPR-20", theme: "Chapter III \u00b7 Rights of the data subject", title: "Right to data portability", controlIds: ["CC-PRI-004"] },
  { id: "GDPR-21", theme: "Chapter III \u00b7 Rights of the data subject", title: "Right to object", controlIds: ["CC-PRI-004"] },
  { id: "GDPR-22", theme: "Chapter III \u00b7 Rights of the data subject", title: "Automated individual decision-making, including profiling", controlIds: ["CC-PRI-004", "CC-RSK-001"] },
  { id: "GDPR-23", theme: "Chapter III \u00b7 Rights of the data subject", title: "Restrictions", controlIds: ["CC-PRI-004"] },
  { id: "GDPR-24", theme: "Chapter IV \u00b7 Controller and processor", title: "Responsibility of the controller", controlIds: ["CC-PRI-001", "CC-GOV-002"] },
  { id: "GDPR-25", theme: "Chapter IV \u00b7 Controller and processor", title: "Data protection by design and by default", controlIds: ["CC-PRI-006"] },
  { id: "GDPR-26", theme: "Chapter IV \u00b7 Controller and processor", title: "Joint controllers", controlIds: ["CC-PRI-012", "CC-GOV-002"] },
  { id: "GDPR-27", theme: "Chapter IV \u00b7 Controller and processor", title: "Representatives of controllers or processors not established in the Union", controlIds: ["CC-PRI-008"] },
  { id: "GDPR-28", theme: "Chapter IV \u00b7 Controller and processor", title: "Processor", controlIds: ["CC-PRI-012", "CC-TPR-002"] },
  { id: "GDPR-29", theme: "Chapter IV \u00b7 Controller and processor", title: "Processing under the authority of the controller or processor", controlIds: ["CC-PRI-012", "CC-IAM-003"] },
  { id: "GDPR-30", theme: "Chapter IV \u00b7 Controller and processor", title: "Records of processing activities", controlIds: ["CC-PRI-005"] },
  { id: "GDPR-31", theme: "Chapter IV \u00b7 Controller and processor", title: "Cooperation with the supervisory authority", controlIds: ["CC-PRI-008"] },
  { id: "GDPR-32", theme: "Chapter IV \u00b7 Controller and processor", title: "Security of processing", controlIds: ["CC-IAM-001", "CC-IAM-003", "CC-CRY-001", "CC-OPS-001", "CC-OPS-002", "CC-BCM-002"] },
  { id: "GDPR-33", theme: "Chapter IV \u00b7 Controller and processor", title: "Notification of a personal data breach to the supervisory authority", controlIds: ["CC-PRI-011", "CC-INC-003"] },
  { id: "GDPR-34", theme: "Chapter IV \u00b7 Controller and processor", title: "Communication of a personal data breach to the data subject", controlIds: ["CC-PRI-011", "CC-INC-003"] },
  { id: "GDPR-35", theme: "Chapter IV \u00b7 Controller and processor", title: "Data protection impact assessment", controlIds: ["CC-PRI-007", "CC-RSK-001"] },
  { id: "GDPR-36", theme: "Chapter IV \u00b7 Controller and processor", title: "Prior consultation", controlIds: ["CC-PRI-007"] },
  { id: "GDPR-37", theme: "Chapter IV \u00b7 Controller and processor", title: "Designation of the data protection officer", controlIds: ["CC-PRI-008"] },
  { id: "GDPR-38", theme: "Chapter IV \u00b7 Controller and processor", title: "Position of the data protection officer", controlIds: ["CC-PRI-008", "CC-GOV-002"] },
  { id: "GDPR-39", theme: "Chapter IV \u00b7 Controller and processor", title: "Tasks of the data protection officer", controlIds: ["CC-PRI-008"] },
  { id: "GDPR-40", theme: "Chapter IV \u00b7 Controller and processor", title: "Codes of conduct", controlIds: ["CC-GOV-001"] },
  { id: "GDPR-41", theme: "Chapter IV \u00b7 Controller and processor", title: "Monitoring of approved codes of conduct", controlIds: ["CC-AUD-001"] },
  { id: "GDPR-42", theme: "Chapter IV \u00b7 Controller and processor", title: "Certification", controlIds: ["CC-AUD-001"] },
  { id: "GDPR-43", theme: "Chapter IV \u00b7 Controller and processor", title: "Certification bodies", controlIds: ["CC-AUD-001"] },
  { id: "GDPR-44", theme: "Chapter V \u00b7 International transfers", title: "General principle for transfers", controlIds: ["CC-PRI-009"] },
  { id: "GDPR-45", theme: "Chapter V \u00b7 International transfers", title: "Transfers on the basis of an adequacy decision", controlIds: ["CC-PRI-009"] },
  { id: "GDPR-46", theme: "Chapter V \u00b7 International transfers", title: "Transfers subject to appropriate safeguards", controlIds: ["CC-PRI-009", "CC-TPR-002"] },
  { id: "GDPR-47", theme: "Chapter V \u00b7 International transfers", title: "Binding corporate rules", controlIds: ["CC-PRI-009", "CC-GOV-002"] },
  { id: "GDPR-48", theme: "Chapter V \u00b7 International transfers", title: "Transfers or disclosures not authorised by Union law", controlIds: ["CC-PRI-009"] },
  { id: "GDPR-49", theme: "Chapter V \u00b7 International transfers", title: "Derogations for specific situations", controlIds: ["CC-PRI-009"] },
  { id: "GDPR-50", theme: "Chapter V \u00b7 International transfers", title: "International cooperation for the protection of personal data", controlIds: ["CC-PRI-009"] },
  { id: "GDPR-51", theme: "Chapter VI \u00b7 Supervisory authorities", title: "Supervisory authority", controlIds: [] },
  { id: "GDPR-52", theme: "Chapter VI \u00b7 Supervisory authorities", title: "Independence", controlIds: [] },
  { id: "GDPR-53", theme: "Chapter VI \u00b7 Supervisory authorities", title: "General conditions for the members of the supervisory authority", controlIds: [] },
  { id: "GDPR-54", theme: "Chapter VI \u00b7 Supervisory authorities", title: "Rules on the establishment of the supervisory authority", controlIds: [] },
  { id: "GDPR-55", theme: "Chapter VI \u00b7 Supervisory authorities", title: "Competence", controlIds: [] },
  { id: "GDPR-56", theme: "Chapter VI \u00b7 Supervisory authorities", title: "Competence of the lead supervisory authority", controlIds: [] },
  { id: "GDPR-57", theme: "Chapter VI \u00b7 Supervisory authorities", title: "Tasks", controlIds: [] },
  { id: "GDPR-58", theme: "Chapter VI \u00b7 Supervisory authorities", title: "Powers", controlIds: [] },
  { id: "GDPR-59", theme: "Chapter VI \u00b7 Supervisory authorities", title: "Activity reports", controlIds: [] },
  { id: "GDPR-60", theme: "Chapter VII \u00b7 Cooperation and consistency", title: "Cooperation between the lead supervisory authority and the other supervisory authorities concerned", controlIds: [] },
  { id: "GDPR-61", theme: "Chapter VII \u00b7 Cooperation and consistency", title: "Mutual assistance", controlIds: [] },
  { id: "GDPR-62", theme: "Chapter VII \u00b7 Cooperation and consistency", title: "Joint operations of supervisory authorities", controlIds: [] },
  { id: "GDPR-63", theme: "Chapter VII \u00b7 Cooperation and consistency", title: "Consistency mechanism", controlIds: [] },
  { id: "GDPR-64", theme: "Chapter VII \u00b7 Cooperation and consistency", title: "Opinion of the Board", controlIds: [] },
  { id: "GDPR-65", theme: "Chapter VII \u00b7 Cooperation and consistency", title: "Dispute resolution by the Board", controlIds: [] },
  { id: "GDPR-66", theme: "Chapter VII \u00b7 Cooperation and consistency", title: "Urgency procedure", controlIds: [] },
  { id: "GDPR-67", theme: "Chapter VII \u00b7 Cooperation and consistency", title: "Exchange of information", controlIds: [] },
  { id: "GDPR-68", theme: "Chapter VII \u00b7 Cooperation and consistency", title: "European Data Protection Board", controlIds: [] },
  { id: "GDPR-69", theme: "Chapter VII \u00b7 Cooperation and consistency", title: "Independence", controlIds: [] },
  { id: "GDPR-70", theme: "Chapter VII \u00b7 Cooperation and consistency", title: "Tasks of the Board", controlIds: [] },
  { id: "GDPR-71", theme: "Chapter VII \u00b7 Cooperation and consistency", title: "Reports", controlIds: [] },
  { id: "GDPR-72", theme: "Chapter VII \u00b7 Cooperation and consistency", title: "Procedure", controlIds: [] },
  { id: "GDPR-73", theme: "Chapter VII \u00b7 Cooperation and consistency", title: "Chair", controlIds: [] },
  { id: "GDPR-74", theme: "Chapter VII \u00b7 Cooperation and consistency", title: "Tasks of the Chair", controlIds: [] },
  { id: "GDPR-75", theme: "Chapter VII \u00b7 Cooperation and consistency", title: "Secretariat", controlIds: [] },
  { id: "GDPR-76", theme: "Chapter VII \u00b7 Cooperation and consistency", title: "Confidentiality", controlIds: [] },
  { id: "GDPR-77", theme: "Chapter VIII \u00b7 Remedies, liability and penalties", title: "Right to lodge a complaint with a supervisory authority", controlIds: ["CC-PRI-004"] },
  { id: "GDPR-78", theme: "Chapter VIII \u00b7 Remedies, liability and penalties", title: "Right to an effective judicial remedy against a supervisory authority", controlIds: [] },
  { id: "GDPR-79", theme: "Chapter VIII \u00b7 Remedies, liability and penalties", title: "Right to an effective judicial remedy against a controller or processor", controlIds: ["CC-PRI-004"] },
  { id: "GDPR-80", theme: "Chapter VIII \u00b7 Remedies, liability and penalties", title: "Representation of data subjects", controlIds: ["CC-PRI-004"] },
  { id: "GDPR-81", theme: "Chapter VIII \u00b7 Remedies, liability and penalties", title: "Suspension of proceedings", controlIds: [] },
  { id: "GDPR-82", theme: "Chapter VIII \u00b7 Remedies, liability and penalties", title: "Right to compensation and liability", controlIds: ["CC-COR-001"] },
  { id: "GDPR-83", theme: "Chapter VIII \u00b7 Remedies, liability and penalties", title: "General conditions for imposing administrative fines", controlIds: ["CC-GOV-003", "CC-RSK-001"] },
  { id: "GDPR-84", theme: "Chapter VIII \u00b7 Remedies, liability and penalties", title: "Penalties", controlIds: ["CC-GOV-001"] },
  { id: "GDPR-85", theme: "Chapter IX \u00b7 Specific processing situations", title: "Processing and freedom of expression and information", controlIds: ["CC-PRI-010"] },
  { id: "GDPR-86", theme: "Chapter IX \u00b7 Specific processing situations", title: "Processing and public access to official documents", controlIds: ["CC-PRI-003"] },
  { id: "GDPR-87", theme: "Chapter IX \u00b7 Specific processing situations", title: "Processing of the national identification number", controlIds: ["CC-PRI-010"] },
  { id: "GDPR-88", theme: "Chapter IX \u00b7 Specific processing situations", title: "Processing in the context of employment", controlIds: ["CC-HRS-003", "CC-PRI-010"] },
  { id: "GDPR-89", theme: "Chapter IX \u00b7 Specific processing situations", title: "Safeguards and derogations relating to processing for archiving purposes in the public interest, scientific or historical research purposes or statistical purposes", controlIds: ["CC-PRI-010", "CC-DAT-001"] },
  { id: "GDPR-90", theme: "Chapter IX \u00b7 Specific processing situations", title: "Obligations of secrecy", controlIds: ["CC-PRI-010"] },
  { id: "GDPR-91", theme: "Chapter IX \u00b7 Specific processing situations", title: "Existing data protection rules of churches and religious associations", controlIds: ["CC-GOV-001"] },
  { id: "GDPR-92", theme: "Chapter X \u00b7 Delegated and implementing acts", title: "Exercise of the delegation", controlIds: [] },
  { id: "GDPR-93", theme: "Chapter X \u00b7 Delegated and implementing acts", title: "Committee procedure", controlIds: [] },
  { id: "GDPR-94", theme: "Chapter XI \u00b7 Final provisions", title: "Repeal of Directive 95/46/EC", controlIds: [] },
  { id: "GDPR-95", theme: "Chapter XI \u00b7 Final provisions", title: "Relationship with Directive 2002/58/EC", controlIds: [] },
  { id: "GDPR-96", theme: "Chapter XI \u00b7 Final provisions", title: "Relationship with previously concluded Agreements", controlIds: [] },
  { id: "GDPR-97", theme: "Chapter XI \u00b7 Final provisions", title: "Commission reports", controlIds: [] },
  { id: "GDPR-98", theme: "Chapter XI \u00b7 Final provisions", title: "Review of other Union legal acts on data protection", controlIds: [] },
  { id: "GDPR-99", theme: "Chapter XI \u00b7 Final provisions", title: "Entry into force and application", controlIds: [] }
];

const controlMeta: Record<string, ControlMeta> = {
  "CC-ASM-002": { name: "Information classification", area: "Asset management", nature: "Administrative" },
  "CC-AUD-001": { name: "Internal audit", area: "Assurance", nature: "Administrative" },
  "CC-BCM-002": { name: "Continuity and recovery testing", area: "Resilience", nature: "Hybrid" },
  "CC-COR-001": { name: "Corrective action", area: "Improvement", nature: "Administrative" },
  "CC-CRY-001": { name: "Encryption and key management", area: "Cryptography", nature: "Technical" },
  "CC-DAT-001": { name: "Data retention and disposal", area: "Data protection", nature: "Hybrid" },
  "CC-GOV-001": { name: "Security governance", area: "Governance", nature: "Administrative" },
  "CC-GOV-002": { name: "Roles and accountability", area: "Governance", nature: "Administrative" },
  "CC-GOV-003": { name: "Management review", area: "Governance", nature: "Administrative" },
  "CC-HRS-003": { name: "Joiner, mover and leaver controls", area: "People security", nature: "Hybrid" },
  "CC-IAM-001": { name: "MFA for privileged and remote access", area: "Identity and access", nature: "Technical" },
  "CC-IAM-003": { name: "Access approval and least privilege", area: "Identity and access", nature: "Hybrid" },
  "CC-INC-003": { name: "Incident reporting and lessons", area: "Incident management", nature: "Administrative" },
  "CC-OPS-001": { name: "Secure configuration", area: "Security operations", nature: "Technical" },
  "CC-OPS-002": { name: "Vulnerability and patch management", area: "Security operations", nature: "Technical" },
  "CC-PRI-001": { name: "Processing principles and lawful basis", area: "Privacy governance", nature: "Administrative" },
  "CC-PRI-002": { name: "Consent management", area: "Privacy governance", nature: "Hybrid" },
  "CC-PRI-003": { name: "Privacy notices and transparency", area: "Privacy governance", nature: "Administrative" },
  "CC-PRI-004": { name: "Data-subject rights fulfilment", area: "Privacy operations", nature: "Hybrid" },
  "CC-PRI-005": { name: "Records of processing activities", area: "Privacy operations", nature: "Administrative" },
  "CC-PRI-006": { name: "Data protection by design and default", area: "Privacy engineering", nature: "Hybrid" },
  "CC-PRI-007": { name: "DPIA and prior consultation", area: "Privacy risk", nature: "Administrative" },
  "CC-PRI-008": { name: "DPO and privacy governance", area: "Privacy governance", nature: "Administrative" },
  "CC-PRI-009": { name: "International data transfers", area: "Privacy operations", nature: "Administrative" },
  "CC-PRI-010": { name: "Special-category and context-specific processing", area: "Privacy operations", nature: "Hybrid" },
  "CC-PRI-011": { name: "Personal-data breach management", area: "Privacy incidents", nature: "Hybrid" },
  "CC-PRI-012": { name: "Controller and processor governance", area: "Third-party risk", nature: "Administrative" },
  "CC-RSK-001": { name: "Risk methodology", area: "Risk management", nature: "Administrative" },
  "CC-TPR-002": { name: "Supplier contracting requirements", area: "Third-party risk", nature: "Administrative" }
};

export default function GdprCclClient() {
  return (
    <CclFrameworkView
      frameworkKey="gdpr"
      frameworkTitle="GDPR"
      frameworkFullName="Regulation (EU) 2016/679"
      frameworkDescription="General Data Protection Regulation -- the EU's rules on processing and free movement of personal data."
      requirementLabel="Articles"
      requirementUnit="Article"
      requirements={requirements}
      controlMeta={controlMeta}
      totalControlsInLibrary={73}
      frameworkList={cclFrameworkList}
      gapNote="40 of 99 articles carry no control mapping (institutional/definitional articles -- e.g. supervisory-authority procedure articles -- that don't translate to an operational control). This page shows that gap directly rather than hiding it."
      tasksFor={tasksFor}
    />
  );
}

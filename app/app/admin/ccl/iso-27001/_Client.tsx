"use client";

import CclFrameworkView, { type ControlMeta, type Requirement } from "@/components/ccl-framework-view";
import { cclFrameworkList } from "@/lib/ccl/framework-list";
import { iso27001Tasks } from "@/lib/ccl/iso-27001-tasks";

// Real data -- same source as app/lib/control-library/iso-annex-a.ts
// (93 Annex A entries, unchanged). Control metadata matches the 24 PRVIS
// common controls that currently map to them (from control-library's own
// seed data). Nothing here is fabricated for display purposes.
const requirements: Requirement[] = [
  { id: "A.5.1", theme: "Organizational", title: "Policies for information security", controlIds: ["CC-GOV-001", "CC-GOV-002"] },
  { id: "A.5.2", theme: "Organizational", title: "Information security roles and responsibilities", controlIds: ["CC-GOV-001", "CC-GOV-002"] },
  { id: "A.5.3", theme: "Organizational", title: "Segregation of duties", controlIds: ["CC-GOV-001"] },
  { id: "A.5.4", theme: "Organizational", title: "Management responsibilities", controlIds: ["CC-GOV-001", "CC-GOV-002"] },
  { id: "A.5.5", theme: "Organizational", title: "Contact with authorities", controlIds: ["CC-GOV-001"] },
  { id: "A.5.6", theme: "Organizational", title: "Contact with special interest groups", controlIds: ["CC-GOV-001"] },
  { id: "A.5.7", theme: "Organizational", title: "Threat intelligence", controlIds: ["CC-RSK-001"] },
  { id: "A.5.8", theme: "Organizational", title: "Information security in project management", controlIds: ["CC-GOV-001"] },
  { id: "A.5.9", theme: "Organizational", title: "Inventory of information", controlIds: ["CC-GOV-001"] },
  { id: "A.5.10", theme: "Organizational", title: "Acceptable use of information and other associated assets", controlIds: ["CC-ASM-001"] },
  { id: "A.5.11", theme: "Organizational", title: "Return of assets", controlIds: ["CC-ASM-001"] },
  { id: "A.5.12", theme: "Organizational", title: "Classification of information", controlIds: ["CC-GOV-001"] },
  { id: "A.5.13", theme: "Organizational", title: "Labelling of information", controlIds: ["CC-GOV-001"] },
  { id: "A.5.14", theme: "Organizational", title: "Information transfer", controlIds: ["CC-GOV-001"] },
  { id: "A.5.15", theme: "Organizational", title: "Access control", controlIds: ["CC-IAM-003"] },
  { id: "A.5.16", theme: "Organizational", title: "Identity management", controlIds: ["CC-IAM-003"] },
  { id: "A.5.17", theme: "Organizational", title: "Authentication information", controlIds: ["CC-IAM-003"] },
  { id: "A.5.18", theme: "Organizational", title: "Access rights", controlIds: ["CC-IAM-003"] },
  { id: "A.5.19", theme: "Organizational", title: "Information security in supplier relationships", controlIds: ["CC-TPR-001", "CC-TPR-002"] },
  { id: "A.5.20", theme: "Organizational", title: "Addressing information security within supplier agreements", controlIds: ["CC-TPR-001", "CC-TPR-002"] },
  { id: "A.5.21", theme: "Organizational", title: "Managing information security in the ICT supply chain", controlIds: ["CC-GOV-001"] },
  { id: "A.5.22", theme: "Organizational", title: "Monitoring, review and change management of supplier service", controlIds: ["CC-TPR-001", "CC-TPR-002"] },
  { id: "A.5.23", theme: "Organizational", title: "Information security for use of cloud services", controlIds: ["CC-TPR-001", "CC-TPR-002"] },
  { id: "A.5.24", theme: "Organizational", title: "Information security incident management planning and preparation", controlIds: ["CC-INC-001", "CC-INC-003"] },
  { id: "A.5.25", theme: "Organizational", title: "Assessment and decision on information security events", controlIds: ["CC-GOV-001"] },
  { id: "A.5.26", theme: "Organizational", title: "Response to information security incidents", controlIds: ["CC-INC-001", "CC-INC-003"] },
  { id: "A.5.27", theme: "Organizational", title: "Learning from information security incidents", controlIds: ["CC-INC-001", "CC-INC-003"] },
  { id: "A.5.28", theme: "Organizational", title: "Collection of evidence", controlIds: ["CC-GOV-001"] },
  { id: "A.5.29", theme: "Organizational", title: "Information security during disruption", controlIds: ["CC-GOV-001"] },
  { id: "A.5.30", theme: "Organizational", title: "ICT readiness for business continuity", controlIds: ["CC-BCM-001", "CC-OPS-005"] },
  { id: "A.5.31", theme: "Organizational", title: "Legal, statutory, regulatory and contractual requirements", controlIds: ["CC-GOV-001"] },
  { id: "A.5.32", theme: "Organizational", title: "Intellectual property rights", controlIds: ["CC-GOV-001"] },
  { id: "A.5.33", theme: "Organizational", title: "Protection of records", controlIds: ["CC-GOV-001"] },
  { id: "A.5.34", theme: "Organizational", title: "Privacy and protection of PII", controlIds: ["CC-PRI-006"] },
  { id: "A.5.35", theme: "Organizational", title: "Independent review of information security", controlIds: ["CC-AUD-001"] },
  { id: "A.5.36", theme: "Organizational", title: "Compliance with policies, rules and standards for information security", controlIds: ["CC-GOV-001", "CC-GOV-002"] },
  { id: "A.5.37", theme: "Organizational", title: "Documented operating procedures", controlIds: ["CC-GOV-001"] },
  { id: "A.6.1", theme: "People", title: "Screening", controlIds: ["CC-HRS-001", "CC-HRS-002"] },
  { id: "A.6.2", theme: "People", title: "Terms and conditions of employment", controlIds: ["CC-HRS-001", "CC-HRS-002"] },
  { id: "A.6.3", theme: "People", title: "Information security awareness, education and training", controlIds: ["CC-HRS-001", "CC-HRS-002"] },
  { id: "A.6.4", theme: "People", title: "Disciplinary process", controlIds: ["CC-GOV-001"] },
  { id: "A.6.5", theme: "People", title: "Responsibilities after termination or change of employment", controlIds: ["CC-SDL-002", "CC-OPS-001"] },
  { id: "A.6.6", theme: "People", title: "Confidentiality or non-disclosure agreements", controlIds: ["CC-GOV-001"] },
  { id: "A.6.7", theme: "People", title: "Remote working", controlIds: ["CC-HRS-001", "CC-HRS-002"] },
  { id: "A.6.8", theme: "People", title: "Information security event reporting", controlIds: ["CC-INC-001", "CC-INC-003"] },
  { id: "A.7.1", theme: "Physical", title: "Physical security perimeters", controlIds: ["CC-GOV-001"] },
  { id: "A.7.2", theme: "Physical", title: "Physical entry", controlIds: ["CC-GOV-001"] },
  { id: "A.7.3", theme: "Physical", title: "Securing offices, rooms and facilities", controlIds: ["CC-GOV-001"] },
  { id: "A.7.4", theme: "Physical", title: "Physical security monitoring", controlIds: ["CC-OPS-004"] },
  { id: "A.7.5", theme: "Physical", title: "Protecting against physical and environmental threats", controlIds: ["CC-GOV-001"] },
  { id: "A.7.6", theme: "Physical", title: "Working in secure areas", controlIds: ["CC-GOV-001"] },
  { id: "A.7.7", theme: "Physical", title: "Clear desk and clear screen", controlIds: ["CC-GOV-001"] },
  { id: "A.7.8", theme: "Physical", title: "Equipment siting and protection", controlIds: ["CC-ASM-001"] },
  { id: "A.7.9", theme: "Physical", title: "Security of assets off-premises", controlIds: ["CC-ASM-001"] },
  { id: "A.7.10", theme: "Physical", title: "Storage media", controlIds: ["CC-ASM-001"] },
  { id: "A.7.11", theme: "Physical", title: "Supporting utilities", controlIds: ["CC-GOV-001"] },
  { id: "A.7.12", theme: "Physical", title: "Cabling security", controlIds: ["CC-GOV-001"] },
  { id: "A.7.13", theme: "Physical", title: "Equipment maintenance", controlIds: ["CC-ASM-001"] },
  { id: "A.7.14", theme: "Physical", title: "Secure disposal or re-use of equipment", controlIds: ["CC-ASM-001"] },
  { id: "A.8.1", theme: "Technological", title: "User endpoint devices", controlIds: ["CC-GOV-001"] },
  { id: "A.8.2", theme: "Technological", title: "Privileged access rights", controlIds: ["CC-IAM-003"] },
  { id: "A.8.3", theme: "Technological", title: "Information access restriction", controlIds: ["CC-IAM-003"] },
  { id: "A.8.4", theme: "Technological", title: "Access to source code", controlIds: ["CC-IAM-003"] },
  { id: "A.8.5", theme: "Technological", title: "Secure authentication", controlIds: ["CC-IAM-003"] },
  { id: "A.8.6", theme: "Technological", title: "Capacity management", controlIds: ["CC-GOV-001"] },
  { id: "A.8.7", theme: "Technological", title: "Protection against malware", controlIds: ["CC-GOV-001"] },
  { id: "A.8.8", theme: "Technological", title: "Management of technical vulnerabilities", controlIds: ["CC-OPS-002"] },
  { id: "A.8.9", theme: "Technological", title: "Configuration management", controlIds: ["CC-SDL-002", "CC-OPS-001"] },
  { id: "A.8.10", theme: "Technological", title: "Information deletion", controlIds: ["CC-GOV-001"] },
  { id: "A.8.11", theme: "Technological", title: "Data masking", controlIds: ["CC-CRY-001", "CC-DAT-001"] },
  { id: "A.8.12", theme: "Technological", title: "Data leakage prevention", controlIds: ["CC-CRY-001", "CC-DAT-001"] },
  { id: "A.8.13", theme: "Technological", title: "Information backup", controlIds: ["CC-BCM-001", "CC-OPS-005"] },
  { id: "A.8.14", theme: "Technological", title: "Redundancy of information processing facilities", controlIds: ["CC-BCM-001", "CC-OPS-005"] },
  { id: "A.8.15", theme: "Technological", title: "Logging", controlIds: ["CC-OPS-004"] },
  { id: "A.8.16", theme: "Technological", title: "Monitoring activities", controlIds: ["CC-OPS-004"] },
  { id: "A.8.17", theme: "Technological", title: "Clock synchronization", controlIds: ["CC-GOV-001"] },
  { id: "A.8.18", theme: "Technological", title: "Use of privileged utility programs", controlIds: ["CC-IAM-003"] },
  { id: "A.8.19", theme: "Technological", title: "Installation of software on operational systems", controlIds: ["CC-GOV-001"] },
  { id: "A.8.20", theme: "Technological", title: "Networks security", controlIds: ["CC-NET-001"] },
  { id: "A.8.21", theme: "Technological", title: "Security of network services", controlIds: ["CC-NET-001"] },
  { id: "A.8.22", theme: "Technological", title: "Segregation of networks", controlIds: ["CC-NET-001"] },
  { id: "A.8.23", theme: "Technological", title: "Web filtering", controlIds: ["CC-NET-001"] },
  { id: "A.8.24", theme: "Technological", title: "Use of cryptography", controlIds: ["CC-CRY-001", "CC-DAT-001"] },
  { id: "A.8.25", theme: "Technological", title: "Secure development life cycle", controlIds: ["CC-SDL-001", "CC-SDL-003"] },
  { id: "A.8.26", theme: "Technological", title: "Application security requirements", controlIds: ["CC-GOV-001"] },
  { id: "A.8.27", theme: "Technological", title: "Secure system architecture and engineering principles", controlIds: ["CC-GOV-001"] },
  { id: "A.8.28", theme: "Technological", title: "Secure coding", controlIds: ["CC-SDL-001", "CC-SDL-003"] },
  { id: "A.8.29", theme: "Technological", title: "Security testing in development and acceptance", controlIds: ["CC-SDL-001", "CC-SDL-003"] },
  { id: "A.8.30", theme: "Technological", title: "Outsourced development", controlIds: ["CC-SDL-001", "CC-SDL-003"] },
  { id: "A.8.31", theme: "Technological", title: "Separation of development, test and production environments", controlIds: ["CC-SDL-001", "CC-SDL-003"] },
  { id: "A.8.32", theme: "Technological", title: "Change management", controlIds: ["CC-SDL-002", "CC-OPS-001"] },
  { id: "A.8.33", theme: "Technological", title: "Test information", controlIds: ["CC-GOV-001"] },
  { id: "A.8.34", theme: "Technological", title: "Protection of information systems during audit testing", controlIds: ["CC-SDL-001", "CC-SDL-003"] }
];

const controlMeta: Record<string, ControlMeta> = {
  "CC-ASM-001": { name: "Asset inventory", area: "Asset management", nature: "Administrative" },
  "CC-AUD-001": { name: "Internal audit", area: "Assurance", nature: "Administrative" },
  "CC-BCM-001": { name: "Continuity planning", area: "Resilience", nature: "Administrative" },
  "CC-CRY-001": { name: "Encryption and key management", area: "Cryptography", nature: "Technical" },
  "CC-DAT-001": { name: "Data retention and disposal", area: "Data protection", nature: "Hybrid" },
  "CC-GOV-001": { name: "Security governance", area: "Governance", nature: "Administrative" },
  "CC-GOV-002": { name: "Roles and accountability", area: "Governance", nature: "Administrative" },
  "CC-HRS-001": { name: "Personnel screening", area: "People security", nature: "Administrative" },
  "CC-HRS-002": { name: "Security awareness and training", area: "People security", nature: "Administrative" },
  "CC-IAM-003": { name: "Access approval and least privilege", area: "Identity and access", nature: "Hybrid" },
  "CC-INC-001": { name: "Incident response process", area: "Incident management", nature: "Administrative" },
  "CC-INC-003": { name: "Incident reporting and lessons", area: "Incident management", nature: "Administrative" },
  "CC-NET-001": { name: "Network security", area: "Network security", nature: "Technical" },
  "CC-OPS-001": { name: "Secure configuration", area: "Security operations", nature: "Technical" },
  "CC-OPS-002": { name: "Vulnerability and patch management", area: "Security operations", nature: "Technical" },
  "CC-OPS-004": { name: "Logging and monitoring", area: "Security operations", nature: "Technical" },
  "CC-OPS-005": { name: "Backup and restoration", area: "Resilience", nature: "Technical" },
  "CC-PRI-006": { name: "Data protection by design and default", area: "Privacy engineering", nature: "Hybrid" },
  "CC-RSK-001": { name: "Risk methodology", area: "Risk management", nature: "Administrative" },
  "CC-SDL-001": { name: "Secure development lifecycle", area: "Secure development", nature: "Hybrid" },
  "CC-SDL-002": { name: "Change and release control", area: "Secure development", nature: "Hybrid" },
  "CC-SDL-003": { name: "Code review and testing", area: "Secure development", nature: "Technical" },
  "CC-TPR-001": { name: "Supplier due diligence", area: "Third-party risk", nature: "Administrative" },
  "CC-TPR-002": { name: "Supplier contracting requirements", area: "Third-party risk", nature: "Administrative" }
};

export default function IsoCclClient() {
  return (
    <CclFrameworkView
      frameworkKey="iso-27001"
      frameworkTitle="ISO 27001"
      frameworkFullName="ISO/IEC 27001:2022"
      frameworkDescription="Information security, cybersecurity and privacy protection -- Information security management systems -- Requirements."
      requirementLabel="Annex A"
      requirementUnit="Annex"
      requirements={requirements}
      controlMeta={controlMeta}
      totalControlsInLibrary={73}
      frameworkList={cclFrameworkList}
      themeSummary="4 (Organizational, People, Physical, Technological)"
      gapNote="Clauses 4-10 (the management-system requirements -- context, leadership, planning, support, operation, performance evaluation, improvement) are not yet authored anywhere in the library. Only Annex A exists today. This page will not claim clause coverage it doesn't have."
      tasks={iso27001Tasks}
    />
  );
}

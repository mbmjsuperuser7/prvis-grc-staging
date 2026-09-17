import type { FrameworkNav } from "@/components/ccl-framework-view";

// Shared across every CCL admin page's sidebar. Update `live` as each
// framework's CCL page gets built.
export const cclFrameworkList: FrameworkNav[] = [
  { id: "iso-27001", label: "ISO 27001", live: true },
  { id: "gdpr", label: "GDPR", live: true },
  { id: "nis2", label: "NIS2", live: false },
  { id: "nist-csf", label: "NIST CSF", live: false },
  { id: "soc2", label: "SOC 2", live: false },
  { id: "hipaa", label: "HIPAA", live: false },
  { id: "cis-controls", label: "CIS Controls", live: false },
  { id: "hitrust", label: "HITRUST", live: false },
  { id: "iec-62443", label: "IEC 62443", live: false },
  { id: "eu-cra", label: "EU CRA", live: false },
  { id: "vda-isa", label: "VDA ISA", live: false },
  { id: "it-grundschutz", label: "IT-Grundschutz", live: false },
  { id: "iso-27019", label: "ISO 27019", live: false },
];

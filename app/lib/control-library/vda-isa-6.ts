export type VdaIsaQuestion={id:string;scope:string;question:string;objective:string;must:string;should:string;high:string;veryHigh:string;controlIds:string[]};

// SAMPLE DATA — pending full import. The complete VDA ISA 6.0 workbook
// (~103KB) is deliberately not included in this deployment pass; this file
// keeps the exact same shape with a representative slice so every page, tab
// and count that depends on it keeps working. Replace this file's contents
// with the full workbook export (unchanged from the original
// lib/control-library/vda-isa-6.ts) in a follow-up push — nothing else needs
// to change when that happens.
export const vdaIsaQuestions:VdaIsaQuestion[]=[
  {id:"1.1.1",scope:"Information Security",question:"To what extent are information security policies available?",objective:"The organization needs at least one information security policy adapted to the organization.",must:"Requirements for information security have been determined and documented; a policy is prepared and released by the organization.",should:"Requirements based on strategy, legislation and contracts are considered; policies are periodically reviewed.",high:"",veryHigh:"",controlIds:["CC-GOV-001"]},
  {id:"2.1.1",scope:"Prototype Protection",question:"To what extent is a security concept for the protection of prototypes implemented?",objective:"Prototypes require special protection against unauthorised disclosure, loss or damage throughout their lifecycle.",must:"A prototype-protection concept exists covering physical, organisational and technical measures.",should:"Prototype protection requirements are contractually passed to sub-suppliers.",high:"",veryHigh:"",controlIds:["CC-ASM-002"]},
  {id:"3.1.1",scope:"Data Protection",question:"To what extent is personal data processed in compliance with data protection requirements?",objective:"Processing of personal data must have a lawful basis and documented purpose.",must:"Instructions by the controller regarding processing of personal data are documented and implementable.",should:"",high:"",veryHigh:"",controlIds:["CC-PRI-001"]},
  {id:"5.2.1",scope:"Information Security",question:"To what extent is access to information and systems restricted according to business need?",objective:"Access must be granted based on least privilege and role-based need.",must:"An access-control policy exists and is enforced for all systems processing sensitive information.",should:"Access rights are reviewed periodically.",high:"Privileged access requires MFA.",veryHigh:"",controlIds:["CC-IAM-003","CC-IAM-004"]},
];
export const vdaIsaSource="https://www.vda.de/en/topics/digitization/data/information-security";

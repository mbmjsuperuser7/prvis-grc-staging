/**
 * FedRAMP Moderate baseline framework catalogue
 * NIST SP 800-53 Rev 5 control families — Moderate impact level
 */
export const FEDRAMP_MODERATE_FRAMEWORK = {
  id: 'fedramp-moderate',
  name: 'FedRAMP Moderate',
  version: 'Rev5',
  controls: [
    { id:'ac-1', family:'Access Control', title:'Access Control Policy and Procedures', requirement:'Develop, document, and disseminate access control policy and procedures.', evidenceRequired:['AC policy document','Procedure documentation','Annual review evidence'] },
    { id:'ac-2', family:'Access Control', title:'Account Management', requirement:'Manage information system accounts including creation, activation, modification, review, and removal.', evidenceRequired:['Account management procedures','Account inventory','Quarterly review records'] },
    { id:'ac-3', family:'Access Control', title:'Access Enforcement', requirement:'Enforce approved authorisations for logical access to systems.', evidenceRequired:['RBAC implementation','Access control matrix','Enforcement evidence'] },
    { id:'ac-17', family:'Access Control', title:'Remote Access', requirement:'Establish and document usage restrictions for remote access.', evidenceRequired:['Remote access policy','VPN configuration','Session encryption evidence'] },
    { id:'au-2', family:'Audit', title:'Audit Events', requirement:'Identify the types of events that require auditing.', evidenceRequired:['Audit event list','Logging configuration','Event log samples'] },
    { id:'au-12', family:'Audit', title:'Audit Record Generation', requirement:'Provide audit record generation capability for the list of audit events.', evidenceRequired:['Audit logging implementation','Log retention configuration','Timestamp accuracy'] },
    { id:'ca-7', family:'Assessment', title:'Continuous Monitoring', requirement:'Implement a continuous monitoring strategy and programme.', evidenceRequired:['ConMon strategy','Monthly vulnerability scans','POA&M'] },
    { id:'cm-6', family:'Configuration', title:'Configuration Settings', requirement:'Establish and document configuration settings for technology products.', evidenceRequired:['Configuration baselines','STIG/CIS evidence','Deviation justifications'] },
    { id:'ia-2', family:'Identification', title:'Multi-Factor Authentication', requirement:'Implement MFA for network access to privileged and non-privileged accounts.', evidenceRequired:['MFA implementation','PIV/CAC or TOTP evidence','MFA coverage report'] },
    { id:'ir-4', family:'Incident Response', title:'Incident Handling', requirement:'Implement incident handling capability including preparation, detection, analysis, containment, eradication, and recovery.', evidenceRequired:['IR plan','Incident log','US-CERT reporting procedures'] },
    { id:'ra-5', family:'Risk Assessment', title:'Vulnerability Monitoring and Scanning', requirement:'Monitor and scan for vulnerabilities in information systems monthly.', evidenceRequired:['Monthly scan results','Remediation records','Authenticated scan evidence'] },
    { id:'sc-8', family:'System and Comm', title:'Transmission Confidentiality and Integrity', requirement:'Implement cryptographic mechanisms to protect the confidentiality and integrity of transmitted information.', evidenceRequired:['TLS 1.2+ configuration','FIPS-approved algorithm evidence','Certificate management'] },
    { id:'si-2', family:'System Integrity', title:'Flaw Remediation', requirement:'Identify, report, and correct information system flaws. Install security patches within defined timeframes.', evidenceRequired:['Patch management records','Critical patch SLA evidence','Vulnerability remediation logs'] },
  ]
}

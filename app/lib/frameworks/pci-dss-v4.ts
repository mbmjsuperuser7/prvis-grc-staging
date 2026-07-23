/**
 * PCI DSS v4.0 framework catalogue
 * Payment Card Industry Data Security Standard
 */
export const PCI_DSS_FRAMEWORK = {
  id: 'pci-dss-v4',
  name: 'PCI DSS v4.0',
  version: '4.0',
  controls: [
    { id:'pci.1', family:'Network Security', title:'Install and maintain network security controls', requirement:'Implement network security controls to protect the cardholder data environment.', evidenceRequired:['Firewall configuration','Network diagram','CDE boundary documentation'] },
    { id:'pci.2', family:'System Configuration', title:'Apply secure configurations', requirement:'Develop configuration standards for all system components.', evidenceRequired:['Hardening standards','Configuration baseline','Vulnerability scan results'] },
    { id:'pci.3', family:'Data Protection', title:'Protect stored account data', requirement:'Protect stored cardholder data using encryption, hashing, or truncation.', evidenceRequired:['Data inventory','Encryption implementation','Key management procedures'] },
    { id:'pci.4', family:'Encryption', title:'Protect cardholder data with strong cryptography during transmission', requirement:'Use strong cryptography for transmission of cardholder data over open/public networks.', evidenceRequired:['TLS configuration','Certificate inventory','Transmission security evidence'] },
    { id:'pci.5', family:'Malware Protection', title:'Protect all systems against malware', requirement:'Deploy anti-malware on all applicable systems.', evidenceRequired:['Anti-malware deployment records','Scan results','Definition update logs'] },
    { id:'pci.6', family:'System Security', title:'Develop and maintain secure systems and software', requirement:'Implement a vulnerability management programme including patching.', evidenceRequired:['Vulnerability scan reports','Patch management logs','SDLC security controls'] },
    { id:'pci.7', family:'Access Control', title:'Restrict access to system components and cardholder data', requirement:'Limit access to system components and cardholder data to only those whose job requires it.', evidenceRequired:['Access control matrix','Role definitions','Access review records'] },
    { id:'pci.8', family:'Identity Management', title:'Identify users and authenticate access', requirement:'Assign unique IDs to all users and implement strong authentication.', evidenceRequired:['User account inventory','MFA implementation','Password policy'] },
    { id:'pci.9', family:'Physical Security', title:'Restrict physical access to cardholder data', requirement:'Implement physical access controls for all systems in the CDE.', evidenceRequired:['Physical access logs','Badge access records','Visitor log'] },
    { id:'pci.10', family:'Monitoring', title:'Log and monitor all access', requirement:'Log all access to system components and cardholder data.', evidenceRequired:['Audit log configuration','Log review procedures','SIEM evidence'] },
    { id:'pci.11', family:'Testing', title:'Test security of systems and networks regularly', requirement:'Perform regular security testing including penetration tests and vulnerability scans.', evidenceRequired:['Pentest report','ASV scan results','Internal scan results'] },
    { id:'pci.12', family:'Policy', title:'Support information security with organisational policies', requirement:'Maintain an information security policy that governs all personnel.', evidenceRequired:['Information security policy','Risk assessment','Security awareness records'] },
  ]
}

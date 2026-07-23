/**
 * Cyber Essentials Plus framework catalogue (UK)
 */
export const CYBER_ESSENTIALS_FRAMEWORK = {
  id: 'cyber-essentials-plus',
  name: 'Cyber Essentials Plus',
  version: '3.1',
  controls: [
    { id:'ce.fw', family:'Boundary Firewalls', title:'Boundary firewalls and internet gateways', requirement:'Protect network perimeter with properly configured firewalls. Block unauthenticated inbound connections by default.', evidenceRequired:['Firewall configuration evidence','Default deny rule documentation','Port scan results'] },
    { id:'ce.sc', family:'Secure Configuration', title:'Secure configuration', requirement:'Ensure computers and network devices are configured securely. Remove/disable unnecessary software and services.', evidenceRequired:['Hardening configuration evidence','Software inventory','Default account removal evidence'] },
    { id:'ce.ac', family:'Access Control', title:'User access control', requirement:'Control access to administrative accounts. Use standard user accounts for day-to-day work.', evidenceRequired:['Admin account inventory','Privileged access justification','Account creation approval records'] },
    { id:'ce.mp', family:'Malware Protection', title:'Malware protection', requirement:'Protect against malware using anti-malware software or application whitelisting.', evidenceRequired:['Anti-malware deployment evidence','Application whitelist configuration','Scan results'] },
    { id:'ce.pm', family:'Patch Management', title:'Patch management', requirement:'Keep software and devices up to date. Apply patches within 14 days of release.', evidenceRequired:['Patch management records','Vulnerability scan results','14-day patching evidence'] },
    { id:'ce.mfa', family:'Multi-Factor Authentication', title:'Multi-factor authentication for remote access', requirement:'Use MFA for cloud services and remote access.', evidenceRequired:['MFA configuration evidence','MFA coverage report','Remote access logs'] },
    { id:'ce.sep', family:'Network Separation', title:'Network separation', requirement:'Separate sensitive data and services from internet-connected systems.', evidenceRequired:['Network architecture diagram','VLAN configuration','Separation evidence'] },
  ]
}

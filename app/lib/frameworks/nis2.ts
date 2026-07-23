/**
 * NIS2 Directive (EU) 2022/2555
 * Network and Information Security Directive
 */
export const NIS2_FRAMEWORK = {
  id: 'nis2',
  name: 'NIS2 Directive',
  version: '2022',
  controls: [
    { id:'nis2.21.2.a', family:'Risk Management', title:'Cybersecurity risk management policies', requirement:'Implement policies and procedures for cybersecurity risk management.', evidenceRequired:['Risk management policy','Risk assessment records','Board approval evidence'] },
    { id:'nis2.21.2.b', family:'Incident Handling', title:'Incident handling', requirement:'Implement incident detection, response, and reporting capabilities.', evidenceRequired:['Incident response plan','Incident log','24h reporting procedures'] },
    { id:'nis2.21.2.c', family:'Business Continuity', title:'Business continuity and crisis management', requirement:'Implement business continuity and disaster recovery plans.', evidenceRequired:['BCP documentation','DR test results','RTO/RPO definitions'] },
    { id:'nis2.21.2.d', family:'Supply Chain', title:'Supply chain security', requirement:'Address security in supply chain relationships.', evidenceRequired:['Vendor risk assessment','Supply chain security policy','Supplier contracts with security clauses'] },
    { id:'nis2.21.2.e', family:'Network Security', title:'Security in network and information systems', requirement:'Implement security measures for network and information systems.', evidenceRequired:['Network security controls','Vulnerability management records','Patch management logs'] },
    { id:'nis2.21.2.f', family:'Access Control', title:'Access control and asset management', requirement:'Implement access control and asset management policies.', evidenceRequired:['Asset inventory','Access control policy','Privileged access records'] },
    { id:'nis2.21.2.g', family:'Cryptography', title:'Use of cryptography and encryption', requirement:'Implement cryptography and encryption policies.', evidenceRequired:['Encryption policy','Certificate inventory','Key management procedures'] },
    { id:'nis2.21.2.h', family:'Personnel', title:'Human resources security', requirement:'Implement HR security measures including background checks and training.', evidenceRequired:['HR security policy','Training records','Background check policy'] },
    { id:'nis2.21.2.i', family:'Authentication', title:'Multi-factor authentication', requirement:'Use multi-factor authentication and secure communication solutions.', evidenceRequired:['MFA implementation evidence','MFA coverage report'] },
    { id:'nis2.23', family:'Reporting', title:'Reporting obligations', requirement:'Report significant incidents to national CSIRT within 24 hours (early warning) and 72 hours (notification).', evidenceRequired:['Incident notification procedures','CSIRT contact details','Notification templates'] },
  ]
}

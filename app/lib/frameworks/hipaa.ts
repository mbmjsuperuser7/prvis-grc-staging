/**
 * HIPAA Security Rule framework catalogue
 * 45 CFR Part 164 — Administrative, Physical, Technical safeguards
 */
export const HIPAA_FRAMEWORK = {
  id: 'hipaa',
  name: 'HIPAA Security Rule',
  version: '2024',
  controls: [
    // Administrative Safeguards
    { id:'164.308.a.1', family:'Administrative', title:'Security Management Process', requirement:'Implement policies and procedures to prevent, detect, contain, and correct security violations.', evidenceRequired:['Risk analysis document','Risk management plan','Sanction policy','Information system activity review logs'] },
    { id:'164.308.a.3', family:'Administrative', title:'Workforce Security', requirement:'Implement policies and procedures to ensure workforce members have appropriate access to ePHI.', evidenceRequired:['Workforce authorisation procedures','Termination procedures','Background check records'] },
    { id:'164.308.a.4', family:'Administrative', title:'Information Access Management', requirement:'Implement policies and procedures for authorising access to ePHI.', evidenceRequired:['Access authorisation procedures','Access review records','Role-based access matrix'] },
    { id:'164.308.a.5', family:'Administrative', title:'Security Awareness and Training', requirement:'Implement a security awareness and training programme for all workforce members.', evidenceRequired:['Training programme documentation','Training completion records','Security reminders log'] },
    { id:'164.308.a.6', family:'Administrative', title:'Security Incident Procedures', requirement:'Implement policies and procedures to address security incidents.', evidenceRequired:['Incident response policy','Incident log','Response and reporting records'] },
    { id:'164.308.a.7', family:'Administrative', title:'Contingency Plan', requirement:'Establish and implement policies for responding to an emergency that damages systems containing ePHI.', evidenceRequired:['Data backup plan','Disaster recovery plan','Emergency mode operation plan','Contingency testing records'] },
    { id:'164.308.a.8', family:'Administrative', title:'Evaluation', requirement:'Perform a periodic technical and non-technical evaluation of security controls.', evidenceRequired:['Security evaluation report','Penetration test results','Vulnerability assessment'] },
    // Physical Safeguards
    { id:'164.310.a.1', family:'Physical', title:'Facility Access Controls', requirement:'Implement policies and procedures to limit physical access to electronic information systems.', evidenceRequired:['Facility access logs','Physical access control records','Visitor log'] },
    { id:'164.310.b', family:'Physical', title:'Workstation Use', requirement:'Implement policies and procedures specifying proper functions and physical attributes of workstations.', evidenceRequired:['Workstation use policy','Clean desk policy'] },
    { id:'164.310.c', family:'Physical', title:'Workstation Security', requirement:'Implement physical safeguards for all workstations that access ePHI.', evidenceRequired:['Physical security controls documentation','Screen lock configuration'] },
    { id:'164.310.d.1', family:'Physical', title:'Device and Media Controls', requirement:'Implement policies and procedures for hardware and electronic media disposal.', evidenceRequired:['Media disposal policy','Disposal records','Data sanitisation certificates'] },
    // Technical Safeguards
    { id:'164.312.a.1', family:'Technical', title:'Access Control', requirement:'Implement technical policies and procedures for allowing only authorised access to ePHI.', evidenceRequired:['Unique user ID implementation','Emergency access procedure','Auto-logoff configuration','Encryption implementation'] },
    { id:'164.312.b', family:'Technical', title:'Audit Controls', requirement:'Implement hardware, software, and procedural mechanisms to record and examine activity in systems containing ePHI.', evidenceRequired:['Audit log configuration','Log review procedures','Access logs'] },
    { id:'164.312.c.1', family:'Technical', title:'Integrity', requirement:'Implement policies and procedures to protect ePHI from improper alteration or destruction.', evidenceRequired:['Integrity verification mechanisms','Hash/checksum records'] },
    { id:'164.312.d', family:'Technical', title:'Person or Entity Authentication', requirement:'Implement procedures to verify that persons seeking access are who they claim to be.', evidenceRequired:['MFA implementation','Authentication logs'] },
    { id:'164.312.e.1', family:'Technical', title:'Transmission Security', requirement:'Implement technical security measures to guard against unauthorised access to ePHI transmitted over a network.', evidenceRequired:['TLS configuration','Encryption in transit evidence','VPN configuration'] },
    // BAA Requirements
    { id:'164.308.b.1', family:'Business Associate', title:'Business Associate Contracts', requirement:'Obtain satisfactory assurances from business associates handling ePHI.', evidenceRequired:['Executed BAA documents','BAA inventory','Sub-BA contracts'] },
  ]
}

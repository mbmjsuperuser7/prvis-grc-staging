/**
 * India Digital Personal Data Protection Act 2023
 */
export const DPDP_FRAMEWORK = {
  id: 'dpdp',
  name: 'DPDP Act 2023',
  version: '2023',
  controls: [
    { id:'dpdp.4', family:'Consent', title:'Grounds for processing personal data', requirement:'Obtain free, specific, informed, unconditional and unambiguous consent before processing personal data.', evidenceRequired:['Consent management system','Consent request templates','Consent records'] },
    { id:'dpdp.6', family:'Consent', title:'Consent management', requirement:'Maintain consent records and honour consent withdrawal promptly.', evidenceRequired:['Consent withdrawal mechanism','Withdrawal processing records','Consent audit trail'] },
    { id:'dpdp.8', family:'Obligations', title:'General obligations of Data Fiduciary', requirement:'Process data only for specified purpose, maintain data accuracy, implement security safeguards.', evidenceRequired:['Purpose limitation policy','Data accuracy procedures','Security safeguards documentation'] },
    { id:'dpdp.9', family:'Protection of children', title:'Processing of personal data of children', requirement:'Obtain verifiable parental consent before processing data of children under 18.', evidenceRequired:['Age verification mechanism','Parental consent records','Child data processing policy'] },
    { id:'dpdp.11', family:'Data Principal Rights', title:'Right of access to personal data', requirement:'Provide data principals with access to their personal data upon request.', evidenceRequired:['Access request procedure','Response timeline SLA','Access fulfilment records'] },
    { id:'dpdp.12', family:'Data Principal Rights', title:'Right of correction and erasure', requirement:'Correct inaccurate data and erase data when purpose is served or consent withdrawn.', evidenceRequired:['Correction/erasure procedure','Fulfilment records','Data retention schedules'] },
    { id:'dpdp.13', family:'Data Principal Rights', title:'Right of grievance redressal', requirement:'Designate a grievance officer and respond to grievances within defined timelines.', evidenceRequired:['Grievance officer designation','Grievance mechanism','Response time records'] },
    { id:'dpdp.8.6', family:'Security', title:'Personal data breach notification', requirement:'Notify affected data principals and DPBI of personal data breaches.', evidenceRequired:['Breach detection capability','Notification procedures','Breach log'] },
    { id:'dpdp.16', family:'Cross-border', title:'Transfer of personal data outside India', requirement:'Transfer data only to countries on the approved whitelist or with appropriate safeguards.', evidenceRequired:['Transfer mechanism documentation','Whitelist compliance','Transfer records'] },
    { id:'dpdp.10', family:'SDF', title:'Significant Data Fiduciary obligations', requirement:'If designated as SDF: conduct DPIA, appoint DPO, conduct algorithmic audits.', evidenceRequired:['SDF designation assessment','DPIA records','DPO appointment','Audit results'] },
  ]
}

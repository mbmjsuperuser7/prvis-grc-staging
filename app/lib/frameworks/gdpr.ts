/**
 * GDPR / UK GDPR framework catalogue
 * Key technical and organisational measures
 */
export const GDPR_FRAMEWORK = {
  id: 'gdpr',
  name: 'GDPR / UK GDPR',
  version: '2024',
  controls: [
    { id:'gdpr.5', family:'Data Protection Principles', title:'Lawfulness, fairness and transparency', requirement:'Process personal data lawfully, fairly and transparently.', evidenceRequired:['Privacy policy','Lawful basis documentation','Consent records'] },
    { id:'gdpr.6', family:'Lawful Basis', title:'Lawful basis for processing', requirement:'Identify and document lawful basis for each processing activity.', evidenceRequired:['Record of Processing Activities (ROPA)','Lawful basis assessment','Consent management system'] },
    { id:'gdpr.13.14', family:'Data Subject Rights', title:'Right to information', requirement:'Provide clear privacy information to data subjects at point of collection.', evidenceRequired:['Privacy notices','Cookie policy','Data collection forms'] },
    { id:'gdpr.17', family:'Data Subject Rights', title:'Right to erasure', requirement:'Implement processes to fulfil erasure requests within one month.', evidenceRequired:['Erasure request procedure','Erasure log','Technical deletion capability'] },
    { id:'gdpr.20', family:'Data Subject Rights', title:'Right to data portability', requirement:'Provide data in machine-readable format on request.', evidenceRequired:['Data export functionality','Portability procedure','Data format documentation'] },
    { id:'gdpr.25', family:'Privacy by Design', title:'Data protection by design and by default', requirement:'Implement data protection principles from the design stage.', evidenceRequired:['DPIA process','Privacy review in SDLC','Data minimisation controls'] },
    { id:'gdpr.28', family:'Processors', title:'Processor agreements', requirement:'Ensure all processors have Data Processing Agreements.', evidenceRequired:['DPA inventory','Executed DPA documents','Processor assessment records'] },
    { id:'gdpr.32', family:'Security', title:'Security of processing', requirement:'Implement appropriate technical and organisational security measures.', evidenceRequired:['Security policy','Encryption implementation','Access controls','Pseudonymisation evidence'] },
    { id:'gdpr.33', family:'Breach Notification', title:'Notification of personal data breach', requirement:'Notify supervisory authority within 72 hours of becoming aware of a breach.', evidenceRequired:['Breach response procedure','72h notification template','Breach log','ICO contact details'] },
    { id:'gdpr.35', family:'DPIA', title:'Data protection impact assessment', requirement:'Conduct DPIA for high-risk processing activities.', evidenceRequired:['DPIA methodology','Completed DPIAs','High-risk processing register'] },
    { id:'gdpr.37', family:'DPO', title:'Data Protection Officer', requirement:'Designate a DPO where required.', evidenceRequired:['DPO designation record','DPO contact details','DPO independence evidence'] },
    { id:'gdpr.46', family:'International Transfers', title:'Transfers to third countries', requirement:'Use appropriate safeguards for international data transfers.', evidenceRequired:['Transfer mechanism documentation','SCCs/adequacy decision evidence','Transfer impact assessment'] },
  ]
}

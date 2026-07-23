/**
 * ISO 42001:2023 AI Management System framework
 */
export const ISO42001_FRAMEWORK = {
  id: 'iso42001',
  name: 'ISO 42001 AI Management',
  version: '2023',
  controls: [
    { id:'42001.4', family:'Context', title:'Understanding the organisation and its context', requirement:'Determine AI-related issues relevant to the organisation and its AI system objectives.', evidenceRequired:['AI context analysis','Stakeholder analysis','AI use case inventory'] },
    { id:'42001.5', family:'Leadership', title:'AI policy and leadership commitment', requirement:'Establish an AI policy and demonstrate leadership commitment to responsible AI.', evidenceRequired:['AI policy document','Board approval evidence','AI governance structure'] },
    { id:'42001.6', family:'Planning', title:'AI risk and impact assessment', requirement:'Plan for AI-related risks and opportunities including impacts on people and society.', evidenceRequired:['AI risk assessment','AI impact assessment','Treatment plans'] },
    { id:'42001.7', family:'Support', title:'Resources, competence and awareness', requirement:'Ensure people working with AI systems have appropriate competence.', evidenceRequired:['AI competency framework','Training records','Awareness programme'] },
    { id:'42001.8.1', family:'Operation', title:'AI system lifecycle', requirement:'Plan, implement and control AI system development and deployment processes.', evidenceRequired:['AI development process documentation','Model cards','System documentation'] },
    { id:'42001.8.2', family:'Operation', title:'AI system impact assessment', requirement:'Conduct impact assessments for AI systems affecting individuals or groups.', evidenceRequired:['Completed AI impact assessments','Bias testing results','Fairness metrics'] },
    { id:'42001.8.4', family:'Operation', title:'Data for AI systems', requirement:'Implement controls for data used in AI systems.', evidenceRequired:['Data governance policy','Training data documentation','Data quality records'] },
    { id:'42001.8.5', family:'Operation', title:'AI system transparency', requirement:'Provide appropriate transparency about AI systems to stakeholders.', evidenceRequired:['Explainability documentation','User-facing disclosures','Model documentation'] },
    { id:'42001.8.6', family:'Operation', title:'Human oversight of AI', requirement:'Implement human oversight mechanisms for AI systems.', evidenceRequired:['Human review procedures','Override mechanisms','Oversight logs'] },
    { id:'42001.9', family:'Performance', title:'Monitoring, measurement and evaluation', requirement:'Evaluate AI management system performance and AI system performance.', evidenceRequired:['AI KPIs','Monitoring reports','Audit results'] },
    { id:'42001.10', family:'Improvement', title:'Nonconformity and continual improvement', requirement:'React to nonconformities and continually improve the AI management system.', evidenceRequired:['Corrective action records','Improvement plans','Review meeting minutes'] },
  ]
}

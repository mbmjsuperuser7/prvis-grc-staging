export type HipaaClassification="Required"|"Addressable";
export type HipaaStandard={id:string;ref:string;safeguard:"Administrative"|"Physical"|"Technical";title:string;controlIds:string[]};
export type HipaaSpecification={id:string;standardId:string;ref:string;title:string;classification:HipaaClassification;controlIds:string[]};
export type HipaaFoundation={id:string;ref:string;area:string;requirement:string;appliesWhen:string;controlIds:string[]};

export const hipaaEcfrSource="https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-C/part-164/subpart-C";
export const hipaaMatrixSource="https://www.ecfr.gov/current/title-45/subtitle-A/subchapter-C/part-164/subpart-C/appendix-Appendix%20A%20to%20Subpart%20C%20of%20Part%20164";
export const hipaaNprmSource="https://www.hhs.gov/hipaa/for-professionals/security/hipaa-security-rule-nprm/index.html";

export const hipaaStandards:HipaaStandard[]=[
  {id:"HIPAA-S01",ref:"§164.308(a)(1)",safeguard:"Administrative",title:"Security management process",controlIds:["CC-RSK-001","CC-RSK-002","CC-OPS-004"]},
  {id:"HIPAA-S02",ref:"§164.308(a)(2)",safeguard:"Administrative",title:"Assigned security responsibility",controlIds:["CC-GOV-002"]},
  {id:"HIPAA-S03",ref:"§164.308(a)(3)",safeguard:"Administrative",title:"Workforce security",controlIds:["CC-HRS-003","CC-IAM-002","CC-IAM-003"]},
  {id:"HIPAA-S04",ref:"§164.308(a)(4)",safeguard:"Administrative",title:"Information access management",controlIds:["CC-IAM-003","CC-IAM-004"]},
  {id:"HIPAA-S05",ref:"§164.308(a)(5)",safeguard:"Administrative",title:"Security awareness and training",controlIds:["CC-HRS-002","CC-OPS-003"]},
  {id:"HIPAA-S06",ref:"§164.308(a)(6)",safeguard:"Administrative",title:"Security incident procedures",controlIds:["CC-INC-001","CC-INC-003"]},
  {id:"HIPAA-S07",ref:"§164.308(a)(7)",safeguard:"Administrative",title:"Contingency plan",controlIds:["CC-BCM-001","CC-BCM-002","CC-OPS-005"]},
  {id:"HIPAA-S08",ref:"§164.308(a)(8)",safeguard:"Administrative",title:"Evaluation",controlIds:["CC-AUD-001","CC-COR-001"]},
  {id:"HIPAA-S09",ref:"§164.308(b)(1)",safeguard:"Administrative",title:"Business associate contracts and other arrangements",controlIds:["CC-TPR-001","CC-TPR-002","CC-PRI-012"]},
  {id:"HIPAA-S10",ref:"§164.310(a)(1)",safeguard:"Physical",title:"Facility access controls",controlIds:["CC-ASM-001","CC-IAM-003","CC-BCM-001"]},
  {id:"HIPAA-S11",ref:"§164.310(b)",safeguard:"Physical",title:"Workstation use",controlIds:["CC-GOV-001","CC-ASM-001"]},
  {id:"HIPAA-S12",ref:"§164.310(c)",safeguard:"Physical",title:"Workstation security",controlIds:["CC-ASM-001","CC-IAM-003"]},
  {id:"HIPAA-S13",ref:"§164.310(d)(1)",safeguard:"Physical",title:"Device and media controls",controlIds:["CC-ASM-001","CC-DAT-001"]},
  {id:"HIPAA-S14",ref:"§164.312(a)(1)",safeguard:"Technical",title:"Access control",controlIds:["CC-IAM-001","CC-IAM-003"]},
  {id:"HIPAA-S15",ref:"§164.312(b)",safeguard:"Technical",title:"Audit controls",controlIds:["CC-OPS-004","CC-AUD-001"]},
  {id:"HIPAA-S16",ref:"§164.312(c)(1)",safeguard:"Technical",title:"Integrity",controlIds:["CC-OPS-001","CC-CRY-001"]},
  {id:"HIPAA-S17",ref:"§164.312(d)",safeguard:"Technical",title:"Person or entity authentication",controlIds:["CC-IAM-001","CC-IAM-003"]},
  {id:"HIPAA-S18",ref:"§164.312(e)(1)",safeguard:"Technical",title:"Transmission security",controlIds:["CC-CRY-001","CC-NET-001"]},
];

type SpecRow=[string,string,string,string,HipaaClassification,string[]];
const specificationRows:SpecRow[]=[
  ["HIPAA-I01","HIPAA-S01","§164.308(a)(1)(ii)(A)","Risk analysis","Required",["CC-RSK-001"]],
  ["HIPAA-I02","HIPAA-S01","§164.308(a)(1)(ii)(B)","Risk management","Required",["CC-RSK-002"]],
  ["HIPAA-I03","HIPAA-S01","§164.308(a)(1)(ii)(C)","Sanction policy","Required",["CC-GOV-001","CC-HRS-003"]],
  ["HIPAA-I04","HIPAA-S01","§164.308(a)(1)(ii)(D)","Information system activity review","Required",["CC-OPS-004","CC-AUD-001"]],
  ["HIPAA-I05","HIPAA-S02","§164.308(a)(2)","Assigned security responsibility","Required",["CC-GOV-002"]],
  ["HIPAA-I06","HIPAA-S03","§164.308(a)(3)(ii)(A)","Authorization and/or supervision","Addressable",["CC-HRS-003","CC-IAM-003"]],
  ["HIPAA-I07","HIPAA-S03","§164.308(a)(3)(ii)(B)","Workforce clearance procedure","Addressable",["CC-HRS-001","CC-IAM-003"]],
  ["HIPAA-I08","HIPAA-S03","§164.308(a)(3)(ii)(C)","Termination procedures","Addressable",["CC-HRS-003","CC-IAM-002"]],
  ["HIPAA-I09","HIPAA-S04","§164.308(a)(4)(ii)(A)","Isolating health care clearinghouse functions","Required",["CC-NET-001","CC-IAM-003"]],
  ["HIPAA-I10","HIPAA-S04","§164.308(a)(4)(ii)(B)","Access authorization","Addressable",["CC-IAM-003"]],
  ["HIPAA-I11","HIPAA-S04","§164.308(a)(4)(ii)(C)","Access establishment and modification","Addressable",["CC-IAM-003","CC-HRS-003"]],
  ["HIPAA-I12","HIPAA-S05","§164.308(a)(5)(ii)(A)","Security reminders","Addressable",["CC-HRS-002"]],
  ["HIPAA-I13","HIPAA-S05","§164.308(a)(5)(ii)(B)","Protection from malicious software","Addressable",["CC-HRS-002","CC-OPS-003"]],
  ["HIPAA-I14","HIPAA-S05","§164.308(a)(5)(ii)(C)","Log-in monitoring","Addressable",["CC-OPS-004","CC-IAM-003"]],
  ["HIPAA-I15","HIPAA-S05","§164.308(a)(5)(ii)(D)","Password management","Addressable",["CC-IAM-003"]],
  ["HIPAA-I16","HIPAA-S06","§164.308(a)(6)(ii)","Response and reporting","Required",["CC-INC-001","CC-INC-003"]],
  ["HIPAA-I17","HIPAA-S07","§164.308(a)(7)(ii)(A)","Data backup plan","Required",["CC-OPS-005"]],
  ["HIPAA-I18","HIPAA-S07","§164.308(a)(7)(ii)(B)","Disaster recovery plan","Required",["CC-BCM-001","CC-OPS-005"]],
  ["HIPAA-I19","HIPAA-S07","§164.308(a)(7)(ii)(C)","Emergency mode operation plan","Required",["CC-BCM-001"]],
  ["HIPAA-I20","HIPAA-S07","§164.308(a)(7)(ii)(D)","Testing and revision procedures","Addressable",["CC-BCM-002"]],
  ["HIPAA-I21","HIPAA-S07","§164.308(a)(7)(ii)(E)","Applications and data criticality analysis","Addressable",["CC-RSK-001","CC-BCM-001"]],
  ["HIPAA-I22","HIPAA-S08","§164.308(a)(8)","Evaluation","Required",["CC-AUD-001","CC-COR-001"]],
  ["HIPAA-I23","HIPAA-S09","§164.308(b)(1)","Written contract or other arrangement","Required",["CC-TPR-002","CC-PRI-012"]],
  ["HIPAA-I24","HIPAA-S10","§164.310(a)(2)(i)","Contingency operations","Addressable",["CC-BCM-001"]],
  ["HIPAA-I25","HIPAA-S10","§164.310(a)(2)(ii)","Facility security plan","Addressable",["CC-ASM-001","CC-GOV-001"]],
  ["HIPAA-I26","HIPAA-S10","§164.310(a)(2)(iii)","Access control and validation procedures","Addressable",["CC-IAM-003"]],
  ["HIPAA-I27","HIPAA-S10","§164.310(a)(2)(iv)","Maintenance records","Addressable",["CC-ASM-001"]],
  ["HIPAA-I28","HIPAA-S11","§164.310(b)","Workstation use","Required",["CC-GOV-001","CC-ASM-001"]],
  ["HIPAA-I29","HIPAA-S12","§164.310(c)","Workstation security","Required",["CC-ASM-001","CC-IAM-003"]],
  ["HIPAA-I30","HIPAA-S13","§164.310(d)(2)(i)","Disposal","Required",["CC-DAT-001","CC-ASM-001"]],
  ["HIPAA-I31","HIPAA-S13","§164.310(d)(2)(ii)","Media re-use","Required",["CC-DAT-001","CC-ASM-001"]],
  ["HIPAA-I32","HIPAA-S13","§164.310(d)(2)(iii)","Accountability","Addressable",["CC-ASM-001"]],
  ["HIPAA-I33","HIPAA-S13","§164.310(d)(2)(iv)","Data backup and storage","Addressable",["CC-OPS-005","CC-ASM-001"]],
  ["HIPAA-I34","HIPAA-S14","§164.312(a)(2)(i)","Unique user identification","Required",["CC-IAM-003"]],
  ["HIPAA-I35","HIPAA-S14","§164.312(a)(2)(ii)","Emergency access procedure","Required",["CC-IAM-003","CC-BCM-001"]],
  ["HIPAA-I36","HIPAA-S14","§164.312(a)(2)(iii)","Automatic logoff","Addressable",["CC-IAM-003"]],
  ["HIPAA-I37","HIPAA-S14","§164.312(a)(2)(iv)","Encryption and decryption","Addressable",["CC-CRY-001"]],
  ["HIPAA-I38","HIPAA-S15","§164.312(b)","Audit controls","Required",["CC-OPS-004","CC-AUD-001"]],
  ["HIPAA-I39","HIPAA-S16","§164.312(c)(2)","Mechanism to authenticate electronic protected health information","Addressable",["CC-CRY-001","CC-OPS-001"]],
  ["HIPAA-I40","HIPAA-S17","§164.312(d)","Person or entity authentication","Required",["CC-IAM-001","CC-IAM-003"]],
  ["HIPAA-I41","HIPAA-S18","§164.312(e)(2)(i)","Integrity controls","Addressable",["CC-CRY-001","CC-NET-001"]],
  ["HIPAA-I42","HIPAA-S18","§164.312(e)(2)(ii)","Encryption","Addressable",["CC-CRY-001","CC-NET-001"]],
];
export const hipaaSpecifications:HipaaSpecification[]=specificationRows.map(([id,standardId,ref,title,classification,controlIds])=>({id,standardId,ref,title,classification,controlIds}));

export const hipaaFoundations:HipaaFoundation[]=[
  {id:"HIPAA-F01",ref:"§164.302",area:"Applicability",requirement:"Determine whether each entity is a covered entity, business associate or covered arrangement and identify all ePHI in scope.",appliesWhen:"Every HIPAA Security Rule scoping exercise",controlIds:["CC-GOV-001","CC-ASM-001"]},
  {id:"HIPAA-F02",ref:"§164.306(a)–(c)",area:"General requirements",requirement:"Ensure ePHI confidentiality, integrity and availability; protect against reasonably anticipated threats and impermissible uses or disclosures; and ensure workforce compliance.",appliesWhen:"Covered entities and business associates",controlIds:["CC-GOV-001","CC-RSK-001","CC-HRS-002"]},
  {id:"HIPAA-F03",ref:"§164.306(b)",area:"Flexibility of approach",requirement:"Select reasonable and appropriate safeguards using entity size, capabilities, infrastructure, cost, and ePHI risk probability and criticality.",appliesWhen:"Selecting or reviewing security measures",controlIds:["CC-RSK-001","CC-RSK-002"]},
  {id:"HIPAA-F04",ref:"§164.306(d)",area:"Addressable decisions",requirement:"For every Addressable specification, implement it when reasonable and appropriate or document why it is not and implement an equivalent alternative when reasonable and appropriate.",appliesWhen:"Every Addressable implementation specification",controlIds:["CC-RSK-002","CC-GOV-001"]},
  {id:"HIPAA-F05",ref:"§164.306(e)",area:"Maintenance",requirement:"Review and modify security measures as needed to maintain reasonable and appropriate ePHI protection, updating documentation accordingly.",appliesWhen:"Covered entities and business associates",controlIds:["CC-AUD-001","CC-COR-001"]},
  {id:"HIPAA-F06",ref:"§164.314",area:"Organisational requirements",requirement:"Include required Security Rule terms in business-associate and subcontractor contracts or qualifying government arrangements, and apply group-health-plan conditions where relevant.",appliesWhen:"Applicable business-associate, subcontractor, government or group-health-plan arrangements",controlIds:["CC-TPR-002","CC-PRI-012"]},
  {id:"HIPAA-F07",ref:"§164.316(a)",area:"Policies and procedures",requirement:"Implement reasonable and appropriate policies and procedures for every applicable Security Rule standard and specification.",appliesWhen:"Covered entities and business associates",controlIds:["CC-GOV-001"]},
  {id:"HIPAA-F08",ref:"§164.316(b)",area:"Documentation",requirement:"Maintain required written records for six years from creation or last effective date, keep them available to implementers, and review/update them for operational or environmental changes.",appliesWhen:"Covered entities and business associates",controlIds:["UC-HIP-001","CC-DAT-001","CC-COR-001"]},
];

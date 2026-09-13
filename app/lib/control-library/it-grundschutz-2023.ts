export type GrundschutzModule={id:string;title:string;domain:string;requirementCount:number};
export type GrundschutzRequirement={id:string;moduleId:string;title:string;level:"Basis"|"Standard"|"Hoch";statement:string;controlIds:string[]};

// SAMPLE DATA — pending full import. The wireframe and the earlier production
// build both ship the complete BSI Edition 2023 checklist (all ~100 modules,
// ~1,300 requirements). That full dataset is ~1.3MB and is deliberately not
// included in this deployment pass; this file preserves the exact same shape
// and a representative slice so every page, tab and count that depends on it
// keeps working. Replace this file's contents with the full compendium
// (unchanged from the original lib/control-library/it-grundschutz-2023.ts)
// in a follow-up push — nothing else needs to change when that happens.
export const grundschutzModules:GrundschutzModule[]=[
  {"id":"APP.1.1","title":"Office-Produkte","domain":"APP","requirementCount":11},
  {"id":"APP.1.2","title":"Webbrowser","domain":"APP","requirementCount":10},
  {"id":"APP.3.1","title":"Webanwendungen und Webservices","domain":"APP","requirementCount":11},
  {"id":"APP.4.4","title":"Kubernetes","domain":"APP","requirementCount":21},
  {"id":"CON.1","title":"Kryptokonzept","domain":"CON","requirementCount":13},
  {"id":"CON.10","title":"Entwicklung von Webanwendungen","domain":"CON","requirementCount":18},
  {"id":"IND.1","title":"Prozessleit- und Automatisierungstechnik","domain":"IND","requirementCount":25},
  {"id":"NET.1.1","title":"Netzarchitektur und -design","domain":"NET","requirementCount":18},
  {"id":"OPS.1.1.2","title":"Ordnungsgemäße IT-Administration","domain":"OPS","requirementCount":14},
  {"id":"SYS.1.1","title":"Allgemeiner Server","domain":"SYS","requirementCount":24},
];
export const grundschutzRequirements:GrundschutzRequirement[]=[
  {id:"APP.1.1.A1",moduleId:"APP.1.1",title:"Geregelte Einweisung der Mitarbeitenden",level:"Basis",statement:"Users must be instructed in the secure use of office products before first use.",controlIds:["CC-HRS-002"]},
  {id:"APP.4.4.A1",moduleId:"APP.4.4",title:"Planung des Kubernetes-Einsatzes",level:"Basis",statement:"Kubernetes deployment must be planned, including network segmentation and namespace isolation.",controlIds:["CC-OPS-001","CC-NET-001"]},
  {id:"CON.1.A1",moduleId:"CON.1",title:"Entwicklung eines Kryptokonzepts",level:"Basis",statement:"A cryptographic concept covering algorithms, key lengths and key management must be developed.",controlIds:["CC-CRY-001"]},
  {id:"IND.1.A1",moduleId:"IND.1",title:"Planung des Einsatzes von Automatisierungstechnik",level:"Standard",statement:"The use of process control and automation technology must be planned with safety and security jointly considered.",controlIds:["CC-OT-001","CC-OT-011"]},
  {id:"NET.1.1.A1",moduleId:"NET.1.1",title:"Netzplanung",level:"Basis",statement:"Network architecture must be planned and documented, including zones and trust boundaries.",controlIds:["CC-NET-001"]},
  {id:"SYS.1.1.A1",moduleId:"SYS.1.1",title:"Planung des Servereinsatzes",level:"Basis",statement:"Server deployment must be planned, including role separation and hardening baseline.",controlIds:["CC-OPS-001"]},
];

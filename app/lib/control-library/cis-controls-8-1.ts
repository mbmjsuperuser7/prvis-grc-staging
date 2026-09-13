export type CisControl={id:string;number:number;title:string;description:string;controlIds:string[]};
export type CisSafeguard={id:string;title:string;description:string;controlNumber:number;ig:1|2|3;controlIds:string[]};

// SAMPLE DATA — pending full import. The complete CIS Controls v8.1 dataset
// (18 controls, 153 safeguards, ~77KB) is deliberately not included in this
// deployment pass; this file keeps the exact same shape with a representative
// slice so every page, tab and count that depends on it keeps working.
// Replace this file's contents with the full navigator export (unchanged
// from the original lib/control-library/cis-controls-8-1.ts) in a follow-up
// push — nothing else needs to change when that happens.
export const cisControls:CisControl[]=[
  {"id":"CIS-1","number":1,"title":"Inventory and Control of Enterprise Assets","description":"Actively manage all enterprise assets connected to the infrastructure so unauthorised and unmanaged assets can be found and removed.","controlIds":["CC-ASM-001"]},
  {"id":"CIS-2","number":2,"title":"Inventory and Control of Software Assets","description":"Actively manage all software so only authorised software can execute.","controlIds":["CC-ASM-001","CC-OPS-001"]},
  {"id":"CIS-5","number":5,"title":"Account Management","description":"Use processes and tools to assign and manage authorisation to credentials for user, administrator and service accounts.","controlIds":["CC-IAM-002","CC-IAM-003"]},
  {"id":"CIS-6","number":6,"title":"Access Control Management","description":"Use processes and tools to create, assign, manage and revoke access credentials and privileges.","controlIds":["CC-IAM-002","CC-IAM-004"]},
  {"id":"CIS-8","number":8,"title":"Audit Log Management","description":"Collect, alert, review and retain audit logs that could help detect, understand or recover from an attack.","controlIds":["CC-OPS-004"]},
  {"id":"CIS-18","number":18,"title":"Penetration Testing","description":"Test the effectiveness of the security programme by simulating an attacker's actions and objectives.","controlIds":["CC-AUD-001","CC-OPS-002"]},
];
export const cisSafeguards:CisSafeguard[]=[
  {id:"1.1",title:"Establish and Maintain Detailed Enterprise Asset Inventory",description:"Establish and maintain an accurate, detailed and up-to-date inventory of all enterprise assets.",controlNumber:1,ig:1,controlIds:["CC-ASM-001"]},
  {id:"2.1",title:"Establish and Maintain a Software Inventory",description:"Establish and maintain a detailed inventory of all licensed software installed on enterprise assets.",controlNumber:2,ig:1,controlIds:["CC-ASM-001"]},
  {id:"5.2",title:"Use Unique Passwords",description:"Use unique passwords for all enterprise assets, or use MFA against theft and reuse of compromised credentials.",controlNumber:5,ig:1,controlIds:["CC-IAM-001"]},
  {id:"6.1",title:"Establish an Access Granting Process",description:"Establish and follow a documented process for granting access to enterprise assets upon new hire, rights grant or role change.",controlNumber:6,ig:1,controlIds:["CC-IAM-003"]},
  {id:"6.2",title:"Establish an Access Revoking Process",description:"Establish and follow a process for revoking access to enterprise assets through disablement immediately upon termination or role change.",controlNumber:6,ig:1,controlIds:["CC-IAM-002"]},
  {id:"8.2",title:"Collect Audit Logs",description:"Collect audit logs where appropriate log settings have been established.",controlNumber:8,ig:1,controlIds:["CC-OPS-004"]},
  {id:"18.4",title:"Validate Security Measures",description:"Validate security measures after each penetration test; modify rulesets and capabilities to detect the techniques used during testing.",controlNumber:18,ig:3,controlIds:["CC-AUD-001","CC-OPS-002"]},
];
export const cisControlsSource="https://www.cisecurity.org/controls/v8-1";
export const cisNavigatorSource="https://www.cisecurity.org/controls/cis-controls-navigator";

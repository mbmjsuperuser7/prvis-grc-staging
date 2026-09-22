'use strict';
const {digest,sourceKey}=require('./sources.cjs');
const version='action-target-result-v1';
// Ordered, explainable task identities; scope/evidence never define equivalence.
const rules=[
 ['deploy-malware','Technical','Deploy','Endpoint malware protection','Malicious software is detected and blocked',/\b(deploy|install|maintain|enable)\b.*(edr|anti.?malware|antivirus|av\b|malware coverage)/i],
 ['respond-malware','Process','Remediate','Detected malware','Detected malware is contained and removed',/(investigate|quarantine|remove|remediate).*(malware|malicious software)/i],
 ['mfa','Technical','Enforce','Multifactor authentication','Authentication requires additional verified factors',/(implement|enable|enforce|configure|require).*(multifactor|multi.factor|\bmfa\b)/i],
 ['screen-lock','Technical','Lock','Unattended sessions','Unattended sessions require reauthentication',/(lock|screenlock).*(screen|session)|screen.*lock/i],
 ['access-grant','Process','Authorize','System access rights','Granted permissions match approved access',/(approv|authoriz).*(grant access|entitlement|access request)|approve and grant access/i],
 ['access-review','Process','Review','Access rights','Unnecessary permissions are identified and removed',/(review|recertify).*(access|permission|entitlement)/i],
 ['access-remove','Process','Revoke','Departing or expired identities','Expired access and sessions are revoked',/(remove|disable|revoke).*(access|identit).*(leave|leaves|ends|expir|terminat)/i],
 ['access-change','Process','Update','Role-change access','Obsolete permissions are removed following role changes',/(update|remove).*(access|entitlement).*(role|changes)/i],
 ['encryption-rest','Technical','Encrypt','Stored information','Stored protected information is encrypted',/encrypt.*at rest|protect stored.*cryptograph/i],
 ['encryption-transit','Technical','Encrypt','Information in transit','Protected information uses encrypted transport',/encrypt.*(transit|transport)/i],
 ['keys','Process','Manage','Cryptographic keys','Keys are controlled throughout their lifecycle',/(manage|control).*cryptographic key/i],
 ['backup','Technical','Back up','Data and configuration','Protected recovery copies are available',/^back up|operate protected backups/i],
 ['restore-test','Process','Test restoration','Backup copies','Recovered data is usable and intact',/restore sample backups|validate backup restoration/i],
 ['patch','Technical','Install','Security updates','Approved updates are installed on affected systems',/(install|deploy).*patch/i],
 ['vulnerability-scan','Technical','Scan','System vulnerabilities','Vulnerabilities in managed assets are identified',/^scan.*(vulnerabilit|attack surface)/i],
 ['baseline','Administrative','Define','Security configuration baseline','Approved platform security settings are documented',/(approve standard security settings|maintain approved hardening baselines)/i],
 ['training','Process','Train','Personnel security competence','Personnel can fulfil their assigned security duties',/deliver.*(training|awareness)|train staff/i],
 ['supplier-assess','Process','Assess','Supplier protection capabilities','Supplier risks are evaluated before reliance',/assess.*(supplier.*risk|providers before)|check a processor.*before appoint/i],
 ['consent-withdraw','Process','Withdraw','Personal-data consent','A person can withdraw consent effectively',/(withdrawal of consent|withdraw consent)/i],
 ['privacy-correct','Process','Correct','Personal data','Inaccurate personal records are corrected',/^correct.*(personal data|personal records)/i],
 ['retention-rules','Administrative','Define','Personal-data retention','Retention periods and holds are specified',/set.*(retention periods|personal.data retention)/i],
 ['confidentiality','Administrative','Obtain commitment','Personnel confidentiality','Applicable personnel are bound to confidentiality',/obtain confidentiality commitments|bind staff.*confidentiality/i],
 ['segregate-duties','Administrative','Separate','Conflicting duties','Conflicting powers are separated or supervised',/separate conflicting.*duties|resolve incompatible duties/i],
 ['inventory','Administrative','Inventory','Information assets','Assets and owners are recorded',/list company information and assets|maintain.*information.asset inventory/i],
 ['sanitise','Technical','Sanitise','Retired information-bearing equipment','Stored information cannot be recovered after disposal',/saniti[sz]e.*(equipment|assets)/i],
 ['logs','Technical','Collect','Security telemetry','Security-relevant events are recorded',/collect.*(security logs|security.relevant telemetry)/i],
 ['detections','Technical','Configure','Security detection','Abnormal activity triggers detection',/configure detection/i],
 ['triage','Process','Investigate','Monitoring alerts','Alerts have a recorded disposition and escalation',/investigate monitoring alerts|triage anomalies/i],
 ['risk-method','Administrative','Define','Risk assessment criteria','Risks are assessed consistently',/define.*risk assessment (criteria|method)/i],
 ['incident-plan','Administrative','Establish','Incident response capability','Response responsibilities and procedures are executable',/establish.*incident response capability|maintain.*incident response plan/i]
];
const normalise=s=>String(s||'').toLowerCase().replace(/multi.factor authentication|multifactor authentication/g,'mfa').replace(/antivirus|anti-virus/g,'av').replace(/\binstall\b/g,'deploy').replace(/\bworkstations?\b|\blaptops?\b|\bdesktops?\b/g,'endpoint').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
function profile(source){const title=source.task||'',matches=rules.filter(r=>r[5].test(title));const compound=matches.length>1||/\+|;|\b(?:and|then)\s+(?:install|deploy|enable|configure|review|encrypt)\b/i.test(title);const broad=/\b(reasonable|appropriate|adequate)\b.*\bsecurity\b|^maintain.*endpoint security|^apply.*security safeguards/i.test(title);const r=matches.length===1?matches[0]:null;
 return {type:r?.[1]||source.type||'',action:r?.[2]||'',target:r?.[3]||'',result:r?.[4]||'',identity:r?.[0]||'',needsDecomposition:compound||broad,normalised:normalise(title),reason:r?'Rule '+r[0]+': equivalent action, target and expected result. Scope and evidence retained as implementation parameters.':'No complete structured identity could be established; admin assessment required.'};}
function identify(s){const eligible=new Set(s.tasks.filter(t=>!t.deleted&&!t.superseded&&t.sources.length===1).map(t=>sourceKey(t.sources[0]))),buckets=new Map(),decomposition=[];for(const source of s.sourceCatalogue){if(source.deleted||!eligible.has(source.key))continue;const p=profile(source);if(p.needsDecomposition){decomposition.push({task:source.task,type:p.type||'Task',action:p.action,target:p.target,result:p.result,acceptance:source.acceptance,evidence:source.evidence,applicability:source.applicability,trigger:source.trigger,sources:[{framework:source.framework,taskId:source.taskId}],matchKey:digest([source.key]),matchReason:'Broad or compound task: identify atomic actions before proposing commonality.',engineVersion:version,origin:'Automatic',needsDecomposition:true});continue;}const key=p.identity?'rule:'+p.identity:'statement:'+p.normalised;if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push({source,p});}
 return decomposition.concat([...buckets].flatMap(([key,items])=>{if(items.length<2||new Set(items.map(x=>x.source.framework)).size<2)return[];const p=items[0].p,links=items.map(x=>({framework:x.source.framework,taskId:x.source.taskId})).sort((a,b)=>sourceKey(a).localeCompare(sourceKey(b)));return [{task:items[0].source.task,type:p.type,action:p.action,target:p.target,result:p.result,acceptance:items[0].source.acceptance,evidence:items[0].source.evidence,applicability:'Assess applicable populations separately for each framework.',trigger:'Retain source-specific frequencies.',sources:links,matchKey:digest(links.map(sourceKey)),matchReason:p.identity?p.reason+(new Set(items.map(x=>x.source.type)).size>1?' Source type labels differ; verify the proposed classification.':''):'Identical normalised statements. Action, target and expected result require admin confirmation.',engineVersion:version,origin:'Automatic',needsDecomposition:false}];}));}
module.exports={version,profile,identify,normalise};

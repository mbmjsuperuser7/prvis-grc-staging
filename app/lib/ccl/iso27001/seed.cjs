'use strict';
// Preserve approved source identities, original fields and mapping qualifications.
module.exports = function normalize(source) {
 const refs=[...new Set([...source.tasks.filter(t=>!t.control).map(t=>t.l2),...source.controlMappings.map(m=>m[1])])];
 const soa={soaDecision:'Not assessed',soaReason:'',soaBasis:'',soaImplementation:'Not assessed',soaOwner:'',soaReview:'',soaEvidence:'',soaNotes:'',clauseMappings:'',coverageNotes:''};
 const requirements=[...source.coverage.map(c=>({id:c[0],label:c[1],role:'',category:source.tasks.find(t=>t.control===c[0])?.group||'Organizational',group:c[0].split('.').slice(0,2).join('.'),family:'Annex A',source:'https://www.iso.org/standard/27001',...soa,coverageNotes:c.slice(2).join(' · '),clauseMappings:source.controlMappings.filter(m=>m[0]===c[0]).map(m=>`${m[1]} · ${m[2]} · ${m[3]} · ${m[4]}`).join('\n')})),...refs.map(id=>({id,label:source.tasks.find(t=>!t.control&&t.l2===id)?.l2Title||source.controlMappings.find(m=>m[1]===id)?.[2]||id,role:'',category:'Management system',family:'Management system',group:id.split('.')[0],source:'https://www.iso.org/standard/27001',...soa,clauseMappings:source.controlMappings.filter(m=>m[1]===id).map(m=>`${m[0]} · ${m[3]} · ${m[4]}`).join('\n')}))];
 const tasks=source.tasks.map(t=>({...t,number:t.id,primary:t.control||t.l2,category:t.control?t.group:'Management system',role:t.responsibility,evidence:t.evidenceSource,trigger:'',typeI:'',typeII:'',supporting:[],primaryRationale:t.relationship}));
 return {metadata:source.metadata,tasks,requirements};
};

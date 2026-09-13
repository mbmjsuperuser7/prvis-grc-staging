import {isoAnnexAControls} from "./iso-annex-a";
import {gdprArticles,gdprOfficialSource} from "./gdpr";
import {nis2Articles,nis2OfficialSource} from "./nis2";
import {nistCsfSubcategories,nistCsfSource} from "./nist-csf-2";
import {cisControls,cisSafeguards,cisControlsSource} from "./cis-controls-8-1";
import {soc2Criteria} from "./soc2";
import {hipaaStandards,hipaaSpecifications,hipaaEcfrSource} from "./hipaa";

export type SourceRecord={id:string;title:string;area:string;kind:string;status:string};
export type SourceFamily={key:string;name:string;version:string;source:string;rights:string;records:SourceRecord[]};
const isoSource="https://www.iso.org/standard/27001";
const socSource="https://www.aicpa-cima.com/resources/download/2017-trust-services-criteria-with-revised-points-of-focus-2022";

// The source records are reference indices, NOT PRVIS common controls or approved mappings.
// In particular, controlIds carried by earlier imports are intentionally not published here:
// they have not passed a per-requirement mapping review.
export const sourceFamilies:SourceFamily[]=[
  {key:"iso",name:"ISO/IEC 27001",version:"2022 · Annex A",source:isoSource,rights:"Reference index; obtain the licensed standard for normative text",records:isoAnnexAControls.map(x=>({id:x.id,title:x.title,area:x.theme,kind:"Annex A reference",status:"Index imported · text not licensed"}))},
  {key:"gdpr",name:"EU GDPR",version:"Regulation (EU) 2016/679",source:gdprOfficialSource,rights:"Public EU legislation",records:gdprArticles.map(x=>({id:x.id,title:x.title,area:x.chapter,kind:"Article",status:x.applicability==="Institutional"?"Institutional · not a customer task":"Applicability to assess"}))},
  {key:"nis2",name:"EU NIS2",version:"Directive (EU) 2022/2555",source:nis2OfficialSource,rights:"Public EU legislation; national transposition requires review",records:nis2Articles.map(x=>({id:x.id,title:x.title,area:x.chapter,kind:"Article",status:x.applicability==="Authority"||x.applicability==="Legislative"?"Public-authority / legislative":"Applicability to assess"}))},
  {key:"nist",name:"NIST CSF",version:"2.0",source:nistCsfSource,rights:"Public NIST reference",records:nistCsfSubcategories.map(x=>({id:x.id,title:x.outcome,area:`${x.function} · ${x.category}`,kind:"Subcategory",status:"Mapping review pending"}))},
  {key:"cis",name:"CIS Controls",version:"8.1",source:cisControlsSource,rights:"Reference titles only; consult CIS terms for full content",records:[...cisControls.map(x=>({id:x.id,title:x.title,area:"Control",kind:"Control",status:"Mapping review pending"})),...cisSafeguards.map(x=>({id:x.id,title:x.title,area:`Control ${x.controlNumber} · IG${x.ig}`,kind:"Safeguard",status:"Mapping review pending"}))]},
  {key:"soc2",name:"SOC 2",version:"2017 TSC · 2022 revision",source:socSource,rights:"PRVIS paraphrase index; official AICPA text is licensed",records:soc2Criteria.map(x=>({id:x.id,title:x.outcome,area:x.category,kind:"Criterion",status:"Paraphrase · validate against licensed criteria"}))},
  {key:"hipaa",name:"HIPAA Security Rule",version:"Current rule index",source:hipaaEcfrSource,rights:"Public US regulation; applicability requires legal review",records:[...hipaaStandards.map(x=>({id:x.id,title:x.title,area:x.safeguard,kind:"Standard",status:"Applicability to assess"})),...hipaaSpecifications.map(x=>({id:x.id,title:x.title,area:x.ref,kind:"Implementation specification",status:x.classification}))]},
];

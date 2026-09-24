"use client";
import {useMemo,useState} from "react";
import Link from "next/link";
import {ArrowUpRight,Search,SlidersHorizontal} from "lucide-react";
import type {SourceFamily,SourceRecord} from "@/lib/control-library/source-catalog";
import "./styles.css";
const {accountMenu,accountCss}=require("@/lib/admin/shell.cjs");

export default function Catalog({families}:{families:SourceFamily[]}){
 const [familyKey,setFamilyKey]=useState(families[0].key);
 const [query,setQuery]=useState("");
 const [kind,setKind]=useState("All types");
 const [selectedId,setSelectedId]=useState(families[0].records[0]?.id??"");
 const [page,setPage]=useState(0);
 const family=families.find(x=>x.key===familyKey)??families[0];
 const kinds=["All types",...new Set(family.records.map(x=>x.kind))];
 const filtered=useMemo(()=>family.records.filter(x=>(kind==="All types"||x.kind===kind)&&`${x.id} ${x.title} ${x.area}`.toLowerCase().includes(query.toLowerCase())),[family,kind,query]);
 const visible=filtered.slice(page*25,(page+1)*25);
 const selected:SourceRecord|undefined=family.records.find(x=>x.id===selectedId)??visible[0];
 function switchFamily(key:string){const next=families.find(x=>x.key===key)!;setFamilyKey(key);setSelectedId(next.records[0]?.id??"");setQuery("");setKind("All types");setPage(0)}
 return <div className="ccf-shell"><style>{accountCss}</style>
  <aside className="ccf-side"><Link href="/" className="ccf-logo"><span className="ccf-logo-icon">⬡</span> PRVIS</Link><div className="ccf-tenant">Acme Cloud <small>Customer workspace · preview</small></div><div className="ccf-side-label">WORKSPACE</div><Link href="/" className="ccf-nav">Home</Link><Link href="/programme" className="ccf-nav">Programmes</Link><Link href="/control-library" className="ccf-nav">Controls & checks</Link><Link href="/risk-workspace" className="ccf-nav">Risk management</Link><div className="ccf-side-label">PRVIS ADMIN</div><a href="/admin" className="ccf-nav">Admin home</a><div className="ccf-nav active">Source catalogue</div><a href="/admin/risk-management" className="ccf-nav">Risk Management</a><Link href="/admin/product-plan" className="ccf-nav">Product plan</Link><div className="ccf-account-footer" dangerouslySetInnerHTML={{__html:accountMenu}} /></aside>
  <main className="ccf-main"><header className="ccf-top"><span>GRC / PRVIS Admin / Source catalogue</span><span className="ccf-top-right">Record set v1 · 13 Sep 2026</span></header><div className="ccf-content"><p className="ccf-eyebrow">COMMON CONTROL FOUNDATION</p><h1>Framework source catalogue</h1><p className="ccf-intro">Browse source references before deciding applicability, writing PRVIS controls or approving cross-framework mappings.</p>
  <div className="ccf-note"><strong>Three different things.</strong> {families.reduce((sum,x)=>sum+x.records.length,0).toLocaleString()} source references across {families.length} indexed frameworks ≠ PRVIS control outcomes ≠ completed customer tasks. Mapping suggestions from the older wireframe are not approved here.</div>
  <div className="ccf-note"><strong>Reviewed task catalogues:</strong> <a href="/admin/ccl/iso-27001">ISO27001</a> · <a href="/admin/ccl/gdpr">GDPR</a>. Each includes its current Excel workbook.</div>
  <div className="ccf-families" role="tablist" aria-label="Frameworks">{families.map(x=><button role="tab" aria-selected={familyKey===x.key} onClick={()=>switchFamily(x.key)} className={familyKey===x.key?"chosen":""} key={x.key}><span>{x.name}</span><b>{x.records.length}</b></button>)}</div>
  <section className="ccf-register"><div className="ccf-register-title"><div><h2>{family.name}</h2><p>{family.version} · {family.records.length} indexed references</p></div><span className="ccf-version">Source index</span></div><div className="ccf-filters"><label className="ccf-search"><Search size={16}/><input placeholder="Search ID, title or area" value={query} onChange={e=>{setQuery(e.target.value);setPage(0)}} /></label><label className="ccf-select"><SlidersHorizontal size={15}/><select value={kind} onChange={e=>{setKind(e.target.value);setPage(0)}}>{kinds.map(x=><option key={x}>{x}</option>)}</select></label><span className="ccf-count">{filtered.length} records</span></div><div className="ccf-table-wrap"><table><thead><tr><th>Reference</th><th>Title or outcome</th><th>Knowledge area</th><th>Record type</th></tr></thead><tbody>{visible.map(record=><tr className={selected?.id===record.id?"selected":""} onClick={()=>setSelectedId(record.id)} key={record.id} tabIndex={0} onKeyDown={e=>{if(e.key==="Enter")setSelectedId(record.id)}}><td className="ccf-id">{record.id}</td><td>{record.title}</td><td>{record.area}</td><td>{record.kind}</td></tr>)}</tbody></table>{!visible.length&&<div className="ccf-empty">No matching references. Try another search or type.</div>}</div><div className="ccf-pagination"><span>{filtered.length?`${page*25+1}–${Math.min((page+1)*25,filtered.length)} of ${filtered.length}`:"0 records"}</span><div><button disabled={!page} onClick={()=>setPage(page-1)}>Previous</button><button disabled={(page+1)*25>=filtered.length} onClick={()=>setPage(page+1)}>Next</button></div></div></section>
  <p className="ccf-footnote">This PRVIS-admin preview is not yet connected to tenant grants or an approved mapping register. Do not use these counts as compliance progress.</p></div></main>
  <aside className="ccf-detail"><div className="ccf-detail-top">SOURCE REFERENCE <span>{family.version}</span></div>{selected?<><h2>{selected.title}</h2><p className="ccf-detail-id">{selected.id} · {family.name}</p><div className="ccf-detail-section"><label>Classification</label><div>{selected.kind}</div><div>{selected.area}</div></div><div className="ccf-detail-section"><label>Review state</label><p>{selected.status}</p></div><div className="ccf-detail-section"><label>Source and rights</label><p>{family.rights}</p><a href={family.source} target="_blank" rel="noopener noreferrer">Open authoritative source <ArrowUpRight size={15}/></a></div><div className="ccf-detail-section"><label>Next work</label><p>Confirm scope and wording, then draft a control outcome and review any proposed mappings. A reference alone does not prove implementation.</p></div></>:<p>Select a source reference.</p>}</aside>
 </div>
}



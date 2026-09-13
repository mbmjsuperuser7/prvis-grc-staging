"use client";

import {useEffect,useMemo,useRef,useState} from "react";
import {ChevronDown,Plus,Search,SlidersHorizontal,X} from "lucide-react";
import {Checkbox} from "@/components/ui/checkbox";
import {Popover,PopoverContent,PopoverTrigger} from "@/components/ui/popover";

export type ListSegment<T>={key:string;label:string;match:(row:T)=>boolean};
export type ListFacet<T>={key:string;label:string;pinned?:boolean;values:(row:T)=>string[]};
export type ListColumn<T>={key:string;label:string;className?:string;preset?:"compact"|"comfortable"|"detailed";render:(row:T)=>React.ReactNode;sortValue?:(row:T)=>string|number};

type Props<T extends {id:string}>={
  rows:T[];segments:ListSegment<T>[];facets:ListFacet<T>[];columns:ListColumn<T>[];
  selectedId:string;onSelect:(row:T)=>void;searchText:(row:T)=>string;defaultSegment?:string;
  noun?:string;searchPlaceholder?:string;
};

export function EntityListView<T extends {id:string}>({rows,segments,facets,columns,selectedId,onSelect,searchText,defaultSegment="all",noun="controls",searchPlaceholder="Search controls"}:Props<T>){
  const [segment,setSegment]=useState(defaultSegment);
  const [query,setQuery]=useState("");
  const [selected,setSelected]=useState<Record<string,string[]>>({});
  const [optional,setOptional]=useState<string[]>([]);
  const [hiddenColumns,setHiddenColumns]=useState<string[]>(()=>columns.filter(column=>column.preset==="detailed").map(column=>column.key));
  const [viewPreset,setViewPreset]=useState<"compact"|"comfortable"|"detailed"|null>("comfortable");
  const [sort,setSort]=useState<{key:string;direction:1|-1}>({key:columns[0].key,direction:1});
  const hydrated=useRef(false);

  useEffect(()=>{
    const params=new URLSearchParams(window.location.search);
    const nextSegment=params.get("view");
    const nextQuery=params.get("q");
    const nextSelected:Record<string,string[]>={};
    facets.forEach(facet=>{const value=params.get(`f_${facet.key}`);if(value)nextSelected[facet.key]=value.split("|").filter(Boolean)});
    queueMicrotask(()=>{
      if(nextSegment&&segments.some(item=>item.key===nextSegment))setSegment(nextSegment);
      if(nextQuery)setQuery(nextQuery);
      setSelected(nextSelected);
      setOptional(facets.filter(facet=>!facet.pinned&&nextSelected[facet.key]?.length).map(facet=>facet.key));
      hydrated.current=true;
    });
  },[facets,segments]);

  useEffect(()=>{
    if(!hydrated.current)return;
    const params=new URLSearchParams();
    if(segment!==defaultSegment)params.set("view",segment);
    if(query.trim())params.set("q",query.trim());
    Object.entries(selected).forEach(([key,values])=>{if(values.length)params.set(`f_${key}`,values.join("|"))});
    const next=`${window.location.pathname}${params.size?`?${params}`:""}`;
    window.history.replaceState(null,"",next);
  },[segment,query,selected,defaultSegment]);

  const activeSegment=segments.find(item=>item.key===segment)??segments[0];
  const visible=useMemo(()=>{
    const term=query.trim().toLowerCase();
    const filtered=rows.filter(row=>activeSegment.match(row)&&(!term||searchText(row).toLowerCase().includes(term))&&facets.every(facet=>{
      const wanted=selected[facet.key]??[];
      return wanted.length===0||facet.values(row).some(value=>wanted.includes(value));
    }));
    const column=columns.find(item=>item.key===sort.key);
    if(!column?.sortValue)return filtered;
    return [...filtered].sort((a,b)=>String(column.sortValue!(a)).localeCompare(String(column.sortValue!(b)),undefined,{numeric:true})*sort.direction);
  },[rows,activeSegment,query,searchText,facets,selected,columns,sort]);

  const shownFacets=facets.filter(facet=>facet.pinned||optional.includes(facet.key));
  const availableFacets=facets.filter(facet=>!facet.pinned&&!optional.includes(facet.key));
  const activeCount=Object.values(selected).reduce((sum,values)=>sum+values.length,0);
  const gridTemplate=columns.filter(column=>!hiddenColumns.includes(column.key)).map(column=>column.className||"minmax(96px,1fr)").join(" ");
  const toggleValue=(key:string,value:string)=>setSelected(current=>{
    const values=current[key]??[];
    return {...current,[key]:values.includes(value)?values.filter(item=>item!==value):[...values,value]};
  });
  const reset=()=>{setSegment(defaultSegment);setQuery("");setSelected({});setOptional([])};

  const applyPreset=(preset:"compact"|"comfortable"|"detailed")=>{
    const rank={compact:0,comfortable:1,detailed:2};
    setHiddenColumns(columns.filter(column=>rank[column.preset??"comfortable"]>rank[preset]).map(column=>column.key));
    setViewPreset(preset);
  };

  return <div className={`entity-list ${viewPreset==="detailed"?"comfortable":"compact"}`}>
    <div className="entity-segments" role="tablist" aria-label="Control views">
      {segments.map(item=><button type="button" role="tab" aria-selected={segment===item.key} className={segment===item.key?"active":""} onClick={()=>setSegment(item.key)} key={item.key}><span>{item.label}</span><em>{rows.filter(item.match).length}</em></button>)}
    </div>
    <div className="entity-toolbar">
      <label className="entity-search"><Search size={14}/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder={searchPlaceholder} aria-label={searchPlaceholder}/>{query&&<button type="button" onClick={()=>setQuery("")} aria-label="Clear search"><X size={12}/></button>}</label>
      <div className="entity-facets">
        {shownFacets.map(facet=><FacetButton facet={facet} rows={rows} values={selected[facet.key]??[]} toggle={value=>toggleValue(facet.key,value)} clear={()=>setSelected(current=>({...current,[facet.key]:[]}))} onRemove={!facet.pinned?()=>{setOptional(current=>current.filter(key=>key!==facet.key));setSelected(current=>({...current,[facet.key]:[]}))}:undefined} key={facet.key}/>)}
        {availableFacets.length>0&&<Popover><PopoverTrigger asChild><button type="button" className="entity-add-filter"><Plus size={13}/> Add filter</button></PopoverTrigger><PopoverContent align="start" className="entity-popover entity-add-menu"><small>More filters</small>{availableFacets.map(facet=><button type="button" onClick={()=>setOptional(current=>[...current,facet.key])} key={facet.key}><Plus size={12}/>{facet.label}</button>)}</PopoverContent></Popover>}
        <button type="button" className="entity-reset" onClick={reset} disabled={!activeCount&&!query&&segment===defaultSegment}>Reset</button>
      </div>
      <Popover><PopoverTrigger asChild><button type="button" className="entity-view-button" aria-label="Table display settings" title="Table display settings"><SlidersHorizontal size={15}/></button></PopoverTrigger><PopoverContent align="end" className="entity-popover entity-view-menu"><small>Column presets</small><div className="entity-density entity-presets"><button className={viewPreset==="compact"?"active":""} onClick={()=>applyPreset("compact")}>Compact</button><button className={viewPreset==="comfortable"?"active":""} onClick={()=>applyPreset("comfortable")}>Comfortable</button><button className={viewPreset==="detailed"?"active":""} onClick={()=>applyPreset("detailed")}>Detailed</button></div><small>Display columns</small>{columns.map(column=><label key={column.key}><Checkbox checked={!hiddenColumns.includes(column.key)} onCheckedChange={()=>{setViewPreset(null);setHiddenColumns(current=>current.includes(column.key)?current.filter(key=>key!==column.key):[...current,column.key])}}/><span>{column.label}</span></label>)}</PopoverContent></Popover>
    </div>
    <div className="entity-table-scroll">
      <div className="entity-table" style={{minWidth:Math.max(820,columns.filter(column=>!hiddenColumns.includes(column.key)).length*112)}}>
        <div className="entity-head" style={{gridTemplateColumns:gridTemplate}}>{columns.filter(column=>!hiddenColumns.includes(column.key)).map(column=><button type="button" onClick={()=>column.sortValue&&setSort(current=>current.key===column.key?{key:column.key,direction:current.direction===1?-1:1}:{key:column.key,direction:1})} className={column.sortValue?"sortable":""} key={column.key}>{column.label}{sort.key===column.key&&column.sortValue?<span>{sort.direction===1?"↑":"↓"}</span>:null}</button>)}</div>
        <div>{visible.map(row=><div className={`entity-row ${selectedId===row.id?"selected":""}`} style={{gridTemplateColumns:gridTemplate}} role="button" tabIndex={0} onClick={()=>onSelect(row)} onKeyDown={event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();onSelect(row)}}} key={row.id}>{columns.filter(column=>!hiddenColumns.includes(column.key)).map(column=><div key={column.key}>{column.render(row)}</div>)}</div>)}{visible.length===0&&<div className="entity-empty"><Search size={16}/><span>No {noun} match this view.</span><button type="button" onClick={reset}>Reset view</button></div>}</div>
      </div>
    </div>
    <div className="entity-result-count">Showing {visible.length} of {rows.length} {noun}</div>
  </div>;
}

function FacetButton<T>({facet,rows,values,toggle,clear,onRemove}:{facet:ListFacet<T>;rows:T[];values:string[];toggle:(value:string)=>void;clear:()=>void;onRemove?:()=>void}){
  const options=[...new Set(rows.flatMap(facet.values))].sort();
  return <Popover><PopoverTrigger asChild><button type="button" className={`entity-facet ${values.length?"active":""}`}><span>{facet.label}</span>{values.length>0&&<em>{values.length}</em>}<ChevronDown size={12}/></button></PopoverTrigger><PopoverContent align="start" className="entity-popover entity-facet-menu"><header><strong>{facet.label}</strong>{values.length>0&&<button type="button" onClick={clear}>Clear</button>}</header><div>{options.map(option=>{const count=rows.filter(row=>facet.values(row).includes(option)).length;return <label key={option}><Checkbox checked={values.includes(option)} onCheckedChange={()=>toggle(option)}/><span>{option}</span><em>{count}</em></label>})}</div>{onRemove&&<footer><button type="button" onClick={onRemove}><X size={11}/> Remove filter</button></footer>}</PopoverContent></Popover>;
}

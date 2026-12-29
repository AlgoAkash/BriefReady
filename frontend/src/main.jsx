import React, {useState, useMemo, useRef} from "react";
import {createRoot} from "react-dom/client";
import {ArrowUpRight, ArrowRight, Check, CheckCircle2, ChevronDown, CircleAlert, Clipboard, FileText, Layers3, ListChecks, Loader2, Plus, RotateCcw, ShieldCheck, Sparkles, X, Download, MessageCircleQuestion, Link2} from "lucide-react";
import {makeBrief, highlightParts, effectiveStatus} from "./brief.js";
import "./style.css";

const samples=[
 {name:"Portfolio site",text:"Build a modern 3-page portfolio site (Home, Work, Contact). It must be mobile-friendly. I will send the logo. Need it ASAP."},
 {name:"Booking app",text:"Develop a booking app. Include login and booking history. Customers must receive a confirmation email. Budget ₹25000. Deliver by 2027-02-15. We will provide product data."},
 {name:"Conflicting request",text:"Build a website. Budget $500. Budget $900. Deliver by 2027-01-12. Deliver by 2027-01-20. Maybe add a payment system. No login needed. Keep it modern."}
];
const labels={CONFIRMED:"Confirmed",UNCLEAR:"Unclear",MISSING:"Missing",REVIEWED:"Reviewer input"};
function Badge({status}){return <span className={"badge "+status.toLowerCase()}>{status==="CONFIRMED"?<Check size={13}/>:status==="UNCLEAR"?<CircleAlert size={13}/>:status==="REVIEWED"?<CheckCircle2 size={13}/>:<span className="tiny-dot"/>}{labels[status]}</span>;}
function App(){
 const [request,setRequest]=useState(""), [review,setReview]=useState(null), [loading,setLoading]=useState(false), [error,setError]=useState(""),[filter,setFilter]=useState("ALL"),[selected,setSelected]=useState(null),[edits,setEdits]=useState({}),[checks,setChecks]=useState({}),[draft,setDraft]=useState(null),[toast,setToast]=useState(""),[view,setView]=useState("review");
 const editor=useRef(null), result=useRef(null), sourcePanel=useRef(null);
 const active=review?.requirements.find(c=>c.id===selected);
 const counts=useMemo(()=>{let n={CONFIRMED:0,UNCLEAR:0,MISSING:0,REVIEWED:0};review?.requirements.forEach(c=>n[effectiveStatus(c,edits[c.id])]++);return n},[review,edits]);
 const shown=review?.requirements.filter(c=>filter==="ALL"||effectiveStatus(c,edits[c.id])===filter)??[];
 const openQuestions=review?.questions.filter(q=>!review.requirements.filter(c=>c.field===q.field&&c.status!=="CONFIRMED").every(c=>edits[c.id]?.confirmed&&edits[c.id].value?.trim()))??[];
 const generated=review?makeBrief(review,edits,checks):"";
 const copy=async(text)=>{try{await navigator.clipboard.writeText(text);setToast("Copied to clipboard.");}catch{setToast("Clipboard unavailable. Select the text and copy manually.");}setTimeout(()=>setToast(""),3000)};
 const clear=()=>{setRequest("");setReview(null);setEdits({});setChecks({});setDraft(null);setSelected(null);setFilter("ALL");setError("");setView("review");editor.current?.focus()};
 async function analyze(e){e.preventDefault();if(!request.trim()){setError("Paste a project request to begin.");return}
  setLoading(true);setError("");
  try{const res=await fetch("/api/review",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({request})});const data=await res.json();if(!res.ok)throw Error(data.error||"Couldn't analyze request.");
   setReview(data);setEdits({});setChecks({});setDraft(null);setFilter("ALL");setSelected(data.requirements.find(c=>c.sourceStart!=null)?.id??null);setView("review");setTimeout(()=>result.current?.scrollIntoView({behavior:"smooth",block:"start"}),60);
  }catch(e){setError(e.message==="Failed to fetch"?"Can't reach the review API. Check the server and try again.":e.message);}finally{setLoading(false)}
 }
 const update=(id,patch)=>{setEdits(prev=>({...prev,[id]:{...prev[id],...patch}}));setDraft(null)};
 const showSource=id=>{setSelected(id);if(window.matchMedia("(max-width:760px)").matches)sourcePanel.current?.scrollIntoView({behavior:"smooth",block:"start"})};
 const saveText=()=>{const url=URL.createObjectURL(new Blob([draft??generated],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="BriefReady-draft.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 const parts=review?highlightParts(review.original,active):[];
 return <div className="app">
   <header className="top"><a className="brand" href="#top"><span className="brand-mark"><Layers3 size={21}/></span>BriefReady<span className="brand-version">/ 01</span></a><span className="header-right"><span className="live-dot"/> Review workspace <span className="top-tag">PRIVATE BY DESIGN</span></span></header>
   <main id="top" className="shell">
    <section className="intro"><div><p className="eyebrow"><span className="live-dot"/> PROJECT INTAKE · WORKSPACE</p><h1>Clarity before<br/><em>commitment.</em></h1><p className="lede">Turn an ambiguous client request into a source-linked, reviewable project brief. Confirm what is stated. Ask what isn't.</p></div><div className="intro-note"><ShieldCheck size={25}/><strong>Evidence first.</strong><span>No invented requirements. No AI API fees. Every inferred detail needs review.</span></div></section>
    <div className="stepbar"><span className="step current"><b>01</b> Paste request</span><ArrowRight size={16}/><span className={"step "+(review?"current":"")}><b>02</b> Review evidence</span><ArrowRight size={16}/><span className={"step "+(view==="brief"?"current":"")}><b>03</b> Export brief</span></div>
    <section className="panel intake"><div className="section-title"><div><span className="kicker">INPUT / 01</span><h2>Original request</h2><p>Paste the client’s own words. Use a synthetic example if you're exploring.</p></div><button className="ghost" onClick={clear}><RotateCcw size={15}/> Clear session</button></div>
     <form onSubmit={analyze}><label className="sr-only" htmlFor="request">Client request</label><textarea ref={editor} id="request" rows="5" maxLength={12000} value={request} onChange={e=>setRequest(e.target.value)} placeholder="e.g. We need a modern website for our company, with a contact page. Can it be ready soon?" />
     <div className="input-footer"><span className="muted">{request.length.toLocaleString()} / 12,000 characters</span><div className="examples"><span>Try:</span>{samples.map(s=><button type="button" className="pill" key={s.name} onClick={()=>{setRequest(s.text);setError("")}}>{s.name}</button>)}</div></div>
     {error&&<p className="error" role="alert">{error}</p>}
     {review&&request!==review.original&&<p className="warning">Request edited. Analyze again to refresh the evidence.</p>}
     <button className="primary" disabled={loading||!request.trim()}>{loading?<Loader2 size={18} className="spin"/>:<Sparkles size={18}/>} {loading?"Analyzing…":"Analyze request"} <ArrowRight size={18}/></button></form>
    </section>
    {review&&<section ref={result} className="review-section">
     <div className="section-title"><div><span className="kicker">REVIEW / 02</span><h2>Make decisions visible.</h2><p>Quotes are linked to the original request. Review unresolved items before committing.</p></div><button className="primary secondary" onClick={()=>setView("brief")}><FileText size={16}/> Open brief <ArrowRight size={17}/></button></div>
     <div className="stats" aria-label="Requirement counts">{["CONFIRMED","UNCLEAR","MISSING","REVIEWED"].map(s=><button key={s} aria-pressed={filter===s} className={"stat "+s.toLowerCase()+(filter===s?" selected":"")} onClick={()=>setFilter(filter===s?"ALL":s)}><Badge status={s}/><strong>{counts[s]}</strong><span>{s==="CONFIRMED"?"Evidence-linked":s==="UNCLEAR"?"Needs clarification":s==="MISSING"?"Not specified":"Manual decisions"}</span></button>)}</div>
     <div className="tabs"><button className={view==="review"?"active":""} onClick={()=>setView("review")}><ListChecks size={16}/> Review requirements</button><button className={view==="brief"?"active":""} onClick={()=>setView("brief")}><FileText size={16}/> Editable brief</button></div>
     {view==="review"?<div className="workspace"><aside ref={sourcePanel} className="panel source-card" aria-label="Original source evidence"><span className="kicker">EVIDENCE VIEWER</span><h3>Original text</h3><p className="muted">Select a requirement to locate its exact words.</p><blockquote>{parts[0]}{parts[1]&&<mark>{parts[1]}</mark>}{parts[2]}</blockquote>{active&&<div className="source-detail"><Badge status={active.status}/><p>{active.reason}</p>{active.quote&&<small>Source characters {active.sourceStart}–{active.sourceEnd}</small>}</div>}<div className="privacy"><ShieldCheck size={17}/> Requests remain in this session. No server database or external AI calls.</div></aside>
      <div className="requirements"><div className="filter"><span>{shown.length} requirement cards</span><label>Filter <select value={filter} onChange={e=>setFilter(e.target.value)}>{["ALL","CONFIRMED","UNCLEAR","MISSING","REVIEWED"].map(s=><option key={s}>{s}</option>)}</select></label></div>
       {shown.map(c=><article className={"panel requirement "+(selected===c.id?"focused":"")} key={c.id}><div className="req-head"><h3>{c.field}</h3><Badge status={effectiveStatus(c,edits[c.id])}/></div><p className="req-value">{c.value}</p><p className="muted small">{c.reason}</p>
       <div className="req-actions">{c.quote&&<button className="link-button" onClick={()=>showSource(c.id)}><Link2 size={15}/> View source</button>}<button className="link-button" onClick={()=>update(c.id,{expanded:!edits[c.id]?.expanded})}><Plus size={15}/> {edits[c.id]?.expanded?"Hide":"Add"} reviewer decision</button></div>
       {edits[c.id]?.expanded&&<div className="review-edit"><label htmlFor={"edit-"+c.id}>Reviewer decision (not original evidence)</label><input id={"edit-"+c.id} value={edits[c.id]?.value??""} onChange={e=>update(c.id,{value:e.target.value,confirmed:false})} placeholder="Enter the clarification you received"/><label className="check-label"><input type="checkbox" checked={!!edits[c.id]?.confirmed} disabled={!edits[c.id]?.value?.trim()} onChange={e=>update(c.id,{confirmed:e.target.checked})}/> I verified this decision with the client</label></div>}
       </article>)}
       {!shown.length&&<div className="panel empty">No requirements match this filter.</div>}
      </div></div>:<div className="panel brief-editor"><div className="section-title"><div><span className="kicker">OUTPUT / 03</span><h3>Draft project brief</h3><p>Editable output. Source-linked evidence remains unchanged. Review and copy after clarification.</p></div><div className="actions"><button className="ghost" onClick={()=>setDraft(null)}><RotateCcw size={16}/> Reset edits</button><button className="ghost" onClick={saveText}><Download size={16}/> .txt</button><button className="primary secondary" onClick={()=>copy(draft??generated)}><Clipboard size={16}/> Copy brief</button></div></div><label className="sr-only" htmlFor="brief">Editable brief output</label><textarea id="brief" value={draft??generated} onChange={e=>setDraft(e.target.value)} rows={22}/></div>}
     <div className="bottom-grid"><div className="panel"><span className="kicker">SCOPE CHECKLIST</span><h3>Only confirmed work</h3><p className="muted">Check off confirmed items as you review them.</p>{review.requirements.filter(c=>(c.status==="CONFIRMED"&&!edits[c.id]?.value)||edits[c.id]?.confirmed).map(c=><label className="check-item" key={c.id}><input type="checkbox" checked={!!checks[c.id]} onChange={e=>{setChecks(prev=>({...prev,[c.id]:e.target.checked}));setDraft(null)}}/><span><strong>{c.field}</strong><br/>{edits[c.id]?.confirmed?edits[c.id].value:c.value}{edits[c.id]?.confirmed&&<small> · Reviewer input</small>}</span></label>)}{!counts.CONFIRMED&&!counts.REVIEWED&&<p className="muted">No confirmed scope yet. Clarify the request first.</p>}</div>
     <div className="panel"><div className="section-title"><div><span className="kicker">CLIENT QUESTIONS</span><h3>Clarify in priority order</h3></div><button className="ghost" onClick={()=>copy(openQuestions.map(q=>`[${q.priority}] ${q.question}`).join("\n"))}><Clipboard size={15}/> Copy</button></div>{openQuestions.map(q=><div className="question" key={q.requirementId}><span className={"priority "+q.priority.toLowerCase()}>{q.priority}</span><div><small>{q.field}</small><p>{q.question}</p></div></div>)}{!openQuestions.length&&<p className="muted">No open questions detected. Review with the client for omissions.</p>}</div></div>
    </section>}
    {!review&&<section className="how"><div><div className="icon confirmed"><CheckCircle2 size={22}/></div><h3>Confirmed</h3><p>Explicit requirements, with exact source wording.</p></div><div><div className="icon unclear"><CircleAlert size={22}/></div><h3>Unclear</h3><p>Vague, conditional or conflicting decisions.</p></div><div><div className="icon missing"><MessageCircleQuestion size={22}/></div><h3>Missing</h3><p>Critical gaps that need a client answer.</p></div></section>}
    <footer><span>BriefReady · TeamOmega · CodeOfDuty Round 2</span><span>Rule-based review · A draft, not a contract</span></footer>
   </main>
   {toast&&<div className="toast" role="status">{toast}<button aria-label="Close notification" onClick={()=>setToast("")}><X size={16}/></button></div>}
 </div>
}
createRoot(document.getElementById("root")).render(<App/>);

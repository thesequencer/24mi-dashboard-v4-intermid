"use client";
import React, { useState, useRef, useCallback, useEffect, createContext, useContext } from "react";

// ─── Theme ────────────────────────────────────────────────────────────────────
const DARK={
  bg:"#181818",panel:"#202020",card:"#282828",cardAlt:"#242424",
  border:"#333333",borderSub:"#2C2C2C",
  txt:"#F5F0F3",txtSub:"#9A8A92",txtMuted:"#4E4448",
  pink:"#F2A8C4",pinkSoft:"#E0C0D0",pinkDeep:"#D4709A",
  lavender:"#C9A8D4",sage:"#A8C4B4",coral:"#C97D66",rose:"#E08898",blue:"#7A9BC4",
  grad:"linear-gradient(135deg,#F2A8C4,#C9A8D4)",
};
const LIGHT={
  bg:"#F8F4F6",panel:"#FFFFFF",card:"#F0EAEE",cardAlt:"#EBE4E8",
  border:"#DDD0D8",borderSub:"#E8E0E4",
  txt:"#1E1418",txtSub:"#5A4850",txtMuted:"#B0A0A8",
  pink:"#C85888",pinkSoft:"#B07090",pinkDeep:"#A04070",
  lavender:"#7050A8",sage:"#3A7050",coral:"#9C5A42",rose:"#A04050",blue:"#3F5F8C",
  grad:"linear-gradient(135deg,#C85888,#7050A8)",
};
const PAT={
  dots:c=>`url("data:image/svg+xml,%3Csvg width='18' height='18' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='2' cy='2' r='1.2' fill='%23${c}' fill-opacity='0.07'/%3E%3C/svg%3E")`,
  cross:c=>`url("data:image/svg+xml,%3Csvg width='22' height='22' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 0v22M0 11h22' stroke='%23${c}' stroke-opacity='0.06' stroke-width='0.6'/%3E%3C/svg%3E")`,
  diag:c=>`url("data:image/svg+xml,%3Csvg width='16' height='16' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 16L16 0' stroke='%23${c}' stroke-opacity='0.07' stroke-width='0.6'/%3E%3C/svg%3E")`,
  diamond:c=>`url("data:image/svg+xml,%3Csvg width='18' height='18' xmlns='http://www.w3.org/2000/svg'%3E%3Crect x='8' y='8' width='2' height='2' fill='%23${c}' fill-opacity='0.08' transform='rotate(45 9 9)'/%3E%3C/svg%3E")`,
};
const PH="F2A8C4";

// ─── Utils ────────────────────────────────────────────────────────────────────
function playPop(f=700){try{const c=new(window.AudioContext||window.webkitAudioContext)();const o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.setValueAtTime(f,c.currentTime);o.frequency.exponentialRampToValueAtTime(f*.55,c.currentTime+.1);g.gain.setValueAtTime(.1,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+.14);o.start();o.stop(c.currentTime+.14);}catch{}}
function burst(x,y,cols){const cv=document.createElement("canvas");cv.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:9999";cv.width=window.innerWidth;cv.height=window.innerHeight;document.body.appendChild(cv);const cx=cv.getContext("2d");const ps=Array.from({length:22},()=>({x,y,vx:(Math.random()-.5)*8,vy:(Math.random()-2.5)*5,r:Math.random()*4+2,color:cols[Math.floor(Math.random()*cols.length)],a:1,g:.18}));let rf;const t=()=>{cx.clearRect(0,0,cv.width,cv.height);let live=false;ps.forEach(p=>{p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;p.a-=.026;if(p.a>0){live=true;cx.globalAlpha=p.a;cx.fillStyle=p.color;cx.beginPath();cx.arc(p.x,p.y,p.r,0,Math.PI*2);cx.fill();}});cx.globalAlpha=1;if(live)rf=requestAnimationFrame(t);else{cancelAnimationFrame(rf);document.body.removeChild(cv);}};rf=requestAnimationFrame(t);}
// Formats a Date using LOCAL calendar components (year/month/day as your
// device sees them), not UTC. toISOString() always converts to UTC first,
// which silently shifts the date near midnight for anyone not on UTC+0 —
// e.g. in British Summer Time (UTC+1), late evening local time is already
// "tomorrow" in UTC. That mismatch was breaking streaks: a day-cell you
// clicked under one calendar date could get logged under a different one.
function fmtLocalDate(d){
  const y=d.getFullYear();
  const m=String(d.getMonth()+1).padStart(2,"0");
  const day=String(d.getDate()).padStart(2,"0");
  return `${y}-${m}-${day}`;
}
function todayStr(){return fmtLocalDate(new Date());}
function weekDates(off=0){return Array.from({length:7},(_,i)=>{const d=new Date();const dow=d.getDay()||7;d.setDate(d.getDate()-dow+1+off*7+i);return fmtLocalDate(d);});}
function weekLabel(off=0){const ds=weekDates(off);const f=s=>new Date(s+"T12:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short"});return`${f(ds[0])} – ${f(ds[6])}`;}
function daysAgo(n){const d=new Date();d.setDate(d.getDate()-n);return fmtLocalDate(d);}
function mixHexColors(hexes){
  // Averages an array of #rrggbb colours into one blended colour.
  // Used by the habit heatmap's "colour mix" toggle so a day where
  // multiple different-coloured habits were completed shows a genuine
  // blend rather than defaulting to a single fixed colour.
  if(!hexes.length)return "#888888";
  if(hexes.length===1)return hexes[0];
  let r=0,g=0,b=0;
  hexes.forEach(hex=>{
    const h=hex.replace("#","");
    r+=parseInt(h.substring(0,2),16);
    g+=parseInt(h.substring(2,4),16);
    b+=parseInt(h.substring(4,6),16);
  });
  const n=hexes.length;
  const toHex=v=>Math.round(v/n).toString(16).padStart(2,"0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}
function dateRange(start,end){const out=[];const d=new Date(start+"T12:00:00");const e=new Date(end+"T12:00:00");while(d<=e){out.push(d.toISOString().split("T")[0]);d.setDate(d.getDate()+1);}return out;}
const DAYS=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
const CATS=["Finance","Health","Career","Education","Personal"];
const CAT_COL={Finance:"sage",Health:"rose",Career:"pink",Education:"lavender",Personal:"coral"};
const ACC=["pink","lavender","sage","coral","rose","blue"];

// ─── Drag helpers ─────────────────────────────────────────────────────────────
function useDragList(items,setItems){
  const di=useRef(null);
  return{
    onDragStart:i=>e=>{di.current=i;e.dataTransfer.effectAllowed="move";},
    onDragOver:i=>e=>{e.preventDefault();if(di.current===null||di.current===i)return;const a=[...items];const[m]=a.splice(di.current,1);a.splice(i,0,m);di.current=i;setItems(a);},
    onDragEnd:()=>{di.current=null;},
  };
}

// ─── Context ──────────────────────────────────────────────────────────────────
const Ctx=createContext(DARK);
function useT(){return useContext(Ctx);}

// ─── Shared primitives ────────────────────────────────────────────────────────
function Pill({children,color,xs}){return <span style={{fontSize:xs?9:10,fontFamily:"'JetBrains Mono',monospace",letterSpacing:".06em",padding:xs?"1px 6px":"2px 8px",borderRadius:20,background:color+"20",color,border:`1px solid ${color}35`,textTransform:"uppercase",whiteSpace:"nowrap",lineHeight:1.6}}>{children}</span>;}
function Bar({val,max,color,grad,h=4}){const T=useT();const pct=max?Math.min(100,Math.round((val/max)*100)):0;return <div style={{height:h,borderRadius:h,background:T.border,overflow:"hidden"}}><div style={{height:"100%",width:`${pct}%`,borderRadius:h,background:grad||color,transition:"width .5s cubic-bezier(.34,1.56,.64,1)"}}/></div>;}
function Card({children,style:s={},pat,patC,accent,glow}){const T=useT();return <div style={{background:T.card,backgroundImage:pat?PAT[pat](patC||PH):"none",border:`1px solid ${T.border}`,borderRadius:14,padding:"16px 18px",...(accent?{borderLeftColor:accent,borderLeftWidth:3}:{}),...(glow?{boxShadow:`0 0 18px ${glow}14`}:{}),...s}}>{children}</div>;}
function Label({children,color,style:s={}}){const T=useT();return <div style={{fontSize:10,fontFamily:"'JetBrains Mono',monospace",letterSpacing:".1em",textTransform:"uppercase",color:color||T.txtMuted,marginBottom:11,fontWeight:600,display:"flex",alignItems:"center",gap:6,...s}}>{children}</div>;}
function Checkbox({checked,onChange,color}){const T=useT();const ref=useRef();const go=()=>{if(!checked){const r=ref.current?.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,[color,T.pink,T.lavender]);playPop();}onChange();};return <button ref={ref} onClick={go} style={{width:19,height:19,borderRadius:5,border:`2px solid ${checked?color:T.border}`,background:checked?color+"28":"transparent",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,padding:0,transition:"all .12s"}}>{checked&&<svg width="10" height="10" viewBox="0 0 10 10"><path d="M1.5 5L4 7.5L8.5 2.5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>}</button>;}
function Inp({value,onChange,onKeyDown,placeholder,style:s={},multi,rows,type,min}){const T=useT();const base={background:T.bg,border:`1px solid ${T.border}`,borderRadius:8,color:T.txt,padding:"7px 11px",fontSize:13,fontFamily:"'Inter',sans-serif",outline:"none",width:"100%",boxSizing:"border-box",lineHeight:1.6,...s};return multi?<textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows||3} style={{...base,resize:"vertical"}}/>:<input type={type||"text"} value={value} onChange={onChange} onKeyDown={onKeyDown} placeholder={placeholder} min={min} style={base}/>;}
function Btn({children,onClick,color,style:s={},sm,full,active,disabled}){const T=useT();return <button onClick={disabled?undefined:onClick} disabled={disabled} style={{background:active||color?((active?color:color)+"18"):"transparent",border:`1px solid ${active||color?(color+"45"):T.border}`,borderRadius:7,color:disabled?T.txtMuted:(color||T.txtSub),padding:sm?"4px 10px":"7px 13px",fontSize:sm?11:12,cursor:disabled?"not-allowed":"pointer",fontFamily:"'Inter',sans-serif",fontWeight:600,transition:"all .12s",display:"flex",alignItems:"center",gap:5,whiteSpace:"nowrap",opacity:disabled?0.45:1,...(full?{width:"100%",justifyContent:"center"}:{}),...s}}>{children}</button>;}
function Modal({open,onClose,title,children,width=440}){const T=useT();if(!open)return null;return <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.75)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:300,padding:16}}><div style={{background:T.panel,border:`1px solid ${T.border}`,borderRadius:16,padding:24,width,maxHeight:"84vh",overflowY:"auto",maxWidth:"100%"}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}><span style={{fontSize:17,fontWeight:700,color:T.txt,fontFamily:"'DM Serif Display',serif"}}>{title}</span><button onClick={onClose} style={{background:"none",border:"none",color:T.txtMuted,cursor:"pointer",fontSize:22,lineHeight:1}}>×</button></div>{children}</div></div>;}

// ─── Inline editable text ─────────────────────────────────────────────────────
function EditableText({value,onChange,placeholder,style:s={},tag="span",multiline,small}){
  const T=useT();const[editing,setEditing]=useState(false);const[draft,setDraft]=useState(value);
  useEffect(()=>setDraft(value),[value]);
  const commit=()=>{onChange(draft);setEditing(false);};
  if(editing){
    if(multiline)return <div style={{position:"relative"}}><textarea value={draft} onChange={e=>setDraft(e.target.value)} autoFocus onBlur={commit} style={{background:T.bg,border:`1px solid ${T.pink}60`,borderRadius:6,color:T.txt,padding:"4px 8px",fontSize:small?11:13,fontFamily:"'Inter',sans-serif",outline:"none",width:"100%",resize:"vertical",lineHeight:1.6,...s}}/></div>;
    return <input value={draft} onChange={e=>setDraft(e.target.value)} autoFocus onBlur={commit} onKeyDown={e=>{if(e.key==="Enter")commit();if(e.key==="Escape"){setDraft(value);setEditing(false);}}} style={{background:T.bg,border:`1px solid ${T.pink}60`,borderRadius:6,color:T.txt,padding:"3px 7px",fontSize:small?11:13,fontFamily:"'Inter',sans-serif",outline:"none",width:"100%",...s}}/>;
  }
  return React.createElement(tag,{onClick:()=>setEditing(true),title:"Click to edit",style:{cursor:"text",color:value?T.txt:T.txtMuted,fontStyle:value?"normal":"italic",borderBottom:`1px dashed ${T.border}`,paddingBottom:1,...s}},value||placeholder||"Click to edit");
}

function BookSearch({onSelect}){const T=useT();const[q,setQ]=useState("");const[res,setRes]=useState([]);const[load,setLoad]=useState(false);const tim=useRef();useEffect(()=>{clearTimeout(tim.current);if(q.trim().length<2){setRes([]);return;}setLoad(true);tim.current=setTimeout(async()=>{try{const r=await fetch(`https://openlibrary.org/search.json?title=${encodeURIComponent(q)}&limit=6&fields=key,title,author_name,cover_i`);const d=await r.json();setRes(d.docs||[]);}catch{setRes([]);}finally{setLoad(false);}},450);},[q]);return <div><div style={{position:"relative"}}><Inp value={q} onChange={e=>setQ(e.target.value)} placeholder="Search by title…"/>{load&&<span style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",fontSize:11,color:"#999"}}>…</span>}</div>{res.length>0&&<div style={{background:"#181818",border:"1px solid #333",borderRadius:8,overflow:"hidden",maxHeight:230,overflowY:"auto",marginTop:4}}>{res.map((b,i)=><button key={b.key} onClick={()=>{onSelect({title:b.title,author:b.author_name?.[0]||"",cover:b.cover_i?`https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg`:null});setQ("");setRes([]);}} style={{width:"100%",display:"flex",alignItems:"center",gap:10,padding:"8px 12px",background:"transparent",border:"none",borderBottom:i<res.length-1?"1px solid #333":"none",cursor:"pointer",textAlign:"left"}}>{b.cover_i?<img src={`https://covers.openlibrary.org/b/id/${b.cover_i}-S.jpg`} alt="" style={{width:26,height:38,objectFit:"cover",borderRadius:3,flexShrink:0}}/>:<div style={{width:26,height:38,background:"#333",borderRadius:3,flexShrink:0}}/>}<div><div style={{fontSize:12,color:"#F5F0F3",fontWeight:500,lineHeight:1.3}}>{b.title}</div>{b.author_name?.[0]&&<div style={{fontSize:10,color:"#9A8A92",fontFamily:"'JetBrains Mono',monospace"}}>{b.author_name[0]}</div>}</div></button>)}</div>}</div>;}

function ExchangeWidget(){const T=useT();const[rates,setRates]=useState(null);const[err,setErr]=useState(false);useEffect(()=>{fetch("https://open.er-api.com/v6/latest/GBP").then(r=>r.json()).then(d=>{if(d.rates)setRates({CNY:d.rates.CNY,USD:d.rates.USD,EUR:d.rates.EUR,JPY:d.rates.JPY,updated:d.time_last_update_utc});else setErr(true);}).catch(()=>setErr(true));},[]);if(err)return<div style={{fontSize:11,color:"#4E4448"}}>Unavailable</div>;if(!rates)return<div style={{fontSize:11,color:"#4E4448"}}>Loading…</div>;return <div><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>{[["CNY","¥",T.coral,"China"],["USD","$",T.sage,"USD"],["EUR","€",T.pink,"EUR"],["JPY","¥",T.lavender,"Japan"]].map(([c,sym,col,lbl])=><div key={c} style={{padding:"8px 10px",background:T.bg,borderRadius:7,border:`1px solid ${T.border}`}}><div style={{fontSize:9,fontFamily:"'JetBrains Mono',monospace",color:T.txtMuted,marginBottom:2}}>{lbl}</div><div style={{fontSize:17,fontWeight:700,color:col,fontFamily:"'JetBrains Mono',monospace"}}>{sym}{rates[c]?.toFixed(2)}</div></div>)}</div>{rates.updated&&<div style={{fontSize:10,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace",marginTop:5}}>Updated {new Date(rates.updated).toLocaleDateString("en-GB")}</div>}</div>;}
// ─── Week View ────────────────────────────────────────────────────────────────
const ELABELS=["","Low","Low-Med","Medium","Good","High"];
const ECOLS=["","#E08898","#D4907A","#EAD080","#A8C4B4","#C9A8D4"];

function SubGoalsList({subGoals,onChange}){
  const T=useT();
  const{onDragStart,onDragOver,onDragEnd}=useDragList(subGoals,onChange);
  return(
    <div style={{display:"flex",flexDirection:"column",gap:6,marginBottom:8}}>
      {subGoals.map((g,i)=>(
        <div key={g.id} draggable onDragStart={onDragStart(i)} onDragOver={onDragOver(i)} onDragEnd={onDragEnd} style={{display:"flex",alignItems:"center",gap:8}}>
          <span style={{color:T.border,fontSize:11,cursor:"grab"}}>⠿</span>
          <Checkbox checked={g.done} onChange={()=>onChange(subGoals.map(x=>x.id===g.id?{...x,done:!x.done}:x))} color={T.lavender}/>
          <EditableText value={g.text} onChange={v=>onChange(subGoals.map(x=>x.id===g.id?{...x,text:v}:x))} style={{flex:1,fontSize:12,textDecoration:g.done?"line-through":"none",color:g.done?T.txtMuted:T.txtSub}}/>
          <button onClick={()=>onChange(subGoals.filter(x=>x.id!==g.id))} style={{background:"none",border:"none",color:T.txtMuted,cursor:"pointer",fontSize:16,padding:2}}>×</button>
        </div>
      ))}
    </div>
  );
}
// ─── Activity Log widget (for one-off/infrequent things — bouldering, etc.) ───
function ActivityLog({data,setData,weekDates,off}){
  const T=useT();
  const entries=data.activityLog||[];
  const[text,setText]=useState("");
  const[showSuggestions,setShowSuggestions]=useState(false);

  // Previously used activity names, most recent first, deduped — so
  // retyping "Bouldering" autocompletes instead of risking a typo variant.
  const knownNames=[...new Set(entries.map(e=>e.name))].slice(0,8);

  const weekSet=new Set(weekDates);
  const weekEntries=entries.filter(e=>weekSet.has(e.date)).sort((a,b)=>b.date.localeCompare(a.date));

  const add=(name)=>{
    const n=(name||text).trim();
    if(!n)return;
    setData(d=>({...d,activityLog:[...(d.activityLog||[]),{id:Date.now(),name:n,date:todayStr()}]}));
    setText("");setShowSuggestions(false);
  };
  const remove=id=>setData(d=>({...d,activityLog:d.activityLog.filter(e=>e.id!==id)}));
  const updateEntry=(id,patch)=>setData(d=>({...d,activityLog:d.activityLog.map(e=>e.id===id?{...e,...patch}:e)}));
  const filteredSuggestions=knownNames.filter(n=>n.toLowerCase().includes(text.toLowerCase())&&n.toLowerCase()!==text.toLowerCase());

  return(
    <Card>
      <Label color={T.blue}>Log an activity</Label>
      <div style={{display:"grid",gridTemplateColumns:"1fr auto",gap:16,alignItems:"start"}}>
        {/* Left: input + quick-add chips */}
        <div>
          <div style={{position:"relative",marginBottom:9}}>
            <div style={{display:"flex",gap:6}}>
              <Inp value={text} onChange={e=>{setText(e.target.value);setShowSuggestions(true);}} onKeyDown={e=>e.key==="Enter"&&add()} placeholder="e.g. Bouldering, hike, museum…" style={{flex:1}}/>
              <Btn onClick={()=>add()} color={T.blue}>Log</Btn>
            </div>
            {showSuggestions&&text&&filteredSuggestions.length>0&&(
              <div style={{position:"absolute",top:"100%",left:0,right:0,marginTop:4,background:T.bg,border:`1px solid ${T.border}`,borderRadius:8,overflow:"hidden",zIndex:10}}>
                {filteredSuggestions.map(n=>(
                  <button key={n} onClick={()=>add(n)} style={{display:"block",width:"100%",textAlign:"left",padding:"7px 11px",background:"transparent",border:"none",color:T.txt,fontSize:12,cursor:"pointer"}}>{n}</button>
                ))}
              </div>
            )}
          </div>
          {knownNames.length>0&&(
            <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
              {knownNames.slice(0,5).map(n=>(
                <button key={n} onClick={()=>add(n)} style={{background:T.blue+"14",border:`1px solid ${T.blue}30`,borderRadius:20,color:T.blue,fontSize:11,padding:"3px 10px",cursor:"pointer"}}>+ {n}</button>
              ))}
            </div>
          )}
        </div>
        {/* Right: this week's entries, editable */}
        <div style={{minWidth:280}}>
          {weekEntries.length>0?(
            <div style={{display:"flex",flexDirection:"column",gap:5}}>
              {weekEntries.map(e=>(
                <div key={e.id} style={{display:"flex",alignItems:"center",gap:8,padding:"6px 10px",background:T.bg,borderRadius:7,border:`1px solid ${T.border}`}}>
                  <span style={{width:6,height:6,borderRadius:"50%",background:T.blue,flexShrink:0}}/>
                  <EditableText value={e.name} onChange={val=>updateEntry(e.id,{name:val})} style={{flex:1,fontSize:12,color:T.txt}}/>
                  <input type="date" value={e.date} onChange={ev=>updateEntry(e.id,{date:ev.target.value})} style={{background:"transparent",border:"none",fontSize:10,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace",cursor:"pointer"}}/>
                  <button onClick={()=>remove(e.id)} style={{background:"none",border:"none",color:T.txtMuted,cursor:"pointer",fontSize:14}}>×</button>
                </div>
              ))}
            </div>
          ):<div style={{fontSize:12,color:T.txtMuted}}>Nothing logged this week.</div>}
        </div>
      </div>
    </Card>
  );
}

function WeekView({data,setData}){
  const T=useT();const[off,setOff]=useState(0);
  const wk=`week-${weekDates(off)[0]}`;
  const w=data.weeks?.[wk]||{tasks:[],focus:"",subGoals:[],note:"",gym:Array(7).fill(false),book:null,energy:Array(7).fill(0)};
  const upd=p=>setData(d=>({...d,weeks:{...d.weeks,[wk]:{...w,...p}}}));
  const[newTask,setNewTask]=useState("");const[newGoal,setNewGoal]=useState("");const[showBook,setShowBook]=useState(false);
  const dates=weekDates(off);const today=todayStr();
  const tasks=w.tasks||[];const doneTasks=tasks.filter(t=>t.done).length;const gymCount=(w.gym||[]).filter(Boolean).length;
  const{onDragStart,onDragOver,onDragEnd}=useDragList(tasks,arr=>upd({tasks:arr}));
  const versePin=data.verses?.find(v=>v.weekPin);
  return(
    <div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
        <div><div style={{fontSize:22,fontFamily:"'DM Serif Display',serif",color:T.txt}}>Week at a glance</div><div style={{fontSize:12,color:T.txtSub,fontFamily:"'JetBrains Mono',monospace",marginTop:3}}>{weekLabel(off)}</div></div>
        <div style={{display:"flex",gap:5}}>{off!==0&&<Btn onClick={()=>setOff(0)} color={T.pink}>Today</Btn>}<Btn onClick={()=>setOff(o=>o-1)}>‹</Btn><Btn onClick={()=>setOff(o=>o+1)}>›</Btn></div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <Card pat="dots" patC={PH}>
          <Label color={T.pink}>Tasks {tasks.length>0&&<Pill color={T.pink}>{doneTasks}/{tasks.length}</Pill>}</Label>
          {tasks.length>0&&<div style={{marginBottom:10}}><Bar val={doneTasks} max={tasks.length} color={T.pink} grad={T.grad} h={4}/></div>}
          <div style={{display:"flex",flexDirection:"column",gap:7,marginBottom:10}}>
            {tasks.map((t,i)=>(
              <div key={t.id} draggable onDragStart={onDragStart(i)} onDragOver={onDragOver(i)} onDragEnd={onDragEnd} style={{display:"flex",alignItems:"center",gap:8}}>
                <span style={{color:T.border,fontSize:12,cursor:"grab",userSelect:"none"}}>⠿</span>
                <Checkbox checked={t.done} onChange={()=>upd({tasks:tasks.map(x=>x.id===t.id?{...x,done:!x.done}:x)})} color={T.pink}/>
                <EditableText value={t.text} onChange={v=>upd({tasks:tasks.map(x=>x.id===t.id?{...x,text:v}:x)})} style={{flex:1,fontSize:13,textDecoration:t.done?"line-through":"none",color:t.done?T.txtMuted:T.txt}}/>
                <button onClick={()=>upd({tasks:tasks.filter(x=>x.id!==t.id)})} style={{background:"none",border:"none",color:T.txtMuted,cursor:"pointer",fontSize:16,padding:2}}>×</button>
              </div>
            ))}
          </div>
          <div style={{display:"flex",gap:6}}>
            <Inp value={newTask} onChange={e=>setNewTask(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&newTask.trim()){upd({tasks:[...tasks,{id:Date.now(),text:newTask.trim(),done:false}]});setNewTask("");}}} placeholder="Add task…"/>
            <Btn onClick={()=>{if(newTask.trim()){upd({tasks:[...tasks,{id:Date.now(),text:newTask.trim(),done:false}]});setNewTask("");}}} color={T.pink}>+</Btn>
          </div>
        </Card>
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          <Card pat="cross" patC={PH} accent={T.lavender} style={{padding:"13px 16px"}}>
            <Label color={T.lavender} style={{marginBottom:6}}>✦ Verse this period</Label>
            {versePin?(<><div style={{fontSize:13,fontFamily:"'DM Serif Display',serif",color:T.txt,lineHeight:1.7,fontStyle:"italic",marginBottom:5}}>"{versePin.text.length>110?versePin.text.slice(0,110)+"…":versePin.text}"</div><div style={{fontSize:11,color:T.lavender,fontFamily:"'JetBrains Mono',monospace",fontWeight:600}}>— {versePin.reference}</div>{versePin.reflection&&<div style={{fontSize:11,color:T.txtSub,marginTop:6,lineHeight:1.5,borderTop:`1px solid ${T.border}`,paddingTop:6}}>{versePin.reflection}</div>}</>)
            :<div style={{fontSize:12,color:T.txtMuted}}>Pin a verse from the Bible section to show here. ✦</div>}
          </Card>
          <Card pat="dots" patC={PH}>
            <Label color={T.pinkSoft}>Currently reading</Label>
            {w.book?(<div style={{display:"flex",gap:10,alignItems:"flex-start"}}>{w.book.cover&&<img src={w.book.cover} alt="" style={{width:34,height:50,objectFit:"cover",borderRadius:4,flexShrink:0,border:`1px solid ${T.border}`}}/>}<div style={{flex:1}}><div style={{fontSize:13,color:T.txt,fontWeight:600,lineHeight:1.3}}>{w.book.title}</div>{w.book.author&&<div style={{fontSize:11,color:T.txtSub,fontFamily:"'JetBrains Mono',monospace",marginTop:2}}>{w.book.author}</div>}<Btn onClick={()=>upd({book:null})} style={{marginTop:8}} sm>Remove</Btn></div></div>)
            :showBook?<><BookSearch onSelect={b=>{upd({book:b});setShowBook(false);}}/><Btn onClick={()=>setShowBook(false)} style={{marginTop:6}} sm>Cancel</Btn></> :<Btn onClick={()=>setShowBook(true)} color={T.pinkSoft}>Search a book…</Btn>}
          </Card>
        </div>
        <Card pat="diamond" patC={PH}>
          <Label color={T.pink}>Weekly focus</Label>
          <Inp value={w.focus||""} onChange={e=>upd({focus:e.target.value})} placeholder="Main focus this week…" style={{marginBottom:10,fontWeight:600,fontSize:14}}/>
          <SubGoalsList subGoals={w.subGoals||[]} onChange={arr=>upd({subGoals:arr})}/>
          <div style={{display:"flex",gap:6}}>
            <Inp value={newGoal} onChange={e=>setNewGoal(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&newGoal.trim()){upd({subGoals:[...(w.subGoals||[]),{id:Date.now(),text:newGoal.trim(),done:false}]});setNewGoal("");}}} placeholder="Sub-goal…"/>
            <Btn onClick={()=>{if(newGoal.trim()){upd({subGoals:[...(w.subGoals||[]),{id:Date.now(),text:newGoal.trim(),done:false}]});setNewGoal("");}}} color={T.lavender}>+</Btn>
          </div>
        </Card>
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          <Card>
            <Label color={T.coral}>Energy ✦</Label>
            <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:5}}>
              {DAYS.map((d,i)=>{const e=w.energy?.[i]||0;const isTd=dates[i]===today;const col=ECOLS[e]||T.border;return(<div key={d} style={{textAlign:"center"}}><div style={{fontSize:9,fontFamily:"'JetBrains Mono',monospace",color:isTd?T.pink:T.txtMuted,marginBottom:3}}>{d}</div><div style={{display:"flex",flexDirection:"column",gap:2}}>{[5,4,3,2,1].map(lvl=><button key={lvl} onClick={()=>{const en=[...(w.energy||Array(7).fill(0))];en[i]=en[i]===lvl?0:lvl;upd({energy:en});}} style={{width:"100%",height:7,borderRadius:2,background:e>=lvl?col:T.bg,border:`1px solid ${e>=lvl?col:T.border}`,cursor:"pointer",transition:"all .1s"}}/>)}</div>{e>0&&<div style={{fontSize:8,color:col,marginTop:2,fontFamily:"'JetBrains Mono',monospace",lineHeight:1.2}}>{ELABELS[e]}</div>}</div>);})}
            </div>
          </Card>
          <Card>
            <Label color={T.lavender}>Movement <Pill color={T.lavender}>{gymCount}/7</Pill></Label>
            <Bar val={gymCount} max={7} color={T.lavender} h={3}/>
            <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:4,marginTop:8}}>
              {DAYS.map((d,i)=>{const on=(w.gym||[])[i];const isTd=dates[i]===today;return <button key={d} onClick={()=>{const g=[...(w.gym||Array(7).fill(false))];if(!g[i])playPop(520);g[i]=!g[i];upd({gym:g});}} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:2,padding:"7px 0",background:on?T.lavender+"25":T.bg,border:`1px solid ${on?T.lavender:isTd?T.lavender+"60":T.border}`,borderRadius:7,cursor:"pointer",transition:"all .12s"}}><span style={{fontSize:9,fontFamily:"'JetBrains Mono',monospace",color:on?T.lavender:T.txtMuted}}>{d}</span><span style={{fontSize:12,color:on?T.lavender:T.txtMuted}}>{on?"◉":"○"}</span></button>;})}
            </div>
          </Card>
          <Card style={{flex:1}}><Label color={T.coral}>Reflection</Label><Inp multi value={w.note||""} onChange={e=>upd({note:e.target.value})} placeholder="Notes on the week…" rows={3}/></Card>
        </div>
      </div>
      <div style={{marginTop:12}}>
        <ActivityLog data={data} setData={setData} weekDates={dates} off={off}/>
      </div>
    </div>
  );
}
// ─── Habits ────────────────────────────────────────────────────────────────────
// Habit shape: {id,label,color,section,goal,goalType:"daily"|"weekly"|"count",
//   weekDays:[0..6] (for weekly), countTarget:2 (for count), archived:bool,
//   subHabits:[{id,label}] (for expandable), startDate,endDate}

const DEFAULT_HABITS=[
  {id:"h1",label:"Mandarin",sub:"study",color:"pink",section:"daily",goal:7,goalType:"daily"},
  {id:"h2",label:"Exercise",sub:"30 min",color:"sage",section:"daily",goal:5,goalType:"daily"},
  {id:"h3",label:"Read",sub:"20 min",color:"lavender",section:"daily",goal:7,goalType:"daily"},
  {id:"h4",label:"No screens",sub:"after 10pm",color:"coral",section:"daily",goal:5,goalType:"daily"},
  {id:"h5",label:"Skin care",color:"pink",section:"daily",goal:7,goalType:"daily",subHabits:[{id:"h5a",label:"AM"},{id:"h5b",label:"PM"}]},
  {id:"h6",label:"Water",sub:"×2 daily",color:"lavender",section:"daily",goal:7,goalType:"count",countTarget:2},
  {id:"h7",label:"Journal",color:"lavender",section:"devotional",goal:5,goalType:"daily"},
  {id:"h8",label:"Prayer / quiet time",color:"pinkSoft",section:"devotional",goal:7,goalType:"daily"},
];

// Log shape: {habitId, subId?, date, count?}
// For sub-habits: habitId=parent id, subId=sub habit id
// For count habits: count=1 or 2

function getLog(logs,habitId,date,subId){
  if(subId)return logs.find(l=>l.habitId===habitId&&l.subId===subId&&l.date===date);
  return logs.find(l=>l.habitId===habitId&&l.date===date&&!l.subId);
}
function setLog(logs,habitId,date,subId,count){
  const filtered=logs.filter(l=>!(l.habitId===habitId&&l.date===date&&(subId?l.subId===subId:!l.subId)));
  if(count===0)return filtered;
  return[...filtered,{habitId,date,subId:subId||undefined,count:count||1}];
}
function habitDone(h,logs,date){
  if(h.subHabits?.length){
    return h.subHabits.filter(sh=>getLog(logs,h.id,date,sh.id)).length;// returns count of sub-habits done
  }
  if(h.goalType==="count"&&h.countTarget){
    const l=getLog(logs,h.id,date);return l?(l.count||1):0;
  }
  return getLog(logs,h.id,date)?1:0;
}
function habitFullDone(h,logs,date){
  if(h.subHabits?.length)return habitDone(h,logs,date)===h.subHabits.length;
  if(h.goalType==="count"&&h.countTarget)return habitDone(h,logs,date)>=h.countTarget;
  return !!getLog(logs,h.id,date);
}

// Month summary: called in review
function monthSummary(h,logs,year,month){
  const start=`${year}-${String(month+1).padStart(2,"0")}-01`;
  const end=`${year}-${String(month+1).padStart(2,"0")}-${String(new Date(year,month+1,0).getDate()).padStart(2,"0")}`;
  const days=dateRange(start,end);
  const fullDays=days.filter(d=>habitFullDone(h,logs,d));
  return{total:days.length,done:fullDays.length,pct:days.length?Math.round((fullDays.length/days.length)*100):0};
}

function getStreak(h,logs,asOfDate){
  // Counts consecutive fully-completed days, ending on the most recent
  // day that's actually done. If "today" (asOfDate) hasn't been ticked
  // off yet, that's normal and shouldn't zero out an in-progress streak —
  // so if today is incomplete, we start counting from yesterday instead.
  // Only active days count; inactive days (e.g. non-scheduled days for a
  // weekly-recurrence habit) are skipped rather than breaking anything.
  const start=asOfDate?new Date(asOfDate+"T12:00:00"):new Date();
  let d=new Date(start);
  // If the starting day is active but not yet completed, step back one day
  // before counting, so an unfinished "today" doesn't erase yesterday's streak.
  const startStr=d.toISOString().split("T")[0];
  if(isActiveDayGlobal(h,startStr)&&!habitFullDone(h,logs,startStr)){
    d.setDate(d.getDate()-1);
  }
  let s=0;
  for(let i=0;i<730;i++){
    const ds=d.toISOString().split("T")[0];
    if(!isActiveDayGlobal(h,ds)){d.setDate(d.getDate()-1);continue;}
    if(habitFullDone(h,logs,ds)){s++;d.setDate(d.getDate()-1);}
    else break;
  }
  return s;
}
// isActiveDay depends on habit fields only, not component state, so it's
// safe to duplicate as a standalone function usable inside getStreak.
function isActiveDayGlobal(h,date){
  if(h.goalType==="weekly"&&h.weekDays){
    const dow=(new Date(date+"T12:00:00").getDay()+6)%7;
    return h.weekDays.includes(dow);
  }
  if(h.startDate&&date<h.startDate)return false;
  if(h.endDate&&date>h.endDate)return false;
  return true;
}
function getLongestStreak(h,logs){
  // look back 365 days
  const dates=Array.from({length:365},(_,i)=>daysAgo(364-i));
  let best=0,cur=0;
  dates.forEach(d=>{
    if(!isActiveDayGlobal(h,d))return;// inactive days are skipped, not breaks
    if(habitFullDone(h,logs,d)){cur++;if(cur>best)best=cur;}else cur=0;
  });
  return best;
}

function YearHeatGrid({dates,render}){
  const T=useT();
  // Group the year's dates into week-columns (Monday-first), padding the
  // first week so Jan 1st lands on the correct weekday instead of always
  // starting a fresh column at the left edge.
  if(!dates.length)return null;
  const firstDow=(new Date(dates[0]+"T12:00:00").getDay()+6)%7;
  const padded=[...Array(firstDow).fill(null),...dates];
  const weeks=[];
  for(let i=0;i<padded.length;i+=7)weeks.push(padded.slice(i,i+7));
  return(
    <div style={{display:"flex",gap:2,overflowX:"auto",paddingBottom:4}}>
      {weeks.map((week,wi)=>(
        <div key={wi} style={{display:"flex",flexDirection:"column",gap:2}}>
          {week.map((d,di)=>d?render(d,9):<div key={di} style={{width:9,height:9}}/>)}
        </div>
      ))}
    </div>
  );
}

function HabitTracker({data,setData}){
  const T=useT();
  const[off,setOff]=useState(0);
  const[heatMode,setHeatMode]=useState(null);// null=week, "90d"|"month"|"year"|"combined"
  const[heatColorMix,setHeatColorMix]=useState(false);
  const[heatMonthOff,setHeatMonthOff]=useState(0);// for month heatmap
  const[heatYearOff,setHeatYearOff]=useState(0);
  const[showAnalysis,setShowAnalysis]=useState(false);
  const[reviewOpen,setReviewOpen]=useState(false);
  const[editModal,setEditModal]=useState(null);// habit being edited
  const[manageOpen,setManageOpen]=useState(false);
  const[noteModal,setNoteModal]=useState(null);
  const[noteText,setNoteText]=useState("");
  const[expandedHabits,setExpandedHabits]=useState({});
  const[newH,setNewH]=useState({label:"",sub:"",color:"pink",section:"daily",goal:7,goalType:"daily",countTarget:2,weekDays:[0,1,2,3,4,5,6],subHabits:[]});
  const[newSubLabel,setNewSubLabel]=useState("");

  const habits=(data.habits||DEFAULT_HABITS).filter(h=>!h.archived);
  const allHabits=data.habits||DEFAULT_HABITS;
  const logs=data.habitLogs||[];
  const habitNotes=data.habitNotes||{};
  const dates=weekDates(off);const today=todayStr();

  const setHabits=arr=>setData(d=>({...d,habits:arr}));
  const setLogs=arr=>setData(d=>({...d,habitLogs:arr}));

  const toggleLog=(h,date,subId,countStep)=>{
    if(h.subHabits?.length&&subId){
      const existing=getLog(logs,h.id,date,subId);
      setLogs(setLog(logs,h.id,date,subId,existing?0:1));
      if(!existing)playPop();
    } else if(h.goalType==="count"&&h.countTarget){
      const existing=getLog(logs,h.id,date);
      const cur=existing?(existing.count||1):0;
      const next=(cur+1)%(h.countTarget+1);
      setLogs(setLog(logs,h.id,date,null,next));
      if(next>0)playPop(next>=h.countTarget?880:660);
    } else {
      const existing=getLog(logs,h.id,date);
      setLogs(setLog(logs,h.id,date,null,existing?0:1));
      if(!existing)playPop();
    }
  };

  // Check if habit active on date (weekly recurrence)
  const isActiveDay=(h,date)=>{
    if(h.goalType==="weekly"&&h.weekDays){
      const dow=(new Date(date+"T12:00:00").getDay()+6)%7;
      return h.weekDays.includes(dow);
    }
    if(h.startDate&&date<h.startDate)return false;
    if(h.endDate&&date>h.endDate)return false;
    return true;
  };

  // Reusable helper: was every active habit completed on this date?
  // Used by Year Wrapped for its "days I did all habits" stat.
  const allHabitsDoneOn=(date)=>habits.every(h=>!isActiveDay(h,date)||habitFullDone(h,logs,date));

  // Week score
  const weekDts=weekDates(off);
  const total=habits.reduce((s,h)=>s+(h.subHabits?.length?h.subHabits.length:1)*Math.min(h.goal||7,7),0);
  const done=habits.reduce((s,h)=>{
    const cnt=weekDts.filter(d=>isActiveDay(h,d)).reduce((a,d)=>{
      if(h.subHabits?.length)return a+h.subHabits.filter(sh=>getLog(logs,h.id,d,sh.id)).length;
      if(h.goalType==="count")return a+(habitFullDone(h,logs,d)?1:0);
      return a+(habitFullDone(h,logs,d)?1:0);
    },0);
    return s+Math.min(cnt,(h.subHabits?.length?h.subHabits.length:1)*(h.goal||7));
  },0);
  const pct=total?Math.round((done/total)*100):0;

  // Heatmap square color
  const heatColor=(date)=>{
    const active=habits.filter(h=>isActiveDay(h,date));
    if(!active.length)return null;
    const doneHabits=active.filter(h=>habitFullDone(h,logs,date));
    if(!doneHabits.length)return null;
    if(heatColorMix){
      return mixHexColors(doneHabits.map(h=>T[h.color]||T.pink));
    }
    const ratio=doneHabits.length/active.length;
    if(ratio>=1)return T.sage;
    if(ratio>=0.5)return T.pink;
    return T.lavender+"80";
  };
  const heatOpacity=(date)=>{
    const active=habits.filter(h=>isActiveDay(h,date));
    if(!active.length)return 0.15;
    const ratio=active.filter(h=>habitFullDone(h,logs,date)).length/active.length;
    return 0.2+ratio*0.8;
  };

  // Month heatmap dates
  const now=new Date();const hmYear=now.getFullYear();const hmMonth=(now.getMonth()+heatMonthOff+12)%12;
  const hmYearAdj=hmYear+Math.floor((now.getMonth()+heatMonthOff)/12);
  const hmDim=new Date(hmYearAdj,hmMonth+1,0).getDate();
  const hmDates=Array.from({length:hmDim},(_,i)=>`${hmYearAdj}-${String(hmMonth+1).padStart(2,"0")}-${String(i+1).padStart(2,"0")}`);

  // Year heatmap dates
  const hyYear=now.getFullYear()+heatYearOff;
  const hyDates=dateRange(`${hyYear}-01-01`,`${hyYear}-12-31`);

  // Edit habit modal
  const EditModal=()=>{
    if(!editModal)return null;
    const[draft,setDraft]=useState({...editModal});
    const save=()=>{setHabits(allHabits.map(h=>h.id===draft.id?draft:h));setEditModal(null);};
    const[nsub,setNsub]=useState("");
    return(
      <Modal open title={`Edit: ${editModal.label}`} onClose={()=>setEditModal(null)} width={480}>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          <div><Label>Label</Label><Inp value={draft.label} onChange={e=>setDraft(d=>({...d,label:e.target.value}))}/></div>
          <div><Label>Sub-label</Label><Inp value={draft.sub||""} onChange={e=>setDraft(d=>({...d,sub:e.target.value}))} placeholder="Optional"/></div>
          <div style={{display:"flex",gap:6}}>
            <div style={{flex:1}}><Label>Colour</Label><select value={draft.color} onChange={e=>setDraft(d=>({...d,color:e.target.value}))} style={{width:"100%",background:T.bg,border:`1px solid ${T.border}`,borderRadius:7,color:T.txt,padding:"7px 9px",fontSize:12}}>{ACC.map(c=><option key={c}>{c}</option>)}</select></div>
            <div style={{flex:1}}><Label>Section</Label><select value={draft.section} onChange={e=>setDraft(d=>({...d,section:e.target.value}))} style={{width:"100%",background:T.bg,border:`1px solid ${T.border}`,borderRadius:7,color:T.txt,padding:"7px 9px",fontSize:12}}><option value="daily">Daily</option><option value="devotional">Devotional</option></select></div>
          </div>
          <div style={{display:"flex",gap:6}}>
            <div style={{flex:1}}><Label>Type</Label><select value={draft.goalType||"daily"} onChange={e=>setDraft(d=>({...d,goalType:e.target.value}))} style={{width:"100%",background:T.bg,border:`1px solid ${T.border}`,borderRadius:7,color:T.txt,padding:"7px 9px",fontSize:12}}><option value="daily">Daily</option><option value="weekly">Weekly (set days)</option><option value="count">Count target</option></select></div>
            <div style={{flex:1}}><Label>Goal (days/wk)</Label><select value={draft.goal||7} onChange={e=>setDraft(d=>({...d,goal:Number(e.target.value)}))} style={{width:"100%",background:T.bg,border:`1px solid ${T.border}`,borderRadius:7,color:T.txt,padding:"7px 9px",fontSize:12}}>{[1,2,3,4,5,6,7].map(n=><option key={n} value={n}>{n}</option>)}</select></div>
          </div>
          {draft.goalType==="weekly"&&<div><Label>Active days</Label><div style={{display:"flex",gap:4}}>{DAYS.map((d,i)=><button key={d} onClick={()=>setDraft(x=>({...x,weekDays:x.weekDays?.includes(i)?x.weekDays.filter(v=>v!==i):[...(x.weekDays||[]),i]}))} style={{flex:1,padding:"5px 0",borderRadius:5,border:`1px solid ${(draft.weekDays||[]).includes(i)?T.pink:T.border}`,background:(draft.weekDays||[]).includes(i)?T.pink+"25":"transparent",color:(draft.weekDays||[]).includes(i)?T.pink:T.txtMuted,fontSize:10,cursor:"pointer"}}>{d}</button>)}</div></div>}
          {draft.goalType==="count"&&<div><Label>Count target (full = this many)</Label><Inp type="number" value={draft.countTarget||2} onChange={e=>setDraft(d=>({...d,countTarget:Number(e.target.value)}))}/></div>}
          <div style={{display:"flex",gap:6}}><div style={{flex:1}}><Label>Start date</Label><Inp type="date" value={draft.startDate||""} onChange={e=>setDraft(d=>({...d,startDate:e.target.value}))}/></div><div style={{flex:1}}><Label>End date (optional)</Label><Inp type="date" value={draft.endDate||""} onChange={e=>setDraft(d=>({...d,endDate:e.target.value}))}/></div></div>
          <div>
            <Label>Sub-habits (expandable)</Label>
            {(draft.subHabits||[]).map((sh,i)=><div key={sh.id} style={{display:"flex",alignItems:"center",gap:8,marginBottom:5}}><span style={{flex:1,fontSize:12,color:T.txt}}>{sh.label}</span><button onClick={()=>setDraft(d=>({...d,subHabits:d.subHabits.filter((_,j)=>j!==i)}))} style={{background:"none",border:"none",color:T.rose,cursor:"pointer",fontSize:14}}>×</button></div>)}
            <div style={{display:"flex",gap:6,marginTop:4}}><Inp value={nsub} onChange={e=>setNsub(e.target.value)} onKeyDown={e=>e.key==="Enter"&&nsub.trim()&&(setDraft(d=>({...d,subHabits:[...(d.subHabits||[]),{id:`sh${Date.now()}`,label:nsub.trim()}]})),setNsub(""))} placeholder="Add sub-habit (e.g. AM, PM)…"/><Btn onClick={()=>nsub.trim()&&(setDraft(d=>({...d,subHabits:[...(d.subHabits||[]),{id:`sh${Date.now()}`,label:nsub.trim()}]})),setNsub(""))} color={T.pink}>+</Btn></div>
          </div>
          <div style={{display:"flex",gap:6,marginTop:4}}>
            <Btn onClick={save} color={T.pink} full>Save changes</Btn>
            <Btn onClick={()=>{setHabits(allHabits.map(h=>h.id===draft.id?{...h,archived:true}:h));setEditModal(null);}} color={T.rose}>Archive habit</Btn>
          </div>
        </div>
      </Modal>
    );
  };

  const renderHeatSquare=(date,size=10)=>{
    const col=heatColor(date);const op=heatOpacity(date);
    const isTd=date===today;
    return <div key={date} title={date} style={{width:size,height:size,borderRadius:2,background:col||T.border,opacity:col?op:0.2,cursor:"default",border:isTd?`1px solid ${T.pink}`:"none",flexShrink:0}}/>;
  };

  const HeatSection=()=>{
    const modes=[["90d","90 days"],["month","Month"],["year","Year"],["combined","Combined"]];
    const hm=heatMode||"90d";
    return(
      <div>
        <div style={{display:"flex",gap:5,marginBottom:12,flexWrap:"wrap",alignItems:"center"}}>
          {modes.map(([m,l])=><Btn key={m} onClick={()=>setHeatMode(hm===m?null:m)} color={hm===m?T.pink:undefined} sm active={hm===m}>{l}</Btn>)}
          <Btn onClick={()=>setHeatColorMix(c=>!c)} color={heatColorMix?T.lavender:undefined} sm>Colour mix {heatColorMix?"on":"off"}</Btn>
        </div>
        {(hm==="90d"||hm==="combined")&&<Card style={{marginBottom:10}}><Label color={T.pink}>Last 90 days</Label><div style={{display:"flex",gap:2,flexWrap:"wrap"}}>{Array.from({length:91},(_,i)=>daysAgo(90-i)).map(d=>renderHeatSquare(d))}</div></Card>}
        {(hm==="month"||hm==="combined")&&<Card style={{marginBottom:10}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}><Label color={T.lavender}>{MONTHS[hmMonth]} {hmYearAdj}</Label><div style={{display:"flex",gap:4}}><Btn onClick={()=>setHeatMonthOff(o=>o-1)} sm>‹</Btn><Btn onClick={()=>setHeatMonthOff(o=>o+1)} sm>›</Btn></div></div><div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3}}>{Array.from({length:(new Date(hmYearAdj,hmMonth,1).getDay()+6)%7}).map((_,i)=><div key={`e${i}`}/>)}{hmDates.map(d=>renderHeatSquare(d,13))}</div></Card>}
        {(hm==="year"||hm==="combined")&&<Card style={{marginBottom:10}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}><Label color={T.sage}>{hyYear}</Label><div style={{display:"flex",gap:4}}><Btn onClick={()=>setHeatYearOff(o=>o-1)} sm>‹</Btn><Btn onClick={()=>setHeatYearOff(o=>o+1)} sm>›</Btn></div></div><YearHeatGrid dates={hyDates} render={renderHeatSquare}/></Card>}
      </div>
    );
  };

  const renderSection=(section,label)=>{
    const sh=habits.filter(h=>h.section===section);if(!sh.length)return null;
    const{onDragStart:sDs,onDragOver:sDo,onDragEnd:sDe}=useDragList(sh,arr=>{
      const others=allHabits.filter(h=>h.section!==section||h.archived);
      setHabits([...others,...arr]);
    });
    return(
      <div style={{marginBottom:18}}>
        <div style={{fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:T.txtMuted,letterSpacing:".1em",textTransform:"uppercase",marginBottom:8}}>◈ {label}</div>
        {sh.map((h,idx)=>{
          const col=T[h.color]||T.pink;
          // Streak shown is "as of" the most relevant day in the viewed week:
          // today, if this is the current week (off===0); otherwise the last
          // day of that past/future week. This makes the badge accurate when
          // navigating to previous weeks instead of always showing today's streak.
          const streakAsOf=off===0?today:dates[6];
          const streak=getStreak(h,logs,streakAsOf);const showStreak=streak>=3;
          const expanded=expandedHabits[h.id];
          const hasSubHabits=h.subHabits?.length>0;
          const isCount=h.goalType==="count"&&h.countTarget;
          return(
            <div key={h.id} draggable onDragStart={sDs(idx)} onDragOver={sDo(idx)} onDragEnd={sDe} style={{marginBottom:7,borderRadius:10,background:T.bg,border:`1px solid ${T.border}`,overflow:"hidden"}}>
              {/* Main row */}
              <div style={{display:"grid",gridTemplateColumns:"160px 1fr 54px",alignItems:"center",gap:10,padding:"9px 12px"}}>
                <div style={{display:"flex",alignItems:"center",gap:6}}>
                  <span style={{color:T.border,fontSize:11,cursor:"grab"}}>⠿</span>
                  <div style={{width:7,height:7,borderRadius:"50%",background:col,flexShrink:0}}/>
                  <div>
                    <div style={{display:"flex",alignItems:"center",gap:5}}>
                      <span style={{fontSize:12,color:T.txt,fontWeight:600}}>{h.label}</span>
                      {showStreak&&<span style={{fontSize:11}}>⚡{streak}</span>}
                      {hasSubHabits&&<button onClick={()=>setExpandedHabits(e=>({...e,[h.id]:!e[h.id]}))} style={{background:"none",border:"none",color:T.txtMuted,cursor:"pointer",fontSize:10,padding:0}}>{expanded?"▾":"▸"}</button>}
                    </div>
                    {h.sub&&<div style={{fontSize:10,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace"}}>{h.sub}</div>}
                  </div>
                  <button onClick={()=>setEditModal(h)} style={{background:"none",border:"none",color:T.txtMuted,cursor:"pointer",fontSize:11,padding:"2px 4px",marginLeft:2,opacity:.6}}>✎</button>
                </div>
                {/* Day cells */}
                <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3}}>
                  {dates.map((date,i)=>{
                    const active=isActiveDay(h,date);
                    const nk=`${h.id}_${date}`;const hasNote=!!habitNotes[nk];
                    if(!active)return <div key={date} style={{width:"100%",aspectRatio:"1",borderRadius:5,background:T.panel,border:`1px solid ${T.borderSub}`,opacity:.3}}/>;
                    if(isCount){
                      const cnt=habitDone(h,logs,date);const full=cnt>=(h.countTarget||2);const half=cnt===1;
                      return(
                        <div key={date} style={{position:"relative"}}>
                          <button onClick={()=>toggleLog(h,date)} title={`${cnt}/${h.countTarget}`} style={{width:"100%",aspectRatio:"1",borderRadius:5,background:full?col+"35":half?col+"18":T.panel,border:`1px solid ${full?col+"70":half?col+"40":T.border}`,cursor:"pointer",transition:"all .1s",display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,color:full?col:half?col+"80":"transparent",opacity:half?.7:1}}>{cnt>0?cnt:""}</button>
                          <button onClick={()=>{setNoteModal({hid:h.id,date});setNoteText(habitNotes[nk]||"");}} style={{position:"absolute",top:1,right:1,width:5,height:5,borderRadius:"50%",background:hasNote?"#A8C4B4":"#4A4448",border:"none",cursor:"pointer",padding:0,opacity:hasNote?.85:.4}}/>
                        </div>
                      );
                    }
                    if(!hasSubHabits){
                      const on=habitFullDone(h,logs,date);const isTd=date===today;
                      return(
                        <div key={date} style={{position:"relative"}}>
                          <button onClick={()=>toggleLog(h,date)} title={DAYS[i]} style={{width:"100%",aspectRatio:"1",borderRadius:5,background:on?col+"30":T.panel,border:`1px solid ${on?col+"70":isTd?col+"50":T.border}`,cursor:"pointer",transition:"all .1s",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,color:on?col:"transparent"}}>{on?"✦":""}</button>
                          <button onClick={()=>{setNoteModal({hid:h.id,date});setNoteText(habitNotes[nk]||"");}} style={{position:"absolute",top:1,right:1,width:5,height:5,borderRadius:"50%",background:hasNote?"#A8C4B4":"#4A4448",border:"none",cursor:"pointer",padding:0,opacity:hasNote?.85:.38}}/>
                        </div>
                      );
                    }
                    // sub-habits — show partial fill on cell
                    const subDone=habitDone(h,logs,date);const subTotal=h.subHabits.length;const ratio=subDone/subTotal;
                    return <button key={date} onClick={()=>setExpandedHabits(e=>({...e,[h.id]:true}))} style={{width:"100%",aspectRatio:"1",borderRadius:5,background:subDone>0?col+"30":T.panel,border:`1px solid ${subDone>0?col+"70":T.border}`,cursor:"pointer",opacity:ratio===0?1:0.3+ratio*0.7,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,color:subDone>0?col:"transparent"}}>{subDone>0?`${subDone}/${subTotal}`:""}</button>;
                  })}
                </div>
                <div style={{textAlign:"right",fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:T.txtMuted,fontWeight:600}}>
                  {dates.filter(d=>isActiveDay(h,d)&&habitFullDone(h,logs,d)).length}<span style={{color:T.txtMuted}}>/{h.goal||7}</span>
                </div>
              </div>
              {/* Sub-habits expanded */}
              {hasSubHabits&&expanded&&(
                <div style={{borderTop:`1px solid ${T.borderSub}`,padding:"6px 12px 8px 24px",background:T.cardAlt}}>
                  {h.subHabits.map(sh=>(
                    <div key={sh.id} style={{display:"grid",gridTemplateColumns:"80px 1fr",alignItems:"center",gap:10,marginBottom:4}}>
                      <span style={{fontSize:11,color:T.txtSub}}>{sh.label}</span>
                      <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3}}>
                        {dates.map((date,i)=>{
                          const active=isActiveDay(h,date);if(!active)return <div key={date} style={{width:"100%",aspectRatio:"1",borderRadius:4,background:T.panel,opacity:.3}}/>;
                          const on=!!getLog(logs,h.id,date,sh.id);
                          return <button key={date} onClick={()=>toggleLog(h,date,sh.id)} title={DAYS[i]} style={{width:"100%",aspectRatio:"1",borderRadius:4,background:on?col+"30":T.panel,border:`1px solid ${on?col+"60":T.border}`,cursor:"pointer",transition:"all .1s",opacity:on?1:.65,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,color:on?col:"transparent"}}>{on?"✦":""}</button>;
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  // Month summary review — navigable, not locked to the current calendar month.
  const[reviewMonthOff,setReviewMonthOff]=useState(0);
  const nowForReview=new Date();
  const reviewDate=new Date(nowForReview.getFullYear(),nowForReview.getMonth()+reviewMonthOff,1);
  const revMonth=reviewDate.getMonth();const revYear=reviewDate.getFullYear();
  const[strictMode,setStrictMode]=useState(false);// false = flexible (>50% of habits), true = strict (100%)
  const MonthReview=()=>{
    // "Current all-habit streak" — consecutive days ending on the last day
    // of the REVIEWED month (not always today), counting either:
    //  - flexible: days where more than half of active habits were done
    //  - strict: days where every single active habit was done
    // Scoping to the reviewed month means navigating to a past month shows
    // that month's real numbers, not today's, which previously didn't change
    // no matter which month you were looking at.
    const monthEnd=new Date(revYear,revMonth+1,0);
    const monthEndStr=fmtLocalDate(monthEnd<new Date()?monthEnd:new Date());
    const dayQualifies=(date)=>{
      const active=habits.filter(h=>isActiveDay(h,date));
      if(!active.length)return false;
      const doneCount=active.filter(h=>habitFullDone(h,logs,date)).length;
      return strictMode?doneCount===active.length:doneCount>active.length/2;
    };
    const allHabitStreak=()=>{
      let d=new Date(monthEndStr+"T12:00:00");
      const startStr=d.toISOString().split("T")[0];
      if(!dayQualifies(startStr))d.setDate(d.getDate()-1);
      let s=0;
      for(let i=0;i<62;i++){// bounded to ~2 months back, since this is a monthly-scoped stat
        const ds=d.toISOString().split("T")[0];
        if(dayQualifies(ds)){s++;d.setDate(d.getDate()-1);}else break;
      }
      return s;
    };
    const allHabitLongestThisMonth=()=>{
      const start=`${revYear}-${String(revMonth+1).padStart(2,"0")}-01`;
      const end=`${revYear}-${String(revMonth+1).padStart(2,"0")}-${String(new Date(revYear,revMonth+1,0).getDate()).padStart(2,"0")}`;
      const days=dateRange(start,end);
      let best=0,cur=0;
      days.forEach(d=>{if(dayQualifies(d)){cur++;if(cur>best)best=cur;}else cur=0;});
      return best;
    };

    // Per-habit longest streak WITHIN the reviewed month only (not lifetime).
    const monthLongestForHabit=(h)=>{
      const start=`${revYear}-${String(revMonth+1).padStart(2,"0")}-01`;
      const end=`${revYear}-${String(revMonth+1).padStart(2,"0")}-${String(new Date(revYear,revMonth+1,0).getDate()).padStart(2,"0")}`;
      const days=dateRange(start,end);
      let best=0,cur=0;
      days.forEach(d=>{
        if(!isActiveDay(h,d))return;
        if(habitFullDone(h,logs,d)){cur++;if(cur>best)best=cur;}else cur=0;
      });
      return best;
    };
    // Per-habit CURRENT streak as of the end of the reviewed month.
    const monthCurrentForHabit=(h)=>getStreak(h,logs,monthEndStr);

    return(
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
        <div style={{fontSize:13,color:T.txtSub}}>
          {MONTHS[revMonth]} {revYear} — {habits.length} active habits
        </div>
        <div style={{display:"flex",gap:5}}>
          {reviewMonthOff!==0&&<Btn onClick={()=>setReviewMonthOff(0)} color={T.pink} sm>This month</Btn>}
          <Btn onClick={()=>setReviewMonthOff(o=>o-1)} sm>‹</Btn>
          <Btn onClick={()=>setReviewMonthOff(o=>o+1)} sm>›</Btn>
        </div>
      </div>
      <div style={{display:"flex",justifyContent:"flex-end"}}>
        <Btn onClick={()=>setStrictMode(s=>!s)} color={strictMode?T.rose:T.sage} sm>{strictMode?"Strict (all habits)":"Flexible (>50%)"}</Btn>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
        <div style={{padding:"10px 12px",background:T.bg,borderRadius:8,border:`1px solid ${T.border}`}}>
          <div style={{fontSize:10,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace",marginBottom:3}}>CURRENT ALL-HABIT STREAK</div>
          <div style={{fontSize:20,fontFamily:"'DM Serif Display',serif",color:T.pink}}>{allHabitStreak()}d</div>
          <div style={{fontSize:10,color:T.txtMuted,marginTop:2}}>{strictMode?"every habit, consecutive days":">50% of habits, consecutive days"}</div>
        </div>
        <div style={{padding:"10px 12px",background:T.bg,borderRadius:8,border:`1px solid ${T.border}`}}>
          <div style={{fontSize:10,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace",marginBottom:3}}>LONGEST THIS MONTH</div>
          <div style={{fontSize:20,fontFamily:"'DM Serif Display',serif",color:T.lavender}}>{allHabitLongestThisMonth()}d</div>
          <div style={{fontSize:10,color:T.txtMuted,marginTop:2}}>best run within {MONTHS[revMonth]}</div>
        </div>
      </div>
      {(()=>{
        // Which single habit had the longest streak THIS MONTH specifically
        // (not lifetime) — a genuinely different stat from Wrapped's
        // year-level version, so it stays here rather than being redundant.
        const perHabitThisMonth=habits.map(h=>({h,longest:monthLongestForHabit(h)}));
        const best=perHabitThisMonth.reduce((a,b)=>b.longest>a.longest?b:a,{h:null,longest:0});
        if(!best.h||best.longest<=0)return null;
        return(
          <div style={{padding:"10px 14px",background:T.bg,borderRadius:8,border:`1px solid ${T.border}`,display:"flex",alignItems:"center",gap:10}}>
            <span style={{fontSize:18}}>🏆</span>
            <div>
              <div style={{fontSize:10,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace",marginBottom:2}}>LONGEST HABIT STREAK THIS MONTH</div>
              <div style={{fontSize:18,fontFamily:"'DM Serif Display',serif",color:T[best.h.color]||T.pink}}>{best.longest} days <span style={{fontSize:14,color:T.txtSub,fontFamily:"'Inter',sans-serif"}}>· {best.h.label}</span></div>
            </div>
          </div>
        );
      })()}
      {habits.map(h=>{
        const s=monthSummary(h,logs,revYear,revMonth);const col=T[h.color]||T.pink;
        const st=monthCurrentForHabit(h);const lng=monthLongestForHabit(h);
        const hasData=logs.filter(l=>l.habitId===h.id&&l.date.startsWith(`${revYear}-${String(revMonth+1).padStart(2,"0")}`)).length>0;
        return(
          <div key={h.id} style={{padding:"10px 12px",background:T.bg,borderRadius:8,border:`1px solid ${T.border}`}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:6}}>
              <div style={{display:"flex",alignItems:"center",gap:6}}><div style={{width:7,height:7,borderRadius:"50%",background:col}}/><span style={{fontSize:13,color:T.txt,fontWeight:600}}>{h.label}</span>{!hasData&&<Pill color={T.coral} xs>no data</Pill>}</div>
              <span style={{fontFamily:"'DM Serif Display',serif",fontSize:20,color:s.done>0?col:T.txtMuted}}>{s.pct}%</span>
            </div>
            <Bar val={s.done} max={s.total} color={col} h={4}/>
            <div style={{display:"flex",gap:10,marginTop:6,flexWrap:"wrap"}}>
              <span style={{fontSize:11,color:T.txtSub,fontFamily:"'JetBrains Mono',monospace"}}>{s.done}/{s.total} days</span>
              {st>=3&&<span style={{fontSize:11,color:col,fontFamily:"'JetBrains Mono',monospace"}}>⚡{st}d</span>}
              <span style={{fontSize:11,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace"}}>best this month {lng}d</span>
            </div>
          </div>
        );
      })}
    </div>
    );
  };

  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
        <div><div style={{fontSize:22,fontFamily:"'DM Serif Display',serif",color:T.txt}}>Habits</div><div style={{fontSize:12,color:T.txtSub,fontFamily:"'JetBrains Mono',monospace",marginTop:3}}>{weekLabel(off)}</div></div>
        <div style={{display:"flex",gap:5,flexWrap:"wrap",justifyContent:"flex-end"}}>
          <Btn onClick={()=>setHeatMode(h=>h?null:"90d")} color={heatMode?T.pink:undefined} sm>Heatmap</Btn>
          <Btn onClick={()=>setReviewOpen(true)} color={T.lavender} sm>Month review</Btn>
          <Btn onClick={()=>setManageOpen(true)} sm>Manage</Btn>
          {off!==0&&<Btn onClick={()=>setOff(0)} color={T.pink} sm>Today</Btn>}
          <Btn onClick={()=>setOff(o=>o-1)}>‹</Btn><Btn onClick={()=>setOff(o=>o+1)}>›</Btn>
        </div>
      </div>

      {heatMode?<HeatSection/>:(
        <>
          <Card glow={T.pink} style={{marginBottom:14}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}><span style={{fontSize:13,color:T.txtSub}}>Week score</span><span style={{fontFamily:"'DM Serif Display',serif",fontSize:30,color:pct>=80?T.sage:T.pink}}>{pct}%</span></div><Bar val={done} max={total} color={T.pink} grad={T.grad} h={5}/><div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:4,marginTop:10}}>{DAYS.map((d,i)=>{const dn=habits.filter(h=>isActiveDay(h,dates[i])&&habitFullDone(h,logs,dates[i])).length;const ac=habits.filter(h=>isActiveDay(h,dates[i])).length;const isTd=dates[i]===today;return(<div key={d} style={{textAlign:"center",padding:"5px 2px",borderRadius:6,background:isTd?T.pink+"15":T.bg,border:`1px solid ${isTd?T.pink+"40":T.border}`}}><div style={{fontSize:9,fontFamily:"'JetBrains Mono',monospace",color:isTd?T.pink:T.txtMuted}}>{d}</div><div style={{fontSize:11,fontWeight:600,color:dn===ac&&ac>0?T.sage:T.txtSub}}>{dn}/{ac}</div></div>);})} </div></Card>
          <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:3,marginBottom:8,paddingLeft:172}}>{DAYS.map(d=><div key={d} style={{textAlign:"center",fontSize:9,fontFamily:"'JetBrains Mono',monospace",color:T.txtMuted}}>{d}</div>)}</div>
          {renderSection("daily","Daily")}
          {renderSection("devotional","Devotional")}
        </>
      )}

      {/* Note modal */}
      <Modal open={!!noteModal} onClose={()=>setNoteModal(null)} title={`Note — ${noteModal?.date}`} width={360}>
        <Inp multi value={noteText} onChange={e=>setNoteText(e.target.value)} placeholder="Quick note for this day…" rows={3}/>
        <Btn onClick={()=>{if(!noteModal)return;setData(d=>({...d,habitNotes:{...d.habitNotes,[`${noteModal.hid}_${noteModal.date}`]:noteText}}));setNoteModal(null);setNoteText("");}} color={T.pink} full style={{marginTop:10}}>Save</Btn>
      </Modal>

      {/* Edit habit modal */}
      <EditModal/>

      {/* Manage / add habits */}
      <Modal open={manageOpen} onClose={()=>setManageOpen(false)} title="Manage Habits">
        <div style={{marginBottom:14}}>
          {allHabits.map((h,idx)=>{const col=T[h.color]||T.pink;return(
            <div key={h.id} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 0",borderBottom:`1px solid ${T.border}`,opacity:h.archived?.5:1}}>
              <div style={{width:8,height:8,borderRadius:"50%",background:col,flexShrink:0}}/>
              <div style={{flex:1}}><div style={{fontSize:12,color:T.txt}}>{h.label}{h.archived&&<span style={{fontSize:10,color:T.txtMuted,marginLeft:6}}>[archived]</span>}</div></div>
              <Btn onClick={()=>setEditModal(h)} sm color={T.lavender}>Edit</Btn>
              {h.archived&&<Btn onClick={()=>setHabits(allHabits.map(x=>x.id===h.id?{...x,archived:false}:x))} sm color={T.sage}>Restore</Btn>}
              <button onClick={()=>setHabits(allHabits.filter((_,j)=>j!==idx))} style={{background:"none",border:"none",color:T.rose,cursor:"pointer",fontSize:16}}>×</button>
            </div>
          );})}
        </div>
        <div style={{paddingTop:12,borderTop:`1px solid ${T.border}`}}>
          <Label>Add new habit</Label>
          <div style={{display:"flex",flexDirection:"column",gap:7}}>
            <Inp value={newH.label} onChange={e=>setNewH(h=>({...h,label:e.target.value}))} placeholder="Label"/>
            <div style={{display:"flex",gap:6}}>
              <select value={newH.color} onChange={e=>setNewH(h=>({...h,color:e.target.value}))} style={{flex:1,background:T.bg,border:`1px solid ${T.border}`,borderRadius:7,color:T.txt,padding:"7px 9px",fontSize:12}}>{ACC.map(c=><option key={c}>{c}</option>)}</select>
              <select value={newH.section} onChange={e=>setNewH(h=>({...h,section:e.target.value}))} style={{flex:1,background:T.bg,border:`1px solid ${T.border}`,borderRadius:7,color:T.txt,padding:"7px 9px",fontSize:12}}><option value="daily">Daily</option><option value="devotional">Devotional</option></select>
              <select value={newH.goal} onChange={e=>setNewH(h=>({...h,goal:Number(e.target.value)}))} style={{width:65,background:T.bg,border:`1px solid ${T.border}`,borderRadius:7,color:T.txt,padding:"7px 9px",fontSize:12}}>{[1,2,3,4,5,6,7].map(n=><option key={n} value={n}>{n}</option>)}</select>
            </div>
            <Btn onClick={()=>{if(!newH.label.trim())return;setHabits([...allHabits,{...newH,id:`h${Date.now()}`,subHabits:newH.subHabits.length?newH.subHabits:[]}]);setNewH({label:"",sub:"",color:"pink",section:"daily",goal:7,goalType:"daily",countTarget:2,weekDays:[0,1,2,3,4,5,6],subHabits:[]});}} color={T.pink} full>Add habit</Btn>
          </div>
        </div>
      </Modal>

      {/* Month review modal */}
      <Modal open={reviewOpen} onClose={()=>{setReviewOpen(false);setReviewMonthOff(0);}} title={`${MONTHS[revMonth]} ${revYear} — Habit review`} width={520}>
        <MonthReview/>
      </Modal>
    </div>
  );
}

function YearWrapped({data,habits,logs,year}){
  const T=useT();
  const yearDates=dateRange(`${year}-01-01`,`${year}-12-31`);
  const yearLogs=logs.filter(l=>l&&l.date&&l.date.startsWith(String(year)));

  const isActiveOn=(h,date)=>{
    if(h.goalType==="weekly"&&h.weekDays){
      const dow=(new Date(date+"T12:00:00").getDay()+6)%7;
      return h.weekDays.includes(dow);
    }
    if(h.startDate&&date<h.startDate)return false;
    if(h.endDate&&date>h.endDate)return false;
    return true;
  };
  const fullDaysCount=yearDates.filter(d=>habits.length>0&&habits.every(h=>!isActiveOn(h,d)||habitFullDone(h,logs,d))).length;
  const totalCompletions=yearLogs.length;

  const perHabitBest=habits.map(h=>{
    let best=0,cur=0;
    yearDates.forEach(d=>{
      if(!isActiveOn(h,d))return;
      if(habitFullDone(h,logs,d)){cur++;if(cur>best)best=cur;}else cur=0;
    });
    return{h,best};
  }).sort((a,b)=>b.best-a.best);
  const topHabit=perHabitBest[0];

  const countsByHabit=habits.map(h=>({h,count:yearLogs.filter(l=>l.habitId===h.id).length})).sort((a,b)=>b.count-a.count);
  const mostConsistent=countsByHabit[0];
  const leastConsistent=[...countsByHabit].reverse().find(c=>c.count>0);

  // Per-month consistency breakdown, so the year isn't just one flat number.
  const monthBreakdown=Array.from({length:12},(_,m)=>{
    const s=habits.reduce((acc,h)=>{const ms=monthSummary(h,logs,year,m);return{done:acc.done+ms.done,total:acc.total+ms.total};},{done:0,total:0});
    return{month:m,pct:s.total?Math.round((s.done/s.total)*100):0};
  });
  const bestMonth=monthBreakdown.reduce((a,b)=>b.pct>a.pct?b:a,monthBreakdown[0]);

  // Quarterly goals across this year's 4 quarters.
  const yearQuarterKeys=[1,2,3,4].map(q=>`${year}-Q${q}`);
  const allQGoals=yearQuarterKeys.flatMap(qk=>(data.quarters?.[qk]?.goals||[]));
  const qGoalsDone=allQGoals.filter(g=>g.done).length;
  const yearWins=yearQuarterKeys.flatMap(qk=>(data.quarters?.[qk]?.achievements||[]));
  const yearSavings=yearQuarterKeys.reduce((s,qk)=>s+(data.quarters?.[qk]?.savings||0),0);

  // Yearly manifesto goals.
  const yk=`year-${year}`;
  const yGoals=data.yearly?.[yk]?.goals||[];
  const yGoalsDone=yGoals.filter(g=>g.done).length;
  const hasLetter=!!data.yearly?.[yk]?.letter;

  // Projects started or completed this year.
  const projectsStarted=(data.projects||[]).filter(p=>p.startDate?.startsWith(String(year)));
  const projectsCompleted=(data.projects||[]).filter(p=>p.completedDate?.startsWith(String(year)));

  // Bucket list items completed this year (main list + any extra lists like China).
  const bucketCompleted=(data.bucketList||[]).filter(it=>it.completedAt?.startsWith(String(year)));
  const extraBucketCompleted=Object.values(data.extraBuckets||{}).flatMap(list=>(Array.isArray(list)?list:[]).filter(it=>it.completedAt?.startsWith(String(year))));
  const totalBucketCompleted=bucketCompleted.length+extraBucketCompleted.length;

  // Books read this year (any week whose "book" was set — approximates via weeks data).
  const booksThisYear=[...new Set(Object.entries(data.weeks||{})
    .filter(([wk])=>wk.startsWith(`week-${year}`))
    .map(([,w])=>w.book?.title)
    .filter(Boolean)
  )];

  // Verses added this year.
  const versesAdded=(data.verses||[]).filter(v=>v.addedAt?.startsWith(String(year))).length;

  // Money: sum income/expenses across all 12 months of this year.
  let yearIncome=0,yearExpenses=0;
  for(let m=1;m<=12;m++){
    const mk=`money-${year}-${String(m).padStart(2,"0")}`;
    const md=data.money?.[mk];
    if(md){
      yearIncome+=(md.income||[]).reduce((s,i)=>s+Number(i.amount),0);
      yearExpenses+=(md.expenses||[]).reduce((s,e)=>s+Number(e.amount),0);
    }
  }

  // Activities logged this year.
  const activitiesThisYear=(data.activityLog||[]).filter(a=>a.date?.startsWith(String(year)));
  const activityCounts=Object.entries(
    activitiesThisYear.reduce((acc,a)=>{acc[a.name]=(acc[a.name]||0)+1;return acc;},{})
  ).sort((a,b)=>b[1]-a[1]);

  const heatColorFor=(date)=>{
    const active=habits.filter(h=>isActiveOn(h,date));
    if(!active.length)return null;
    const doneCount=active.filter(h=>habitFullDone(h,logs,date)).length;
    if(!doneCount)return null;
    const ratio=doneCount/active.length;
    if(ratio>=1)return T.sage;
    if(ratio>=0.5)return T.pink;
    return T.lavender+"80";
  };
  const renderSquare=(date,size=9)=>{
    const col=heatColorFor(date);
    return <div key={date} title={date} style={{width:size,height:size,borderRadius:2,background:col||T.border,opacity:col?1:0.2,flexShrink:0}}/>;
  };

  const StatCard=({icon,label,value,sub,color})=>(
    <div style={{padding:"14px 16px",background:T.bg,borderRadius:10,border:`1px solid ${T.border}`,display:"flex",alignItems:"center",gap:12}}>
      {icon&&<span style={{fontSize:22,flexShrink:0}}>{icon}</span>}
      <div>
        <div style={{fontSize:10,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace",marginBottom:2,letterSpacing:".05em"}}>{label}</div>
        <div style={{fontSize:19,fontFamily:"'DM Serif Display',serif",color:color||T.txt}}>{value}{sub&&<span style={{fontSize:14,color:T.txtSub,fontFamily:"'Inter',sans-serif"}}> {sub}</span>}</div>
      </div>
    </div>
  );
  const SectionLabel=({children})=>(
    <div style={{fontSize:10,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace",letterSpacing:".08em",textTransform:"uppercase",marginTop:6,marginBottom:2}}>{children}</div>
  );

  return(
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      <div style={{fontSize:13,color:T.txtSub,lineHeight:1.6}}>Everything from your {year} — habits, goals, projects, reading, and more.</div>

      <SectionLabel>Habits</SectionLabel>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
        <StatCard label="FULLY COMPLETE DAYS" value={fullDaysCount} color={T.pink}/>
        <StatCard label="CHECK-INS LOGGED" value={totalCompletions} color={T.lavender}/>
      </div>
      {topHabit&&topHabit.best>0&&<StatCard icon="🏆" label="LONGEST STREAK OF THE YEAR" value={`${topHabit.best} days`} sub={`· ${topHabit.h.label}`} color={T[topHabit.h.color]||T.pink}/>}
      {mostConsistent&&mostConsistent.count>0&&<StatCard icon="✦" label="MOST-LOGGED HABIT" value={mostConsistent.h.label} sub={`· ${mostConsistent.count} times`} color={T[mostConsistent.h.color]||T.pink}/>}
      {bestMonth&&bestMonth.pct>0&&<StatCard icon="📅" label="STRONGEST MONTH" value={MONTHS[bestMonth.month]} sub={`· ${bestMonth.pct}% complete`} color={T.sage}/>}

      <div style={{padding:"14px 16px",background:T.bg,borderRadius:10,border:`1px solid ${T.border}`}}>
        <div style={{fontSize:10,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace",marginBottom:8}}>THE YEAR AT A GLANCE</div>
        <YearHeatGrid dates={yearDates} render={renderSquare}/>
      </div>

      {(allQGoals.length>0||yGoals.length>0)&&<>
        <SectionLabel>Goals</SectionLabel>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          {allQGoals.length>0&&<StatCard label="QUARTERLY GOALS DONE" value={`${qGoalsDone}/${allQGoals.length}`} color={T.blue}/>}
          {yGoals.length>0&&<StatCard label="YEARLY GOALS DONE" value={`${yGoalsDone}/${yGoals.length}`} color={T.coral}/>}
        </div>
      </>}

      {(projectsStarted.length>0||projectsCompleted.length>0)&&<>
        <SectionLabel>Projects</SectionLabel>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <StatCard label="PROJECTS STARTED" value={projectsStarted.length} color={T.lavender}/>
          <StatCard label="PROJECTS COMPLETED" value={projectsCompleted.length} color={T.sage}/>
        </div>
      </>}

      {totalBucketCompleted>0&&<StatCard icon="✓" label="BUCKET LIST ITEMS COMPLETED" value={totalBucketCompleted} color={T.pink}/>}

      {(booksThisYear.length>0||versesAdded>0)&&<>
        <SectionLabel>Reading & reflection</SectionLabel>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          {booksThisYear.length>0&&<StatCard label="BOOKS READ" value={booksThisYear.length} color={T.rose}/>}
          {versesAdded>0&&<StatCard label="VERSES ADDED" value={versesAdded} color={T.lavender}/>}
        </div>
      </>}

      {(yearIncome>0||yearExpenses>0||yearSavings>0)&&<>
        <SectionLabel>Money</SectionLabel>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          <StatCard label="SAVED THIS YEAR" value={`£${yearSavings.toLocaleString()}`} color={T.sage}/>
          <StatCard label="NET (INCOME − SPENT)" value={`£${(yearIncome-yearExpenses).toLocaleString()}`} color={yearIncome>=yearExpenses?T.sage:T.rose}/>
        </div>
      </>}

      {activityCounts.length>0&&<>
        <SectionLabel>Activities logged</SectionLabel>
        <div style={{padding:"12px 16px",background:T.bg,borderRadius:10,border:`1px solid ${T.border}`,display:"flex",flexWrap:"wrap",gap:6}}>
          {activityCounts.slice(0,10).map(([name,count])=><Pill key={name} color={T.blue}>{name} × {count}</Pill>)}
        </div>
      </>}

      {yearWins.length>0&&<>
        <SectionLabel>Wins ✦</SectionLabel>
        <div style={{padding:"14px 16px",background:T.bg,borderRadius:10,border:`1px solid ${T.border}`}}>
          <div style={{display:"flex",flexDirection:"column",gap:5}}>
            {yearWins.slice(0,10).map((w,i)=><div key={i} style={{fontSize:12,color:T.txtSub}}>· {w.text||w}</div>)}
            {yearWins.length>10&&<div style={{fontSize:11,color:T.txtMuted}}>+{yearWins.length-10} more</div>}
          </div>
        </div>
      </>}

      {hasLetter&&<div style={{padding:"12px 16px",background:T.bg,borderRadius:10,border:`1px solid ${T.border}`,fontSize:12,color:T.txtSub,fontStyle:"italic"}}>You wrote a letter to your future self this year — find it on the Year page. ✉</div>}

      <div style={{textAlign:"center",fontSize:12,color:T.txtMuted,fontStyle:"italic",paddingTop:6}}>Here's to {year+1} ✦</div>
    </div>
  );
}
// ─── Projects ──────────────────────────────────────────────────────────────────
const PSTATUSES=["Active","On hold","Done","Archived"];const PSC={Active:"pink","On hold":"coral",Done:"sage",Archived:"txtMuted"};
function Projects({data,setData}){
  const T=useT();const projects=data.projects||[];const[activeId,setActiveId]=useState(null);const[filter,setFilter]=useState("Active");const[newP,setNewP]=useState({name:"",description:"",status:"Active",category:"Personal",color:"pink"});const[newTask,setNewTask]=useState({text:"",dueDate:""});const[newNote,setNewNote]=useState("");
  const allGoals=[...(Object.values(data.quarters||{}).flatMap(q=>(q.goals||[]).map(g=>({...g,src:"Q"})))),...(Object.values(data.yearly||{}).flatMap(y=>(y.goals||[]).map(g=>({...g,src:"Y"}))))];
  const addP=()=>{if(!newP.name.trim())return;setData(d=>({...d,projects:[...(d.projects||[]),{...newP,id:Date.now(),tasks:[],notes:[],startDate:todayStr(),completedDate:null,linkedGoalId:null}]}));setNewP({name:"",description:"",status:"Active",category:"Personal",color:"pink"});};
  const active=projects.find(p=>p.id===activeId);
  const updP=patch=>setData(d=>({...d,projects:d.projects.map(p=>p.id===activeId?{...p,...patch}:p)}));
  const setStatus=status=>{
    const patch={status};
    if(status==="Done"&&!active.completedDate)patch.completedDate=todayStr();
    if(status!=="Done")patch.completedDate=null;
    updP(patch);
  };
  const{onDragStart:tDs,onDragOver:tDo,onDragEnd:tDe}=useDragList(active?.tasks||[],arr=>updP({tasks:arr}));
  const addTask=()=>{if(!newTask.text.trim())return;updP({tasks:[...(active.tasks||[]),{id:Date.now(),text:newTask.text.trim(),done:false,dueDate:newTask.dueDate||null}]});setNewTask({text:"",dueDate:""});};
  const filtered=projects.filter(p=>filter==="All"||p.status===filter);
  const{onDragStart:pDs,onDragOver:pDo,onDragEnd:pDe}=useDragList(filtered,arr=>{const rest=projects.filter(p=>!filtered.find(f=>f.id===p.id));setData(d=>({...d,projects:[...arr,...rest]}));});

  if(activeId&&active){
    const col=T[active.color]||T.pink;const at=active.tasks||[];const ad=at.filter(t=>t.done).length;const ao=at.filter(t=>!t.done&&t.dueDate&&t.dueDate<todayStr());const linked=allGoals.find(g=>g.id===active.linkedGoalId);
    return(
      <div>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:20}}>
          <Btn onClick={()=>setActiveId(null)}>← Back</Btn>
          <div style={{flex:1}}>
            <EditableText value={active.name} onChange={v=>updP({name:v})} style={{fontSize:22,fontFamily:"'DM Serif Display',serif",color:T.txt}}/>
            <div style={{display:"flex",gap:6,alignItems:"center",marginTop:4,flexWrap:"wrap"}}>
              <Pill color={T[PSC[active.status]]||T.pink}>{active.status}</Pill>
              <select value={active.category} onChange={e=>updP({category:e.target.value})} style={{background:"transparent",border:"none",color:T[CAT_COL[active.category]]||T.pink,fontSize:10,fontFamily:"'JetBrains Mono',monospace",cursor:"pointer"}}>{CATS.map(c=><option key={c}>{c}</option>)}</select>
              <span style={{fontSize:11,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace"}}>Started</span>
              <input type="date" value={active.startDate||todayStr()} onChange={e=>updP({startDate:e.target.value})} style={{background:"transparent",border:"none",color:T.txtMuted,fontSize:11,fontFamily:"'JetBrains Mono',monospace"}}/>
              {active.completedDate&&<><span style={{fontSize:11,color:T.sage,fontFamily:"'JetBrains Mono',monospace"}}>· Completed</span><input type="date" value={active.completedDate} onChange={e=>updP({completedDate:e.target.value})} style={{background:"transparent",border:"none",color:T.sage,fontSize:11,fontFamily:"'JetBrains Mono',monospace"}}/></>}
              {linked&&<Pill color={T.coral}>↑ {linked.text?.slice(0,24)}</Pill>}
            </div>
          </div>
          <select value={active.status} onChange={e=>setStatus(e.target.value)} style={{background:T.bg,border:`1px solid ${T.border}`,borderRadius:8,color:T.txt,padding:"7px 10px",fontSize:12,cursor:"pointer"}}>{PSTATUSES.map(s=><option key={s}>{s}</option>)}</select>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
          <Card accent={col}><Label color={col}>Description</Label><EditableText value={active.description||""} onChange={v=>updP({description:v})} multiline placeholder="What is this project?" style={{fontSize:13,minHeight:40,display:"block"}}/><div style={{marginTop:12}}><Label>Link to goal</Label><select value={active.linkedGoalId||""} onChange={e=>updP({linkedGoalId:e.target.value||null})} style={{width:"100%",background:T.bg,border:`1px solid ${T.border}`,borderRadius:7,color:T.txt,padding:"7px 9px",fontSize:12}}><option value="">— None —</option>{allGoals.map(g=><option key={g.id} value={g.id}>[{g.src}] {g.text?.slice(0,38)}</option>)}</select></div></Card>
          <Card style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:8}}><svg width={86} height={86}><circle cx={43} cy={43} r={36} fill="none" stroke={T.border} strokeWidth={7}/><circle cx={43} cy={43} r={36} fill="none" stroke={col} strokeWidth={7} strokeDasharray={2*Math.PI*36} strokeDashoffset={2*Math.PI*36*(1-(at.length?ad/at.length:0))} strokeLinecap="round" transform="rotate(-90 43 43)" style={{transition:"stroke-dashoffset .5s"}}/><text x={43} y={47} textAnchor="middle" fill={col} fontSize={17} fontFamily="'DM Serif Display',serif">{at.length?Math.round((ad/at.length)*100):0}%</text></svg><div style={{fontSize:12,color:T.txtSub,fontFamily:"'JetBrains Mono',monospace"}}>{ad}/{at.length} tasks</div>{ao.length>0&&<Pill color={T.rose}>⚠ {ao.length} overdue</Pill>}</Card>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <Card><Label color={T.sage}>Tasks {at.length>0&&<Pill color={T.sage}>{ad}/{at.length}</Pill>}</Label>{at.length>0&&<div style={{marginBottom:10}}><Bar val={ad} max={at.length} color={T.sage} h={3}/></div>}<div style={{display:"flex",flexDirection:"column",gap:7,marginBottom:10}}>{at.map((t,i)=>{const od=!t.done&&t.dueDate&&t.dueDate<todayStr();return(<div key={t.id} draggable onDragStart={tDs(i)} onDragOver={tDo(i)} onDragEnd={tDe} style={{display:"flex",alignItems:"center",gap:8}}><span style={{color:T.border,fontSize:12,cursor:"grab"}}>⠿</span><Checkbox checked={t.done} onChange={()=>updP({tasks:at.map(x=>x.id===t.id?{...x,done:!x.done}:x)})} color={T.sage}/><div style={{flex:1}}><EditableText value={t.text} onChange={v=>updP({tasks:at.map(x=>x.id===t.id?{...x,text:v}:x)})} style={{fontSize:13,textDecoration:t.done?"line-through":"none",color:t.done?T.txtMuted:T.txt}}/>{t.dueDate&&<div style={{fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:od?T.rose:T.txtMuted}}>Due {t.dueDate}{od?" ⚠":""}</div>}</div><button onClick={()=>updP({tasks:at.filter(x=>x.id!==t.id)})} style={{background:"none",border:"none",color:T.txtMuted,cursor:"pointer",fontSize:16}}>×</button></div>);})}</div><div style={{display:"flex",gap:6}}><Inp value={newTask.text} onChange={e=>setNewTask(n=>({...n,text:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&addTask()} placeholder="Task…" style={{flex:1}}/><Inp type="date" value={newTask.dueDate} onChange={e=>setNewTask(n=>({...n,dueDate:e.target.value}))} style={{width:130}}/><Btn onClick={addTask} color={T.sage}>+</Btn></div></Card>
          <Card><Label color={T.coral}>Notes</Label><div style={{display:"flex",flexDirection:"column",gap:7,marginBottom:10,maxHeight:200,overflowY:"auto"}}>{(active.notes||[]).map(n=><div key={n.id} style={{padding:"7px 10px",background:T.bg,borderRadius:7,border:`1px solid ${T.border}`}}><EditableText value={n.text} onChange={v=>updP({notes:active.notes.map(x=>x.id===n.id?{...x,text:v}:x)})} multiline style={{fontSize:12,lineHeight:1.5,marginBottom:3,display:"block"}}/><div style={{display:"flex",justifyContent:"space-between"}}><span style={{fontSize:10,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace"}}>{n.date}</span><button onClick={()=>updP({notes:active.notes.filter(x=>x.id!==n.id)})} style={{background:"none",border:"none",color:T.txtMuted,cursor:"pointer",fontSize:13}}>×</button></div></div>)}</div><div style={{display:"flex",gap:6}}><Inp value={newNote} onChange={e=>setNewNote(e.target.value)} onKeyDown={e=>e.key==="Enter"&&newNote.trim()&&(updP({notes:[...(active.notes||[]),{id:Date.now(),text:newNote.trim(),date:todayStr()}]}),setNewNote(""))} placeholder="Add note…"/><Btn onClick={()=>newNote.trim()&&(updP({notes:[...(active.notes||[]),{id:Date.now(),text:newNote.trim(),date:todayStr()}]}),setNewNote(""))} color={T.coral}>+</Btn></div></Card>
        </div>
      </div>
    );
  }
  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}><div style={{fontSize:22,fontFamily:"'DM Serif Display',serif",color:T.txt}}>Projects</div><div style={{display:"flex",gap:5,flexWrap:"wrap"}}>{["All","Active","On hold","Done","Archived"].map(s=><Btn key={s} onClick={()=>setFilter(s)} color={filter===s?T.pink:undefined} sm>{s}</Btn>)}</div></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12}}>
        {filtered.map((p,idx)=>{const col=T[p.color]||T.pink;const pt=p.tasks||[];const pd=pt.filter(t=>t.done).length;const po=pt.filter(t=>!t.done&&t.dueDate&&t.dueDate<todayStr()).length;return(
          <div key={p.id} draggable onDragStart={pDs(idx)} onDragOver={pDo(idx)} onDragEnd={pDe} onClick={()=>setActiveId(p.id)} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:14,padding:"14px 16px",cursor:"pointer",textAlign:"left",transition:"all .15s",borderLeftColor:col,borderLeftWidth:3}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}><div style={{display:"flex",alignItems:"center",gap:6,flex:1,marginRight:8}}><span style={{color:T.border,fontSize:11,cursor:"grab"}}>⠿</span><div style={{fontSize:14,fontWeight:600,color:T.txt,lineHeight:1.3}}>{p.name}</div></div><Pill color={T[PSC[p.status]]||T.pink}>{p.status}</Pill></div>
            {p.description&&<div style={{fontSize:12,color:T.txtSub,marginBottom:8,lineHeight:1.4}}>{p.description.slice(0,70)}{p.description.length>70?"…":""}</div>}
            {pt.length>0&&<><Bar val={pd} max={pt.length} color={col} h={3}/><div style={{display:"flex",justifyContent:"space-between",marginTop:4}}><span style={{fontSize:10,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace"}}>{pd}/{pt.length} tasks</span>{po>0&&<Pill color={T.rose} xs>⚠{po}</Pill>}</div></>}
            <div style={{fontSize:10,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace",marginTop:6}}>{p.category} · {p.startDate}{p.completedDate?` → ${p.completedDate}`:""}</div>
          </div>
        );})}
        <div style={{background:T.card,border:`1px dashed ${T.border}`,borderRadius:14,padding:"14px 16px"}}><div style={{fontSize:10,color:T.txtMuted,marginBottom:10,fontFamily:"'JetBrains Mono',monospace",textTransform:"uppercase",letterSpacing:".08em"}}>New project</div><div style={{display:"flex",flexDirection:"column",gap:7}}><Inp value={newP.name} onChange={e=>setNewP(p=>({...p,name:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&addP()} placeholder="Project name…"/><div style={{display:"flex",gap:6}}><select value={newP.category} onChange={e=>setNewP(p=>({...p,category:e.target.value}))} style={{flex:1,background:T.bg,border:`1px solid ${T.border}`,borderRadius:7,color:T.txt,padding:"6px 9px",fontSize:12}}>{CATS.map(c=><option key={c}>{c}</option>)}</select><select value={newP.color} onChange={e=>setNewP(p=>({...p,color:e.target.value}))} style={{flex:1,background:T.bg,border:`1px solid ${T.border}`,borderRadius:7,color:T.txt,padding:"6px 9px",fontSize:12}}>{ACC.map(c=><option key={c}>{c}</option>)}</select></div><Btn onClick={addP} color={T.pink} full>Add project</Btn></div></div>
      </div>
    </div>
  );
}
// ─── Bible ────────────────────────────────────────────────────────────────────
const DEFAULT_VTAGS=["Daily","Season","To live by","Comfort","Strength","Gratitude","Wisdom","Identity","Peace"];
function Bible({data,setData}){
  const T=useT();const verses=data.verses||[];const vtags=data.verseTags||DEFAULT_VTAGS;
  const[addOpen,setAddOpen]=useState(false);const[nV,setNV]=useState({reference:"",text:"",tag:vtags[0],note:""});
  const[search,setSearch]=useState("");const[tf,setTf]=useState("All");const[mem,setMem]=useState(false);const[rev,setRev]=useState({});
  const[newTag,setNewTag]=useState("");const[manageTagsOpen,setManageTagsOpen]=useState(false);
  const doy=Math.floor((new Date()-new Date(new Date().getFullYear(),0,0))/(1000*60*60*24));const dvs=verses.filter(v=>v.daily||v.tag==="Daily");const dv=dvs.length?dvs[doy%dvs.length]:null;
  const filt=verses.filter(v=>(tf==="All"||v.tag===tf)&&(search===""||v.reference.toLowerCase().includes(search.toLowerCase())||v.text.toLowerCase().includes(search.toLowerCase())));
  const add=()=>{if(!nV.reference.trim()||!nV.text.trim())return;setData(d=>({...d,verses:[...(d.verses||[]),{...nV,id:Date.now(),addedAt:todayStr()}]}));setNV({reference:"",text:"",tag:vtags[0],note:""});setAddOpen(false);};
  const setVTags=arr=>setData(d=>({...d,verseTags:arr}));
  const sel={width:"100%",background:T.bg,border:`1px solid ${T.border}`,borderRadius:7,color:T.txt,padding:"7px 9px",fontSize:12};
  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}><div style={{fontSize:22,fontFamily:"'DM Serif Display',serif",color:T.txt}}>Bible Verses</div><div style={{display:"flex",gap:6}}><Btn onClick={()=>setManageTagsOpen(true)} sm>Categories</Btn><Btn onClick={()=>setMem(m=>!m)} color={mem?T.lavender:undefined} sm>Memory {mem?"on":"off"}</Btn><Btn onClick={()=>setAddOpen(true)} color={T.lavender}>+ Add verse</Btn></div></div>
      {dv&&<Card pat="cross" patC={PH} glow={T.lavender} style={{marginBottom:14,padding:"20px 22px"}}><Label color={T.lavender}>✦ Daily verse</Label><div style={{fontSize:17,fontFamily:"'DM Serif Display',serif",color:T.txt,lineHeight:1.8,marginBottom:10,fontStyle:"italic"}}>"{dv.text}"</div><div style={{fontSize:13,color:T.lavender,fontFamily:"'JetBrains Mono',monospace",fontWeight:600}}>— {dv.reference}</div>{dv.note&&<div style={{fontSize:12,color:T.txtSub,marginTop:8,lineHeight:1.5,borderTop:`1px solid ${T.border}`,paddingTop:8}}>{dv.note}</div>}</Card>}
      <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:12}}><div style={{flex:1,minWidth:180}}><Inp value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search verses…"/></div><div style={{display:"flex",gap:4,flexWrap:"wrap"}}>{["All",...vtags].map(t=><Btn key={t} onClick={()=>setTf(t)} color={tf===t?T.lavender:undefined} sm>{t}</Btn>)}</div></div>
      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        {filt.length===0&&<div style={{textAlign:"center",padding:32,color:T.txtMuted,fontSize:13}}>{verses.length===0?"Add your first verse.":"No verses match."}</div>}
        {filt.map(v=>(
          <Card key={v.id} pat="dots" patC={PH}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
              <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>
                {!mem&&<EditableText value={v.reference} onChange={val=>setData(d=>({...d,verses:d.verses.map(x=>x.id===v.id?{...x,reference:val}:x)}))} style={{fontSize:13,fontWeight:700,color:T.lavender,fontFamily:"'JetBrains Mono',monospace"}}/>}
                {mem&&(rev[v.id]?<span style={{fontSize:13,fontWeight:700,color:T.lavender,fontFamily:"'JetBrains Mono',monospace"}}>{v.reference}</span>:<Btn onClick={()=>setRev(r=>({...r,[v.id]:true}))} color={T.lavender} sm>Reveal</Btn>)}
                <select value={v.tag} onChange={e=>setData(d=>({...d,verses:d.verses.map(x=>x.id===v.id?{...x,tag:e.target.value}:x)}))} style={{background:T.lavender+"20",border:`1px solid ${T.lavender}35`,borderRadius:20,color:T.lavender,fontSize:10,fontFamily:"'JetBrains Mono',monospace",padding:"2px 6px",cursor:"pointer"}}>{vtags.map(t=><option key={t}>{t}</option>)}</select>
                {v.weekPin&&<Pill color={T.pink}>📅 pinned</Pill>}
              </div>
              <div style={{display:"flex",gap:5,flexShrink:0}}>
                <Btn sm onClick={()=>setData(d=>({...d,verses:d.verses.map(x=>x.id===v.id?{...x,weekPin:!x.weekPin}:({...x,weekPin:false}))}))} color={v.weekPin?T.pink:undefined}>{v.weekPin?"★":"☆"} Week pin</Btn>
                <Btn sm onClick={()=>setData(d=>({...d,verses:d.verses.map(x=>x.id===v.id?{...x,daily:!x.daily}:x)}))} color={v.daily?T.coral:undefined}>{v.daily?"★":"☆"}</Btn>
                <button onClick={()=>setData(d=>({...d,verses:d.verses.filter(x=>x.id!==v.id)}))} style={{background:"none",border:"none",color:T.txtMuted,cursor:"pointer",fontSize:16}}>×</button>
              </div>
            </div>
            <EditableText value={v.text} onChange={val=>setData(d=>({...d,verses:d.verses.map(x=>x.id===v.id?{...x,text:val}:x)}))} multiline style={{fontSize:14,color:T.txt,lineHeight:1.8,fontStyle:"italic",display:"block",marginBottom:v.note?8:0}}/>
            <EditableText value={v.note||""} onChange={val=>setData(d=>({...d,verses:d.verses.map(x=>x.id===v.id?{...x,note:val}:x)}))} multiline placeholder="Add a personal note…" small style={{fontSize:12,color:T.txtSub,lineHeight:1.5,borderTop:`1px solid ${T.border}`,paddingTop:8,marginTop:4,display:"block"}}/>
          </Card>
        ))}
      </div>
      <Modal open={addOpen} onClose={()=>setAddOpen(false)} title="Add verse">
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          <div><Label>Reference</Label><Inp value={nV.reference} onChange={e=>setNV(v=>({...v,reference:e.target.value}))} placeholder="e.g. Psalm 23:1"/></div>
          <div><Label>Verse text</Label><Inp multi value={nV.text} onChange={e=>setNV(v=>({...v,text:e.target.value}))} placeholder="Paste or type the verse…" rows={3}/></div>
          <div><Label>Category</Label><select value={nV.tag} onChange={e=>setNV(v=>({...v,tag:e.target.value}))} style={sel}>{vtags.map(t=><option key={t}>{t}</option>)}</select></div>
          <div><Label>Personal note (optional)</Label><Inp multi value={nV.note} onChange={e=>setNV(v=>({...v,note:e.target.value}))} placeholder="What this means to you…" rows={2}/></div>
          <Btn onClick={add} color={T.lavender} full style={{marginTop:4}}>Save verse</Btn>
        </div>
      </Modal>
      <Modal open={manageTagsOpen} onClose={()=>setManageTagsOpen(false)} title="Verse categories">
        {vtags.map((t,i)=><div key={t} style={{display:"flex",alignItems:"center",gap:8,padding:"7px 0",borderBottom:`1px solid ${T.border}`}}><EditableText value={t} onChange={val=>setVTags(vtags.map((x,j)=>j===i?val:x))} style={{flex:1,fontSize:13}}/><button onClick={()=>setVTags(vtags.filter((_,j)=>j!==i))} style={{background:"none",border:"none",color:T.rose,cursor:"pointer",fontSize:16}}>×</button></div>)}
        <div style={{display:"flex",gap:6,marginTop:10}}><Inp value={newTag} onChange={e=>setNewTag(e.target.value)} onKeyDown={e=>e.key==="Enter"&&newTag.trim()&&(setVTags([...vtags,newTag.trim()]),setNewTag(""))} placeholder="New category…"/><Btn onClick={()=>{if(newTag.trim()){setVTags([...vtags,newTag.trim()]);setNewTag("");}}} color={T.lavender}>+</Btn></div>
      </Modal>
    </div>
  );
}
// ─── Quarter ───────────────────────────────────────────────────────────────────
function getQKey(off=0){
  const d=new Date();let q=Math.ceil((d.getMonth()+1)/3)+off;let y=d.getFullYear();
  while(q<1){q+=4;y-=1;}while(q>4){q-=4;y+=1;}
  return`${y}-Q${q}`;
}
function qLabel(off){return getQKey(off);}
const WCATS=["Personal","Career","Health","Spiritual","Finance","Education"];const WCC={Personal:"pink",Career:"lavender",Health:"sage",Spiritual:"pinkSoft",Finance:"coral",Education:"rose"};

function QuarterView({data,setData}){
  const T=useT();const[qOff,setQOff]=useState(0);
  const qk=getQKey(qOff);const pqk=getQKey(qOff-1);
  const q=data.quarters?.[qk]||{goals:[],achievements:[],parking:[],savings:0,savingsGoal:5000};
  const pq=data.quarters?.[pqk]||{goals:[]};
  const upd=p=>setData(d=>({...d,quarters:{...d.quarters,[qk]:{...q,...p}}}));
  const[ng,setNg]=useState({text:"",category:"Personal"});const[na,setNa]=useState({text:"",cat:"Personal"});const[np,setNp]=useState("");
  const[revOpen,setRevOpen]=useState(false);const[rev,setRev]=useState(q.review||{worked:"",didnt:"",carry:""});const[cmpOpen,setCmpOpen]=useState(false);
  const cd=(q.goals||[]).filter(g=>g.done).length;const ct=(q.goals||[]).length;const pd=(pq.goals||[]).filter(g=>g.done).length;const pt=(pq.goals||[]).length;
  const sl={background:T.bg,border:`1px solid ${T.border}`,borderRadius:7,color:T.txt,padding:"6px 9px",fontSize:12};
  const{onDragStart:aDs,onDragOver:aDo,onDragEnd:aDe}=useDragList(q.achievements||[],arr=>upd({achievements:arr}));
  const{onDragStart:pkDs,onDragOver:pkDo,onDragEnd:pkDe}=useDragList(q.parking||[],arr=>upd({parking:arr}));
  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
        <div><div style={{fontSize:22,fontFamily:"'DM Serif Display',serif",color:T.txt}}>Quarter View</div><div style={{fontSize:12,color:T.txtSub,fontFamily:"'JetBrains Mono',monospace",marginTop:3}}>{qk}</div></div>
        <div style={{display:"flex",gap:5}}>
          <Btn onClick={()=>setCmpOpen(true)} sm>vs {pqk}</Btn>
          <Btn onClick={()=>{setRev(q.review||{worked:"",didnt:"",carry:""});setRevOpen(true);}} color={T.pink}>Quarter review</Btn>
          {qOff!==0&&<Btn onClick={()=>setQOff(0)} color={T.coral} sm>Current</Btn>}
          <Btn onClick={()=>setQOff(o=>o-1)} sm>‹</Btn><Btn onClick={()=>setQOff(o=>o+1)} sm>›</Btn>
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        <Card pat="dots" patC={PH} glow={T.sage}><Label color={T.sage}>Savings</Label><div style={{display:"flex",alignItems:"flex-end",gap:8,marginBottom:10}}><span style={{fontFamily:"'DM Serif Display',serif",fontSize:30,color:T.sage}}>£{(q.savings||0).toLocaleString()}</span><span style={{color:T.txtMuted,marginBottom:4,fontSize:12}}>of £{(q.savingsGoal||5000).toLocaleString()}</span></div><Bar val={q.savings||0} max={q.savingsGoal||5000} color={T.sage} h={5}/><div style={{display:"flex",gap:8,marginTop:12}}><Inp value={q.savings||""} onChange={e=>upd({savings:Number(e.target.value)})} placeholder="Current (£)" type="number"/><Inp value={q.savingsGoal||""} onChange={e=>upd({savingsGoal:Number(e.target.value)})} placeholder="Goal (£)" type="number"/></div></Card>
        <Card pat="diamond" patC={PH}><Label color={T.coral}>Wins ✦</Label><div style={{display:"flex",flexDirection:"column",gap:6,marginBottom:10,maxHeight:110,overflowY:"auto"}}>{(q.achievements||[]).map((a,i)=><div key={i} draggable onDragStart={aDs(i)} onDragOver={aDo(i)} onDragEnd={aDe} style={{display:"flex",alignItems:"center",gap:8}}><span style={{color:T.border,fontSize:10,cursor:"grab"}}>⠿</span><Pill color={T[WCC[a.cat||"Personal"]]||T.pink} xs>{a.cat||"Win"}</Pill><EditableText value={a.text||a} onChange={val=>upd({achievements:q.achievements.map((x,j)=>j===i?{...x,text:val}:x)})} style={{flex:1,fontSize:12,color:T.txtSub}}/><button onClick={()=>upd({achievements:q.achievements.filter((_,j)=>j!==i)})} style={{background:"none",border:"none",color:T.txtMuted,cursor:"pointer",fontSize:14}}>×</button></div>)}</div><div style={{display:"flex",gap:6}}><Inp value={na.text} onChange={e=>setNa(n=>({...n,text:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&na.text.trim()&&(upd({achievements:[...(q.achievements||[]),{text:na.text.trim(),cat:na.cat}]}),setNa({text:"",cat:"Personal"}))} placeholder="Log a win…"/><select value={na.cat} onChange={e=>setNa(n=>({...n,cat:e.target.value}))} style={{...sl,width:100}}>{WCATS.map(c=><option key={c}>{c}</option>)}</select><Btn onClick={()=>na.text.trim()&&(upd({achievements:[...(q.achievements||[]),{text:na.text.trim(),cat:na.cat}]}),setNa({text:"",cat:"Personal"}))} color={T.coral}>+</Btn></div></Card>
        <Card style={{gridColumn:"1/-1"}}><Label color={T.pink}>Goals by category</Label><div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:10,marginBottom:14}}>{CATS.map(cat=>{const cg=(q.goals||[]).filter(g=>g.category===cat);const dn=cg.filter(g=>g.done).length;const acc=T[CAT_COL[cat]]||T.pink;return(<div key={cat} style={{padding:10,borderRadius:9,background:T.bg,border:`1px solid ${acc}30`}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}><span style={{fontSize:10,fontWeight:700,color:acc,letterSpacing:".07em",textTransform:"uppercase",fontFamily:"'JetBrains Mono',monospace"}}>{cat}</span>{cg.length>0&&<Pill color={acc} xs>{dn}/{cg.length}</Pill>}</div>{cg.map(g=><div key={g.id} style={{display:"flex",alignItems:"flex-start",gap:6,marginBottom:5}}><Checkbox checked={g.done} onChange={()=>upd({goals:(q.goals||[]).map(x=>x.id===g.id?{...x,done:!x.done}:x)})} color={acc}/><EditableText value={g.text} onChange={val=>upd({goals:(q.goals||[]).map(x=>x.id===g.id?{...x,text:val}:x)})} multiline small style={{flex:1,fontSize:11,color:g.done?T.txtMuted:T.txtSub,textDecoration:g.done?"line-through":"none",lineHeight:1.4}}/><button onClick={()=>upd({goals:(q.goals||[]).filter(x=>x.id!==g.id)})} style={{background:"none",border:"none",color:T.txtMuted,cursor:"pointer",fontSize:12}}>×</button></div>)}</div>);})} </div><div style={{display:"flex",gap:8}}><Inp value={ng.text} onChange={e=>setNg(g=>({...g,text:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&ng.text.trim()&&(upd({goals:[...(q.goals||[]),{id:Date.now(),...ng,done:false}]}),setNg({text:"",category:"Personal"}))} placeholder="New goal…"/><select value={ng.category} onChange={e=>setNg(g=>({...g,category:e.target.value}))} style={{...sl,width:120}}>{CATS.map(c=><option key={c}>{c}</option>)}</select><Btn onClick={()=>ng.text.trim()&&(upd({goals:[...(q.goals||[]),{id:Date.now(),...ng,done:false}]}),setNg({text:"",category:"Personal"}))} color={T.pink}>+</Btn></div></Card>
        <Card style={{gridColumn:"1/-1"}}><Label>Parking lot</Label><div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:8}}>{(q.parking||[]).map((p,i)=><div key={i} draggable onDragStart={pkDs(i)} onDragOver={pkDo(i)} onDragEnd={pkDe} style={{display:"flex",alignItems:"center",gap:5,padding:"3px 10px",background:T.bg,border:`1px solid ${T.border}`,borderRadius:20,fontSize:12,color:T.txtSub,cursor:"grab"}}><EditableText value={p} onChange={val=>upd({parking:q.parking.map((x,j)=>j===i?val:x)})} small style={{fontSize:12}}/><button onClick={()=>upd({parking:q.parking.filter((_,j)=>j!==i)})} style={{background:"none",border:"none",color:T.txtMuted,cursor:"pointer",fontSize:14,padding:0,marginLeft:2}}>×</button></div>)}</div><div style={{display:"flex",gap:6}}><Inp value={np} onChange={e=>setNp(e.target.value)} onKeyDown={e=>e.key==="Enter"&&np.trim()&&(upd({parking:[...(q.parking||[]),np.trim()]}),setNp(""))} placeholder="Idea to revisit…"/><Btn onClick={()=>np.trim()&&(upd({parking:[...(q.parking||[]),np.trim()]}),setNp(""))}>+</Btn></div></Card>
      </div>
      <Modal open={revOpen} onClose={()=>setRevOpen(false)} title={`${qk} Review`}><div style={{display:"flex",flexDirection:"column",gap:10}}>{[["worked","What worked well?",T.sage],["didnt","What didn't work?",T.rose],["carry","Carry-forwards",T.coral]].map(([k,lbl,col])=><div key={k}><div style={{fontSize:11,color:col,marginBottom:4,fontFamily:"'JetBrains Mono',monospace",textTransform:"uppercase",letterSpacing:".07em"}}>{lbl}</div><Inp multi value={rev[k]} onChange={e=>setRev(r=>({...r,[k]:e.target.value}))} rows={2}/></div>)}<Btn onClick={()=>{upd({review:rev});setRevOpen(false);}} color={T.pink} full>Save</Btn></div></Modal>
      <Modal open={cmpOpen} onClose={()=>setCmpOpen(false)} title="Quarter comparison"><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>{[[pqk,pd,pt,(pq.savings||0),(pq.achievements||[]).length],[qk,cd,ct,(q.savings||0),(q.achievements||[]).length]].map(([k,dn,tot,sav,wins])=><div key={k}><div style={{fontSize:12,color:T.txtSub,fontFamily:"'JetBrains Mono',monospace",marginBottom:8}}>{k}</div><div style={{fontFamily:"'DM Serif Display',serif",fontSize:28,color:T.txt,marginBottom:4}}>{tot?Math.round((dn/tot)*100):0}%</div><div style={{fontSize:11,color:T.txtMuted,marginBottom:8}}>{dn}/{tot} goals done</div><Bar val={dn} max={tot||1} color={T.pink} grad={T.grad} h={4}/><div style={{fontSize:12,color:T.sage,marginTop:8,fontFamily:"'JetBrains Mono',monospace"}}>£{sav.toLocaleString()} saved</div><div style={{fontSize:11,color:T.txtMuted,marginTop:3}}>{wins} wins logged</div></div>)}</div></Modal>
    </div>
  );
}
// ─── Year ──────────────────────────────────────────────────────────────────────
const MQS=[{key:"vision",label:"Vision for this year",col:"pink"},{key:"nonNeg",label:"Non-negotiables",col:"lavender"},{key:"focus",label:"Where your energy goes",col:"coral"},{key:"release",label:"What you're releasing",col:"sage"}];

function ManifestoCard({mq,y,upd,T}){
  const[editing,setEditing]=useState(false);
  const bullets=y[mq.key+"_bullets"]||false;
  const val=y[mq.key]||"";
  const lines=val.split("\n").filter(l=>l.trim());
  return(
    <Card pat="dots" patC={PH} glow={T[mq.col]}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:11}}>
        <Label color={T[mq.col]} style={{marginBottom:0}}>{mq.label}</Label>
        <div style={{display:"flex",gap:5}}>
          <button onClick={()=>upd({[mq.key+"_bullets"]:!bullets})} title="Toggle bullet points" style={{background:"none",border:"none",color:bullets?T[mq.col]:T.txtMuted,cursor:"pointer",fontSize:12,padding:2}}>☰</button>
          <button onClick={()=>setEditing(e=>!e)} title="Edit" style={{background:"none",border:"none",color:editing?T[mq.col]:T.txtMuted,cursor:"pointer",fontSize:11,padding:2}}>{editing?"✓":"✎"}</button>
        </div>
      </div>
      {editing?(
        <Inp multi value={val} onChange={e=>upd({[mq.key]:e.target.value})} placeholder={bullets?"One point per line…":"Write here…"} rows={4}/>
      ):(
        bullets&&lines.length>0?(
          <ul style={{margin:0,paddingLeft:16,fontSize:13,color:T.txt,lineHeight:1.9}}>{lines.map((l,i)=><li key={i}>{l}</li>)}</ul>
        ):val?(
          <div style={{fontSize:13,color:T.txt,lineHeight:1.8,whiteSpace:"pre-wrap"}}>{val}</div>
        ):(
          <div onClick={()=>setEditing(true)} style={{fontSize:13,color:T.txtMuted,fontStyle:"italic",cursor:"text"}}>Click ✎ to write…</div>
        )
      )}
    </Card>
  );
}

function YearView({data,setData}){
  const T=useT();const now=new Date();const[yOff,setYOff]=useState(0);
  const yr=now.getFullYear()+yOff;const yk=`year-${yr}`;const y=data.yearly?.[yk]||{};const upd=p=>setData(d=>({...d,yearly:{...d.yearly,[yk]:{...y,...p}}}));
  const[ng,setNg]=useState({text:"",category:"Personal"});const[ltOpen,setLtOpen]=useState(false);const[lt,setLt]=useState(y.letter||"");
  const[sortByCat,setSortByCat]=useState(false);
  const curMo=now.getMonth();const isDec=curMo===11&&yOff===0;const yG=y.goals||[];const yD=yG.filter(g=>g.done).length;
  const Qs=[{label:"Q1",months:[0,1,2],col:T.pink},{label:"Q2",months:[3,4,5],col:T.lavender},{label:"Q3",months:[6,7,8],col:T.coral},{label:"Q4",months:[9,10,11],col:T.sage}];
  const sl={background:T.bg,border:`1px solid ${T.border}`,borderRadius:7,color:T.txt,padding:"6px 9px",fontSize:12};
  const displayGoals=sortByCat?[...yG].sort((a,b)=>a.category.localeCompare(b.category)):yG;
  const{onDragStart,onDragOver,onDragEnd}=useDragList(yG,arr=>upd({goals:arr}));

  // Wrapped archive — moved here from Habits. Lists every year with any
  // habit history, opens that year's full Wrapped summary. The seasonal
  // shortcut still appears Dec 1–Jan 15 pointing at the year that just ended.
  const habitsForWrapped=(data.habits||DEFAULT_HABITS).filter(h=>!h.archived);
  const logsForWrapped=data.habitLogs||[];
  const[wrappedOpen,setWrappedOpen]=useState(false);
  const[wrappedViewYear,setWrappedViewYear]=useState(null);
  const[archiveOpen,setArchiveOpen]=useState(false);
  const wrappedMonth=now.getMonth();const wrappedDay=now.getDate();
  const showWrappedShortcut=wrappedMonth===11||(wrappedMonth===0&&wrappedDay<=15);
  const currentWrappedYear=wrappedMonth===0?now.getFullYear()-1:now.getFullYear();
  const yearsWithData=[...new Set(logsForWrapped.filter(l=>l&&l.date).map(l=>l.date.slice(0,4)))].map(Number).filter(n=>!isNaN(n)).sort((a,b)=>b-a);
  const openWrappedFor=(year)=>{setWrappedViewYear(year);setWrappedOpen(true);setArchiveOpen(false);};
  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
        <div><div style={{fontSize:22,fontFamily:"'DM Serif Display',serif",color:T.txt}}>Year {yr}</div><div style={{fontSize:12,color:T.txtSub,fontFamily:"'JetBrains Mono',monospace",marginTop:3}}>Personal manifesto</div></div>
        <div style={{display:"flex",gap:5}}>{yOff!==0&&<Btn onClick={()=>setYOff(0)} color={T.coral} sm>This year</Btn>}<Btn onClick={()=>setYOff(o=>o-1)} sm>‹</Btn><Btn onClick={()=>setYOff(o=>o+1)} sm>›</Btn></div>
      </div>
      <Card pat="diag" patC={PH} style={{marginBottom:14}}><Label color={T.pink}>Year timeline</Label><div style={{display:"grid",gridTemplateColumns:"repeat(12,1fr)",gap:3,marginBottom:8}}>{MONTHS.map((m,i)=>{const q=Qs.find(q=>q.months.includes(i));const past=yOff===0&&i<curMo;const cur=yOff===0&&i===curMo;return(<div key={m} style={{textAlign:"center"}}><div style={{height:28,borderRadius:4,background:cur?q.col:past?q.col+"60":T.border,border:cur?`2px solid ${q.col}`:"none",display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,color:cur?T.txt:past?T.txt+"99":T.txtMuted,fontFamily:"'JetBrains Mono',monospace",fontWeight:cur?700:400}}>{m.slice(0,3)}</div>{cur&&<div style={{width:0,height:0,borderLeft:"4px solid transparent",borderRight:"4px solid transparent",borderTop:`5px solid ${q.col}`,margin:"2px auto"}}/>}</div>);})}</div><div style={{display:"flex",gap:6}}>{Qs.map(q=><Pill key={q.label} color={q.col}>{q.label}</Pill>)}</div></Card>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>{MQS.map(mq=><ManifestoCard key={mq.key} mq={mq} y={y} upd={upd} T={T}/>)}</div>
      <Card style={{marginBottom:12}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:11}}>
          <Label color={T.pink} style={{marginBottom:0}}>Yearly goals {yG.length>0&&<Pill color={T.pink}>{yD}/{yG.length}</Pill>}</Label>
          <Btn onClick={()=>setSortByCat(s=>!s)} color={sortByCat?T.pink:undefined} sm>Sort by category {sortByCat?"on":"off"}</Btn>
        </div>
        {yG.length>0&&<div style={{marginBottom:10}}><Bar val={yD} max={yG.length} color={T.pink} grad={T.grad} h={4}/></div>}
        <div style={{display:"flex",flexDirection:"column",gap:7,marginBottom:12}}>
          {displayGoals.map((g)=>{
            const acc=T[CAT_COL[g.category]]||T.pink;
            const origIdx=yG.findIndex(x=>x.id===g.id);
            return(
              <div key={g.id} draggable={!sortByCat} onDragStart={!sortByCat?onDragStart(origIdx):undefined} onDragOver={!sortByCat?onDragOver(origIdx):undefined} onDragEnd={!sortByCat?onDragEnd:undefined} style={{display:"flex",alignItems:"center",gap:8}}>
                {!sortByCat&&<span style={{color:T.border,fontSize:11,cursor:"grab"}}>⠿</span>}
                <Checkbox checked={g.done} onChange={()=>upd({goals:yG.map(x=>x.id===g.id?{...x,done:!x.done}:x)})} color={acc}/>
                <select value={g.category} onChange={e=>upd({goals:yG.map(x=>x.id===g.id?{...x,category:e.target.value}:x)})} style={{background:acc+"18",border:`1px solid ${acc}35`,borderRadius:20,color:acc,fontSize:10,fontFamily:"'JetBrains Mono',monospace",padding:"2px 6px",cursor:"pointer"}}>{CATS.map(c=><option key={c}>{c}</option>)}</select>
                <EditableText value={g.text} onChange={val=>upd({goals:yG.map(x=>x.id===g.id?{...x,text:val}:x)})} style={{flex:1,fontSize:13,color:g.done?T.txtMuted:T.txt,textDecoration:g.done?"line-through":"none"}}/>
                <button onClick={()=>upd({goals:yG.filter(x=>x.id!==g.id)})} style={{background:"none",border:"none",color:T.txtMuted,cursor:"pointer",fontSize:16}}>×</button>
              </div>
            );
          })}
        </div>
        <div style={{display:"flex",gap:8}}><Inp value={ng.text} onChange={e=>setNg(g=>({...g,text:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&ng.text.trim()&&(upd({goals:[...yG,{id:Date.now(),...ng,done:false}]}),setNg({text:"",category:"Personal"}))} placeholder="New yearly goal…"/><select value={ng.category} onChange={e=>setNg(g=>({...g,category:e.target.value}))} style={{...sl,width:120}}>{CATS.map(c=><option key={c}>{c}</option>)}</select><Btn onClick={()=>ng.text.trim()&&(upd({goals:[...yG,{id:Date.now(),...ng,done:false}]}),setNg({text:"",category:"Personal"}))} color={T.pink}>+</Btn></div>
      </Card>
      <Card pat="cross" patC={PH}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}><Label color={T.lavender}>Letter to future self</Label><Btn onClick={()=>{setLt(y.letter||"");setLtOpen(true);}} color={T.lavender} sm>{y.letter?"Edit":"Write"}</Btn></div>{y.letter?<div><div style={{fontSize:13,color:T.txtSub,lineHeight:1.7,fontStyle:"italic"}}>{isDec?y.letter:`${y.letter.slice(0,120)}${y.letter.length>120?"…":""}`}</div>{!isDec&&y.letter.length>120&&<div style={{fontSize:11,color:T.txtMuted,marginTop:6,fontFamily:"'JetBrains Mono',monospace"}}>Full letter revealed in December ✦</div>}</div>:<div style={{fontSize:13,color:T.txtMuted}}>Write a letter to yourself to read at year's end.</div>}</Card>
      <Modal open={ltOpen} onClose={()=>setLtOpen(false)} title={`Letter to future self — ${yr}`} width={520}><Inp multi value={lt} onChange={e=>setLt(e.target.value)} placeholder={`Dear future me,\n\nAs I write this in ${MONTHS[curMo]} ${yr}…`} rows={10}/><Btn onClick={()=>{upd({letter:lt});setLtOpen(false);}} color={T.lavender} full style={{marginTop:12}}>Save letter</Btn></Modal>

      <Card pat="dots" patC={PH} style={{marginTop:12}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div>
            <Label color={T.lavender} style={{marginBottom:4}}>✦ Year Wrapped</Label>
            <div style={{fontSize:12,color:T.txtSub,lineHeight:1.5}}>A full summary of your year — habits, goals, projects, reading, and more.</div>
          </div>
          <div style={{display:"flex",gap:5,flexShrink:0}}>
            {showWrappedShortcut&&<Btn onClick={()=>openWrappedFor(currentWrappedYear)} color={T.lavender} sm>✦ {currentWrappedYear} Wrapped</Btn>}
            <Btn onClick={()=>setArchiveOpen(true)} sm>Archive</Btn>
          </div>
        </div>
      </Card>

      <Modal open={wrappedOpen} onClose={()=>setWrappedOpen(false)} title={`✦ ${wrappedViewYear||currentWrappedYear} Wrapped`} width={560}>
        {(()=>{const wy=wrappedViewYear||currentWrappedYear;return(
          <>
            <div style={{display:"flex",justifyContent:"flex-end",gap:5,marginBottom:10}}>
              <Btn onClick={()=>setWrappedViewYear(wy-1)} sm>‹ {wy-1}</Btn>
              <Btn onClick={()=>setWrappedViewYear(wy+1)} sm disabled={wy>=now.getFullYear()}>{wy+1} ›</Btn>
            </div>
            <YearWrapped data={data} habits={habitsForWrapped} logs={logsForWrapped} year={wy}/>
          </>
        );})()}
      </Modal>

      <Modal open={archiveOpen} onClose={()=>setArchiveOpen(false)} title="Wrapped archive" width={400}>
        {yearsWithData.length===0?(
          <div style={{fontSize:13,color:T.txtMuted}}>No habit history yet — once you've logged some days, your years will show up here.</div>
        ):(
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {yearsWithData.map(year=>(
              <button key={year} onClick={()=>openWrappedFor(year)} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 16px",background:T.bg,border:`1px solid ${T.border}`,borderRadius:10,cursor:"pointer",textAlign:"left"}}>
                <span style={{fontSize:16,fontFamily:"'DM Serif Display',serif",color:T.txt}}>{year}</span>
                <span style={{fontSize:11,color:T.lavender}}>View Wrapped →</span>
              </button>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
// ─── Calendar ─────────────────────────────────────────────────────────────────
function CalendarView({data,setData}){
  const T=useT();const now=new Date();const[yr,setYr]=useState(now.getFullYear());const[mo,setMo]=useState(now.getMonth());const[sel,setSel]=useState(null);const[nEv,setNEv]=useState({title:"",color:"pink"});const[cLink,setCLink]=useState(data.calLink||"");
  const evs=data.calEvents||{};const habs=(data.habits||DEFAULT_HABITS).filter(h=>!h.archived);const logs=data.habitLogs||[];
  const dim=new Date(yr,mo+1,0).getDate();const fdow=(new Date(yr,mo,1).getDay()+6)%7;const tf2=todayStr();
  const prev=()=>{if(mo===0){setMo(11);setYr(y=>y-1);}else setMo(m=>m-1);};const next=()=>{if(mo===11){setMo(0);setYr(y=>y+1);}else setMo(m=>m+1);};
  const dk=d=>`${yr}-${String(mo+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;const dEvs=d=>evs[dk(d)]||[];
  const hdot=d=>{const k=dk(d);const cnt=habs.filter(h=>logs.some(l=>l.habitId===h.id&&l.date===k)).length;if(!cnt)return null;if(cnt===habs.length)return T.sage;if(cnt>=habs.length/2)return T.pink;return T.coral;};
  const addEv=()=>{if(!nEv.title.trim()||!sel)return;const k=dk(sel);setData(d=>({...d,calEvents:{...d.calEvents,[k]:[...(d.calEvents?.[k]||[]),{id:Date.now(),...nEv}]}}));setNEv({title:"",color:"pink"});};
  const delEv=(k,id)=>setData(d=>({...d,calEvents:{...d.calEvents,[k]:(d.calEvents?.[k]||[]).filter(e=>e.id!==id)}}));
  const cells=[...Array(fdow).fill(null),...Array.from({length:dim},(_,i)=>i+1)];while(cells.length%7!==0)cells.push(null);
  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}><div style={{fontSize:22,fontFamily:"'DM Serif Display',serif",color:T.txt}}>{MONTHS[mo]} {yr}</div><div style={{display:"flex",gap:5}}><Btn onClick={()=>{setMo(now.getMonth());setYr(now.getFullYear());}} color={T.pink}>Today</Btn><Btn onClick={prev}>‹</Btn><Btn onClick={next}>›</Btn></div></div>
      {data.calLink&&<Card style={{marginBottom:10,padding:"9px 14px"}}><div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}><div style={{fontSize:12,color:T.txtSub}}>📅 <span style={{color:T.pink}}>{data.calLink.slice(0,55)}{data.calLink.length>55?"…":""}</span></div><Btn onClick={()=>window.open(data.calLink,"_blank")} color={T.pink} sm>Open →</Btn></div></Card>}
      <div style={{display:"grid",gridTemplateColumns:"1fr 260px",gap:12}}>
        <Card style={{padding:0,overflow:"hidden"}}>
          <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",borderBottom:`1px solid ${T.border}`}}>{DAYS.map(d=><div key={d} style={{padding:"9px 0",textAlign:"center",fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:T.txtMuted,textTransform:"uppercase"}}>{d}</div>)}</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)"}}>{cells.map((d,i)=>{if(!d)return<div key={`e${i}`} style={{minHeight:64,borderRight:i%7!==6?`1px solid ${T.border}`:"none",borderBottom:`1px solid ${T.border}`}}/>;const k=dk(d);const devs=dEvs(d);const isT=k===tf2;const isS=sel===d;const dot=hdot(d);return(<button key={d} onClick={()=>setSel(isS?null:d)} style={{minHeight:64,borderRight:i%7!==6?`1px solid ${T.border}`:"none",borderBottom:`1px solid ${T.border}`,background:isS?T.pink+"18":isT?T.pink+"08":"transparent",cursor:"pointer",padding:"5px 6px",textAlign:"left",display:"flex",flexDirection:"column",transition:"background .1s",position:"relative"}}><span style={{fontSize:11,fontWeight:isT?700:400,color:isT?T.pink:T.txtSub,fontFamily:"'JetBrains Mono',monospace",width:20,height:20,borderRadius:"50%",background:isT?T.pink+"25":"transparent",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:2}}>{d}</span><div style={{display:"flex",flexDirection:"column",gap:1,width:"100%"}}>{devs.slice(0,2).map(e=><div key={e.id} style={{fontSize:9,color:T[e.color]||T.pink,background:(T[e.color]||T.pink)+"20",borderRadius:3,padding:"1px 4px",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{e.title}</div>)}{devs.length>2&&<div style={{fontSize:9,color:T.txtMuted}}>+{devs.length-2}</div>}</div>{dot&&<div style={{position:"absolute",bottom:4,right:5,width:5,height:5,borderRadius:"50%",background:dot}}/>}</button>);})}</div>
        </Card>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {sel?<Card><Label color={T.pink}>{MONTHS[mo].slice(0,3)} {sel}</Label><div style={{display:"flex",flexDirection:"column",gap:5,marginBottom:10}}>{dEvs(sel).length===0&&<div style={{fontSize:12,color:T.txtMuted}}>No events.</div>}{dEvs(sel).map(e=><div key={e.id} style={{display:"flex",alignItems:"center",gap:7,padding:"6px 9px",background:T.bg,borderRadius:7,border:`1px solid ${T.border}`}}><div style={{width:7,height:7,borderRadius:"50%",background:T[e.color]||T.pink,flexShrink:0}}/><EditableText value={e.title} onChange={val=>setData(d=>({...d,calEvents:{...d.calEvents,[dk(sel)]:d.calEvents[dk(sel)].map(x=>x.id===e.id?{...x,title:val}:x)}}))} style={{flex:1,fontSize:12,color:T.txt}}/><button onClick={()=>delEv(dk(sel),e.id)} style={{background:"none",border:"none",color:T.txtMuted,cursor:"pointer",fontSize:14}}>×</button></div>)}</div><div style={{display:"flex",gap:5,marginBottom:5}}><Inp value={nEv.title} onChange={e=>setNEv(n=>({...n,title:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&addEv()} placeholder="Add event…"/></div><div style={{display:"flex",gap:5}}><select value={nEv.color} onChange={e=>setNEv(n=>({...n,color:e.target.value}))} style={{flex:1,background:T.bg,border:`1px solid ${T.border}`,borderRadius:7,color:T.txt,padding:"6px 8px",fontSize:12}}>{ACC.map(c=><option key={c}>{c}</option>)}</select><Btn onClick={addEv} color={T.pink}>+</Btn></div>{(()=>{const k=dk(sel);const hd=habs.filter(h=>logs.some(l=>l.habitId===h.id&&l.date===k));if(!hd.length)return null;return<div style={{marginTop:10,paddingTop:10,borderTop:`1px solid ${T.border}`}}><div style={{fontSize:10,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace",textTransform:"uppercase",letterSpacing:".07em",marginBottom:5}}>Habits done</div><div style={{display:"flex",flexWrap:"wrap",gap:4}}>{hd.map(h=><Pill key={h.id} color={T[h.color]||T.pink}>{h.label}</Pill>)}</div></div>;})()}</Card>:<Card><Label>Select a day</Label><div style={{fontSize:12,color:T.txtMuted,lineHeight:1.6,marginBottom:10}}>Click any day to add events.</div><div style={{display:"flex",flexDirection:"column",gap:4}}>{[[T.sage,"All habits"],[T.pink,"Half or more"],[T.coral,"Some habits"]].map(([c,l])=><div key={l} style={{display:"flex",alignItems:"center",gap:7}}><div style={{width:7,height:7,borderRadius:"50%",background:c}}/><span style={{fontSize:11,color:T.txtSub}}>{l}</span></div>)}</div></Card>}
          <Card><Label color={T.pink}>Link calendar</Label><div style={{fontSize:11,color:T.txtMuted,lineHeight:1.5,marginBottom:8}}>Paste your Google or Apple Calendar URL to open alongside this view.</div><Inp value={cLink} onChange={e=>setCLink(e.target.value)} placeholder="Calendar URL…"/><Btn onClick={()=>setData(d=>({...d,calLink:cLink}))} color={T.pink} full style={{marginTop:7}}>Save link</Btn>{data.calLink&&<Btn onClick={()=>window.open(data.calLink,"_blank")} color={T.sage} full style={{marginTop:5}}>Open calendar →</Btn>}</Card>
        </div>
      </div>
    </div>
  );
}
// ─── Bucket List ───────────────────────────────────────────────────────────────
const BCATS=["Travel","Experience","Career","Education","Personal","Health","Creative","Financial"];
const BCOL={Travel:"lavender",Experience:"pink",Career:"sage",Education:"coral",Personal:"pinkSoft",Health:"sage",Creative:"lavender",Financial:"coral"};
const DEFAULT_EXTRA_LISTS=[{id:"china",name:"China",flag:"🇨🇳",color:"coral",subtitle:"Things to do, eat, and experience during the placement",categories:["Food","City","Nature","Cultural","Day trip","Adventure","Language"]}];

function TripTracker({data,setData,listId}){
  const T=useT();
  const trips=data.trips?.[listId]||[];
  const active=trips.find(t=>!t.end);
  const startTrip=()=>{
    const label=prompt("Name this trip (e.g. 'Trip 1', 'Autumn placement'):","Trip "+(trips.length+1));
    if(label===null)return;
    setData(d=>({...d,trips:{...d.trips,[listId]:[...trips,{id:Date.now(),label:label||`Trip ${trips.length+1}`,start:todayStr(),end:null}]}}));
  };
  const endTrip=id=>{
    setData(d=>({...d,trips:{...d.trips,[listId]:trips.map(t=>t.id===id?{...t,end:todayStr()}:t)}}));
  };
  const daysCount=t=>{
    const end=t.end||todayStr();
    return Math.floor((new Date(end)-new Date(t.start))/(1000*60*60*24))+1;
  };
  return(
    <Card style={{marginBottom:12,padding:"12px 16px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:active?10:0}}>
        <Label style={{marginBottom:0}}>Trip tracker</Label>
        {!active&&<Btn onClick={startTrip} color={T.coral} sm>▶ Start trip</Btn>}
      </div>
      {active&&(
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"8px 12px",background:T.bg,borderRadius:8,border:`1px solid ${T.coral}30`}}>
          <div><div style={{fontSize:13,color:T.txt,fontWeight:600}}>{active.label}</div><div style={{fontSize:11,color:T.txtSub,fontFamily:"'JetBrains Mono',monospace"}}>Started {active.start} · Day {daysCount(active)}</div></div>
          <Btn onClick={()=>endTrip(active.id)} color={T.rose} sm>■ End trip</Btn>
        </div>
      )}
      {trips.filter(t=>t.end).length>0&&(
        <div style={{marginTop:active?10:8,display:"flex",flexDirection:"column",gap:5}}>
          {trips.filter(t=>t.end).reverse().map(t=>(
            <div key={t.id} style={{display:"flex",justifyContent:"space-between",padding:"6px 10px",background:T.bg,borderRadius:6,fontSize:11}}>
              <span style={{color:T.txtSub}}>{t.label}</span>
              <span style={{color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace"}}>{t.start} → {t.end} · {daysCount(t)}d</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function BucketList({data,setData}){
  const T=useT();
  const[sec,setSec]=useState("main");const[filter,setFilter]=useState("All");const[showDone,setShowDone]=useState(false);
  const[memModal,setMemModal]=useState(null);const[memNote,setMemNote]=useState("");
  const[editDate,setEditDate]=useState(null);const[editDateVal,setEditDateVal]=useState("");
  const[newListModal,setNewListModal]=useState(false);
  const[nlName,setNlName]=useState("");const[nlFlag,setNlFlag]=useState("🌍");const[nlColor,setNlColor]=useState("lavender");

  const extraLists=data.extraLists||DEFAULT_EXTRA_LISTS;
  const extraData=data.extraBuckets||{};

  const isMain=sec==="main";
  const currentList=isMain?null:extraLists.find(l=>l.id===sec);
  const items=isMain?(data.bucketList||[]):(extraData[sec]||[]);
  const setList=isMain?(arr=>setData(d=>({...d,bucketList:arr}))):(arr=>setData(d=>({...d,extraBuckets:{...d.extraBuckets,[sec]:arr}})));
  const cats=isMain?(data.bucketCats||BCATS):(currentList?.categories||[]);
  const setCats=isMain?(arr=>setData(d=>({...d,bucketCats:arr}))):(arr=>setData(d=>({...d,extraLists:extraLists.map(l=>l.id===sec?{...l,categories:arr}:l)})));
  const catCol=isMain?BCOL:{}; // extra lists cycle through ACC
  const getCatColor=c=>isMain?(T[catCol[c]]||T.pink):(T[ACC[cats.indexOf(c)%ACC.length]]||T.pink);

  const[ni,setNi]=useState({text:"",category:cats[0]});
  useEffect(()=>{setNi({text:"",category:cats[0]});},[sec]);

  const filtered=items.filter(it=>(filter==="All"||it.category===filter)&&(showDone||!it.completed));
  const done=items.filter(i=>i.completed).length;
  const{onDragStart,onDragOver,onDragEnd}=useDragList(filtered,arr=>{const rest=items.filter(it=>!filtered.find(f=>f.id===it.id));setList([...arr,...rest]);});

  const toggle=id=>{const item=items.find(i=>i.id===id);if(!item.completed){burst(window.innerWidth/2,window.innerHeight/3,[T.pink,T.lavender,T.sage,T.coral]);playPop(1046);setMemModal(id);setMemNote(item.memory||"");}else{setList(items.map(i=>i.id===id?{...i,completed:false,completedAt:undefined}:i));}};
  const saveMem=()=>{setList(items.map(i=>i.id===memModal?{...i,completed:true,completedAt:todayStr(),memory:memNote}:i));setMemModal(null);setMemNote("");};

  const addList=()=>{
    if(!nlName.trim())return;
    const id=`list_${Date.now()}`;
    setData(d=>({...d,extraLists:[...(d.extraLists||DEFAULT_EXTRA_LISTS),{id,name:nlName.trim(),flag:nlFlag,color:nlColor,subtitle:"Click to add a description",categories:["General"]}]}));
    setNewListModal(false);setNlName("");setNlFlag("🌍");setSec(id);
  };

  const listColor=isMain?T.pink:(T[currentList?.color]||T.coral);

  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:16}}><div><div style={{fontSize:22,fontFamily:"'DM Serif Display',serif",color:T.txt}}>Bucket List</div><div style={{fontSize:12,color:T.txtSub,fontFamily:"'JetBrains Mono',monospace",marginTop:3}}>{done} / {items.length} done</div></div><Btn onClick={()=>setShowDone(s=>!s)} sm>{showDone?"Hide done":"Show done"}</Btn></div>

      <div style={{display:"flex",gap:0,marginBottom:14,background:T.card,borderRadius:9,padding:3,border:`1px solid ${T.border}`,width:"fit-content",flexWrap:"wrap"}}>
        <button onClick={()=>setSec("main")} style={{padding:"6px 16px",borderRadius:7,border:"none",background:sec==="main"?T.pink+"22":"transparent",color:sec==="main"?T.pink:T.txtSub,fontSize:12,fontWeight:600,cursor:"pointer"}}>My list</button>
        {extraLists.map(l=>(
          <button key={l.id} onClick={()=>setSec(l.id)} style={{padding:"6px 16px",borderRadius:7,border:"none",background:sec===l.id?(T[l.color]||T.coral)+"22":"transparent",color:sec===l.id?(T[l.color]||T.coral):T.txtSub,fontSize:12,fontWeight:600,cursor:"pointer"}}>{l.flag} {l.name}</button>
        ))}
        <button onClick={()=>setNewListModal(true)} title="Add new list" style={{padding:"6px 12px",borderRadius:7,border:"none",background:"transparent",color:T.txtMuted,fontSize:14,fontWeight:600,cursor:"pointer"}}>+</button>
      </div>

      {!isMain&&currentList&&(
        <Card style={{marginBottom:10,padding:"9px 14px"}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <span style={{width:7,height:7,borderRadius:"50%",background:listColor,flexShrink:0}}/>
            <EditableText value={currentList.subtitle||""} onChange={val=>setData(d=>({...d,extraLists:extraLists.map(l=>l.id===sec?{...l,subtitle:val}:l)}))} placeholder="Click to add a description…" style={{fontSize:12,color:T.txtSub}}/>
          </div>
        </Card>
      )}

      {!isMain&&<TripTracker data={data} setData={setData} listId={sec}/>}

      {items.length>0&&<div style={{marginBottom:12}}><Bar val={done} max={items.length} color={listColor} grad={isMain?T.grad:undefined} h={5}/></div>}

      <div style={{display:"flex",flexWrap:"wrap",gap:5,marginBottom:12,alignItems:"center"}}>
        {["All",...cats].map(c=>{if(c==="All")return<Btn key="All" onClick={()=>setFilter("All")} color={filter==="All"?listColor:undefined} sm>All</Btn>;const acc=getCatColor(c);return <Btn key={c} onClick={()=>setFilter(c)} color={filter===c?acc:undefined} sm>{c}</Btn>;})}
        <button onClick={()=>{const n=prompt("New category name:");if(n&&n.trim())setCats([...cats,n.trim()]);}} title="Add category" style={{background:"none",border:`1px dashed ${T.border}`,borderRadius:7,color:T.txtMuted,fontSize:11,padding:"4px 10px",cursor:"pointer"}}>+ category</button>
      </div>

      <div style={{display:"flex",flexDirection:"column",gap:7,marginBottom:14}}>
        {filtered.map((it,i)=>{
          const acc=getCatColor(it.category);
          return(
            <div key={it.id} draggable onDragStart={onDragStart(i)} onDragOver={onDragOver(i)} onDragEnd={onDragEnd} style={{display:"flex",alignItems:"flex-start",gap:10,padding:"10px 14px",background:T.card,border:`1px solid ${it.completed?T.border:acc+"30"}`,borderRadius:10,borderLeftColor:acc,borderLeftWidth:3}}>
              <span style={{color:T.border,fontSize:12,cursor:"grab",userSelect:"none",marginTop:2}}>⠿</span>
              <Checkbox checked={it.completed} onChange={()=>toggle(it.id)} color={acc}/>
              <div style={{flex:1}}>
                <EditableText value={it.text} onChange={val=>setList(items.map(x=>x.id===it.id?{...x,text:val}:x))} style={{fontSize:13,color:it.completed?T.txtMuted:T.txt,textDecoration:it.completed?"line-through":"none"}}/>
                {it.memory&&<div style={{fontSize:11,color:T.txtSub,marginTop:4,fontStyle:"italic",lineHeight:1.5}}>✦ {it.memory}</div>}
                {it.completedAt&&(editDate===it.id?<div style={{display:"flex",gap:6,alignItems:"center",marginTop:4}}><input type="date" value={editDateVal} onChange={e=>setEditDateVal(e.target.value)} style={{background:T.bg,border:`1px solid ${T.border}`,borderRadius:6,color:T.txt,padding:"3px 7px",fontSize:11,fontFamily:"'JetBrains Mono',monospace"}}/><Btn sm color={T.sage} onClick={()=>{setList(items.map(x=>x.id===it.id?{...x,completedAt:editDateVal}:x));setEditDate(null);}}>Save</Btn><Btn sm onClick={()=>setEditDate(null)}>Cancel</Btn></div>:<div style={{display:"flex",alignItems:"center",gap:6,marginTop:3}}><span style={{fontSize:10,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace"}}>Done {it.completedAt}</span><button onClick={()=>{setEditDate(it.id);setEditDateVal(it.completedAt);}} style={{background:"none",border:"none",color:T.txtMuted,cursor:"pointer",fontSize:10,padding:0,textDecoration:"underline"}}>edit</button></div>)}
              </div>
              <select value={it.category} onChange={e=>setList(items.map(x=>x.id===it.id?{...x,category:e.target.value}:x))} style={{background:acc+"18",border:`1px solid ${acc}35`,borderRadius:20,color:acc,fontSize:10,fontFamily:"'JetBrains Mono',monospace",padding:"2px 6px",cursor:"pointer"}}>{cats.map(c=><option key={c}>{c}</option>)}</select>
              <button onClick={()=>setList(items.filter(x=>x.id!==it.id))} style={{background:"none",border:"none",color:T.txtMuted,cursor:"pointer",fontSize:16,padding:2}}>×</button>
            </div>
          );
        })}
        {filtered.length===0&&<div style={{textAlign:"center",padding:32,color:T.txtMuted,fontSize:13}}>Nothing here yet.</div>}
      </div>

      <div style={{display:"flex",gap:8}}>
        <Inp value={ni.text} onChange={e=>setNi(n=>({...n,text:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&ni.text.trim()&&(setList([...items,{id:Date.now(),...ni,completed:false}]),setNi({text:"",category:cats[0]}))} placeholder={`Add to ${isMain?"your list":currentList?.name}…`}/>
        <select value={ni.category} onChange={e=>setNi(n=>({...n,category:e.target.value}))} style={{width:120,background:T.bg,border:`1px solid ${T.border}`,borderRadius:7,color:T.txt,padding:"7px 9px",fontSize:12}}>{cats.map(c=><option key={c}>{c}</option>)}</select>
        <Btn onClick={()=>ni.text.trim()&&(setList([...items,{id:Date.now(),...ni,completed:false}]),setNi({text:"",category:cats[0]}))} color={listColor}>+</Btn>
      </div>

      <Modal open={!!memModal} onClose={()=>setMemModal(null)} title="Log this memory ✦" width={400}><div style={{fontSize:13,color:T.txtSub,marginBottom:10,lineHeight:1.5}}>Add a note to remember this moment.</div><Inp multi value={memNote} onChange={e=>setMemNote(e.target.value)} placeholder="What was it like? Where were you?" rows={4}/><div style={{display:"flex",gap:8,marginTop:10}}><Btn onClick={saveMem} color={T.sage} full>Save memory ✓</Btn><Btn onClick={()=>{setList(items.map(i=>i.id===memModal?{...i,completed:true,completedAt:todayStr()}:i));setMemModal(null);}} sm>Skip</Btn></div></Modal>

      <Modal open={newListModal} onClose={()=>setNewListModal(false)} title="New bucket list" width={380}>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          <div><Label>List name</Label><Inp value={nlName} onChange={e=>setNlName(e.target.value)} placeholder="e.g. Japan, Korea…"/></div>
          <div style={{display:"flex",gap:8}}>
            <div style={{flex:1}}><Label>Flag / emoji</Label><Inp value={nlFlag} onChange={e=>setNlFlag(e.target.value)} placeholder="🌍"/></div>
            <div style={{flex:1}}><Label>Colour</Label><select value={nlColor} onChange={e=>setNlColor(e.target.value)} style={{width:"100%",background:T.bg,border:`1px solid ${T.border}`,borderRadius:7,color:T.txt,padding:"7px 9px",fontSize:12}}>{ACC.map(c=><option key={c}>{c}</option>)}</select></div>
          </div>
          <Btn onClick={addList} color={T.pink} full>Create list</Btn>
        </div>
      </Modal>
    </div>
  );
}
// ─── Money ────────────────────────────────────────────────────────────────────
const EC=["Housing","Food","Transport","Shopping","Subscriptions","Health","Education","Savings","Other"];
const IC=["Salary","Freelance","Bursary","Investment","Gift","Other"];
function Money({data,setData}){
  const T=useT();const now=new Date();
  const[year,setYear]=useState(now.getFullYear());const[month,setMonth]=useState(now.getMonth());
  const[cny,setCny]=useState(false);const[tab,setTab]=useState("overview");
  const mk=`money-${year}-${String(month+1).padStart(2,"0")}`;
  const m=data.money?.[mk]||{income:[],expenses:[],budget:{},sheetLink:"",cnyBudget:3000};
  const upd=p=>setData(d=>({...d,money:{...d.money,[mk]:{...m,...p}}}));
  const[ne,setNe]=useState({desc:"",amount:"",cat:"Food",date:todayStr()});
  const[ni,setNi]=useState({desc:"",amount:"",cat:"Salary",date:todayStr()});
  const gbpCny=data.money?.gbpCnyRate||8.5;
  const cv=v=>cny?(v*gbpCny).toFixed(0):v.toFixed(2);const sym=cny?"¥":"£";
  const tI=(m.income||[]).reduce((s,i)=>s+Number(i.amount),0);
  const tE=(m.expenses||[]).reduce((s,e)=>s+Number(e.amount),0);
  const net=tI-tE;
  const ebc=EC.reduce((a,c)=>{a[c]=(m.expenses||[]).filter(e=>e.cat===c).reduce((s,e)=>s+Number(e.amount),0);return a;},{});
  const tM=Array.from({length:6},(_,i)=>{const d=new Date(year,month-5+i,1);return{label:MONTHS[d.getMonth()].slice(0,3),key:`money-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`};});
  const tD=tM.map(({label,key})=>({label,total:(data.money?.[key]?.expenses||[]).reduce((s,e)=>s+Number(e.amount),0)}));
  const maxT=Math.max(...tD.map(t=>t.total),1);
  const prev2=()=>{if(month===0){setMonth(11);setYear(y=>y-1);}else setMonth(m=>m-1);};
  const next2=()=>{if(month===11){setMonth(0);setYear(y=>y+1);}else setMonth(m=>m+1);};
  const addE=()=>{if(!ne.desc.trim()||!ne.amount)return;upd({expenses:[...(m.expenses||[]),{...ne,id:Date.now(),amount:Number(ne.amount)}]});setNe({desc:"",amount:"",cat:"Food",date:todayStr()});};
  const addI=()=>{if(!ni.desc.trim()||!ni.amount)return;upd({income:[...(m.income||[]),{...ni,id:Date.now(),amount:Number(ni.amount)}]});setNi({desc:"",amount:"",cat:"Salary",date:todayStr()});};
  const sel={background:T.bg,border:`1px solid ${T.border}`,borderRadius:7,color:T.txt,padding:"6px 8px",fontSize:12};
  const Tb=({t,lbl,col})=><button onClick={()=>setTab(t)} style={{padding:"7px 13px",borderRadius:7,border:`1px solid ${tab===t?col+"50":T.border}`,background:tab===t?col+"18":"transparent",color:tab===t?col:T.txtSub,fontSize:12,fontWeight:600,cursor:"pointer"}}>{lbl}</button>;
  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
        <div><div style={{fontSize:22,fontFamily:"'DM Serif Display',serif",color:T.txt}}>Money</div><div style={{fontSize:12,color:T.txtSub,fontFamily:"'JetBrains Mono',monospace",marginTop:3}}>{MONTHS[month]} {year}</div></div>
        <div style={{display:"flex",gap:5}}><Btn onClick={()=>setCny(c=>!c)} color={cny?T.coral:undefined} sm>{cny?"🇬🇧 GBP":"🇨🇳 CNY"}</Btn><Btn onClick={prev2}>‹</Btn><Btn onClick={next2}>›</Btn></div>
      </div>
      {cny&&<Card pat="cross" patC={PH} style={{marginBottom:12,padding:"10px 14px"}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><div><div style={{fontSize:12,color:T.coral,fontWeight:600}}>China budget mode · £1 = ¥{gbpCny}</div><div style={{fontSize:11,color:T.txtSub}}>Monthly budget: ¥<input type="number" value={m.cnyBudget||3000} onChange={e=>upd({cnyBudget:Number(e.target.value)})} style={{background:"transparent",border:"none",color:T.coral,fontFamily:"'JetBrains Mono',monospace",fontSize:12,width:70,outline:"none"}}/></div></div><Btn onClick={()=>{const r=prompt("GBP to CNY rate:",gbpCny);if(r)setData(d=>({...d,money:{...d.money,gbpCnyRate:Number(r)}}));}} sm color={T.coral}>Set rate</Btn></div>{m.cnyBudget&&<div style={{marginTop:8}}><Bar val={tE*gbpCny} max={m.cnyBudget} color={tE*gbpCny>m.cnyBudget?T.rose:T.coral} h={4}/><div style={{fontSize:10,color:T.txtMuted,marginTop:3,fontFamily:"'JetBrains Mono',monospace"}}>¥{(tE*gbpCny).toFixed(0)} of ¥{m.cnyBudget}</div></div>}</Card>}
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:12}}>{[[`${sym}${cv(tI)}`,"Income",T.sage],[`${sym}${cv(tE)}`,"Spent",T.rose],[`${net>=0?"":"-"}${sym}${cv(Math.abs(net))}`,net>=0?"Surplus":"Deficit",net>=0?T.pink:T.rose]].map(([val,lbl,col])=><Card key={lbl} accent={col} glow={col}><div style={{fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:T.txtMuted,textTransform:"uppercase",letterSpacing:".08em",marginBottom:6}}>{lbl}</div><div style={{fontSize:26,fontFamily:"'DM Serif Display',serif",color:col}}>{val}</div></Card>)}</div>
      <Card style={{marginBottom:12,padding:"10px 14px"}}><div style={{display:"flex",gap:8,alignItems:"center"}}><span style={{fontSize:12,color:T.txtSub,whiteSpace:"nowrap"}}>📊 Sheet:</span><Inp value={m.sheetLink||""} onChange={e=>upd({sheetLink:e.target.value})} placeholder="Google Sheets / Excel Online URL…"/>{m.sheetLink&&<Btn onClick={()=>window.open(m.sheetLink,"_blank")} color={T.sage} sm>Open →</Btn>}</div></Card>
      <div style={{display:"flex",gap:5,marginBottom:12}}><Tb t="overview" lbl="Overview" col={T.pink}/><Tb t="expenses" lbl="Expenses" col={T.rose}/><Tb t="income" lbl="Income" col={T.sage}/><Tb t="budget" lbl="Budget" col={T.coral}/></div>
      {tab==="overview"&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}><Card><Label color={T.rose}>By category</Label>{EC.filter(c=>ebc[c]>0).map(c=><div key={c} style={{marginBottom:9}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}><span style={{fontSize:12,color:T.txt}}>{c}</span><div style={{display:"flex",gap:7}}><span style={{fontSize:12,fontFamily:"'JetBrains Mono',monospace",color:T.txtSub}}>{sym}{cv(ebc[c])}</span>{m.budget?.[c]&&<span style={{fontSize:10,fontFamily:"'JetBrains Mono',monospace",color:ebc[c]>m.budget[c]?T.rose:T.sage}}>/ {sym}{cv(m.budget[c])}</span>}</div></div><Bar val={ebc[c]} max={m.budget?.[c]||ebc[c]} color={m.budget?.[c]&&ebc[c]>m.budget[c]?T.rose:T.pink} h={3}/></div>)}{EC.every(c=>!ebc[c])&&<div style={{fontSize:12,color:T.txtMuted}}>No expenses yet.</div>}</Card><div style={{display:"flex",flexDirection:"column",gap:12}}><Card><Label color={T.lavender}>Spending trend</Label><div style={{display:"flex",alignItems:"flex-end",gap:3,height:75}}>{tD.map(({label,total})=><div key={label} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:2}}><div style={{fontSize:8,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace"}}>{sym}{cv(total)}</div><div style={{width:"100%",background:label===MONTHS[month].slice(0,3)?T.pink:T.pink+"45",borderRadius:"3px 3px 0 0",height:`${Math.round((total/maxT)*58)+4}px`,minHeight:4,transition:"height .3s"}}/><div style={{fontSize:8,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace"}}>{label}</div></div>)}</div></Card><Card><Label color={T.coral}>Exchange rates</Label><ExchangeWidget/></Card></div></div>}
      {tab==="expenses"&&<Card><Label color={T.rose}>Expenses</Label><div style={{display:"flex",flexDirection:"column",gap:5,marginBottom:10,maxHeight:280,overflowY:"auto"}}>{(m.expenses||[]).length===0&&<div style={{fontSize:12,color:T.txtMuted}}>No expenses yet.</div>}{[...(m.expenses||[])].reverse().map(e=><div key={e.id} style={{display:"flex",alignItems:"center",gap:8,padding:"6px 9px",background:T.bg,borderRadius:7,border:`1px solid ${T.border}`}}><select value={e.cat} onChange={ev=>upd({expenses:m.expenses.map(x=>x.id===e.id?{...x,cat:ev.target.value}:x)})} style={{background:T.rose+"18",border:`1px solid ${T.rose}35`,borderRadius:20,color:T.rose,fontSize:9,fontFamily:"'JetBrains Mono',monospace",padding:"2px 5px"}}>{EC.map(c=><option key={c}>{c}</option>)}</select><EditableText value={e.desc} onChange={val=>upd({expenses:m.expenses.map(x=>x.id===e.id?{...x,desc:val}:x)})} style={{flex:1,fontSize:12,color:T.txt}}/><span style={{fontSize:12,fontFamily:"'JetBrains Mono',monospace",color:T.rose,fontWeight:600}}>-{sym}{cv(Number(e.amount))}</span><input type="date" value={e.date} onChange={ev=>upd({expenses:m.expenses.map(x=>x.id===e.id?{...x,date:ev.target.value}:x)})} style={{background:"transparent",border:"none",fontSize:10,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace"}}/><button onClick={()=>upd({expenses:m.expenses.filter(x=>x.id!==e.id)})} style={{background:"none",border:"none",color:T.txtMuted,cursor:"pointer",fontSize:14}}>×</button></div>)}</div><div style={{display:"grid",gridTemplateColumns:"1fr 80px 120px 130px auto",gap:5}}><Inp value={ne.desc} onChange={e=>setNe(n=>({...n,desc:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&addE()} placeholder="Description…"/><input type="number" value={ne.amount} onChange={e=>setNe(n=>({...n,amount:e.target.value}))} placeholder="£" style={{...sel}}/><select value={ne.cat} onChange={e=>setNe(n=>({...n,cat:e.target.value}))} style={{...sel}}>{EC.map(c=><option key={c}>{c}</option>)}</select><input type="date" value={ne.date} onChange={e=>setNe(n=>({...n,date:e.target.value}))} style={{...sel}}/><Btn onClick={addE} color={T.rose}>+</Btn></div></Card>}
      {tab==="income"&&<Card><Label color={T.sage}>Income</Label><div style={{display:"flex",flexDirection:"column",gap:5,marginBottom:10,maxHeight:280,overflowY:"auto"}}>{(m.income||[]).length===0&&<div style={{fontSize:12,color:T.txtMuted}}>No income yet.</div>}{[...(m.income||[])].reverse().map(e=><div key={e.id} style={{display:"flex",alignItems:"center",gap:8,padding:"6px 9px",background:T.bg,borderRadius:7,border:`1px solid ${T.border}`}}><select value={e.cat} onChange={ev=>upd({income:m.income.map(x=>x.id===e.id?{...x,cat:ev.target.value}:x)})} style={{background:T.sage+"18",border:`1px solid ${T.sage}35`,borderRadius:20,color:T.sage,fontSize:9,fontFamily:"'JetBrains Mono',monospace",padding:"2px 5px"}}>{IC.map(c=><option key={c}>{c}</option>)}</select><EditableText value={e.desc} onChange={val=>upd({income:m.income.map(x=>x.id===e.id?{...x,desc:val}:x)})} style={{flex:1,fontSize:12,color:T.txt}}/><span style={{fontSize:12,fontFamily:"'JetBrains Mono',monospace",color:T.sage,fontWeight:600}}>+{sym}{cv(Number(e.amount))}</span><input type="date" value={e.date} onChange={ev=>upd({income:m.income.map(x=>x.id===e.id?{...x,date:ev.target.value}:x)})} style={{background:"transparent",border:"none",fontSize:10,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace"}}/><button onClick={()=>upd({income:m.income.filter(x=>x.id!==e.id)})} style={{background:"none",border:"none",color:T.txtMuted,cursor:"pointer",fontSize:14}}>×</button></div>)}</div><div style={{display:"grid",gridTemplateColumns:"1fr 80px 120px 130px auto",gap:5}}><Inp value={ni.desc} onChange={e=>setNi(n=>({...n,desc:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&addI()} placeholder="Description…"/><input type="number" value={ni.amount} onChange={e=>setNi(n=>({...n,amount:e.target.value}))} placeholder="£" style={{...sel}}/><select value={ni.cat} onChange={e=>setNi(n=>({...n,cat:e.target.value}))} style={{...sel}}>{IC.map(c=><option key={c}>{c}</option>)}</select><input type="date" value={ni.date} onChange={e=>setNi(n=>({...n,date:e.target.value}))} style={{...sel}}/><Btn onClick={addI} color={T.sage}>+</Btn></div></Card>}
      {tab==="budget"&&<Card><Label color={T.coral}>Monthly limits</Label><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7}}>{EC.map(c=><div key={c} style={{display:"flex",alignItems:"center",gap:7,padding:"6px 9px",background:T.bg,borderRadius:7,border:`1px solid ${T.border}`}}><span style={{flex:1,fontSize:12,color:T.txt}}>{c}</span><span style={{fontSize:11,color:T.txtMuted}}>{sym}</span><input type="number" value={m.budget?.[c]||""} onChange={e=>upd({budget:{...m.budget,[c]:Number(e.target.value)||undefined}})} placeholder="—" style={{width:70,background:"transparent",border:"none",color:T.txt,fontFamily:"'JetBrains Mono',monospace",fontSize:12,textAlign:"right",outline:"none"}}/></div>)}</div></Card>}
    </div>
  );
}
// ─── App shell ────────────────────────────────────────────────────────────────
const DEFAULT_VIEWS=[
  {id:"week",label:"Week at a glance",glyph:"◈"},
  {id:"habits",label:"Habits",glyph:"❋"},
  {id:"projects",label:"Projects",glyph:"◉"},
  {id:"bible",label:"Bible",glyph:"✦"},
  {id:"quarter",label:"Quarter",glyph:"◈"},
  {id:"year",label:"Year",glyph:"✿"},
  {id:"calendar",label:"Calendar",glyph:"◉"},
  {id:"bucket",label:"Bucket List",glyph:"❋"},
  {id:"money",label:"Money",glyph:"✦"},
];
// (SK constant removed — data now lives in Postgres via /api/data, not per-device storage)
const EMPTY={weeks:{},habits:DEFAULT_HABITS,habitLogs:[],habitNotes:{},quarters:{},yearly:{},bucketList:[],extraLists:DEFAULT_EXTRA_LISTS,extraBuckets:{},trips:{},projects:[],verses:[],verseTags:DEFAULT_VTAGS,calEvents:{},calLink:"",money:{},bucketCats:BCATS,viewOrder:DEFAULT_VIEWS.map(v=>v.id)};

// A React Error Boundary is a class component (function components can't
// catch render errors) that shows a readable fallback instead of a blank
// crashed page. This is the safety net for any bug this file's own guards
// didn't anticipate — instead of "Application error" with no detail, you
// get the actual error message on screen, which is far faster to diagnose
// and doesn't lose access to the rest of the dashboard's other sections
// (a refresh recovers cleanly since no state was corrupted, just this render).
class DashboardErrorBoundary extends React.Component{
  constructor(props){super(props);this.state={error:null};}
  static getDerivedStateFromError(error){return{error};}
  componentDidCatch(error,info){console.error("Dashboard crashed:",error,info);}
  render(){
    if(this.state.error){
      return(
        <div style={{minHeight:"100vh",background:"#181818",color:"#F5F0F3",fontFamily:"sans-serif",display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
          <div style={{maxWidth:480,textAlign:"center"}}>
            <div style={{fontSize:20,fontFamily:"Georgia,serif",marginBottom:12}}>Something went wrong</div>
            <div style={{fontSize:13,color:"#9A8A92",marginBottom:16,lineHeight:1.6}}>
              The dashboard hit an unexpected error while rendering. Your data is safe — it lives in the database, not in this crashed page.
            </div>
            <div style={{fontSize:11,color:"#E08898",fontFamily:"monospace",background:"#282828",padding:"10px 14px",borderRadius:8,marginBottom:16,textAlign:"left",overflowX:"auto"}}>
              {String(this.state.error?.message||this.state.error)}
            </div>
            <button onClick={()=>window.location.reload()} style={{background:"#F2A8C41A",border:"1px solid #F2A8C445",borderRadius:8,color:"#F2A8C4",padding:"10px 20px",fontSize:13,cursor:"pointer",fontWeight:600}}>
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppInner({ passcode }){
  const[loaded,setLoaded]=useState(false);
  const[saveState,setSaveState]=useState("idle");
  // Dark/light theme: default to dark on first paint (server + client agree,
  // avoiding a hydration mismatch), then read the real saved preference
  // once mounted in the browser. Reading localStorage directly inside
  // useState's initializer crashes under Next.js, because this component
  // gets an initial server-side render pass before hydration, and
  // localStorage doesn't exist on the server.
  const[dark,setDark]=useState(true);
  useEffect(()=>{
    try{
      const saved=localStorage.getItem("24mi_theme");
      if(saved==="light")setDark(false);
    }catch{}
  },[]);
  const T=dark?DARK:LIGHT;
  const[view,setView]=useState("week");
  const[col,setCol]=useState(false);
  const timer=useRef();
  const[data,setRaw]=useState(EMPTY);

  // Load once on mount, from the server instead of this device's storage.
  useEffect(()=>{
    fetch("/api/data",{headers:{"x-dashboard-passcode":passcode}})
      .then(r=>r.json())
      .then(res=>{
        if(res.data)setRaw({...EMPTY,...res.data});
        setLoaded(true);
      })
      .catch(()=>setLoaded(true));
  },[passcode]);

  const setData=useCallback(fn=>{setRaw(prev=>{
    const next=typeof fn==="function"?fn(prev):fn;
    clearTimeout(timer.current);
    setSaveState("saving");
    timer.current=setTimeout(()=>{
      fetch("/api/data",{
        method:"POST",
        headers:{"Content-Type":"application/json","x-dashboard-passcode":passcode},
        body:JSON.stringify(next),
      })
        .then(r=>{if(!r.ok)throw new Error();setSaveState("saved");})
        .catch(()=>setSaveState("error"));
    },600);
    return next;
  });},[passcode]);

  if(!loaded){
    return <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",background:DARK.bg,color:DARK.txtSub,fontFamily:"sans-serif"}}>Loading your dashboard…</div>;
  }
  const toggleTheme=()=>{setDark(d=>{const nd=!d;try{localStorage.setItem("24mi_theme",nd?"dark":"light");}catch{}return nd;});};
  const today=new Date().toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"});
  const vp={data,setData};

  const viewOrder=data.viewOrder||DEFAULT_VIEWS.map(v=>v.id);
  const orderedViews=viewOrder.map(id=>DEFAULT_VIEWS.find(v=>v.id===id)).filter(Boolean);
  // In case new views were added since viewOrder was saved
  DEFAULT_VIEWS.forEach(v=>{if(!orderedViews.find(o=>o.id===v.id))orderedViews.push(v);});
  const{onDragStart:navDs,onDragOver:navDo,onDragEnd:navDe}=useDragList(orderedViews,arr=>setData(d=>({...d,viewOrder:arr.map(v=>v.id)})));

  return(
    <Ctx.Provider value={T}>
      <>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');
          *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
          html,body,#root{height:100%;}
          body{background:${T.bg};color:${T.txt};transition:background .25s,color .25s;}
          input,textarea,select{color-scheme:${dark?"dark":"light"};font-family:'Inter',sans-serif;}
          input::placeholder,textarea::placeholder{color:${T.txtMuted};}
          select option{background:${T.card};color:${T.txt};}
          ::-webkit-scrollbar{width:4px;height:4px;}
          ::-webkit-scrollbar-thumb{background:${T.border};border-radius:2px;}
          ::-webkit-scrollbar-track{background:transparent;}
          textarea{resize:vertical;}
          button:hover{opacity:.83;}
          input:focus,textarea:focus,select:focus{border-color:${T.pink}80!important;outline:none;}
        `}</style>
        <div style={{display:"flex",height:"100vh",overflow:"hidden",fontFamily:"'Inter',sans-serif",background:T.bg}}>
          <nav style={{width:col?48:172,background:T.panel,borderRight:`1px solid ${T.border}`,display:"flex",flexDirection:"column",flexShrink:0,transition:"width .2s",overflow:"hidden"}}>
            <div style={{padding:col?"13px 0":"15px 14px 12px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:col?"center":"space-between",flexShrink:0}}>
              {!col&&<div><div style={{fontFamily:"'DM Serif Display',serif",fontSize:17,color:T.pink,lineHeight:1}}>24み</div><div style={{fontSize:9,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace",letterSpacing:".08em",marginTop:2}}>dashboard</div></div>}
              <button onClick={()=>setCol(c=>!c)} style={{background:"none",border:"none",color:T.txtMuted,cursor:"pointer",fontSize:13,padding:2,lineHeight:1}}>{col?"›":"‹"}</button>
            </div>
            <div style={{flex:1,overflowY:"auto",padding:"6px 0"}}>
              {orderedViews.map((v,idx)=>{const on=view===v.id;return(
                <button key={v.id} draggable={!col} onDragStart={!col?navDs(idx):undefined} onDragOver={!col?navDo(idx):undefined} onDragEnd={!col?navDe:undefined} onClick={()=>setView(v.id)} title={v.label} style={{width:"100%",padding:col?"9px 0":"8px 13px",display:"flex",alignItems:"center",gap:9,background:on?T.pink+"18":"transparent",border:"none",borderLeft:`2.5px solid ${on?T.pink:"transparent"}`,cursor:col?"pointer":"grab",textAlign:"left",transition:"all .12s",color:on?T.pink:T.txtSub,whiteSpace:"nowrap"}}>
                  {!col&&<span style={{color:T.border,fontSize:9,flexShrink:0}}>⠿</span>}
                  <span style={{fontSize:13,color:on?T.pink:T.txtMuted,flexShrink:0,width:col?"100%":"auto",textAlign:col?"center":"left"}}>{v.glyph}</span>
                  {!col&&<span style={{fontSize:12,fontWeight:on?600:400}}>{v.label}</span>}
                </button>
              );})}
            </div>
            <div style={{borderTop:`1px solid ${T.border}`,padding:col?"9px 0":"9px 11px",flexShrink:0}}>
              <button onClick={toggleTheme} style={{width:"100%",padding:col?"7px 0":"6px 9px",background:T.card,border:`1px solid ${T.border}`,borderRadius:7,color:T.txtSub,cursor:"pointer",fontSize:11,fontFamily:"'Inter',sans-serif",display:"flex",alignItems:"center",justifyContent:col?"center":"flex-start",gap:5}}>
                <span style={{fontSize:12}}>{dark?"☀":"●"}</span>{!col&&<span>{dark?"Light":"Dark"}</span>}
              </button>
            </div>
          </nav>
          <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",minWidth:0}}>
            <div style={{height:46,borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 22px",background:T.panel,flexShrink:0}}>
              <div style={{display:"flex",alignItems:"center",gap:7}}><span style={{fontSize:8,color:T.sage}}>◉</span><span style={{fontSize:12,color:T.txtSub,fontFamily:"'JetBrains Mono',monospace"}}>{today}</span></div>
              <div style={{display:"flex",alignItems:"center",gap:6}}>
                <span style={{fontSize:10,color:T.txtMuted,fontFamily:"'JetBrains Mono',monospace"}}>
                  {saveState==="saving"?"saving…":saveState==="error"?"save failed":saveState==="saved"?"saved":"synced"}
                </span>
                <span style={{fontSize:8,color:saveState==="error"?T.rose:T.sage}}>◉</span>
              </div>
            </div>
            <div style={{flex:1,overflowY:"auto",padding:"22px 26px"}}>
              {view==="week"    &&<WeekView    {...vp}/>}
              {view==="habits"  &&<HabitTracker {...vp}/>}
              {view==="projects"&&<Projects    {...vp}/>}
              {view==="bible"   &&<Bible       {...vp}/>}
              {view==="quarter" &&<QuarterView  {...vp}/>}
              {view==="year"    &&<YearView    {...vp}/>}
              {view==="calendar"&&<CalendarView {...vp}/>}
              {view==="bucket"  &&<BucketList  {...vp}/>}
              {view==="money"   &&<Money       {...vp}/>}
            </div>
          </div>
        </div>
      </>
    </Ctx.Provider>
  );
}

export default function App({ passcode }){
  return (
    <DashboardErrorBoundary>
      <AppInner passcode={passcode}/>
    </DashboardErrorBoundary>
  );
}


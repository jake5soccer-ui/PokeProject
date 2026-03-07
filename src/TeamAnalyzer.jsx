import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from "recharts";
import { _D } from './data/teambuilder.js';
import useTeamStorage from './useTeamStorage';

const PK=_D.map(d=>({id:d[0],nm:d[1],t1:d[2],t2:d[3],bst:d[4],hp:d[5],atk:d[6],df:d[7],spa:d[8],spd:d[9],spe:d[10],rl:d[11],gm:d[12],ab:d[13],wk:d[14],rs:d[15],im:d[16]}));

const GAMES=["RBY","GSC","RSE","FRLG","DPPt","HGSS","BW","B2W2","XY","ORAS","SM","LGPE","SwSh","BDSP","PLA","SV","ZA"];
const GL={"RBY":"Red/Blue/Yellow","GSC":"Gold/Silver/Crystal","RSE":"Ruby/Sapphire/Emerald","FRLG":"FireRed/LeafGreen","DPPt":"Diamond/Pearl/Platinum","HGSS":"HeartGold/SoulSilver","BW":"Black/White","B2W2":"Black 2/White 2","XY":"X/Y","ORAS":"Omega Ruby/Alpha Sapphire","SM":"Sun/Moon","LGPE":"Let's Go P/E","SwSh":"Sword/Shield","BDSP":"Brilliant Diamond/SP","PLA":"Legends Arceus","SV":"Scarlet/Violet","ZA":"Legends Z-A"};
const TYPES=["Normal","Fire","Water","Electric","Grass","Ice","Fighting","Poison","Ground","Flying","Psychic","Bug","Rock","Ghost","Dragon","Dark","Steel","Fairy"];
const TC={"Normal":"#9DA0AA","Fire":"#FF9741","Water":"#3692DC","Electric":"#FBD100","Grass":"#38BF4B","Ice":"#4CD1C0","Fighting":"#E12C6A","Poison":"#B567CE","Ground":"#DA7842","Flying":"#8FA8DD","Psychic":"#FF6568","Bug":"#83C300","Rock":"#C8B686","Ghost":"#4C6AB2","Dragon":"#006FC9","Dark":"#5B5466","Steel":"#5A8EA2","Fairy":"#FB89EB"};
const RM={"Balanced":{i:"⚖️",c:"#6B7280"},"Physical Sweeper":{i:"🗡️",c:"#DC2626"},"Special Sweeper":{i:"💫",c:"#7C3AED"},"Mixed Sweeper":{i:"🌀",c:"#EC4899"},"Physical Attacker":{i:"⚔️",c:"#F97316"},"Special Attacker":{i:"🔮",c:"#3B82F6"},"Mixed Attacker":{i:"⚡",c:"#EAB308"},"Physical Wall":{i:"🛡️",c:"#78716C"},"Special Wall":{i:"🔰",c:"#0EA5E9"},"Tank":{i:"🏰",c:"#14B8A6"},"Bulky Support":{i:"🩹",c:"#A78BFA"},"Speedster":{i:"💨",c:"#F472B6"},"Fast Frail":{i:"⚡",c:"#FBBF24"},"Unevolved":{i:"🥚",c:"#4B5563"}};
const OFF_ROLES=["Physical Sweeper","Special Sweeper","Mixed Sweeper","Physical Attacker","Special Attacker","Mixed Attacker"];
const DEF_ROLES=["Physical Wall","Special Wall","Tank","Bulky Support"];
const NATURES=[["Adamant","atk","spa"],["Brave","atk","spe"],["Lonely","atk","df"],["Naughty","atk","spd"],["Bold","df","atk"],["Impish","df","spa"],["Lax","df","spd"],["Relaxed","df","spe"],["Modest","spa","atk"],["Mild","spa","df"],["Quiet","spa","spe"],["Rash","spa","spd"],["Calm","spd","atk"],["Careful","spd","spa"],["Gentle","spd","df"],["Sassy","spd","spe"],["Hasty","spe","atk"],["Jolly","spe","spa"],["Naive","spe","spd"],["Timid","spe","df"],["Bashful",null,null],["Docile",null,null],["Hardy",null,null],["Quirky",null,null],["Serious",null,null]];

const TE=(()=>{const m={};TYPES.forEach(a=>{m[a]={};TYPES.forEach(b=>{m[a][b]=1})});
const c={"Normal":{"Rock":.5,"Ghost":0,"Steel":.5},"Fire":{"Fire":.5,"Water":.5,"Grass":2,"Ice":2,"Bug":2,"Rock":.5,"Dragon":.5,"Steel":2},"Water":{"Fire":2,"Water":.5,"Grass":.5,"Ground":2,"Rock":2,"Dragon":.5},"Electric":{"Water":2,"Electric":.5,"Grass":.5,"Ground":0,"Flying":2,"Dragon":.5},"Grass":{"Fire":.5,"Water":2,"Grass":.5,"Poison":.5,"Ground":2,"Flying":.5,"Bug":.5,"Rock":2,"Dragon":.5,"Steel":.5},"Ice":{"Fire":.5,"Water":.5,"Grass":2,"Ice":.5,"Ground":2,"Flying":2,"Dragon":2,"Steel":.5},"Fighting":{"Normal":2,"Ice":2,"Poison":.5,"Flying":.5,"Psychic":.5,"Bug":.5,"Rock":2,"Ghost":0,"Dark":2,"Steel":2,"Fairy":.5},"Poison":{"Grass":2,"Poison":.5,"Ground":.5,"Rock":.5,"Ghost":.5,"Steel":0,"Fairy":2},"Ground":{"Fire":2,"Electric":2,"Grass":.5,"Poison":2,"Flying":0,"Bug":.5,"Rock":2,"Steel":2},"Flying":{"Electric":.5,"Grass":2,"Fighting":2,"Bug":2,"Rock":.5,"Steel":.5},"Psychic":{"Fighting":2,"Poison":2,"Psychic":.5,"Dark":0,"Steel":.5},"Bug":{"Fire":.5,"Grass":2,"Fighting":.5,"Poison":.5,"Flying":.5,"Psychic":2,"Ghost":.5,"Dark":2,"Steel":.5,"Fairy":.5},"Rock":{"Fire":2,"Ice":2,"Fighting":.5,"Ground":.5,"Flying":2,"Bug":2,"Steel":.5},"Ghost":{"Normal":0,"Psychic":2,"Ghost":2,"Dark":.5},"Dragon":{"Dragon":2,"Steel":.5,"Fairy":0},"Dark":{"Fighting":.5,"Psychic":2,"Ghost":2,"Dark":.5,"Fairy":.5},"Steel":{"Fire":.5,"Water":.5,"Electric":.5,"Ice":2,"Rock":2,"Steel":.5,"Fairy":2},"Fairy":{"Fire":.5,"Poison":.5,"Fighting":2,"Dragon":2,"Dark":2,"Steel":.5}};
TYPES.forEach(a=>{if(c[a])Object.entries(c[a]).forEach(([b,v])=>{m[a][b]=v})});return m})();

const defMults=(t1,t2)=>{const p={};TYPES.forEach(a=>{let v=TE[a]?.[t1]??1;if(t2)v*=(TE[a]?.[t2]??1);p[a]=v});return p};

/* Stat calculator: base stat → real stat at level with nature */
const calcStat=(base,level,nature,statKey,iv=31,ev=0)=>{
  if(!base||!level)return base;
  if(statKey==="hp")return Math.floor(((2*base+iv+Math.floor(ev/4))*level)/100)+level+10;
  let val=Math.floor(((2*base+iv+Math.floor(ev/4))*level)/100)+5;
  if(nature){const n=NATURES.find(x=>x[0]===nature);if(n&&n[1]===statKey)val=Math.floor(val*1.1);if(n&&n[2]===statKey)val=Math.floor(val*0.9)}
  return val;
};
const realStats=(p,meta)=>{
  if(!p)return null;const lv=meta?.level||50;const nat=meta?.nature||null;
  return{hp:calcStat(p.hp,lv,nat,"hp"),atk:calcStat(p.atk,lv,nat,"atk"),df:calcStat(p.df,lv,nat,"df"),spa:calcStat(p.spa,lv,nat,"spa"),spd:calcStat(p.spd,lv,nat,"spd"),spe:calcStat(p.spe,lv,nat,"spe")};
};
/* Level factor for damage formula: (2*Level/5 + 2) */
const lvlFactor=(lv)=>(2*lv/5+2);
/* Level effectiveness: how effective a Pokemon is relative to level 50 baseline */
const lvlEff=(lv)=>Math.round(lvlFactor(lv)/lvlFactor(50)*100);
/* Best STAB multiplier an attacker's types achieve vs a defender's typing */
const bestStab=(atkT1,atkT2,defT1,defT2)=>{
  let best=1;
  [atkT1,atkT2].filter(Boolean).forEach(a=>{
    let m=TE[a]?.[defT1]??1;if(defT2)m*=(TE[a]?.[defT2]??1);if(m>best)best=m;
  });
  return best;
};

const accent="#F5C542";const mono={fontFamily:"'JetBrains Mono',monospace"};
const TB=({type})=>type?<span style={{display:"inline-block",padding:"1px 5px",borderRadius:3,fontSize:7,fontWeight:700,background:TC[type]||"#555",color:type==="Electric"?"#000":"#fff",marginRight:2,lineHeight:"14px"}}>{type}</span>:null;
const Pill=({active,color,children,onClick,small})=><button onClick={onClick} style={{padding:small?"2px 6px":"4px 10px",borderRadius:14,border:`1px solid ${active?color:"rgba(255,255,255,0.06)"}`,background:active?color+"18":"transparent",color:active?color:"rgba(255,255,255,0.35)",fontSize:small?8:10,cursor:"pointer",fontWeight:600,transition:"all .15s",whiteSpace:"nowrap"}}>{children}</button>;
const Card=({children,accent:a,title,style:s})=><div style={{background:"rgba(255,255,255,0.02)",border:`1px solid ${a?a+"25":"rgba(255,255,255,0.05)"}`,borderRadius:10,padding:12,marginBottom:8,...s}}>{title&&<div style={{fontSize:11,fontWeight:800,marginBottom:8,color:a||"#fff"}}>{title}</div>}{children}</div>;
const Label=({children})=><div style={{fontSize:8,opacity:.3,textTransform:"uppercase",letterSpacing:1.5,marginBottom:5}}>{children}</div>;
const Score=({v,label,c})=><div style={{textAlign:"center",padding:8,borderRadius:8,background:"rgba(255,255,255,0.02)",border:`1px solid ${c||accent}25`}}><div style={{fontSize:20,fontWeight:900,...mono,color:v>=80?c||"#22C55E":v>=50?"#F97316":"#EF4444"}}>{v}</div><div style={{fontSize:7,opacity:.3}}>{label}</div></div>;
const SBar=({value,max=160,color})=><div style={{flex:1,height:4,background:"rgba(255,255,255,0.04)",borderRadius:2,overflow:"hidden"}}><div style={{width:`${Math.min(value/max*100,100)}%`,height:"100%",background:color,borderRadius:2}}/></div>;
const STAT_C={hp:"#EF4444",atk:"#F97316",df:"#EAB308",spa:"#3B82F6",spd:"#8B5CF6",spe:"#EC4899"};

/* ── Compact Pokémon Card used in team slots ── */
const PokeSlot=({p,meta,rs,isEdit,onEdit,onRemove,onSlotClick,idx,activeSlot})=>{
  if(!p)return(<div onClick={onSlotClick} style={{padding:14,borderRadius:8,cursor:"pointer",minHeight:60,border:`1px solid ${activeSlot===idx?accent+"80":"rgba(255,255,255,0.04)"}`,background:activeSlot===idx?"rgba(245,197,66,0.06)":"rgba(255,255,255,0.01)",textAlign:"center"}}><div style={{opacity:.12,fontSize:18}}>+</div><div style={{opacity:.12,fontSize:8}}>Slot {idx+1}</div></div>);
  const nat=meta?.nature?NATURES.find(n=>n[0]===meta.nature):null;
  const eff=lvlEff(meta?.level||50);
  return(<div style={{padding:8,borderRadius:8,border:`1px solid ${RM[p.rl]?.c||"#555"}40`,background:"rgba(255,255,255,0.02)"}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"start",marginBottom:2}}>
      <div style={{fontSize:10,fontWeight:800,lineHeight:1.2}}>{p.nm}</div>
      <div style={{display:"flex",gap:4}}><button onClick={onEdit} style={{background:"none",border:"none",color:isEdit?accent:"rgba(255,255,255,0.3)",cursor:"pointer",fontSize:9,padding:0}}>⚙</button><button onClick={onRemove} style={{background:"none",border:"none",color:"#EF4444",cursor:"pointer",fontSize:9,padding:0}}>✕</button></div>
    </div>
    <div><TB type={p.t1}/><TB type={p.t2}/></div>
    <div style={{display:"flex",gap:6,alignItems:"center",marginTop:2}}>
      <span style={{fontSize:7,color:RM[p.rl]?.c}}>{RM[p.rl]?.i} {p.rl}</span>
      <span style={{fontSize:9,...mono,fontWeight:700,color:accent}}>{p.bst}</span>
    </div>
    <div style={{fontSize:8,opacity:.4,marginTop:1}}>
      Lv{meta?.level||50}{nat&&nat[1]?` · ${meta.nature} (+${nat[1]} -${nat[2]})`:""} · <span style={{color:eff>=100?"#22C55E":eff>=80?"#F97316":"#EF4444"}}>{eff}% eff</span>
    </div>
    <div style={{marginTop:3}}>
      {[["HP",p.hp,rs?.hp,"hp"],["Atk",p.atk,rs?.atk,"atk"],["Def",p.df,rs?.df,"df"],["SpA",p.spa,rs?.spa,"spa"],["SpD",p.spd,rs?.spd,"spd"],["Spe",p.spe,rs?.spe,"spe"]].map(([l,base,real,k])=>(
        <div key={l} style={{display:"flex",alignItems:"center",gap:2,marginBottom:1}}>
          <span style={{width:18,fontSize:7,opacity:.3,...mono}}>{l}</span>
          <SBar value={base} color={STAT_C[k]}/>
          <span style={{width:16,fontSize:7,...mono,opacity:.3}}>{base}</span>
          {real!=null&&<span style={{width:20,fontSize:7,...mono,color:STAT_C[k]}}>{real}</span>}
        </div>
      ))}
    </div>
    {isEdit&&<div style={{marginTop:4,padding:5,background:"rgba(255,255,255,0.03)",borderRadius:5,border:"1px solid rgba(255,255,255,0.06)"}}>
      <div style={{display:"flex",gap:4,alignItems:"center",marginBottom:3}}>
        <label style={{fontSize:7,opacity:.4}}>Lv</label>
        <input type="number" min={1} max={100} value={meta?.level||50} onChange={e=>onEdit("level",Math.min(100,Math.max(1,parseInt(e.target.value)||1)))} style={{width:36,padding:"1px 3px",borderRadius:3,border:"1px solid rgba(255,255,255,0.1)",background:"#0e0e18",color:"#fff",fontSize:9,...mono,textAlign:"center"}}/>
        <label style={{fontSize:7,opacity:.4}}>Nature</label>
        <select value={meta?.nature||""} onChange={e=>onEdit("nature",e.target.value)} style={{flex:1,padding:"1px 3px",borderRadius:3,border:"1px solid rgba(255,255,255,0.1)",background:"#0e0e18",color:"#fff",fontSize:8}}>
          <option value="">Neutral</option>
          {NATURES.filter(n=>n[1]).map(n=><option key={n[0]} value={n[0]}>{n[0]} +{n[1]} -{n[2]}</option>)}
        </select>
      </div>
    </div>}
  </div>);
};

/* ── Search dropdown shared by team & opponent ── */
const PokeSearch=({pool,search,setSearch,onAdd,filters,teamIds})=>{
  const f=useMemo(()=>{
    let r=pool.filter(p=>!teamIds.has(p.id));
    if(search)r=r.filter(p=>p.nm.toLowerCase().includes(search.toLowerCase()));
    if(filters?.role)r=r.filter(p=>p.rl===filters.role);
    if(filters?.type)r=r.filter(p=>p.t1===filters.type||p.t2===filters.type);
    r.sort((a,b)=>b.bst-a.bst);
    return r.slice(0,40);
  },[pool,search,filters,teamIds]);
  return(<div>
    <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name..." style={{width:"100%",padding:"5px 8px",borderRadius:5,border:"1px solid rgba(255,255,255,0.08)",background:"rgba(255,255,255,0.03)",color:"#fff",fontSize:10,outline:"none",boxSizing:"border-box",marginBottom:4}}/>
    <div style={{flex:1,overflowY:"auto",border:"1px solid rgba(255,255,255,0.04)",borderRadius:5}}>
      {f.map(p=>(<div key={p.id} onClick={()=>{onAdd(p);setSearch("")}} style={{display:"flex",alignItems:"center",gap:4,padding:"3px 6px",borderBottom:"1px solid rgba(255,255,255,0.02)",cursor:"pointer",fontSize:9}}>
        <span style={{flex:1,fontWeight:600}}>{p.nm}</span><TB type={p.t1}/><TB type={p.t2}/><span style={{...mono,opacity:.3,fontSize:8}}>{p.bst}</span><span style={{fontSize:7,color:RM[p.rl]?.c}}>{p.rl}</span>
      </div>))}
      {f.length===0&&<div style={{padding:10,textAlign:"center",opacity:.15,fontSize:9}}>No matches</div>}
    </div>
  </div>);
};

export default function TeamAnalyzer(){
  const storage=useTeamStorage();
  const isLoading=useRef(false); /* Prevents auto-save during load */

  const[game,setGame]=useState("");
  /* Your team */
  const[team,setTeam]=useState([null,null,null,null,null,null]);
  const[teamMeta,setTeamMeta]=useState([{},{},{},{},{},{}]);
  /* Opponent team */
  const[opp,setOpp]=useState([null,null,null,null,null,null]);
  const[oppMeta,setOppMeta]=useState([{},{},{},{},{},{}]);
  /* Roster */
  const[roster,setRoster]=useState([]); // [{id,level,nature}]
  const[useRosterMode,setUseRosterMode]=useState(false);
  const[rosterSearch,setRosterSearch]=useState("");
  /* UI state */
  const[leftTab,setLeftTab]=useState("team");
  const[rightTab,setRightTab]=useState("overview");
  const[search,setSearch]=useState("");
  const[oppSearch,setOppSearch]=useState("");
  const[activeSlot,setActiveSlot]=useState(null);
  const[oppActiveSlot,setOppActiveSlot]=useState(null);
  const[editSlot,setEditSlot]=useState(null);
  const[oppEditSlot,setOppEditSlot]=useState(null);
  const[filterRole,setFilterRole]=useState("");
  const[filterType,setFilterType]=useState("");
  const[advQ,setAdvQ]=useState("");

  /* ═══ PERSISTENCE: Save current game state ═══ */
  const saveCurrentGame=useCallback(()=>{
    if(!game||isLoading.current)return;
    storage.saveGame(game,{team,teamMeta,opp,oppMeta,backlog:roster});
  },[game,team,teamMeta,opp,oppMeta,roster,storage]);

  /* Auto-save whenever team/roster/meta changes (debounced slightly) */
  const saveTimer=useRef(null);
  useEffect(()=>{
    if(!game||isLoading.current)return;
    clearTimeout(saveTimer.current);
    saveTimer.current=setTimeout(()=>saveCurrentGame(),500);
    return()=>clearTimeout(saveTimer.current);
  },[team,teamMeta,opp,oppMeta,roster,game,saveCurrentGame]);

  /* ═══ PERSISTENCE: Switch game with save/load ═══ */
  const switchGame=useCallback((newGame)=>{
    /* Save current game first */
    if(game){
      storage.saveGame(game,{team,teamMeta,opp,oppMeta,backlog:roster});
    }
    /* Load the new game's saved data (if any) */
    isLoading.current=true;
    const saved=storage.loadGame(newGame);
    if(saved){
      /* Resolve saved IDs back to full Pokémon objects */
      const resolveTeam=(ids)=>(ids||[null,null,null,null,null,null]).map(id=>id!=null?PK.find(p=>p.id===id)||null:null);
      setTeam(resolveTeam(saved.team));
      setTeamMeta(saved.teamMeta||[{},{},{},{},{},{}]);
      setOpp(resolveTeam(saved.opp));
      setOppMeta(saved.oppMeta||[{},{},{},{},{},{}]);
      setRoster(saved.backlog||[]);
    }else{
      /* No saved data — start fresh */
      setTeam([null,null,null,null,null,null]);
      setTeamMeta([{},{},{},{},{},{}]);
      setOpp([null,null,null,null,null,null]);
      setOppMeta([{},{},{},{},{},{}]);
      setRoster([]);
    }
    setGame(newGame);
    setEditSlot(null);setOppEditSlot(null);setActiveSlot(null);setOppActiveSlot(null);
    setSearch("");setOppSearch("");setRosterSearch("");setAdvQ("");
    /* Allow auto-save again after a tick */
    setTimeout(()=>{isLoading.current=false},100);
  },[game,team,teamMeta,opp,oppMeta,roster,storage]);

  const gi=GAMES.indexOf(game);
  const pool=useMemo(()=>gi<0?[]:PK.filter(p=>p.gm[gi]==="1"&&p.rl&&p.rl!=="Unevolved"&&p.bst>0),[gi]);
  const rosterPokes=useMemo(()=>roster.map(r=>({...PK.find(p=>p.id===r.id),...r})).filter(p=>p.nm),[roster]);
  const browsePool=useRosterMode?rosterPokes:pool;
  const teamPokes=team.filter(Boolean);
  const oppPokes=opp.filter(Boolean);
  const teamIds=new Set(teamPokes.map(p=>p.id));
  const oppIds=new Set(oppPokes.map(p=>p.id));

  /* Roster management */
  const addToRoster=(poke)=>{if(!roster.find(r=>r.id===poke.id))setRoster(r=>[...r,{id:poke.id,level:50,nature:""}])};
  const removeFromRoster=(id)=>setRoster(r=>r.filter(x=>x.id!==id));
  const updateRoster=(id,k,v)=>setRoster(r=>r.map(x=>x.id===id?{...x,[k]:v}:x));
  const clearRoster=()=>{setRoster([])};
  const bulkAddByType=(type)=>{pool.filter(p=>(p.t1===type||p.t2===type)&&!roster.find(r=>r.id===p.id)).forEach(p=>addToRoster(p))};

  const addToTeam=(poke)=>{
    const idx=activeSlot!==null?activeSlot:team.findIndex(s=>s===null);
    if(idx>=0&&idx<6){
      setTeam(t=>{const n=[...t];n[idx]=poke;return n});
      const rEntry=roster.find(r=>r.id===poke.id);
      setTeamMeta(m=>{const n=[...m];n[idx]={level:rEntry?.level||50,nature:rEntry?.nature||""};return n});
      setActiveSlot(null);setSearch("");setLeftTab("team");
    }
  };
  const removeFromTeam=(i)=>{setTeam(t=>{const n=[...t];n[i]=null;return n});setTeamMeta(m=>{const n=[...m];n[i]={};return n});if(editSlot===i)setEditSlot(null)};
  const updateMeta=(i,k,v)=>setTeamMeta(m=>{const n=[...m];n[i]={...n[i],[k]:v};return n});
  const clearTeam=()=>{setTeam([null,null,null,null,null,null]);setTeamMeta([{},{},{},{},{},{}]);setEditSlot(null)};

  const addToOpp=(poke)=>{
    const idx=oppActiveSlot!==null?oppActiveSlot:opp.findIndex(s=>s===null);
    if(idx>=0&&idx<6){setOpp(t=>{const n=[...t];n[idx]=poke;return n});setOppMeta(m=>{const n=[...m];n[idx]={level:50,nature:""};return n});setOppActiveSlot(null);setOppSearch("")}
  };
  const removeFromOpp=(i)=>{setOpp(t=>{const n=[...t];n[i]=null;return n});setOppMeta(m=>{const n=[...m];n[i]={};return n});if(oppEditSlot===i)setOppEditSlot(null)};
  const updateOppMeta=(i,k,v)=>setOppMeta(m=>{const n=[...m];n[i]={...n[i],[k]:v};return n});
  const clearOpp=()=>{setOpp([null,null,null,null,null,null]);setOppMeta([{},{},{},{},{},{}]);setOppEditSlot(null)};

  /* ═══ ANALYSIS ENGINE ═══ */
  const analysis=useMemo(()=>{
    if(teamPokes.length===0)return null;
    const tp=teamPokes;
    const tmeta=team.map((p,i)=>p?teamMeta[i]:null).filter(Boolean);
    const rStats=tp.map((p,i)=>realStats(p,tmeta[i]));
    const avgLevel=Math.round(tmeta.reduce((s,m)=>s+(m?.level||50),0)/tmeta.length);

    // Roles
    const roleCt={};tp.forEach(p=>{roleCt[p.rl]=(roleCt[p.rl]||0)+1});
    const offCt=tp.filter(p=>OFF_ROLES.includes(p.rl)).length;
    const defCt=tp.filter(p=>DEF_ROLES.includes(p.rl)).length;

    // Speed tiers
    const speedTiers=tp.map((p,i)=>({nm:p.nm,base:p.spe,real:rStats[i]?.spe||0,lv:tmeta[i]?.level||50})).sort((a,b)=>b.real-a.real);
    const hasFast=tp.some(p=>p.spe>=100);

    // Offensive coverage (STAB)
    const stabSet=new Set();tp.forEach(p=>{stabSet.add(p.t1);if(p.t2)stabSet.add(p.t2)});
    const offCov={};TYPES.forEach(d=>{let best=1;stabSet.forEach(a=>{const v=TE[a]?.[d]??1;if(v>best)best=v});offCov[d]=best});
    const seTypes=TYPES.filter(t=>offCov[t]>=2);

    // Defensive
    const tWeak={};const tRes={};const tImm={};
    TYPES.forEach(a=>{let wc=0,rc=0,im=false;tp.forEach(p=>{const d=defMults(p.t1,p.t2);if(d[a]>1)wc++;if(d[a]<1)rc++;if(d[a]===0)im=true});tWeak[a]=wc;tRes[a]=rc;tImm[a]=im});
    const sharedWeaks=TYPES.filter(t=>tWeak[t]>=3);
    const unresisted=TYPES.filter(t=>tRes[t]===0&&!tImm[t]);

    // Scores
    const avgBST=Math.round(tp.reduce((s,p)=>s+p.bst,0)/tp.length);
    const roleDiversity=Object.keys(roleCt).length;
    const roleScore=Math.min(100,Math.round((offCt>=2?25:offCt*10)+(defCt>=1?25:0)+(tp.some(p=>DEF_ROLES.includes(p.rl))?15:0)+(hasFast?15:0)+roleDiversity*5));
    const typeCovScore=Math.min(100,Math.round((seTypes.length/18)*60+(18-sharedWeaks.length*3)/18*20+(18-unresisted.length)/18*20));
    const powerScore=Math.min(100,Math.round(avgBST/6.5));
    const synScore=Math.round(roleScore*0.35+typeCovScore*0.35+powerScore*0.3);

    // Level effectiveness
    const avgEff=Math.round(tp.reduce((s,_,i)=>s+lvlEff(tmeta[i]?.level||50),0)/tp.length);
    const levelWarnings=[];
    tp.forEach((p,i)=>{const lv=tmeta[i]?.level||50;if(lv<30)levelWarnings.push({nm:p.nm,lv,msg:`Lv${lv} is very underleveled — only ${lvlEff(lv)}% effective`})});
    const levelSpread=Math.max(...tmeta.filter(Boolean).map(m=>m.level||50))-Math.min(...tmeta.filter(Boolean).map(m=>m.level||50));
    if(levelSpread>15)levelWarnings.push({nm:"Team",lv:0,msg:`${levelSpread} level spread across team — consider training lower members`});

    // Physical vs Special
    const physBias=tp.filter(p=>p.atk>p.spa).length;
    const specBias=tp.filter(p=>p.spa>p.atk).length;

    // Suggestions
    const sugs=[];
    if(offCt<2)sugs.push({p:"high",m:"Need more offensive threats (have "+offCt+")",fix:"Add a Sweeper or Attacker"});
    if(defCt===0&&tp.length>=3)sugs.push({p:"high",m:"No defensive backbone",fix:"Add a Wall, Tank, or Bulky Support"});
    if(!hasFast&&tp.length>=3)sugs.push({p:"med",m:"No base 100+ Speed Pokémon",fix:"Add a Sweeper or Speedster"});
    if(sharedWeaks.length>0)sugs.push({p:"high",m:`Shared weakness: ${sharedWeaks.join(", ")}`,fix:`Add a Pokémon that resists ${sharedWeaks[0]}`});
    if(unresisted.length>2)sugs.push({p:"med",m:`No resist to: ${unresisted.join(", ")}`,fix:"Diversify defensive typing"});
    if(physBias>=5)sugs.push({p:"med",m:"Almost entirely physical attackers",fix:"Add a special attacker"});
    if(specBias>=5)sugs.push({p:"med",m:"Almost entirely special attackers",fix:"Add a physical attacker"});
    levelWarnings.forEach(w=>sugs.push({p:w.lv<20?"high":"med",m:w.msg,fix:"Train to a higher level"}));

    // Smart Recs
    const recs=[];
    if(tp.length<6){
      const cands=(useRosterMode?rosterPokes:pool).filter(p=>!teamIds.has(p.id)&&p.rl!=="Unevolved").map(p=>{
        let sc=0;
        if(offCt<2&&OFF_ROLES.includes(p.rl))sc+=30;
        if(defCt===0&&DEF_ROLES.includes(p.rl))sc+=30;
        if(!hasFast&&p.spe>=100)sc+=15;
        [p.t1,p.t2].filter(Boolean).forEach(t=>{TYPES.forEach(d=>{if((TE[t]?.[d]??1)>=2&&offCov[d]<=1)sc+=3})});
        const dp=defMults(p.t1,p.t2);
        sharedWeaks.forEach(t=>{if(dp[t]<1)sc+=5;if(dp[t]===0)sc+=8});
        unresisted.forEach(t=>{if(dp[t]<1)sc+=4});
        sc+=Math.round(p.bst/50);if(roleCt[p.rl])sc-=5;
        return{...p,score:sc};
      });
      cands.sort((a,b)=>b.score-a.score);
      recs.push(...cands.slice(0,8));
    }

    return{roleCt,offCt,defCt,rStats,avgLevel,speedTiers,offCov,seTypes,tWeak,tRes,tImm,sharedWeaks,unresisted,avgBST,roleScore,typeCovScore,powerScore,synScore,avgEff,sugs,recs,hasFast,physBias,specBias,stabSet};
  },[teamPokes,pool,rosterPokes,useRosterMode,teamMeta,team]);

  /* ═══ MATCHUP ENGINE: Your team vs Opponent ═══ */
  const matchups=useMemo(()=>{
    if(teamPokes.length===0||oppPokes.length===0)return null;
    const tmeta=team.map((p,i)=>p?teamMeta[i]:null).filter(Boolean);
    const ometa=opp.map((p,i)=>p?oppMeta[i]:null).filter(Boolean);

    // Build per-matchup matrix
    const matrix=teamPokes.map((mine,mi)=>{
      const myLv=tmeta[mi]?.level||50;
      const myStats=realStats(mine,tmeta[mi]);
      return oppPokes.map((theirs,oi)=>{
        const thLv=ometa[oi]?.level||50;
        const thStats=realStats(theirs,ometa[oi]);
        // Type matchup
        const iHit=bestStab(mine.t1,mine.t2,theirs.t1,theirs.t2);
        const theyHit=bestStab(theirs.t1,theirs.t2,mine.t1,mine.t2);
        // Speed check at level
        const iOutspeed=(myStats?.spe||0)>(thStats?.spe||0);
        // Level advantage
        const lvlAdv=Math.round((lvlFactor(myLv)/lvlFactor(thLv)-1)*100);
        // Overall rating
        let rating=0;
        if(iHit>=2)rating+=2;else if(iHit>.5)rating+=1;else rating-=1;
        if(theyHit>=2)rating-=2;else if(theyHit>.5)rating-=1;else rating+=1;
        if(iOutspeed)rating+=1;else rating-=0.5;
        rating+=lvlAdv/50;
        const verdict=rating>=2?"great":rating>=0.5?"good":rating>=-0.5?"even":rating>=-2?"bad":"awful";
        return{mine:mine.nm,theirs:theirs.nm,iHit,theyHit,iOutspeed,mySpe:myStats?.spe||0,thSpe:thStats?.spe||0,myLv,thLv,lvlAdv,rating,verdict};
      });
    });

    // Best counter for each opponent
    const counters=oppPokes.map((op,oi)=>{
      const scores=matrix.map((row,mi)=>({idx:mi,nm:teamPokes[mi].nm,...row[oi]}));
      scores.sort((a,b)=>b.rating-a.rating);
      return{opp:op,best:scores[0],worst:scores[scores.length-1]};
    });

    // Uncounterable opponents (no one rates "good" or better)
    const uncounterable=counters.filter(c=>c.best.rating<0.5);

    // Speed comparison
    const allSpeeds=[
      ...teamPokes.map((p,i)=>({nm:p.nm,side:"you",spe:realStats(p,tmeta[i])?.spe||0,lv:tmeta[i]?.level||50})),
      ...oppPokes.map((p,i)=>({nm:p.nm,side:"opp",spe:realStats(p,ometa[i])?.spe||0,lv:ometa[i]?.level||50}))
    ].sort((a,b)=>b.spe-a.spe);

    // Overall matchup score
    const totalRating=matrix.flat().reduce((s,m)=>s+m.rating,0);
    const avgRating=totalRating/(matrix.flat().length||1);
    const matchupScore=Math.min(100,Math.max(0,Math.round(50+avgRating*15)));

    // Suggested leads
    const leadScores=teamPokes.map((p,mi)=>{
      const vs=matrix[mi];
      const avgVs=vs.reduce((s,m)=>s+m.rating,0)/vs.length;
      return{nm:p.nm,idx:mi,avgVs,goodMUs:vs.filter(m=>m.rating>=0.5).length,badMUs:vs.filter(m=>m.rating<-0.5).length};
    }).sort((a,b)=>b.avgVs-a.avgVs);

    return{matrix,counters,uncounterable,allSpeeds,matchupScore,leadScores};
  },[teamPokes,oppPokes,teamMeta,oppMeta,team,opp]);

  /* ═══ RENDER ═══ */
  return(
    <div style={{height:"100%",display:"flex",flexDirection:"column",background:"#0a0a14",color:"#e2e2e8",fontFamily:"'DM Sans','Segoe UI',sans-serif",fontSize:11,overflow:"hidden"}}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700;800&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet"/>

      {/* ── HEADER ── */}
      <div style={{flexShrink:0,padding:"10px 16px 0",borderBottom:"1px solid rgba(255,255,255,0.04)"}}>
        <div style={{display:"flex",alignItems:"baseline",gap:10,marginBottom:5}}>
          <h1 style={{fontSize:17,fontWeight:800,margin:0,background:`linear-gradient(135deg,${accent},#EC4899)`,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>Team Analyzer</h1>
          <span style={{fontSize:8,textTransform:"uppercase",letterSpacing:2,opacity:.2}}>Pokémon Analytics</span>
        </div>
        <div style={{display:"flex",gap:3,flexWrap:"wrap",paddingBottom:6}}>
          {GAMES.map(g=><Pill key={g} active={game===g} color={accent} onClick={()=>switchGame(g)} small>{g}{storage.hasGame(g)?" ●":""}</Pill>)}
        </div>
        {game&&<div style={{display:"flex",gap:8,alignItems:"center",paddingBottom:6}}>
          <span style={{fontSize:9,opacity:.25}}>{GL[game]} — {pool.length} available</span>
          <Pill active={useRosterMode} color="#8B5CF6" onClick={()=>setUseRosterMode(!useRosterMode)} small>{useRosterMode?"🎒 From Roster":"📖 Full Dex"}</Pill>
          {storage.hasGame(game)&&<span style={{fontSize:8,color:"#22C55E",opacity:0.5}}>✓ saved</span>}
        </div>}
      </div>

      {!game?<div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",opacity:.2}}><div style={{textAlign:"center"}}><div style={{fontSize:36,marginBottom:10}}>🎮</div><div style={{fontSize:14,fontWeight:700}}>Select a game to begin</div></div></div>:

      <div style={{flex:1,display:"grid",gridTemplateColumns:"minmax(0,1fr) minmax(0,1.4fr)",overflow:"hidden"}}>

        {/* ═══ LEFT PANEL ═══ */}
        <div style={{borderRight:"1px solid rgba(255,255,255,0.04)",overflow:"hidden",display:"flex",flexDirection:"column"}}>
          <div style={{display:"flex",flexShrink:0,borderBottom:"1px solid rgba(255,255,255,0.04)",background:"#0a0a14"}}>
            {[["team","My Team"],["roster","Roster"],["opponent","Opponent"],["browse","Browse"]].map(([id,l])=>(
              <button key={id} onClick={()=>setLeftTab(id)} style={{flex:1,padding:"7px 0",background:leftTab===id?"rgba(255,255,255,0.03)":"transparent",border:"none",borderBottom:leftTab===id?`2px solid ${id==="opponent"?"#EF4444":id==="roster"?"#8B5CF6":accent}`:"2px solid transparent",color:leftTab===id?(id==="opponent"?"#EF4444":id==="roster"?"#8B5CF6":accent):"rgba(255,255,255,0.3)",fontSize:9,fontWeight:700,cursor:"pointer"}}>{l}{id==="roster"&&roster.length>0?` (${roster.length})`:""}</button>
            ))}
          </div>
          <div style={{flex:1,overflowY:"auto",padding:10,display:"flex",flexDirection:"column"}}>

            {/* ── MY TEAM TAB ── */}
            {leftTab==="team"&&<div>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                <Label>Your Team ({teamPokes.length}/6)</Label>
                {teamPokes.length>0&&<button onClick={clearTeam} style={{padding:"2px 8px",borderRadius:4,border:"1px solid rgba(239,68,68,0.3)",background:"transparent",color:"#EF4444",fontSize:7,cursor:"pointer"}}>Clear</button>}
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:5,marginBottom:8}}>
                {team.map((p,i)=><PokeSlot key={i} idx={i} p={p} meta={teamMeta[i]} rs={p?realStats(p,teamMeta[i]):null} isEdit={editSlot===i} activeSlot={activeSlot}
                  onEdit={editSlot===i?((k,v)=>updateMeta(i,k,v)):(()=>setEditSlot(editSlot===i?null:i))}
                  onRemove={()=>removeFromTeam(i)}
                  onSlotClick={()=>{setActiveSlot(i);setLeftTab("browse")}}
                />)}
              </div>
              <Label>Quick Add</Label>
              <PokeSearch pool={browsePool} search={search} setSearch={setSearch} onAdd={addToTeam} teamIds={teamIds} filters={{role:filterRole,type:filterType}}/>
            </div>}

            {/* ── OPPONENT TAB ── */}
            {leftTab==="opponent"&&<div>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                <Label>Opponent's Team ({oppPokes.length}/6)</Label>
                {oppPokes.length>0&&<button onClick={clearOpp} style={{padding:"2px 8px",borderRadius:4,border:"1px solid rgba(239,68,68,0.3)",background:"transparent",color:"#EF4444",fontSize:7,cursor:"pointer"}}>Clear</button>}
              </div>
              <div style={{fontSize:9,opacity:.35,marginBottom:8,lineHeight:1.5}}>
                Add the Pokémon you're facing. Set their estimated levels. The Matchups tab will analyze every head-to-head combination.
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:5,marginBottom:8}}>
                {opp.map((p,i)=><PokeSlot key={i} idx={i} p={p} meta={oppMeta[i]} rs={p?realStats(p,oppMeta[i]):null} isEdit={oppEditSlot===i} activeSlot={oppActiveSlot}
                  onEdit={oppEditSlot===i?((k,v)=>updateOppMeta(i,k,v)):(()=>setOppEditSlot(oppEditSlot===i?null:i))}
                  onRemove={()=>removeFromOpp(i)}
                  onSlotClick={()=>{setOppActiveSlot(i)}}
                />)}
              </div>
              <Label>Search Opponent's Pokémon</Label>
              <PokeSearch pool={pool} search={oppSearch} setSearch={setOppSearch} onAdd={addToOpp} teamIds={oppIds}/>
            </div>}

            {/* ── ROSTER TAB ── */}
            {leftTab==="roster"&&<div style={{display:"flex",flexDirection:"column",height:"100%"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                <Label>My Roster — Pokémon I Own</Label>
                {roster.length>0&&<button onClick={clearRoster} style={{padding:"2px 8px",borderRadius:4,border:"1px solid rgba(239,68,68,0.3)",background:"transparent",color:"#EF4444",fontSize:7,cursor:"pointer"}}>Clear</button>}
              </div>
              <div style={{fontSize:9,opacity:.3,marginBottom:6,lineHeight:1.5}}>Add Pokémon you actually have. Toggle "From Roster" in the header to build only from these. Set levels per Pokémon.</div>
              <input value={rosterSearch} onChange={e=>setRosterSearch(e.target.value)} placeholder="Search to add..." style={{width:"100%",padding:"5px 8px",borderRadius:5,border:"1px solid rgba(255,255,255,0.08)",background:"rgba(255,255,255,0.03)",color:"#fff",fontSize:10,outline:"none",boxSizing:"border-box",marginBottom:4}}/>
              {rosterSearch&&<div style={{maxHeight:120,overflowY:"auto",marginBottom:6,border:"1px solid rgba(255,255,255,0.04)",borderRadius:5}}>
                {pool.filter(p=>p.nm.toLowerCase().includes(rosterSearch.toLowerCase())&&!roster.find(r=>r.id===p.id)).slice(0,15).map(p=>(
                  <div key={p.id} onClick={()=>{addToRoster(p);setRosterSearch("")}} style={{display:"flex",alignItems:"center",gap:4,padding:"3px 6px",borderBottom:"1px solid rgba(255,255,255,0.02)",cursor:"pointer",fontSize:9}}>
                    <span style={{flex:1,fontWeight:600}}>{p.nm}</span><TB type={p.t1}/><TB type={p.t2}/><span style={{...mono,opacity:.3,fontSize:8}}>{p.bst}</span><span style={{color:"#22C55E",fontSize:8}}>+</span>
                  </div>
                ))}
              </div>}
              <div style={{display:"flex",gap:3,flexWrap:"wrap",marginBottom:6}}>
                <span style={{fontSize:7,opacity:.25,lineHeight:"18px"}}>Bulk add:</span>
                {TYPES.map(t=><button key={t} onClick={()=>bulkAddByType(t)} style={{padding:"1px 4px",borderRadius:3,border:"none",background:TC[t]+"25",color:TC[t],fontSize:6,cursor:"pointer",fontWeight:700}}>{t}</button>)}
              </div>
              {roster.length===0?<div style={{padding:16,textAlign:"center",opacity:.12,fontSize:10}}>Search above or bulk-add by type</div>:
              <div style={{flex:1,overflowY:"auto"}}>
                {rosterPokes.sort((a,b)=>b.bst-a.bst).map(p=>{const re=roster.find(r=>r.id===p.id);return(
                  <div key={p.id} style={{display:"flex",alignItems:"center",gap:3,padding:"3px 3px",borderBottom:"1px solid rgba(255,255,255,0.02)",fontSize:9}}>
                    <span style={{flex:1,fontWeight:600,fontSize:9}}>{p.nm}</span>
                    <TB type={p.t1}/><TB type={p.t2}/>
                    <span style={{...mono,opacity:.25,fontSize:8}}>{p.bst}</span>
                    <span style={{fontSize:7,opacity:.3}}>Lv</span>
                    <input type="number" min={1} max={100} value={re?.level||50} onChange={e=>updateRoster(p.id,"level",Math.min(100,Math.max(1,parseInt(e.target.value)||1)))} style={{width:28,padding:"1px 2px",borderRadius:3,border:"1px solid rgba(255,255,255,0.08)",background:"#0e0e18",color:"#fff",fontSize:8,...mono,textAlign:"center"}}/>
                    <select value={re?.nature||""} onChange={e=>updateRoster(p.id,"nature",e.target.value)} style={{width:58,padding:"1px 2px",borderRadius:3,border:"1px solid rgba(255,255,255,0.08)",background:"#0e0e18",color:"#fff",fontSize:7}}>
                      <option value="">Neutral</option>
                      {NATURES.filter(n=>n[1]).map(n=><option key={n[0]} value={n[0]}>{n[0]}</option>)}
                    </select>
                    <button onClick={()=>addToTeam(p)} style={{background:"rgba(34,197,94,0.15)",border:"1px solid rgba(34,197,94,0.3)",borderRadius:3,color:"#22C55E",fontSize:6,padding:"1px 4px",cursor:"pointer"}}>→Team</button>
                    <button onClick={()=>removeFromRoster(p.id)} style={{background:"none",border:"none",color:"#EF4444",cursor:"pointer",fontSize:8,padding:"0 2px"}}>✕</button>
                  </div>
                )})}
              </div>}
            </div>}

            {/* ── BROWSE TAB ── */}
            {leftTab==="browse"&&<div style={{display:"flex",flexDirection:"column",height:"100%"}}>
              <Label>Browse {useRosterMode?"Roster":"All"}{activeSlot!==null?` → Slot ${activeSlot+1}`:""}</Label>
              <div style={{display:"flex",gap:3,marginBottom:6,flexWrap:"wrap"}}>
                <select value={filterRole} onChange={e=>setFilterRole(e.target.value)} style={{padding:"2px 4px",borderRadius:3,border:"1px solid rgba(255,255,255,0.08)",background:"#0e0e18",color:"#fff",fontSize:8}}>
                  <option value="">All Roles</option>
                  {Object.keys(RM).filter(r=>r!=="Unevolved").map(r=><option key={r} value={r}>{r}</option>)}
                </select>
                <select value={filterType} onChange={e=>setFilterType(e.target.value)} style={{padding:"2px 4px",borderRadius:3,border:"1px solid rgba(255,255,255,0.08)",background:"#0e0e18",color:"#fff",fontSize:8}}>
                  <option value="">All Types</option>
                  {TYPES.map(t=><option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <PokeSearch pool={browsePool} search={search} setSearch={setSearch} onAdd={addToTeam} teamIds={teamIds} filters={{role:filterRole,type:filterType}}/>
            </div>}

          </div>
        </div>

        {/* ═══ RIGHT PANEL ═══ */}
        <div style={{overflow:"hidden",display:"flex",flexDirection:"column"}}>
          <div style={{display:"flex",flexShrink:0,borderBottom:"1px solid rgba(255,255,255,0.04)",background:"#0a0a14"}}>
            {[["overview","Overview"],["types","Types"],["matchups","Matchups"],["advisor","Advisor"],["suggest","Recs"]].map(([id,l])=>(
              <button key={id} onClick={()=>setRightTab(id)} style={{flex:1,padding:"7px 0",background:rightTab===id?"rgba(255,255,255,0.03)":"transparent",border:"none",borderBottom:rightTab===id?`2px solid ${id==="matchups"?"#EF4444":accent}`:"2px solid transparent",color:rightTab===id?(id==="matchups"?"#EF4444":accent):"rgba(255,255,255,0.3)",fontSize:9,fontWeight:700,cursor:"pointer",position:"relative"}}>{l}{id==="matchups"&&oppPokes.length>0&&<span style={{position:"absolute",top:2,right:4,width:6,height:6,borderRadius:3,background:"#EF4444"}}/>}</button>
            ))}
          </div>
          <div style={{flex:1,overflowY:"auto",padding:12}}>

            {teamPokes.length===0?<div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",opacity:.15,paddingTop:60}}><div style={{textAlign:"center"}}><div style={{fontSize:30}}>📊</div><div style={{fontSize:12,fontWeight:700,marginTop:8}}>Add Pokémon to your team</div></div></div>:analysis&&<>

            {/* ═══ OVERVIEW ═══ */}
            {rightTab==="overview"&&<div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:6,marginBottom:10}}>
                <Score v={analysis.synScore} label="Overall" c={accent}/>
                <Score v={analysis.roleScore} label="Role Balance" c="#8B5CF6"/>
                <Score v={analysis.typeCovScore} label="Type Coverage" c="#4ECDC4"/>
                <Score v={analysis.avgEff} label="Avg Lv Eff%" c={analysis.avgEff>=95?"#22C55E":"#F97316"}/>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:8}}>
                <Card title="Roles">
                  {Object.entries(analysis.roleCt).map(([r,c])=><div key={r} style={{display:"flex",alignItems:"center",gap:4,padding:"2px 0"}}><span style={{fontSize:10}}>{RM[r]?.i}</span><span style={{fontSize:9,fontWeight:700,color:RM[r]?.c,flex:1}}>{r}</span><span style={{fontSize:11,fontWeight:900,...mono,color:accent}}>{c}</span></div>)}
                  <div style={{marginTop:4,fontSize:8,opacity:.3}}>Off: {analysis.offCt} · Def: {analysis.defCt} · Phys: {analysis.physBias} · Spec: {analysis.specBias}</div>
                </Card>
                <Card title="Speed Tiers (at level)">
                  {analysis.speedTiers.map((s,i)=><div key={s.nm} style={{display:"flex",alignItems:"center",gap:4,padding:"2px 0",borderBottom:"1px solid rgba(255,255,255,0.02)"}}><span style={{fontSize:9,...mono,opacity:.15,width:10}}>{i+1}</span><span style={{fontSize:9,flex:1}}>{s.nm}</span><span style={{fontSize:7,...mono,opacity:.3}}>Lv{s.lv} · b{s.base}</span><span style={{fontSize:9,...mono,fontWeight:700,color:s.base>=100?"#EC4899":"#fff"}}>{s.real}</span></div>)}
                </Card>
              </div>
              <Card title="Team Stat Profile (avg)">
                <ResponsiveContainer width="100%" height={160}>
                  <RadarChart data={[{s:"HP",v:Math.round(teamPokes.reduce((a,p)=>a+p.hp,0)/teamPokes.length)},{s:"Atk",v:Math.round(teamPokes.reduce((a,p)=>a+p.atk,0)/teamPokes.length)},{s:"Def",v:Math.round(teamPokes.reduce((a,p)=>a+p.df,0)/teamPokes.length)},{s:"SpA",v:Math.round(teamPokes.reduce((a,p)=>a+p.spa,0)/teamPokes.length)},{s:"SpD",v:Math.round(teamPokes.reduce((a,p)=>a+p.spd,0)/teamPokes.length)},{s:"Spe",v:Math.round(teamPokes.reduce((a,p)=>a+p.spe,0)/teamPokes.length)}]}>
                    <PolarGrid stroke="rgba(255,255,255,0.06)"/><PolarAngleAxis dataKey="s" tick={{fontSize:8,fill:"rgba(255,255,255,0.4)"}}/>
                    <Radar dataKey="v" fill={accent} fillOpacity={.2} stroke={accent} strokeWidth={2}/>
                  </RadarChart>
                </ResponsiveContainer>
              </Card>
              {analysis.sugs.filter(s=>s.p==="high").length>0&&<Card accent="#EF4444" title="⚠ Issues">
                {analysis.sugs.filter(s=>s.p==="high").map((s,i)=><div key={i} style={{padding:"3px 0",fontSize:9,borderBottom:"1px solid rgba(255,255,255,0.02)"}}><span style={{color:"#EF4444",fontWeight:700}}>{s.m}</span><span style={{opacity:.35,marginLeft:6}}>→ {s.fix}</span></div>)}
              </Card>}
            </div>}

            {/* ═══ TYPES ═══ */}
            {rightTab==="types"&&<div>
              <Card title="Offensive STAB Coverage">
                <div style={{display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:3}}>
                  {TYPES.map(t=>{const e=analysis.offCov[t];return(<div key={t} style={{textAlign:"center",padding:"5px 2px",borderRadius:5,background:e>=2?`${TC[t]}25`:e===0?"rgba(239,68,68,0.12)":"rgba(255,255,255,0.015)",border:`1px solid ${e>=2?TC[t]+"40":"rgba(255,255,255,0.03)"}`}}><div style={{fontSize:7,fontWeight:700,color:TC[t]}}>{t}</div><div style={{fontSize:10,fontWeight:800,...mono,color:e>=2?"#22C55E":e<1?"#EF4444":"rgba(255,255,255,0.2)"}}>{e>=2?"✓":e===0?"✕":"—"}</div></div>)})}
                </div>
                <div style={{marginTop:6,fontSize:8,opacity:.4}}>SE: {analysis.seTypes.length}/18</div>
              </Card>
              <Card title="Defensive Vulnerability">
                <div style={{display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:3}}>
                  {TYPES.map(t=>{const w=analysis.tWeak[t],r=analysis.tRes[t],im=analysis.tImm[t];return(<div key={t} style={{textAlign:"center",padding:"5px 2px",borderRadius:5,background:w>=3?"rgba(239,68,68,0.12)":im?"rgba(34,197,94,0.08)":"rgba(255,255,255,0.015)",border:`1px solid ${w>=3?"rgba(239,68,68,0.25)":"rgba(255,255,255,0.03)"}`}}><div style={{fontSize:7,fontWeight:700,color:TC[t]}}>{t}</div><div style={{display:"flex",justifyContent:"center",gap:3,marginTop:1}}><span style={{fontSize:8,...mono,color:w>=3?"#EF4444":w>=2?"#F97316":"rgba(255,255,255,0.2)"}}>↓{w}</span><span style={{fontSize:8,...mono,color:r>=2?"#22C55E":"rgba(255,255,255,0.15)"}}>↑{r}</span></div>{im&&<div style={{fontSize:6,color:"#22C55E"}}>immune</div>}</div>)})}
                </div>
                {analysis.sharedWeaks.length>0&&<div style={{marginTop:6,padding:"4px 6px",background:"rgba(239,68,68,0.08)",borderRadius:5,fontSize:8,color:"#EF4444"}}>⚠ Shared (3+): {analysis.sharedWeaks.join(", ")}</div>}
              </Card>
              {/* Per-member type chart */}
              <Card title="Per-Member Defensive Chart">
                <div style={{overflowX:"auto"}}><table style={{width:"100%",fontSize:7,borderCollapse:"collapse"}}>
                  <thead><tr><th style={{padding:"2px 3px",textAlign:"left",opacity:.3,background:"#0e0e18",position:"sticky",left:0,zIndex:1}}>Mon</th>
                    {TYPES.map(t=><th key={t} style={{padding:"2px 1px",textAlign:"center",writingMode:"vertical-rl",height:32,opacity:.3,color:TC[t],background:"#0e0e18"}}>{t}</th>)}
                  </tr></thead>
                  <tbody>{teamPokes.map(p=>{const d=defMults(p.t1,p.t2);return(<tr key={p.id}><td style={{padding:"2px 3px",fontWeight:600,position:"sticky",left:0,background:"#0a0a14",zIndex:1,whiteSpace:"nowrap"}}>{p.nm}</td>
                    {TYPES.map(t=>{const v=d[t];return<td key={t} style={{padding:"2px 1px",textAlign:"center",...mono,fontWeight:700,background:v>=2?"rgba(239,68,68,0.15)":v===0?"rgba(34,197,94,0.15)":v<1?"rgba(34,197,94,0.06)":"transparent",color:v>=2?"#EF4444":v===0?"#22C55E":v<1?"#22C55E":"rgba(255,255,255,0.1)"}}>{v>=2?v+"×":v===0?"0":v<1?v+"×":"·"}</td>})}
                  </tr>)})}</tbody>
                </table></div>
              </Card>
            </div>}

            {/* ═══ MATCHUPS ═══ */}
            {rightTab==="matchups"&&<div>
              {oppPokes.length===0?<div style={{textAlign:"center",padding:30,opacity:.2}}><div style={{fontSize:24,marginBottom:8}}>⚔️</div><div style={{fontSize:12,fontWeight:700}}>Add opponent Pokémon</div><div style={{fontSize:9,marginTop:4}}>Use the Opponent tab to input what you're facing</div><button onClick={()=>setLeftTab("opponent")} style={{marginTop:10,padding:"6px 16px",borderRadius:6,border:`1px solid ${accent}40`,background:accent+"15",color:accent,fontSize:10,cursor:"pointer",fontWeight:700}}>Go to Opponent Tab</button></div>:matchups&&<div>

              {/* Matchup Score */}
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:6,marginBottom:10}}>
                <Score v={matchups.matchupScore} label="Matchup Score" c={matchups.matchupScore>=60?"#22C55E":"#EF4444"}/>
                <Score v={matchups.uncounterable.length} label="Uncounterable" c={matchups.uncounterable.length===0?"#22C55E":"#EF4444"}/>
                <div style={{textAlign:"center",padding:8,borderRadius:8,background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.05)"}}>
                  <div style={{fontSize:11,fontWeight:800,...mono,color:accent}}>{matchups.leadScores[0]?.nm||"—"}</div>
                  <div style={{fontSize:7,opacity:.3}}>Best Lead</div>
                </div>
              </div>

              {/* Matchup Matrix */}
              <Card title="Head-to-Head Matrix" accent="#EF4444">
                <div style={{fontSize:8,opacity:.3,marginBottom:6}}>Your team (rows) vs opponent (columns). Color = your advantage.</div>
                <div style={{overflowX:"auto"}}><table style={{width:"100%",fontSize:8,borderCollapse:"collapse"}}>
                  <thead><tr><th style={{padding:"3px",textAlign:"left",opacity:.3,background:"#0e0e18"}}>You ↓ vs →</th>
                    {oppPokes.map(o=><th key={o.id} style={{padding:"3px",textAlign:"center",background:"#0e0e18",fontSize:7,maxWidth:60}}><div style={{fontWeight:700}}>{o.nm}</div><div style={{opacity:.3}}>Lv{oppMeta[opp.indexOf(opp.find(x=>x?.id===o.id))]?.level||50}</div></th>)}
                  </tr></thead>
                  <tbody>{matchups.matrix.map((row,mi)=>(<tr key={mi}>
                    <td style={{padding:"3px",fontWeight:700,background:"#0a0a14",whiteSpace:"nowrap",fontSize:8}}>{teamPokes[mi].nm}<div style={{fontSize:7,opacity:.3}}>Lv{teamMeta[team.indexOf(team.find(x=>x?.id===teamPokes[mi].id))]?.level||50}</div></td>
                    {row.map((m,oi)=>{
                      const bg=m.verdict==="great"?"rgba(34,197,94,0.2)":m.verdict==="good"?"rgba(34,197,94,0.1)":m.verdict==="even"?"rgba(255,255,255,0.02)":m.verdict==="bad"?"rgba(239,68,68,0.1)":"rgba(239,68,68,0.2)";
                      const fg=m.verdict==="great"?"#22C55E":m.verdict==="good"?"#22C55E":m.verdict==="even"?"rgba(255,255,255,0.4)":m.verdict==="bad"?"#EF4444":"#EF4444";
                      return(<td key={oi} style={{padding:"4px 3px",textAlign:"center",background:bg,border:"1px solid rgba(255,255,255,0.03)"}}>
                        <div style={{fontSize:9,fontWeight:800,color:fg,...mono}}>{m.verdict==="great"?"★":m.verdict==="good"?"✓":m.verdict==="even"?"~":m.verdict==="bad"?"✕":"✕✕"}</div>
                        <div style={{fontSize:7,opacity:.4}}>→{m.iHit}× ←{m.theyHit}×</div>
                        <div style={{fontSize:6,opacity:.3}}>{m.iOutspeed?"⚡faster":"🐢slower"}{m.lvlAdv!==0?` ${m.lvlAdv>0?"+":""}${m.lvlAdv}%lv`:""}</div>
                      </td>);
                    })}
                  </tr>))}</tbody>
                </table></div>
              </Card>

              {/* Best Counters */}
              <Card title="Counter Plan">
                <div style={{fontSize:8,opacity:.35,marginBottom:6}}>Best answer for each opponent Pokémon, factoring type matchup, speed, and level.</div>
                {matchups.counters.map((c,i)=>(<div key={i} style={{display:"flex",alignItems:"center",gap:6,padding:"4px 0",borderBottom:"1px solid rgba(255,255,255,0.02)"}}>
                  <div style={{flex:1}}><div style={{fontSize:9,fontWeight:700}}>{c.opp.nm}</div><div><TB type={c.opp.t1}/><TB type={c.opp.t2}/></div></div>
                  <div style={{fontSize:8,opacity:.3}}>→</div>
                  <div style={{flex:1,textAlign:"right"}}><div style={{fontSize:9,fontWeight:700,color:c.best.rating>=0.5?"#22C55E":"#F97316"}}>{c.best.nm}</div><div style={{fontSize:7,opacity:.4}}>→{c.best.iHit}× ←{c.best.theyHit}× {c.best.iOutspeed?"⚡":""}</div></div>
                </div>))}
                {matchups.uncounterable.length>0&&<div style={{marginTop:6,padding:"4px 6px",background:"rgba(239,68,68,0.08)",borderRadius:5,fontSize:8,color:"#EF4444"}}>⚠ No good answer for: {matchups.uncounterable.map(c=>c.opp.nm).join(", ")}</div>}
              </Card>

              {/* Speed Ladder */}
              <Card title="Combined Speed Ladder (at level)">
                {matchups.allSpeeds.map((s,i)=>(<div key={i} style={{display:"flex",alignItems:"center",gap:6,padding:"2px 0",borderBottom:"1px solid rgba(255,255,255,0.02)"}}>
                  <span style={{width:12,fontSize:8,...mono,opacity:.15}}>{i+1}</span>
                  <div style={{width:6,height:6,borderRadius:3,background:s.side==="you"?accent:"#EF4444"}}/>
                  <span style={{flex:1,fontSize:9,fontWeight:s.side==="you"?700:400,color:s.side==="you"?"#fff":"rgba(255,255,255,0.5)"}}>{s.nm}</span>
                  <span style={{fontSize:7,...mono,opacity:.3}}>Lv{s.lv}</span>
                  <span style={{fontSize:9,...mono,fontWeight:700,color:s.side==="you"?accent:"#EF4444"}}>{s.spe}</span>
                </div>))}
              </Card>
            </div>}
            </div>}

            {/* ═══ ADVISOR ═══ */}
            {rightTab==="advisor"&&<div>
              <Card title="Ask the Advisor">
                <div style={{display:"flex",gap:3,flexWrap:"wrap",marginBottom:8}}>
                  {["Weaknesses?","Coverage gaps?","Speed analysis?","Who should I add?","Balance check?","Trick Room?","Level impact?"].map(q=>(<button key={q} onClick={()=>setAdvQ(q)} style={{padding:"3px 8px",borderRadius:10,border:"1px solid rgba(255,255,255,0.06)",background:advQ===q?accent+"15":"rgba(255,255,255,0.02)",color:advQ===q?accent:"rgba(255,255,255,0.4)",fontSize:8,cursor:"pointer"}}>{q}</button>))}
                </div>
                <input value={advQ} onChange={e=>setAdvQ(e.target.value)} placeholder="Ask anything about your team..." style={{width:"100%",padding:"6px 10px",borderRadius:6,border:"1px solid rgba(255,255,255,0.1)",background:"rgba(255,255,255,0.03)",color:"#fff",fontSize:10,outline:"none",boxSizing:"border-box",marginBottom:8}}/>
                {advQ&&(()=>{
                  const q=advQ.toLowerCase();const a=analysis;
                  let title="",body="";
                  if(q.includes("weak")||q.includes("vulnerab")){title="Weaknesses";const w=TYPES.filter(t=>a.tWeak[t]>=2).sort((x,y)=>a.tWeak[y]-a.tWeak[x]);body=w.length===0?"No significant shared weaknesses!":`Biggest vulnerabilities: ${w.map(t=>`${t} (${a.tWeak[t]} weak)`).join(", ")}. ${a.sharedWeaks.length>0?"CRITICAL: "+a.sharedWeaks.join(", ")+" hit 3+ members.":""}`}
                  else if(q.includes("cover")||q.includes("gap")){title="Coverage";body=`STAB hits ${a.seTypes.length}/18 types SE. ${TYPES.filter(t=>a.offCov[t]<=1).length>0?"Can't hit: "+TYPES.filter(t=>a.offCov[t]<=1).join(", ")+".":"Full coverage!"}`}
                  else if(q.includes("speed")){title="Speed";body=`Speed tiers: ${a.speedTiers.map(s=>`${s.nm} (b${s.base}→${s.real} @Lv${s.lv})`).join(" > ")}. ${a.hasFast?"Has 100+ speed threat.":"No base 100+ — consider Tailwind/TR/priority."}`}
                  else if(q.includes("add")||q.includes("suggest")){title="Recommendations";body=a.recs.length>0?`Best additions: ${a.recs.slice(0,5).map(p=>`${p.nm} (${p.rl}, fit:${p.score})`).join(", ")}`:"Team is full!"}
                  else if(q.includes("balance")||q.includes("role")){title="Composition";body=`${Object.entries(a.roleCt).map(([r,c])=>`${c}× ${r}`).join(", ")}. Off: ${a.offCt}/ideal 2-4, Def: ${a.defCt}/ideal 1-2. Phys: ${a.physBias}, Spec: ${a.specBias}.`}
                  else if(q.includes("trick room")){title="Trick Room";const slow=teamPokes.filter(p=>p.spe<=40);body=`Slow (≤40): ${slow.length>0?slow.map(p=>p.nm).join(", "):"none"}. ${slow.length>=4?"Good TR core!":slow.length>=2?"Partial — commit or remove.":"Not a TR team."}`}
                  else if(q.includes("level")){title="Level Impact";body=`Avg team level: ${a.avgLevel}, avg effectiveness: ${a.avgEff}%. Damage scales with (2×Lv/5+2) — a Lv30 does ~64% the damage of a Lv50. ${a.avgEff<90?"Your lower-level mons are significantly handicapped.":"Levels look solid."} Per-mon: ${teamPokes.map((p,i)=>{const lv=teamMeta[team.indexOf(team.find(x=>x?.id===p.id))]?.level||50;return`${p.nm} Lv${lv}(${lvlEff(lv)}%)`}).join(", ")}.`}
                  else{title="Team Summary";body=`Overall ${a.synScore}/100, Roles ${a.roleScore}/100, Coverage ${a.typeCovScore}/100, Avg Lv Effectiveness ${a.avgEff}%. Ask about: weaknesses, coverage, speed, balance, level impact, trick room, or who to add.`}
                  return(<div style={{padding:10,background:"rgba(245,197,66,0.04)",borderRadius:8,border:`1px solid ${accent}25`}}>
                    <div style={{fontSize:11,fontWeight:800,color:accent,marginBottom:4}}>{title}</div>
                    <div style={{fontSize:9,lineHeight:1.7,opacity:.7}}>{body}</div>
                  </div>);
                })()}
              </Card>
              {analysis.sugs.length>0&&<Card title="All Issues">
                {analysis.sugs.map((s,i)=><div key={i} style={{display:"flex",gap:6,alignItems:"start",padding:"3px 0",borderBottom:"1px solid rgba(255,255,255,0.02)"}}><div style={{width:5,height:5,borderRadius:3,marginTop:4,background:s.p==="high"?"#EF4444":"#F97316"}}/><div style={{fontSize:9}}><span style={{fontWeight:600}}>{s.m}</span><span style={{opacity:.35,marginLeft:4}}>→ {s.fix}</span></div></div>)}
              </Card>}
            </div>}

            {/* ═══ RECS ═══ */}
            {rightTab==="suggest"&&<div>
              <Card title="Smart Recommendations">
                <div style={{fontSize:8,opacity:.3,marginBottom:6}}>Scored by how well each fills your gaps: missing roles, coverage, resists, and power.</div>
                {analysis.recs.length===0?<div style={{padding:12,textAlign:"center",opacity:.2}}>Team is full</div>:
                analysis.recs.map((p,i)=>(<div key={p.id} style={{display:"flex",alignItems:"center",gap:6,padding:"4px 0",borderBottom:"1px solid rgba(255,255,255,0.03)"}}>
                  <span style={{fontSize:10,...mono,opacity:.15,width:12}}>{i+1}</span>
                  <div style={{flex:1}}><div style={{fontSize:10,fontWeight:700}}>{p.nm}</div><div><TB type={p.t1}/><TB type={p.t2}/><span style={{fontSize:7,color:RM[p.rl]?.c,marginLeft:3}}>{p.rl}</span></div></div>
                  <div style={{textAlign:"right"}}><div style={{fontSize:10,...mono,fontWeight:700}}>{p.bst}</div><div style={{fontSize:7,opacity:.3}}>fit:{p.score}</div></div>
                  <button onClick={()=>addToTeam(p)} style={{background:accent+"20",border:`1px solid ${accent}40`,borderRadius:4,color:accent,fontSize:8,padding:"2px 8px",cursor:"pointer",fontWeight:700}}>+</button>
                </div>))}
              </Card>
            </div>}

            </>}
          </div>
        </div>
      </div>}
    </div>
  );
}

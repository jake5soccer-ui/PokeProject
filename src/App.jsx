import React, { useState, useMemo, useRef, useEffect } from "react";
import { BarChart, Bar, LineChart, Line, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell, Legend, ComposedChart, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, PieChart, Pie, ScatterChart, Scatter, ZAxis } from "recharts";
import TeamAnalyzer from "./TeamAnalyzer";
import PokemonDetail, { DLC_INFO, isDLCPokemon } from "./PokemonDetail";
import useFavorites from "./useFavorites";
import FavoritesBadge from "./FavoritesBadge";
import { P1 } from "./data/p1";
import { P2 } from "./data/p2";
import { P3 } from "./data/p3";
import { _R } from "./data/explorer";


/* Unpack compact array records into objects */
const GAMES=["RBY","GSC","RSE","FRLG","DPPt","HGSS","BW","B2W2","XY","ORAS","SM","LGPE","SwSh","BDSP","PLA","SV","ZA"];
const EX=_R.map(r=>({id:r[0],nm:r[1],g:r[2],t1:r[3],t2:r[4],bst:r[5],hp:r[6],atk:r[7],def:r[8],spa:r[9],spd:r[10],spe:r[11],rl:r[12],rt:r[13],cr:r[14],ht:r[15],wt:r[16],gr:r[17],gc:r[18],ab:r[19],es:r[20],fs:r[21],wk:r[22],rs:r[23],im:r[24],ds:r[25],os:r[26],gm:r[27],alt:r[28],fl:r[29]}));

const TC={Normal:"#9DA0AA",Fire:"#FF9741",Water:"#3692DC",Electric:"#FBD100",Grass:"#38BF4B",Ice:"#4CD1C0",Fighting:"#E12C6A",Poison:"#B567CE",Ground:"#DA7842",Flying:"#8FA8DD",Psychic:"#FF6568",Bug:"#83C300",Rock:"#C8B686",Ghost:"#4C6AB2",Dragon:"#006FC9",Dark:"#5B5466",Steel:"#5A8EA2",Fairy:"#FB89EB"};
const TYPES=Object.keys(TC);
const GC9=["#EF4444","#F97316","#EAB308","#22C55E","#3B82F6","#8B5CF6","#EC4899","#06B6D4","#10B981"];
const RC={"Near Lock":"#22C55E","Likely":"#3B82F6","Probable":"#EAB308","Uncertain":"#F97316","At Risk":"#EF4444","Unlikely":"#991B1B"};
const TT={contentStyle:{background:"#161622",border:"1px solid rgba(255,255,255,0.08)",borderRadius:10,color:"#fff",fontSize:11,boxShadow:"0 8px 32px rgba(0,0,0,0.5)"},itemStyle:{color:"#fff",fontSize:11}};
const PC={1:"#F5C542",2:"#4ECDC4",3:"#A78BFA",4:"#EC4899",5:"#22C55E"};
const ROLES=["Balanced","Physical Sweeper","Special Sweeper","Mixed Sweeper","Physical Attacker","Special Attacker","Mixed Attacker","Physical Wall","Special Wall","Tank","Bulky Support","Speedster","Fast Frail","Unevolved"];
const GROWTHS=["Fast","Medium Fast","Medium Slow","Slow","Erratic","Fluctuating"];

const Card=({children,title,sub,span,accent})=>(<div style={{gridColumn:span?`span ${span}`:undefined,borderRadius:14,padding:"16px 18px",background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.05)"}}>{title&&<div style={{fontSize:13,fontWeight:700,marginBottom:sub?2:12,color:accent||"#fff"}}>{title}</div>}{sub&&<div style={{fontSize:10,opacity:0.3,marginBottom:12}}>{sub}</div>}{children}</div>);
const TB=({type})=>type?<span style={{padding:"2px 6px",borderRadius:4,fontSize:8,fontWeight:700,background:TC[type]||"#555",color:"#fff",display:"inline-block",marginRight:2}}>{type}</span>:null;
const RB=({risk})=><span style={{padding:"2px 7px",borderRadius:4,fontSize:8,fontWeight:700,background:(RC[risk]||"#555")+"22",color:RC[risk]||"#999"}}>{risk}</span>;
const Pill=({active,onClick,children,color})=><button onClick={onClick} style={{padding:"4px 10px",borderRadius:5,fontSize:9,fontWeight:600,cursor:"pointer",border:active?`1px solid ${color||"#fff"}`:"1px solid rgba(255,255,255,0.06)",background:active?(color||"#fff")+"18":"transparent",color:active?(color||"#fff"):"rgba(255,255,255,0.3)",transition:"all 0.15s",whiteSpace:"nowrap"}}>{children}</button>;
const Sel=({value,onChange,children})=><select value={value} onChange={e=>onChange(e.target.value)} style={{fontSize:10,padding:"5px 8px",borderRadius:5,border:"1px solid rgba(255,255,255,0.08)",background:"rgba(255,255,255,0.04)",color:"#fff",outline:"none",fontFamily:"inherit"}}>{children}</select>;
const Inp=({value,onChange,placeholder,width})=><input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} style={{fontSize:10,padding:"5px 10px",borderRadius:5,border:"1px solid rgba(255,255,255,0.08)",background:"rgba(255,255,255,0.04)",color:"#fff",width:width||140,outline:"none",fontFamily:"inherit"}}/>;
const StatBar=({value,max,color})=>(<div style={{display:"flex",alignItems:"center",gap:4}}><div style={{width:60,height:6,borderRadius:3,background:"rgba(255,255,255,0.04)",overflow:"hidden"}}><div style={{width:`${Math.min(value/max*100,100)}%`,height:"100%",borderRadius:3,background:color}}/></div><span style={{fontSize:9,fontFamily:"'JetBrains Mono',monospace",opacity:0.5,width:24}}>{value}</span></div>);

const P1_TABS=[{id:"overview",l:"Findings"},{id:"power",l:"Power Creep"},{id:"stats",l:"Stats"},{id:"types",l:"Types"},{id:"family",l:"Families"},{id:"meta",l:"Growth"}];
const P2_TABS=[{id:"overview",l:"Rankings"},{id:"compare",l:"Deep-Dive"},{id:"types",l:"Type Map"},{id:"speed",l:"Speed"}];
const P3_TABS=[{id:"overview",l:"Forecast"},{id:"roster",l:"Roster"},{id:"risk",l:"At-Risk"},{id:"gen",l:"By Gen"}];
const EX_TABS=[{id:"table",l:"Data Table"},{id:"compare",l:"Compare"},{id:"scatter",l:"Scatter Plot"},{id:"finder",l:"Team Finder"},{id:"rarity",l:"Rarity"},{id:"favorites",l:"★ Favorites"}];

export default function App(){
  const favs=useFavorites();
  const [phase,setPhase]=useState(4);
  const [tab,setTab]=useState("table");
  const [search,setSearch]=useState("");
  const [genF,setGenF]=useState(0);
  const [t1F,setT1F]=useState("");
  const [t2F,setT2F]=useState("");
  const [roleF,setRoleF]=useState("");
  const [gameF,setGameF]=useState("");
  const [growthF,setGrowthF]=useState("");
  const [rarityF,setRarityF]=useState(0);
  const [altF,setAltF]=useState(0);
  const [sortCol,setSortCol]=useState("bst");
  const [sortDir,setSortDir]=useState(-1);
  const [bstMin,setBstMin]=useState(0);
  const [bstMax,setBstMax]=useState(999);
  const [selGame,setSelGame]=useState("SV");
  const [scatterX,setScatterX]=useState("atk");
  const [scatterY,setScatterY]=useState("spe");
  const [flagF,setFlagF]=useState(0);
  const [dlcF,setDlcF]=useState(true);
  const [detailMon,setDetailMon]=useState(null);
  const [p3sort,setP3sort]=useState("total");
  const [p3risk,setP3risk]=useState("");
  const [p3gen,setP3gen]=useState(0);
  const [p3search,setP3search]=useState("");
  const [p1bstGen,setP1bstGen]=useState(0);
  const [p1roleGen,setP1roleGen]=useState(0);

  /* Debounced search — input stays responsive, filtering waits 250ms */
  const [debouncedSearch,setDebouncedSearch]=useState("");
  const [debouncedP3,setDebouncedP3]=useState("");
  const searchTimer=useRef(null);
  const p3Timer=useRef(null);
  const handleSearch=(v)=>{setSearch(v);clearTimeout(searchTimer.current);searchTimer.current=setTimeout(()=>setDebouncedSearch(v),250)};
  const handleP3Search=(v)=>{setP3search(v);clearTimeout(p3Timer.current);p3Timer.current=setTimeout(()=>setDebouncedP3(v),250)};

  const accent=PC[phase]||PC[4];
  const tabs=phase===1?P1_TABS:phase===2?P2_TABS:phase===3?P3_TABS:phase===5?[]:EX_TABS;
  const switchPhase=(p)=>{setPhase(p);setTab(p===4?"table":p===3?"overview":"overview")};

  /* ═══ GLOBAL FILTER ENGINE ═══ */
  const filtered=useMemo(()=>{
    let f=EX;
    if(debouncedSearch)f=f.filter(p=>p.nm.toLowerCase().includes(debouncedSearch.toLowerCase())||p.ab.toLowerCase().includes(debouncedSearch.toLowerCase()));
    if(genF>0)f=f.filter(p=>p.g===genF);
    if(t1F)f=f.filter(p=>p.t1===t1F||p.t2===t1F);
    if(t2F)f=f.filter(p=>(p.t1===t1F&&p.t2===t2F)||(p.t1===t2F&&p.t2===t1F));
    if(roleF)f=f.filter(p=>p.rl===roleF);
    if(gameF){const gi=GAMES.indexOf(gameF);f=f.filter(p=>p.gm[gi]==="1");if(!dlcF&&DLC_INFO[gameF]?.hasDLC){f=f.filter(p=>!isDLCPokemon(p,gameF))}}
    if(growthF)f=f.filter(p=>p.gr===growthF);
    if(rarityF>0)f=f.filter(p=>p.rt===rarityF);
    if(altF===1)f=f.filter(p=>p.alt===0);
    if(altF===2)f=f.filter(p=>p.alt===1);
    if(bstMin>0)f=f.filter(p=>p.bst>=bstMin);
    if(bstMax<999)f=f.filter(p=>p.bst<=bstMax);
    if(flagF===1)f=f.filter(p=>p.fl&1);
    if(flagF===2)f=f.filter(p=>p.fl&2);
    if(flagF===4)f=f.filter(p=>p.fl&4);
    if(flagF===8)f=f.filter(p=>p.fl&8);
    return [...f].sort((a,b)=>{const av=a[sortCol]||0,bv=b[sortCol]||0;return typeof av==="string"?sortDir*av.localeCompare(bv):sortDir*(bv-av)});
  },[debouncedSearch,genF,t1F,t2F,roleF,gameF,growthF,rarityF,altF,bstMin,bstMax,sortCol,sortDir,flagF,dlcF]);

  const clearFilters=()=>{setSearch("");setDebouncedSearch("");setGenF(0);setT1F("");setT2F("");setRoleF("");setGameF("");setGrowthF("");setRarityF(0);setAltF(0);setBstMin(0);setBstMax(999);setFlagF(0);setDlcF(true)};
  const toggleSort=(col)=>{if(sortCol===col)setSortDir(d=>-d);else{setSortCol(col);setSortDir(-1)}};

  const fStats=useMemo(()=>{
    const s=filtered.filter(p=>p.hp>0);
    if(!s.length)return null;
    const avg=(k)=>Math.round(s.reduce((a,p)=>a+p[k],0)/s.length);
    return{n:filtered.length,ns:s.length,bst:avg("bst"),hp:avg("hp"),atk:avg("atk"),def:avg("def"),spa:avg("spa"),spd:avg("spd"),spe:avg("spe")};
  },[filtered]);

  /* P2 helpers */
  const g2=useMemo(()=>P2.games.find(x=>x.game===selGame)||P2.games[0],[selGame]);
  const gTypes=useMemo(()=>P2.type_gaps.filter(x=>x.game===selGame).sort((a,b)=>b.count-a.count),[selGame]);
  const gSpeed=useMemo(()=>P2.speed_tiers.find(x=>x.game===selGame),[selGame]);
  const gScore=useMemo(()=>P2.team_scores.find(x=>x.game===selGame),[selGame]);

  /* P3 helpers */
  const p3f=useMemo(()=>{let f=P3.scores;if(p3gen>0)f=f.filter(s=>s.gen===p3gen);if(p3risk)f=f.filter(s=>s.risk===p3risk);if(debouncedP3)f=f.filter(s=>s.name.toLowerCase().includes(debouncedP3.toLowerCase()));return[...f].sort((a,b)=>p3sort==="name"?a.name.localeCompare(b.name):b[p3sort]-a[p3sort])},[p3gen,p3risk,debouncedP3,p3sort]);
  /* P1 enhanced helpers */
  const p1bstDist=useMemo(()=>{if(p1bstGen>0)return P1.bst_distribution.filter(d=>d.gen===p1bstGen);const agg={};P1.bst_distribution.forEach(d=>{agg[d.bucket]=(agg[d.bucket]||0)+d.count});return Object.entries(agg).map(([b,c])=>({bucket:+b,count:c})).sort((a,b)=>a.bucket-b.bucket)},[p1bstGen]);
  const p1roleDist=useMemo(()=>{const gens=p1roleGen>0?[p1roleGen]:[1,2,3,4,5,6,7,8,9];return ROLES.filter(r=>r!=="Unevolved").map(r=>({role:r,...Object.fromEntries(gens.map(g=>[`G${g}`,P1.role_dist.find(d=>d.gen===g&&d.role===r)?.pct||0]))}));},[p1roleGen]);
  const p2gameDetail=useMemo(()=>{const g=P2.games.find(x=>x.game===selGame);if(!g)return null;const gens=[];for(let i=1;i<=9;i++){if(g[`gen${i}`])gens.push({gen:`Gen ${i}`,count:g[`gen${i}`]})}return{...g,gens};},[selGame]);
  const p2growthProf=useMemo(()=>P2.growth_profiles.find(x=>x.game===selGame),[selGame]);

  const lk=P3.all_scores.filter(s=>s.risk==="Near Lock").length;
  const ll=P3.all_scores.filter(s=>s.risk==="Likely").length;

  /* ═══ RARITY ANALYSIS ENGINE ═══ 
   * "Rarity" is measured on two axes:
   *   1. Game Appearance Rate (gc/17) — how often Game Freak includes this Pokémon
   *   2. Catch Rate (cr) — how hard it is to obtain in-game
   * We compute a composite "Rarity Score" (0-100) where 100 = rarest.
   *   rarityScore = (1 - gc/17)*60 + (1 - cr/255)*40
   *   The 60/40 weighting favors game appearances as the primary signal.
   * We filter to base forms only (alt===0) with real stats (hp>0) for clean rankings.
   */
  const [rarityGame,setRarityGame]=useState("");
  const [rarityGen,setRarityGen]=useState(0);
  const rarity=useMemo(()=>{
    /* Base forms only with real stats */
    const base=EX.filter(p=>p.alt===0&&p.hp>0);
    
    /* Compute rarity score for each */
    const scored=base.map(p=>{
      const gameRate=p.gc/17; /* 0..1, higher = more common */
      const catchRate=Math.min(p.cr,255)/255; /* 0..1, higher = easier to catch */
      const rarityScore=Math.round((1-gameRate)*60+(1-catchRate)*40);
      return{...p,gameRate,catchRate,rarityScore};
    });
    
    /* ── Overall rankings ── */
    const byRarity=[...scored].sort((a,b)=>b.rarityScore-a.rarityScore);
    const byCommon=[...scored].sort((a,b)=>a.rarityScore-b.rarityScore);
    
    /* ── Per-generation: rarest and most common per gen ── */
    const byGen=[1,2,3,4,5,6,7,8,9].map(g=>{
      const gp=scored.filter(p=>p.g===g);
      if(!gp.length)return{gen:g,rarest:null,common:null,avgScore:0,count:0};
      const sorted=[...gp].sort((a,b)=>b.rarityScore-a.rarityScore);
      return{
        gen:g,
        rarest:sorted[0],
        common:sorted[sorted.length-1],
        avgScore:Math.round(gp.reduce((s,p)=>s+p.rarityScore,0)/gp.length),
        avgGc:(gp.reduce((s,p)=>s+p.gc,0)/gp.length).toFixed(1),
        avgCr:Math.round(gp.reduce((s,p)=>s+p.cr,0)/gp.length),
        count:gp.length,
        top5:sorted.slice(0,5),
        bot5:sorted.slice(-5).reverse()
      };
    });
    
    /* ── Per-game: rarest Pokemon available in each game ── */
    const byGameArr=GAMES.map((game,gi)=>{
      const inGame=scored.filter(p=>p.gm[gi]==="1");
      if(!inGame.length)return{game,rarest:null,common:null,count:0,avgScore:0};
      const sorted=[...inGame].sort((a,b)=>b.rarityScore-a.rarityScore);
      return{
        game,
        rarest:sorted[0],
        common:sorted[sorted.length-1],
        count:inGame.length,
        avgScore:Math.round(inGame.reduce((s,p)=>s+p.rarityScore,0)/inGame.length),
        top5:sorted.slice(0,5),
        bot5:sorted.slice(-5).reverse()
      };
    });
    
    /* ── Distribution histogram ── */
    const distBuckets=[0,10,20,30,40,50,60,70,80,90];
    const dist=distBuckets.map(b=>({
      bucket:`${b}-${b+9}`,
      count:scored.filter(p=>p.rarityScore>=b&&p.rarityScore<b+10).length,
      b
    }));
    
    /* ── Filtered list for the table (respects gen/game filter) ── */
    let tableData=scored;
    if(rarityGen>0)tableData=tableData.filter(p=>p.g===rarityGen);
    if(rarityGame){const gi=GAMES.indexOf(rarityGame);tableData=tableData.filter(p=>p.gm[gi]==="1")}
    tableData=[...tableData].sort((a,b)=>b.rarityScore-a.rarityScore);
    
    return{byRarity,byCommon,byGen,byGame:byGameArr,dist,tableData,total:scored.length};
  },[rarityGen,rarityGame]);

  /* ═══ FILTER BAR (shared across explorer tabs) ═══ */
  const filterBar=(<div className="filter-bar" style={{display:"flex",gap:5,flexWrap:"wrap",alignItems:"center",marginBottom:14,padding:12,borderRadius:10,background:"rgba(255,255,255,0.015)",border:"1px solid rgba(255,255,255,0.04)"}}>
    <Inp value={search} onChange={handleSearch} placeholder="Search name/ability..." width={160}/>
    <Sel value={genF} onChange={v=>setGenF(+v)}><option value={0}>All Gens</option>{[1,2,3,4,5,6,7,8,9].map(g=><option key={g} value={g}>Gen {g}</option>)}</Sel>
    <Sel value={t1F} onChange={setT1F}><option value="">All Types</option>{TYPES.map(t=><option key={t} value={t}>{t}</option>)}</Sel>
    {t1F&&<Sel value={t2F} onChange={setT2F}><option value="">+ Any 2nd</option>{TYPES.filter(t=>t!==t1F).map(t=><option key={t} value={t}>+ {t}</option>)}</Sel>}
    <Sel value={roleF} onChange={setRoleF}><option value="">All Roles</option>{ROLES.map(r=><option key={r} value={r}>{r}</option>)}</Sel>
    <Sel value={gameF} onChange={v=>{setGameF(v);if(!DLC_INFO[v]?.hasDLC)setDlcF(true)}}><option value="">All Games</option>{GAMES.map(g=><option key={g} value={g}>In {g}</option>)}</Sel>
    {gameF && DLC_INFO[gameF]?.hasDLC && <button onClick={()=>setDlcF(d=>!d)} style={{padding:"5px 10px",borderRadius:5,fontSize:9,fontWeight:600,cursor:"pointer",border:dlcF?"1px solid rgba(34,197,94,0.4)":"1px solid rgba(239,68,68,0.4)",background:dlcF?"rgba(34,197,94,0.12)":"rgba(239,68,68,0.12)",color:dlcF?"#22C55E":"#EF4444",transition:"all 0.2s",whiteSpace:"nowrap"}}>{dlcF?"✓ DLC":"✗ No DLC"}</button>}
    <Sel value={growthF} onChange={setGrowthF}><option value="">All Growth</option>{GROWTHS.map(g=><option key={g} value={g}>{g}</option>)}</Sel>
    <Sel value={rarityF} onChange={v=>setRarityF(+v)}><option value={0}>All Rarity</option>{[1,2,3,4,5].map(r=><option key={r} value={r}>Tier {r}</option>)}</Sel>
    <Sel value={altF} onChange={v=>setAltF(+v)}><option value={0}>All Forms</option><option value={1}>Base Only</option><option value={2}>Alts Only</option></Sel>
    <Sel value={flagF} onChange={v=>setFlagF(+v)}><option value={0}>All Classes</option><option value={1}>Legendary</option><option value={2}>Mythical</option><option value={4}>Pseudo</option><option value={8}>Starter</option></Sel>
    <Inp value={bstMin||""} onChange={v=>setBstMin(+v||0)} placeholder="BST min" width={65}/>
    <Inp value={bstMax<999?bstMax:""} onChange={v=>setBstMax(+v||999)} placeholder="BST max" width={65}/>
    <span className="filter-meta" style={{display:"contents"}}><button onClick={clearFilters} style={{padding:"5px 10px",borderRadius:5,fontSize:9,fontWeight:600,cursor:"pointer",border:"1px solid rgba(239,68,68,0.3)",background:"rgba(239,68,68,0.1)",color:"#EF4444"}}>Clear</button>
    <span style={{fontSize:10,opacity:0.3}}>{filtered.length} results</span>
    {fStats&&<span style={{fontSize:9,opacity:0.25}}>Avg BST: {fStats.bst}</span>}</span>
  </div>);

  /* ═══ TABLE HEADER ═══ */
  const th=(col,label,w)=><th onClick={()=>toggleSort(col)} style={{padding:"5px 3px",textAlign:"left",opacity:0.4,fontSize:8,cursor:"pointer",background:"#0e0e18",position:"sticky",top:0,zIndex:1,width:w,userSelect:"none"}} key={col}>{label}{sortCol===col?(sortDir<0?" ▼":" ▲"):""}</th>;

  return(
    <div style={{background:"#0A0A12",minHeight:"100vh",color:"#E8E8ED"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;700&display=swap');
        *{margin:0;padding:0;box-sizing:border-box;font-family:'Outfit',sans-serif}
        ::-webkit-scrollbar{width:4px;height:4px}::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.08);border-radius:2px}
        select,input{outline:none;font-family:inherit}option{background:#161625;color:#fff}
        @keyframes fadeIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}.fade{animation:fadeIn 0.25s ease-out both}
        tr:hover{background:rgba(255,255,255,0.02)!important}

        /* ══ RESPONSIVE: Mobile-first overrides (<768px) ══ */
        @media(max-width:767px){
          /* Header: stack logo above nav, make phase buttons scrollable */
          .hdr-top{flex-direction:column!important;align-items:stretch!important;gap:8px!important}
          .hdr-nav{overflow-x:auto!important;-webkit-overflow-scrolling:touch;padding-bottom:4px;gap:4px!important;flex-wrap:nowrap!important}
          .hdr-nav button{flex-shrink:0!important;padding:6px 10px!important;font-size:9px!important}
          .hdr-tabs{overflow-x:auto!important;-webkit-overflow-scrolling:touch;flex-wrap:nowrap!important}
          .hdr-tabs button{flex-shrink:0!important;white-space:nowrap!important}

          /* Content area: tighter padding on mobile */
          .content-area{padding:10px 12px!important}

          /* Filter bar: full-width selects, 2 per row grid */
          .filter-bar{padding:8px!important;gap:4px!important;display:grid!important;grid-template-columns:1fr 1fr!important}
          .filter-bar input{width:100%!important}
          .filter-bar select{width:100%!important;font-size:11px!important;padding:8px 6px!important}
          .filter-bar button{font-size:9px!important}
          .filter-bar .filter-search{grid-column:1/-1!important}
          .filter-bar .filter-meta{grid-column:1/-1!important;display:flex!important;gap:6px!important;justify-content:space-between!important}

          /* Stat summary cards: 4 per row instead of 8 */
          .stat-cards{grid-template-columns:repeat(4,1fr)!important;gap:4px!important}
          .stat-cards>div{padding:6px 4px!important}
          .stat-cards .stat-val{font-size:14px!important}
          .stat-cards .stat-lbl{font-size:7px!important}

          /* All chart/content grids: collapse to 1 column */
          .g-2col,.g-3col,.g-4col,.g-5col{grid-template-columns:1fr!important}
          .g-2col-keep{grid-template-columns:1fr 1fr!important}

          /* Phase 3 gen grid (9 cols): 3x3 on mobile */
          .g-9col{grid-template-columns:repeat(3,1fr)!important}

          /* Data table: let it scroll, but keep it usable */
          .data-table-wrap{max-height:65vh!important}
          .data-table{font-size:8px!important}
          .data-table th,.data-table td{padding:4px 2px!important}
          /* Hide less-important columns on mobile */
          .data-table .col-hide-mobile{display:none!important}

          /* Team Finder type grid: 3 per row instead of 6 */
          .finder-types{grid-template-columns:repeat(3,1fr)!important}

          /* Compare cards: 2 per row instead of dynamic */
          .compare-grid{grid-template-columns:1fr 1fr!important}

          /* Pill/button groups: scrollable row */
          .pill-row{overflow-x:auto!important;-webkit-overflow-scrolling:touch;flex-wrap:nowrap!important;padding-bottom:4px}
          .pill-row button{flex-shrink:0!important}

          /* Team Analyzer: handled in a later round */
        }

        /* Extra small screens (<400px) — iPhone SE, older models */
        @media(max-width:399px){
          .stat-cards{grid-template-columns:repeat(2,1fr)!important}
          .hdr-nav button{padding:5px 8px!important;font-size:8px!important}
          .g-9col{grid-template-columns:repeat(3,1fr)!important}
          .finder-types{grid-template-columns:repeat(2,1fr)!important}
          .compare-grid{grid-template-columns:1fr!important}
        }
      `}</style>

      {/* HEADER */}
      <div style={{padding:"12px 24px",borderBottom:"1px solid rgba(255,255,255,0.04)",background:"rgba(255,255,255,0.01)"}}>
        <div className="hdr-top" style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div style={{width:28,height:28,borderRadius:7,background:`linear-gradient(135deg,${accent},${accent}88)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800}}>◓</div>
            <div><div style={{fontSize:13,fontWeight:800,fontFamily:"'JetBrains Mono',monospace"}}><span style={{color:accent}}>POKÉDEX</span><span style={{opacity:0.3}}>.analytics</span></div>
            <div style={{fontSize:8,opacity:0.2,letterSpacing:"0.1em"}}>1,210 POKÉMON · 123 FIELDS · 17 GAMES</div></div>
          </div>
          <div className="hdr-nav" style={{display:"flex",gap:3}}>
            {[[4,"Data Explorer"],[1,"Design"],[2,"Meta"],[3,"Forecast"],[5,"Team Analyzer"]].map(([p,l])=>(
              <button key={p} onClick={()=>switchPhase(p)} style={{padding:"6px 12px",borderRadius:7,fontSize:10,fontWeight:700,cursor:"pointer",border:phase===p?`2px solid ${PC[p]}`:"2px solid rgba(255,255,255,0.05)",background:phase===p?PC[p]+"18":"transparent",color:phase===p?PC[p]:"rgba(255,255,255,0.25)",transition:"all 0.2s"}}>{l}</button>
            ))}
          </div>
        </div>
        {tabs.length>0&&<div className="hdr-tabs" style={{display:"flex",gap:2}}>{tabs.map(t=>(<button key={t.id} onClick={()=>setTab(t.id)} style={{padding:"6px 11px",fontSize:10,fontWeight:600,border:"none",cursor:"pointer",borderBottom:tab===t.id?`2px solid ${accent}`:"2px solid transparent",background:"transparent",color:tab===t.id?accent:"rgba(255,255,255,0.25)",transition:"all 0.2s"}}>{t.l}</button>))}</div>}
      </div>

      <div className="fade content-area" key={`${phase}-${tab}`} style={{padding:"16px 24px",maxWidth:1280}}>

      {/* ════════════════════════════════════════════════════ */}
      {/* PHASE 4: DATA EXPLORER                               */}
      {/* ════════════════════════════════════════════════════ */}

      {phase===4&&tab==="table"&&<div>
        {filterBar}
        {fStats&&<div className="stat-cards" style={{display:"grid",gridTemplateColumns:"repeat(8,1fr)",gap:8,marginBottom:14}}>
          {[["HP",fStats.hp,"#EF4444"],["Atk",fStats.atk,"#F97316"],["Def",fStats.def,"#EAB308"],["SpA",fStats.spa,"#3B82F6"],["SpD",fStats.spd,"#8B5CF6"],["Spe",fStats.spe,"#EC4899"],["BST",fStats.bst,"#EC4899"],["Count",filtered.length,"#4ECDC4"]].map(([l,v,c])=>(
            <div key={l} style={{textAlign:"center",padding:8,borderRadius:8,background:"rgba(255,255,255,0.02)"}}>
              <div className="stat-val" style={{fontSize:18,fontWeight:800,fontFamily:"'JetBrains Mono',monospace",color:c}}>{v}</div>
              <div className="stat-lbl" style={{fontSize:8,opacity:0.3}}>Avg {l}</div>
            </div>
          ))}
        </div>}
        <Card>
          <div style={{maxHeight:520,overflow:"auto"}}>
            <table style={{width:"100%",fontSize:9,borderCollapse:"collapse"}}>
              <thead><tr>
                <th style={{padding:"5px 3px",opacity:0.3,fontSize:8,background:"#0e0e18",position:"sticky",top:0,zIndex:1,width:20}}>★</th>
                {th("id","#",30)}{th("nm","Name",110)}<th style={{padding:"5px 3px",opacity:0.4,fontSize:8,background:"#0e0e18",position:"sticky",top:0,zIndex:1}}>Type</th>
                {th("g","Gen",30)}{th("bst","BST",35)}{th("hp","HP",28)}{th("atk","Atk",28)}{th("def","Def",28)}{th("spa","SpA",28)}{th("spd","SpD",28)}{th("spe","Spe",28)}
                {th("rl","Role",85)}{th("cr","CR",28)}{th("gc","Games",38)}{th("ht","Ht",30)}{th("wt","Wt",38)}{th("gr","Growth",70)}
              </tr></thead>
              <tbody>{filtered.slice(0,200).map(p=>(
                <tr key={p.id} onClick={()=>setDetailMon(p)} style={{borderBottom:"1px solid rgba(255,255,255,0.02)",background:favs.has(p.id)?"rgba(245,197,66,0.04)":"transparent",cursor:"pointer"}}>
                  <td style={{padding:"4px 3px",textAlign:"center"}}><button onClick={(e)=>{e.stopPropagation();favs.toggle(p.id)}} title={favs.has(p.id)?"Unfavorite":"Favorite"} style={{background:"none",border:"none",cursor:"pointer",fontSize:12,color:favs.has(p.id)?"#F5C542":"rgba(255,255,255,0.15)",transition:"color 0.15s"}}>{favs.has(p.id)?"★":"☆"}</button></td>
                  <td style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",opacity:0.3,fontSize:8}}>{p.id}</td>
                  <td style={{padding:"4px 3px",fontWeight:600,fontSize:10}}>{p.nm}</td>
                  <td style={{padding:"4px 2px"}}><TB type={p.t1}/>{p.t2&&<TB type={p.t2}/>}</td>
                  <td style={{padding:"4px 3px",opacity:0.4,textAlign:"center"}}>{p.g}</td>
                  <td style={{padding:"4px 3px",fontWeight:700,fontFamily:"'JetBrains Mono',monospace",color:p.bst>=600?"#F5C542":p.bst>=500?"#4ECDC4":"rgba(255,255,255,0.6)"}}>{p.bst}</td>
                  {["hp","atk","def","spa","spd","spe"].map(s=><td key={s} style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",opacity:p[s]>0?0.5:0.15,fontSize:9}}>{p[s]||"-"}</td>)}
                  <td style={{padding:"4px 3px",fontSize:8,opacity:0.5}}>{p.rl}</td>
                  <td style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",opacity:0.4}}>{p.cr}</td>
                  <td style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",opacity:0.4}}>{p.gc}/17</td>
                  <td style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",opacity:0.3}}>{p.ht}</td>
                  <td style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",opacity:0.3}}>{p.wt}</td>
                  <td style={{padding:"4px 3px",opacity:0.4,fontSize:8}}>{p.gr}</td>
                </tr>
              ))}</tbody>
            </table>
            {filtered.length>200&&<div style={{padding:12,textAlign:"center",fontSize:10,opacity:0.3}}>Showing 200 of {filtered.length} — narrow filters to see more</div>}
          </div>
        </Card>
      </div>}

      {phase===4&&tab==="compare"&&(()=>{
        const favMons=favs.ids.map(id=>EX.find(x=>x.id===id)).filter(Boolean);
        const radarMons=favMons.slice(0,6);
        return <div>
        {filterBar}
        {favMons.length===0?<Card accent={accent} title="Compare Your Favorites" sub="Star ★ Pokémon anywhere in the Data Explorer to compare them here"><div style={{textAlign:"center",padding:40}}><div style={{fontSize:28,marginBottom:8,opacity:0.12}}>★</div><div style={{opacity:0.3,fontSize:11}}>No favorites yet. Click ☆ on any Pokémon row to star it, then come here to compare.</div></div></Card>
        :<div>
          <div style={{fontSize:10,opacity:0.35,marginBottom:10}}>Comparing {favMons.length} favorite{favMons.length!==1?"s":""}{favMons.length>6?` · Radar shows first 6`:""}</div>
          <div className="compare-grid" style={{display:"grid",gridTemplateColumns:`repeat(${Math.min(favMons.length,6)},1fr)`,gap:10,marginBottom:16}}>
            {favMons.map(p=>(
              <Card key={p.id} accent={accent}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"start",marginBottom:8}}>
                  <div onClick={()=>setDetailMon(p)} style={{cursor:"pointer"}}><div style={{fontSize:14,fontWeight:800}}>{p.nm}</div><div style={{marginTop:3}}><TB type={p.t1}/>{p.t2&&<TB type={p.t2}/>}</div></div>
                  <button onClick={()=>favs.remove(p.id)} title="Unfavorite" style={{background:"none",border:"none",cursor:"pointer",color:"#EF4444",fontSize:12}}>×</button>
                </div>
                <div style={{fontSize:22,fontWeight:900,fontFamily:"'JetBrains Mono',monospace",color:accent,marginBottom:8}}>{p.bst}</div>
                {[["HP",p.hp,255,"#EF4444"],["Atk",p.atk,181,"#F97316"],["Def",p.def,230,"#EAB308"],["SpA",p.spa,194,"#3B82F6"],["SpD",p.spd,230,"#8B5CF6"],["Spe",p.spe,200,"#EC4899"]].map(([l,v,mx,c])=>(
                  <div key={l} style={{display:"flex",alignItems:"center",gap:4,marginBottom:3}}>
                    <span style={{width:24,fontSize:8,opacity:0.4}}>{l}</span><StatBar value={v} max={mx} color={c}/>
                  </div>
                ))}
                <div style={{marginTop:8,fontSize:9,opacity:0.4,lineHeight:1.6}}>
                  <div>Role: {p.rl||"\u2014"}</div>
                  <div>Ability: {p.ab}</div>
                  <div>Growth: {p.gr}</div>
                  <div>Games: {p.gc}/17 · Weak: {p.wk} · Resist: {p.rs} · Immune: {p.im}</div>
                </div>
              </Card>
            ))}
          </div>
          {radarMons.length>=2&&<Card accent={accent} title="Stat Comparison Radar" sub={favMons.length>6?`Showing first 6 of ${favMons.length} favorites`:undefined}>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={["hp","atk","def","spa","spd","spe"].map(s=>({stat:s.toUpperCase(),...Object.fromEntries(radarMons.map(p=>[p.nm,p[s]||0]))}))}>
                <PolarGrid stroke="rgba(255,255,255,0.06)"/><PolarAngleAxis dataKey="stat" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}}/><PolarRadiusAxis tick={false} axisLine={false}/>
                {radarMons.map((p,i)=><Radar key={p.id} dataKey={p.nm} stroke={GC9[i%9]} fill={GC9[i%9]} fillOpacity={0.1} strokeWidth={2}/>)}
                <Legend wrapperStyle={{fontSize:10}}/>
              </RadarChart>
            </ResponsiveContainer>
          </Card>}
        </div>}
      </div>})()}

      {phase===4&&tab==="scatter"&&<div>
        {filterBar}
        <div style={{display:"flex",gap:8,marginBottom:14,alignItems:"center"}}>
          <span style={{fontSize:10,opacity:0.4}}>X:</span>
          <Sel value={scatterX} onChange={setScatterX}>{[["hp","HP"],["atk","Attack"],["def","Defense"],["spa","Sp.Atk"],["spd","Sp.Def"],["spe","Speed"],["bst","BST"],["ht","Height"],["wt","Weight"],["cr","Catch Rate"],["os","Off.Score"],["ds","Def.Score"],["gc","Games"]].map(([k,l])=><option key={k} value={k}>{l}</option>)}</Sel>
          <span style={{fontSize:10,opacity:0.4}}>Y:</span>
          <Sel value={scatterY} onChange={setScatterY}>{[["hp","HP"],["atk","Attack"],["def","Defense"],["spa","Sp.Atk"],["spd","Sp.Def"],["spe","Speed"],["bst","BST"],["ht","Height"],["wt","Weight"],["cr","Catch Rate"],["os","Off.Score"],["ds","Def.Score"],["gc","Games"]].map(([k,l])=><option key={k} value={k}>{l}</option>)}</Sel>
          <span style={{fontSize:10,opacity:0.4}}>Color by type</span>
        </div>
        <Card accent={accent} title={`${scatterX.toUpperCase()} vs ${scatterY.toUpperCase()}`} sub={`${filtered.filter(p=>p.hp>0).length} Pokémon plotted · colored by primary type`}>
          <ResponsiveContainer width="100%" height={450}>
            <ScatterChart><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/>
              <XAxis dataKey="x" name={scatterX} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}} type="number"/>
              <YAxis dataKey="y" name={scatterY} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}} type="number"/>
              <ZAxis range={[20,20]}/>
              <Tooltip content={({payload})=>{if(!payload||!payload[0])return null;const d=payload[0].payload;return<div style={{...TT.contentStyle,padding:8}}><div style={{fontWeight:700}}>{d.nm}</div><div style={{fontSize:10,opacity:0.6}}>{scatterX}: {d.x} · {scatterY}: {d.y}</div></div>}}/>
              <Scatter data={filtered.filter(p=>p.hp>0).map(p=>({x:p[scatterX]||0,y:p[scatterY]||0,nm:p.nm,t1:p.t1}))}>
                {filtered.filter(p=>p.hp>0).map((p,i)=><Cell key={i} fill={TC[p.t1]||"#555"} fillOpacity={0.6}/>)}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </Card>
      </div>}

      {phase===4&&tab==="finder"&&<div>
        <Card accent={accent} title="Team Finder" sub="Select a game, then find the best Pokémon for team building with advanced filters">
          <div className="pill-row" style={{display:"flex",gap:4,flexWrap:"wrap",marginBottom:16}}>
            {GAMES.map(g=><Pill key={g} active={gameF===g} onClick={()=>{setGameF(gameF===g?"":g);if(!DLC_INFO[g]?.hasDLC)setDlcF(true)}} color={accent}>{g}</Pill>)}
          </div>
          {gameF && DLC_INFO[gameF]?.hasDLC && <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12,padding:"8px 12px",borderRadius:8,background:"rgba(139,92,246,0.08)",border:"1px solid rgba(139,92,246,0.15)"}}>
            <span style={{fontSize:10,color:"#A78BFA"}}>DLC: {DLC_INFO[gameF].label}</span>
            <button onClick={()=>setDlcF(d=>!d)} style={{padding:"3px 10px",borderRadius:5,fontSize:9,fontWeight:600,cursor:"pointer",border:dlcF?"1px solid rgba(34,197,94,0.4)":"1px solid rgba(239,68,68,0.4)",background:dlcF?"rgba(34,197,94,0.12)":"rgba(239,68,68,0.12)",color:dlcF?"#22C55E":"#EF4444",transition:"all 0.2s"}}>{dlcF?"✓ Include DLC":"✗ Base Game Only"}</button>
          </div>}
          {gameF&&<div>
            <div className="finder-types" style={{display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:8,marginBottom:16}}>
              {TYPES.map(type=>{const count=filtered.filter(p=>p.t1===type||p.t2===type).length;return(
                <button key={type} onClick={()=>setT1F(t1F===type?"":type)} style={{padding:"8px 4px",borderRadius:8,cursor:"pointer",textAlign:"center",
                  border:t1F===type?`2px solid ${TC[type]}`:"1px solid rgba(255,255,255,0.05)",
                  background:t1F===type?TC[type]+"22":"rgba(255,255,255,0.02)"}}>
                  <div style={{fontSize:9,fontWeight:700,color:TC[type]}}>{type}</div>
                  <div style={{fontSize:16,fontWeight:900,fontFamily:"'JetBrains Mono',monospace",color:count===0?"#EF4444":"#fff"}}>{count}</div>
                </button>
              )})}
            </div>
            <div style={{display:"flex",gap:4,flexWrap:"wrap",marginBottom:12}}>
              {ROLES.map(r=><Pill key={r} active={roleF===r} onClick={()=>setRoleF(roleF===r?"":r)} color="#8B5CF6">{r}</Pill>)}
            </div>
            <div style={{maxHeight:350,overflow:"auto"}}>
              <table style={{width:"100%",fontSize:9,borderCollapse:"collapse"}}>
                <thead><tr>{th("nm","Name")}<th style={{padding:"5px",opacity:0.4,fontSize:8,background:"#0e0e18",position:"sticky",top:0}}>Type</th>{th("bst","BST")}{th("rl","Role")}{th("spe","Speed")}{th("wk","Weak")}{th("rs","Resist")}</tr></thead>
                <tbody>{filtered.slice(0,100).map(p=>(
                  <tr key={p.id} onClick={()=>setDetailMon(p)} style={{borderBottom:"1px solid rgba(255,255,255,0.02)",cursor:"pointer",background:favs.has(p.id)?"rgba(245,197,66,0.04)":"transparent"}}>
                    <td style={{padding:"4px 5px",fontWeight:600}}><button onClick={(e)=>{e.stopPropagation();favs.toggle(p.id)}} style={{background:"none",border:"none",cursor:"pointer",fontSize:10,color:favs.has(p.id)?"#F5C542":"rgba(255,255,255,0.12)",marginRight:4}}>{favs.has(p.id)?"★":"☆"}</button>{p.nm}</td>
                    <td style={{padding:"4px 3px"}}><TB type={p.t1}/>{p.t2&&<TB type={p.t2}/>}</td>
                    <td style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",fontWeight:700,color:p.bst>=600?"#F5C542":p.bst>=500?accent:"inherit"}}>{p.bst}</td>
                    <td style={{padding:"4px 3px",fontSize:8,opacity:0.5}}>{p.rl}</td>
                    <td style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",opacity:0.5}}>{p.spe}</td>
                    <td style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",color:p.wk>=5?"#EF4444":"inherit",opacity:0.5}}>{p.wk}</td>
                    <td style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",color:p.rs>=6?"#22C55E":"inherit",opacity:0.5}}>{p.rs}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </div>}
          {!gameF&&<div style={{textAlign:"center",padding:30,opacity:0.3}}>Select a game above to find team candidates</div>}
        </Card>
      </div>}

      {/* ════════════════════════════════════════════════════ */}
      {/* PHASE 4: RARITY ANALYSIS                              */}
      {/* ════════════════════════════════════════════════════ */}

      {phase===4&&tab==="rarity"&&<div>
        {/* Hero stats row */}
        <div className="g-5col" style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:8,marginBottom:14}}>
          {[[rarity.byRarity[0]?.nm,"Rarest Overall","#EF4444",`Score: ${rarity.byRarity[0]?.rarityScore}`],
            [rarity.byCommon[0]?.nm,"Most Common","#22C55E",`Score: ${rarity.byCommon[0]?.rarityScore}`],
            [rarity.total,"Base Forms","#4ECDC4","Analyzed"],
            [Math.round(rarity.byRarity.reduce((s,p)=>s+p.rarityScore,0)/rarity.total),"Avg Rarity","#8B5CF6","Score 0-100"],
            [`${rarity.byRarity.filter(p=>p.gc<=2).length}`,"Ultra Rare","#F97316","≤2 games"]
          ].map(([v,l,c,s])=>(
            <Card key={l}><div style={{textAlign:"center"}}><div style={{fontSize:v&&String(v).length>12?13:20,fontWeight:900,color:c,fontFamily:"'JetBrains Mono',monospace",lineHeight:1.2}}>{v||"—"}</div><div style={{fontSize:8,opacity:0.4,marginTop:2}}>{l}</div><div style={{fontSize:7,opacity:0.2}}>{s}</div></div></Card>
          ))}
        </div>

        {/* Filters for the rarity tab */}
        <div style={{display:"flex",gap:5,flexWrap:"wrap",alignItems:"center",marginBottom:14,padding:10,borderRadius:10,background:"rgba(255,255,255,0.015)",border:"1px solid rgba(255,255,255,0.04)"}}>
          <Sel value={rarityGen} onChange={v=>setRarityGen(+v)}><option value={0}>All Gens</option>{[1,2,3,4,5,6,7,8,9].map(g=><option key={g} value={g}>Gen {g}</option>)}</Sel>
          <Sel value={rarityGame} onChange={setRarityGame}><option value="">All Games</option>{GAMES.map(g=><option key={g} value={g}>In {g}</option>)}</Sel>
          <span style={{fontSize:9,opacity:0.3}}>{rarity.tableData.length} Pokémon · Rarity = (1−GameRate)×60 + (1−CatchRate)×40</span>
        </div>

        <div className="g-2col" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:14}}>
          {/* Rarity Distribution Histogram */}
          <Card accent="#EF4444" title="Rarity Score Distribution" sub="Higher score = rarer Pokémon">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={rarity.dist}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="bucket" tick={{fontSize:8,fill:"rgba(255,255,255,0.4)"}}/><YAxis tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/>
                <Bar dataKey="count" radius={[4,4,0,0]}>{rarity.dist.map((d,i)=><Cell key={i} fill={d.b>=70?"#EF4444":d.b>=50?"#F97316":d.b>=30?"#EAB308":"#22C55E"}/>)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Average Rarity by Generation */}
          <Card accent="#8B5CF6" title="Avg Rarity Score by Generation" sub="Which gens have the rarest Pokémon?">
            <ResponsiveContainer width="100%" height={220}>
              <ComposedChart data={rarity.byGen}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis domain={[20,60]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/>
                <Bar dataKey="avgScore" fill="#8B5CF633" name="Avg Score" radius={[4,4,0,0]}/><Line type="monotone" dataKey="avgScore" stroke="#8B5CF6" strokeWidth={2.5} dot={{r:4,fill:"#8B5CF6"}} name="Avg Rarity"/>
              </ComposedChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Rarest & Most Common Per Generation */}
        <Card accent="#F5C542" title="Rarest & Most Common by Generation" sub="Top 1 per gen — base forms only, alt forms excluded">
          <div className="g-9col" style={{display:"grid",gridTemplateColumns:"repeat(9,1fr)",gap:6,marginBottom:4}}>
            {rarity.byGen.map(g=>(
              <div key={g.gen} style={{textAlign:"center",padding:8,borderRadius:8,background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.04)"}}>
                <div style={{fontSize:9,opacity:0.4,marginBottom:4}}>Gen {g.gen}</div>
                {g.rarest&&<div style={{marginBottom:6}}>
                  <div style={{fontSize:7,color:"#EF4444",fontWeight:700}}>RAREST</div>
                  <div style={{fontSize:9,fontWeight:800,lineHeight:1.2}}>{g.rarest.nm}</div>
                  <div style={{fontSize:8,fontFamily:"'JetBrains Mono',monospace",color:"#EF4444"}}>{g.rarest.rarityScore}</div>
                  <div style={{fontSize:7,opacity:0.3}}>{g.rarest.gc}/17 gm · cr:{g.rarest.cr}</div>
                </div>}
                {g.common&&<div>
                  <div style={{fontSize:7,color:"#22C55E",fontWeight:700}}>COMMON</div>
                  <div style={{fontSize:9,fontWeight:800,lineHeight:1.2}}>{g.common.nm}</div>
                  <div style={{fontSize:8,fontFamily:"'JetBrains Mono',monospace",color:"#22C55E"}}>{g.common.rarityScore}</div>
                  <div style={{fontSize:7,opacity:0.3}}>{g.common.gc}/17 gm · cr:{g.common.cr}</div>
                </div>}
              </div>
            ))}
          </div>
        </Card>

        {/* Per-Game Rarity */}
        <Card accent="#4ECDC4" title="Rarest & Most Common Per Game" sub="Which Pokémon are hardest/easiest to find in each game's dex?" style={{marginTop:12}}>
          <div style={{overflowX:"auto"}}>
            <table style={{width:"100%",fontSize:9,borderCollapse:"collapse"}}>
              <thead><tr>{["Game","#","Avg Rarity","Rarest","Score","Gm","CR","Most Common","Score","Gm","CR"].map(h=><th key={h} style={{padding:"5px 4px",textAlign:"left",opacity:0.4,fontSize:8,background:"#0e0e18",position:"sticky",top:0}}>{h}</th>)}</tr></thead>
              <tbody>{rarity.byGame.map(g=>(
                <tr key={g.game} style={{borderBottom:"1px solid rgba(255,255,255,0.03)"}}>
                  <td style={{padding:"5px 4px",fontWeight:700,color:accent}}>{g.game}</td>
                  <td style={{padding:"5px 4px",fontFamily:"'JetBrains Mono',monospace",opacity:0.4}}>{g.count}</td>
                  <td style={{padding:"5px 4px",fontFamily:"'JetBrains Mono',monospace",color:g.avgScore>=45?"#EF4444":g.avgScore>=35?"#F97316":"#22C55E"}}>{g.avgScore}</td>
                  <td style={{padding:"5px 4px",fontWeight:600}}>{g.rarest?.nm||"—"}</td>
                  <td style={{padding:"5px 4px",fontFamily:"'JetBrains Mono',monospace",color:"#EF4444"}}>{g.rarest?.rarityScore||"—"}</td>
                  <td style={{padding:"5px 4px",fontFamily:"'JetBrains Mono',monospace",opacity:0.4}}>{g.rarest?.gc||"—"}</td>
                  <td style={{padding:"5px 4px",fontFamily:"'JetBrains Mono',monospace",opacity:0.4}}>{g.rarest?.cr||"—"}</td>
                  <td style={{padding:"5px 4px",fontWeight:600}}>{g.common?.nm||"—"}</td>
                  <td style={{padding:"5px 4px",fontFamily:"'JetBrains Mono',monospace",color:"#22C55E"}}>{g.common?.rarityScore||"—"}</td>
                  <td style={{padding:"5px 4px",fontFamily:"'JetBrains Mono',monospace",opacity:0.4}}>{g.common?.gc||"—"}</td>
                  <td style={{padding:"5px 4px",fontFamily:"'JetBrains Mono',monospace",opacity:0.4}}>{g.common?.cr||"—"}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </Card>

        {/* Average Game Count by Game (how selective is each game?) */}
        <Card accent="#F97316" title="Game Selectivity" sub="Average rarity score of Pokémon available in each game — higher = pickier roster" style={{marginTop:12}}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={rarity.byGame}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="game" tick={{fontSize:8,fill:"rgba(255,255,255,0.3)"}}/><YAxis domain={[25,55]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/>
              <Bar dataKey="avgScore" name="Avg Rarity" radius={[4,4,0,0]}>{rarity.byGame.map((d,i)=><Cell key={i} fill={d.avgScore>=45?"#EF4444":d.avgScore>=38?"#F97316":d.avgScore>=32?"#EAB308":"#22C55E"}/>)}</Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Full ranked table */}
        <Card accent="#EF4444" title={`Full Rarity Rankings${rarityGen>0?` — Gen ${rarityGen}`:""}${rarityGame?` — In ${rarityGame}`:""}`} sub={`${rarity.tableData.length} Pokémon sorted by rarity score`} style={{marginTop:12}}>
          <div style={{maxHeight:450,overflow:"auto"}}>
            <table style={{width:"100%",fontSize:9,borderCollapse:"collapse"}}>
              <thead><tr>{["Rank","#","Name","Type","Gen","BST","Score","Games","CR","Role"].map(h=><th key={h} style={{padding:"5px 4px",textAlign:"left",opacity:0.4,fontSize:8,background:"#0e0e18",position:"sticky",top:0,zIndex:1}}>{h}</th>)}</tr></thead>
              <tbody>{rarity.tableData.slice(0,150).map((p,i)=>(
                <tr key={p.id} onClick={()=>setDetailMon(p)} style={{borderBottom:"1px solid rgba(255,255,255,0.02)",cursor:"pointer",background:favs.has(p.id)?"rgba(245,197,66,0.04)":"transparent"}}>
                  <td style={{padding:"4px 4px",fontFamily:"'JetBrains Mono',monospace",opacity:0.3,fontSize:8}}>{i+1}</td>
                  <td style={{padding:"4px 4px",fontFamily:"'JetBrains Mono',monospace",opacity:0.3,fontSize:8}}>{p.id}</td>
                  <td style={{padding:"4px 4px",fontWeight:600}}><button onClick={(e)=>{e.stopPropagation();favs.toggle(p.id)}} style={{background:"none",border:"none",cursor:"pointer",fontSize:10,color:favs.has(p.id)?"#F5C542":"rgba(255,255,255,0.12)",marginRight:3}}>{favs.has(p.id)?"★":"☆"}</button>{p.nm}</td>
                  <td style={{padding:"4px 3px"}}><TB type={p.t1}/>{p.t2&&<TB type={p.t2}/>}</td>
                  <td style={{padding:"4px 4px",opacity:0.4}}>{p.g}</td>
                  <td style={{padding:"4px 4px",fontFamily:"'JetBrains Mono',monospace",color:p.bst>=600?"#F5C542":p.bst>=500?accent:"inherit"}}>{p.bst}</td>
                  <td style={{padding:"4px 4px",fontWeight:700,fontFamily:"'JetBrains Mono',monospace",color:p.rarityScore>=70?"#EF4444":p.rarityScore>=50?"#F97316":p.rarityScore>=30?"#EAB308":"#22C55E"}}>{p.rarityScore}</td>
                  <td style={{padding:"4px 4px",fontFamily:"'JetBrains Mono',monospace",color:p.gc<=3?"#EF4444":p.gc>=14?"#22C55E":"inherit",opacity:0.5}}>{p.gc}/17</td>
                  <td style={{padding:"4px 4px",fontFamily:"'JetBrains Mono',monospace",color:p.cr<=10?"#EF4444":p.cr>=200?"#22C55E":"inherit",opacity:0.5}}>{p.cr}</td>
                  <td style={{padding:"4px 4px",fontSize:8,opacity:0.4}}>{p.rl}</td>
                </tr>
              ))}</tbody>
            </table>
            {rarity.tableData.length>150&&<div style={{padding:10,textAlign:"center",fontSize:9,opacity:0.3}}>Showing 150 of {rarity.tableData.length}</div>}
          </div>
        </Card>
      </div>}

      {/* ════════════════════════════════════════════════════ */}
      {/* PHASE 4: MY ROSTER                                    */}
      {/* ════════════════════════════════════════════════════ */}

      {phase===4&&tab==="favorites"&&(()=>{
        /* Resolve all roster IDs to full Pokémon objects */
        const rosterMons=favs.ids.map(id=>EX.find(x=>x.id===id)).filter(Boolean);
        const rm=rosterMons.filter(p=>p.hp>0); /* Only those with real stats for averages */
        const avg=(k)=>rm.length?Math.round(rm.reduce((s,p)=>s+p[k],0)/rm.length):0;
        /* Type coverage */
        const tCounts={};rm.forEach(p=>{tCounts[p.t1]=(tCounts[p.t1]||0)+1;if(p.t2)tCounts[p.t2]=(tCounts[p.t2]||0)+1});
        const typeData=TYPES.map(t=>({type:t,count:tCounts[t]||0})).sort((a,b)=>b.count-a.count);
        const coveredTypes=typeData.filter(t=>t.count>0).length;
        /* Gen distribution */
        const gCounts={};rm.forEach(p=>{gCounts[p.g]=(gCounts[p.g]||0)+1});
        const genData=[1,2,3,4,5,6,7,8,9].map(g=>({gen:`G${g}`,count:gCounts[g]||0}));
        /* Role distribution */
        const rCounts={};rm.forEach(p=>{if(p.rl)rCounts[p.rl]=(rCounts[p.rl]||0)+1});
        const roleData=Object.entries(rCounts).map(([r,c])=>({role:r,count:c})).sort((a,b)=>b.count-a.count);

        return <div>
          {/* Hero stats */}
          <div className="stat-cards" style={{display:"grid",gridTemplateColumns:"repeat(8,1fr)",gap:8,marginBottom:14}}>
            {[["Count",favs.count,"#F5C542"],["Avg BST",avg("bst"),"#EC4899"],["Avg HP",avg("hp"),"#EF4444"],["Avg Atk",avg("atk"),"#F97316"],["Avg Def",avg("def"),"#EAB308"],["Avg SpA",avg("spa"),"#3B82F6"],["Avg Spe",avg("spe"),"#8B5CF6"],[`${coveredTypes}/18`,0,"#4ECDC4"]].map(([l,v,c])=>(
              <div key={l} style={{textAlign:"center",padding:8,borderRadius:8,background:"rgba(255,255,255,0.02)"}}>
                <div className="stat-val" style={{fontSize:18,fontWeight:800,fontFamily:"'JetBrains Mono',monospace",color:c}}>{l==="Count"?favs.count:l.includes("/")?l:v}</div>
                <div className="stat-lbl" style={{fontSize:8,opacity:0.3}}>{l==="Count"?"Pokémon":l.includes("/")?"Type Coverage":l}</div>
              </div>
            ))}
          </div>

          {favs.count===0?(
            <Card accent="#F5C542" title="No Favorites Yet">
              <div style={{textAlign:"center",padding:40}}>
                <div style={{fontSize:32,marginBottom:12}}>◓</div>
                <div style={{fontSize:12,opacity:0.4,marginBottom:8}}>Start starring your favorites!</div>
                <div style={{fontSize:10,opacity:0.25,lineHeight:1.6}}>Click the ★ button on any Pokémon row in the Data Table, Team Finder, or Rarity tab to favorite it. Your favorites save automatically in your browser.</div>
              </div>
            </Card>
          ):(
            <div>
              {/* Charts row */}
              <div className="g-3col" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,marginBottom:14}}>
                {/* Type coverage chart */}
                <Card accent="#4ECDC4" title="Type Coverage">
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={typeData.filter(t=>t.count>0)} layout="vertical"><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis type="number" tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><YAxis dataKey="type" type="category" width={50} tick={{fontSize:8,fill:"rgba(255,255,255,0.4)"}}/><Tooltip {...TT}/>
                      <Bar dataKey="count" radius={[0,4,4,0]}>{typeData.filter(t=>t.count>0).map((d,i)=><Cell key={i} fill={TC[d.type]||"#555"}/>)}</Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </Card>

                {/* Gen distribution */}
                <Card accent="#8B5CF6" title="Generation Spread">
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={genData}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:9,fill:"rgba(255,255,255,0.4)"}}/><YAxis tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/>
                      <Bar dataKey="count" radius={[4,4,0,0]}>{genData.map((d,i)=><Cell key={i} fill={GC9[i%9]}/>)}</Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </Card>

                {/* Role balance */}
                <Card accent="#EC4899" title="Role Balance">
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={roleData} layout="vertical"><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis type="number" tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><YAxis dataKey="role" type="category" width={75} tick={{fontSize:7,fill:"rgba(255,255,255,0.4)"}}/><Tooltip {...TT}/>
                      <Bar dataKey="count" fill="#EC489966" radius={[0,4,4,0]}/>
                    </BarChart>
                  </ResponsiveContainer>
                </Card>
              </div>

              {/* Action buttons */}
              <div style={{display:"flex",gap:6,marginBottom:12}}>
                <button onClick={()=>{if(window.confirm(`Clear all ${favs.count} Pokémon?`))favs.clear()}} style={{padding:"6px 14px",borderRadius:6,fontSize:10,fontWeight:600,cursor:"pointer",border:"1px solid rgba(239,68,68,0.3)",background:"rgba(239,68,68,0.08)",color:"#EF4444"}}>Clear Favorites</button>
                <span style={{fontSize:9,opacity:0.25,display:"flex",alignItems:"center"}}>Saved in your browser · {favs.count} favorites</span>
              </div>

              {/* Full roster table */}
              <Card accent="#F5C542" title={`${"★ Favorites"} (${favs.count})`}>
                <div style={{maxHeight:450,overflow:"auto"}}>
                  <table style={{width:"100%",fontSize:9,borderCollapse:"collapse"}}>
                    <thead><tr>{["","#","Name","Type","Gen","BST","HP","Atk","Def","SpA","SpD","Spe","Role","Games"].map(h=><th key={h} style={{padding:"5px 3px",textAlign:"left",opacity:0.4,fontSize:8,background:"#0e0e18",position:"sticky",top:0,zIndex:1}}>{h}</th>)}</tr></thead>
                    <tbody>{rosterMons.map(p=>(
                      <tr key={p.id} onClick={()=>setDetailMon(p)} style={{borderBottom:"1px solid rgba(255,255,255,0.02)",cursor:"pointer"}}>
                        <td style={{padding:"4px 3px"}}><button onClick={(e)=>{e.stopPropagation();favs.remove(p.id)}} style={{background:"none",border:"none",cursor:"pointer",fontSize:10,color:"#EF4444"}}>×</button></td>
                        <td style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",opacity:0.3,fontSize:8}}>{p.id}</td>
                        <td style={{padding:"4px 3px",fontWeight:600,fontSize:10}}>{p.nm}</td>
                        <td style={{padding:"4px 2px"}}><TB type={p.t1}/>{p.t2&&<TB type={p.t2}/>}</td>
                        <td style={{padding:"4px 3px",opacity:0.4,textAlign:"center"}}>{p.g}</td>
                        <td style={{padding:"4px 3px",fontWeight:700,fontFamily:"'JetBrains Mono',monospace",color:p.bst>=600?"#F5C542":p.bst>=500?"#4ECDC4":"rgba(255,255,255,0.6)"}}>{p.bst}</td>
                        {["hp","atk","def","spa","spd","spe"].map(s=><td key={s} style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",opacity:p[s]>0?0.5:0.15,fontSize:9}}>{p[s]||"-"}</td>)}
                        <td style={{padding:"4px 3px",fontSize:8,opacity:0.5}}>{p.rl}</td>
                        <td style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",opacity:0.4}}>{p.gc}/17</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}
        </div>;
      })()}

      {/* ════════════════════════════════════════════════════ */}
      {/* PHASE 1: DESIGN PATTERNS                              */}
      {/* ════════════════════════════════════════════════════ */}

      {phase===1&&tab==="overview"&&<div>
        <div className="g-4col" style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:14}}>
          {[["408→457","+12.1%","BST Creep","Avg BST rose steadily Gen 1→9",accent],["38→71","+87%","Type Combos","Unique type combos nearly doubled","#22C55E"],["2.41→1.67","−31%","Family Size","Avg evo stages per line shrunk","#EF4444"],["44%→64%","+45%","Dual Types","Dual-type Pokémon share grew","#3B82F6"]].map(([v,d,t,s,c])=>(
            <Card key={t} accent={c} title={t} sub={s}><div style={{display:"flex",alignItems:"baseline",gap:6}}><span style={{fontSize:22,fontWeight:900,fontFamily:"'JetBrains Mono',monospace",color:c}}>{v}</span><span style={{fontSize:11,fontWeight:700,color:c,opacity:0.6}}>{d}</span></div></Card>
          ))}
        </div>
        <div className="g-2col" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
          <Card accent={accent} title="BST Trend" sub="Average BST by generation with range"><ResponsiveContainer width="100%" height={220}><ComposedChart data={P1.power_creep}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis domain={[380,470]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/>
            <Area type="monotone" dataKey="p75" fill="none" stroke="none"/><Area type="monotone" dataKey="p25" fill={accent+"15"} stroke={accent+"40"} strokeDasharray="3 3"/>
            <Line type="monotone" dataKey="med" stroke="#8B5CF6" strokeWidth={2} dot={{r:3}} name="Median"/><Line type="monotone" dataKey="avg" stroke={accent} strokeWidth={3} dot={{r:4,fill:accent}} name="Average"/>
          </ComposedChart></ResponsiveContainer></Card>
          <Card accent="#4ECDC4" title="Offensive vs Defensive" sub="Composite stat totals by gen"><ResponsiveContainer width="100%" height={220}><ComposedChart data={P1.stat_trends}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis domain={[185,235]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/>
            <Area type="monotone" dataKey="offensive" fill="#EF444418" stroke="none" name="Offensive"/><Line type="monotone" dataKey="offensive" stroke="#EF4444" strokeWidth={2.5} dot={{r:3}} name="Offensive"/>
            <Area type="monotone" dataKey="defensive" fill="#3B82F618" stroke="none" name="Defensive"/><Line type="monotone" dataKey="defensive" stroke="#3B82F6" strokeWidth={2.5} dot={{r:3}} name="Defensive"/>
          </ComposedChart></ResponsiveContainer></Card>
        </div>
        <div className="g-2col" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <Card accent="#22C55E" title="Type Diversity" sub="Unique combos & dual-type %"><ResponsiveContainer width="100%" height={200}><ComposedChart data={P1.type_diversity}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis yAxisId="l" domain={[30,75]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><YAxis yAxisId="r" orientation="right" domain={[40,70]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}} tickFormatter={v=>`${v}%`}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/>
            <Bar yAxisId="l" dataKey="combos" fill="#22C55E" fillOpacity={0.3} name="Combos" radius={[4,4,0,0]}/><Line yAxisId="r" type="monotone" dataKey="dual_pct" stroke="#EC4899" strokeWidth={2.5} dot={{r:3}} name="Dual-Type %"/>
          </ComposedChart></ResponsiveContainer></Card>
          <Card accent="#A78BFA" title="Defensive Trends" sub="Avg weaknesses, resistances & immunities"><ResponsiveContainer width="100%" height={200}><LineChart data={P1.defense_trends}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis domain={[0,5]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/>
            <Line type="monotone" dataKey="avg_weak" stroke="#EF4444" strokeWidth={2} dot={{r:3}} name="Weaknesses"/><Line type="monotone" dataKey="avg_resist" stroke="#22C55E" strokeWidth={2} dot={{r:3}} name="Resistances"/><Line type="monotone" dataKey="avg_immune" stroke="#3B82F6" strokeWidth={2} dot={{r:3}} name="Immunities"/><Line type="monotone" dataKey="avg_stab_se" stroke="#F97316" strokeWidth={2} dot={{r:3}} name="STAB Coverage"/>
          </LineChart></ResponsiveContainer></Card>
        </div>
      </div>}

      {phase===1&&tab==="power"&&<div>
        <div className="g-2col" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
          <Card accent={accent} title="BST by Evolution Stage" sub="Final evolutions keep getting stronger"><ResponsiveContainer width="100%" height={260}><LineChart data={P1.bst_by_stage.filter(d=>d.stage==="Stage 3").map(d=>({gen:d.gen,"Stage 3":d.avg,"Single":P1.bst_by_stage.find(x=>x.gen===d.gen&&x.stage==="Single")?.avg,"Stage 1":P1.bst_by_stage.find(x=>x.gen===d.gen&&x.stage==="Stage 1")?.avg,"Stage 2":P1.bst_by_stage.find(x=>x.gen===d.gen&&x.stage==="Stage 2")?.avg}))}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis domain={[260,580]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/>
            <Line type="monotone" dataKey="Stage 1" stroke="#22C55E" strokeWidth={2} dot={{r:3}}/><Line type="monotone" dataKey="Stage 2" stroke="#3B82F6" strokeWidth={2} dot={{r:3}}/><Line type="monotone" dataKey="Stage 3" stroke={accent} strokeWidth={2.5} dot={{r:4}}/><Line type="monotone" dataKey="Single" stroke="#EF4444" strokeWidth={2} strokeDasharray="5 3" dot={{r:3}}/>
          </LineChart></ResponsiveContainer></Card>
          <Card accent="#EC4899" title="BST Range per Gen" sub="p25 / median / p75 spread"><ResponsiveContainer width="100%" height={260}><ComposedChart data={P1.power_creep}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis domain={[280,560]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/>
            <Bar dataKey="p25" fill="#3B82F633" name="p25" stackId="range"/><Bar dataKey="med" fill="#EC489944" name="Median" stackId="none" radius={[4,4,0,0]}/>
            <Line type="monotone" dataKey="p75" stroke="#F5C542" strokeWidth={2} dot={{r:3}} name="p75"/><Line type="monotone" dataKey="med" stroke="#EC4899" strokeWidth={2.5} dot={{r:4}} name="Median"/>
            <Line type="monotone" dataKey="p25" stroke="#3B82F6" strokeWidth={2} dot={{r:3}} name="p25"/>
          </ComposedChart></ResponsiveContainer></Card>
        </div>
        <Card accent="#8B5CF6" title="BST Distribution" sub="Select a generation or view all combined">
          <div className="pill-row" style={{display:"flex",gap:3,flexWrap:"wrap",marginBottom:12}}><Pill active={p1bstGen===0} onClick={()=>setP1bstGen(0)} color="#8B5CF6">All Gens</Pill>{[1,2,3,4,5,6,7,8,9].map(g=><Pill key={g} active={p1bstGen===g} onClick={()=>setP1bstGen(g)} color={GC9[g-1]}>Gen {g}</Pill>)}</div>
          <ResponsiveContainer width="100%" height={220}><BarChart data={p1bstDist}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="bucket" tick={{fontSize:9,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`${v}-${v+49}`}/><YAxis tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/>
            <Bar dataKey="count" radius={[4,4,0,0]}>{p1bstDist.map((d,i)=><Cell key={i} fill={d.bucket>=600?"#F5C542":d.bucket>=500?"#EC4899":d.bucket>=400?"#8B5CF6":d.bucket>=300?"#3B82F6":"#22C55E"}/>)}</Bar>
          </BarChart></ResponsiveContainer>
        </Card>
        <div className="g-9col" style={{display:"grid",gridTemplateColumns:"repeat(9,1fr)",gap:6,marginTop:12}}>
          {P1.power_creep.map(g=><div key={g.gen} style={{textAlign:"center",padding:8,borderRadius:8,background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.04)"}}>
            <div style={{fontSize:9,opacity:0.4}}>Gen {g.gen}</div>
            <div style={{fontSize:16,fontWeight:800,fontFamily:"'JetBrains Mono',monospace",color:GC9[g.gen-1]}}>{g.n}</div>
            <div style={{fontSize:8,opacity:0.2}}>Pokémon</div>
            <div style={{fontSize:10,fontWeight:700,fontFamily:"'JetBrains Mono',monospace",color:"rgba(255,255,255,0.5)",marginTop:2}}>{g.min}–{g.max}</div>
            <div style={{fontSize:7,opacity:0.2}}>BST range</div>
          </div>)}
        </div>
      </div>}

      {phase===1&&tab==="stats"&&<div>
        <Card accent={accent} title="Stat Averages by Generation" sub="All 6 base stats tracked across 9 generations"><ResponsiveContainer width="100%" height={280}><LineChart data={P1.stat_trends}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis domain={[55,90]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/>
          <Line type="monotone" dataKey="HP" stroke="#EF4444" strokeWidth={2} dot={{r:2}}/><Line type="monotone" dataKey="Attack" stroke="#F97316" strokeWidth={2} dot={{r:2}}/><Line type="monotone" dataKey="Defense" stroke="#EAB308" strokeWidth={2} dot={{r:2}}/><Line type="monotone" dataKey="Sp_Atk" stroke="#3B82F6" strokeWidth={2} dot={{r:2}}/><Line type="monotone" dataKey="Sp_Def" stroke="#8B5CF6" strokeWidth={2} dot={{r:2}}/><Line type="monotone" dataKey="Speed" stroke="#EC4899" strokeWidth={2} dot={{r:2}}/>
        </LineChart></ResponsiveContainer></Card>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginTop:12}}>
          <Card accent="#F97316" title="Offensive vs Defensive Composites" sub="(Atk + SpA + Spe) vs (HP + Def + SpD)"><ResponsiveContainer width="100%" height={220}><AreaChart data={P1.stat_trends}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis domain={[185,235]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/>
            <Area type="monotone" dataKey="offensive" fill="#EF444422" stroke="#EF4444" strokeWidth={2.5} name="Offensive"/><Area type="monotone" dataKey="defensive" fill="#3B82F622" stroke="#3B82F6" strokeWidth={2.5} name="Defensive"/>
          </AreaChart></ResponsiveContainer></Card>
          <Card accent="#4ECDC4" title="Physical Dimensions" sub="Avg height (m) and weight (kg) by gen"><ResponsiveContainer width="100%" height={220}><ComposedChart data={P1.physical}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis yAxisId="h" domain={[0.8,1.6]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}} tickFormatter={v=>`${v}m`}/><YAxis yAxisId="w" orientation="right" tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}} tickFormatter={v=>`${v}kg`}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/>
            <Bar yAxisId="w" dataKey="avg_wt" fill="#4ECDC433" name="Avg Weight" radius={[4,4,0,0]}/><Line yAxisId="h" type="monotone" dataKey="avg_ht" stroke="#F5C542" strokeWidth={2.5} dot={{r:3}} name="Avg Height"/>
          </ComposedChart></ResponsiveContainer></Card>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(9,1fr)",gap:6,marginTop:12}}>
          {P1.stat_trends.map(g=>{const stats=[{l:"HP",v:g.HP,c:"#EF4444"},{l:"Atk",v:g.Attack,c:"#F97316"},{l:"Def",v:g.Defense,c:"#EAB308"},{l:"SpA",v:g.Sp_Atk,c:"#3B82F6"},{l:"SpD",v:g.Sp_Def,c:"#8B5CF6"},{l:"Spe",v:g.Speed,c:"#EC4899"}];const top=stats.sort((a,b)=>b.v-a.v)[0];return <div key={g.gen} style={{textAlign:"center",padding:8,borderRadius:8,background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.04)"}}>
            <div style={{fontSize:9,opacity:0.4}}>Gen {g.gen}</div>
            <div style={{fontSize:10,fontWeight:700,color:top.c}}>{top.l}</div>
            <div style={{fontSize:14,fontWeight:800,fontFamily:"'JetBrains Mono',monospace",color:top.c}}>{top.v}</div>
            <div style={{fontSize:7,opacity:0.2}}>Highest avg</div>
          </div>})}
        </div>
      </div>}

      {phase===1&&tab==="types"&&<div>
        <Card accent={accent} title="Type Heatmap" sub="Count of each type per generation · colored by relative frequency"><div style={{overflowX:"auto"}}><table style={{width:"100%",fontSize:8,borderCollapse:"collapse"}}><thead><tr><th style={{padding:"3px 5px",textAlign:"left",opacity:0.4}}>Type</th>{[1,2,3,4,5,6,7,8,9].map(g=><th key={g} style={{padding:"3px 5px",opacity:0.4,textAlign:"center"}}>G{g}</th>)}</tr></thead>
          <tbody>{TYPES.map(type=>{const rows=P1.type_dist.filter(d=>d.type===type);const mx=Math.max(...rows.map(r=>r.pct));return <tr key={type}><td style={{padding:"2px 5px",fontWeight:600,color:TC[type]}}>{type}</td>{[1,2,3,4,5,6,7,8,9].map(gen=>{const r=rows.find(d=>d.gen===gen);const p=r?r.pct:0;const i=mx>0?p/mx:0;return <td key={gen} style={{padding:"2px 5px",textAlign:"center",background:`rgba(${TC[type].slice(1).match(/.{2}/g).map(h=>parseInt(h,16)).join(",")},${i*0.4})`,color:i>0.5?"#fff":"rgba(255,255,255,0.25)",fontFamily:"'JetBrains Mono',monospace"}}>{r?r.count:"-"}</td>})}</tr>})}</tbody></table></div></Card>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginTop:12}}>
          <Card accent="#22C55E" title="Type Combination Growth" sub="Unique type combos & dual-type percentage"><ResponsiveContainer width="100%" height={220}><ComposedChart data={P1.type_diversity}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis yAxisId="l" domain={[30,75]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><YAxis yAxisId="r" orientation="right" domain={[40,70]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}} tickFormatter={v=>`${v}%`}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/>
            <Bar yAxisId="l" dataKey="combos" fill="#22C55E44" name="Unique Combos" radius={[4,4,0,0]}/><Line yAxisId="r" type="monotone" dataKey="dual_pct" stroke="#EC4899" strokeWidth={2.5} dot={{r:4}} name="Dual-Type %"/>
          </ComposedChart></ResponsiveContainer></Card>
          <Card accent="#A78BFA" title="Defensive Type Trends" sub="Weaknesses vs resistances vs STAB coverage"><ResponsiveContainer width="100%" height={220}><LineChart data={P1.defense_trends}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis domain={[0,5]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/>
            <Line type="monotone" dataKey="avg_weak" stroke="#EF4444" strokeWidth={2} dot={{r:3}} name="Weaknesses"/><Line type="monotone" dataKey="avg_resist" stroke="#22C55E" strokeWidth={2} dot={{r:3}} name="Resistances"/><Line type="monotone" dataKey="avg_immune" stroke="#3B82F6" strokeWidth={2} dot={{r:3}} name="Immunities"/><Line type="monotone" dataKey="avg_stab_se" stroke="#F97316" strokeWidth={2} dot={{r:3}} name="STAB SE"/>
          </LineChart></ResponsiveContainer></Card>
        </div>
      </div>}

      {phase===1&&tab==="family"&&<div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
          <Card accent={accent} title="Family Structure by Gen" sub="Evolution line composition"><ResponsiveContainer width="100%" height={260}><BarChart data={P1.family_structure}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/>
            <Bar dataKey="three" name="3-Stage" fill={accent} stackId="a"/><Bar dataKey="two" name="2-Stage" fill="#3B82F6" stackId="a"/><Bar dataKey="single" name="Single" fill="#EF4444" stackId="a" radius={[4,4,0,0]}/>
          </BarChart></ResponsiveContainer></Card>
          <Card accent="#EC4899" title="Average Family Size" sub="Trend toward standalone designs"><ResponsiveContainer width="100%" height={260}><ComposedChart data={P1.family_structure}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis yAxisId="a" domain={[1.4,2.6]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><YAxis yAxisId="t" orientation="right" tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/>
            <Bar yAxisId="t" dataKey="total_lines" fill="#3B82F622" name="Total Lines" radius={[4,4,0,0]}/><Line yAxisId="a" type="monotone" dataKey="avg" stroke="#EC4899" strokeWidth={3} dot={{r:4,fill:"#EC4899"}} name="Avg Stages"/>
          </ComposedChart></ResponsiveContainer></Card>
        </div>
        <Card accent="#8B5CF6" title="Role Distribution Heatmap" sub="Percentage of each battle role across generations">
          <div style={{display:"flex",gap:3,flexWrap:"wrap",marginBottom:10}}><Pill active={p1roleGen===0} onClick={()=>setP1roleGen(0)} color="#8B5CF6">All Gens</Pill>{[1,2,3,4,5,6,7,8,9].map(g=><Pill key={g} active={p1roleGen===g} onClick={()=>setP1roleGen(g)} color={GC9[g-1]}>Gen {g}</Pill>)}</div>
          <div style={{overflowX:"auto"}}><table style={{width:"100%",fontSize:8,borderCollapse:"collapse"}}><thead><tr><th style={{padding:"3px 5px",textAlign:"left",opacity:0.4}}>Role</th>{(p1roleGen>0?[p1roleGen]:[1,2,3,4,5,6,7,8,9]).map(g=><th key={g} style={{padding:"3px 5px",opacity:0.4,textAlign:"center"}}>G{g}</th>)}</tr></thead>
            <tbody>{ROLES.filter(r=>r!=="Unevolved").map(role=>{const vals=(p1roleGen>0?[p1roleGen]:[1,2,3,4,5,6,7,8,9]).map(g=>P1.role_dist.find(d=>d.gen===g&&d.role===role)?.pct||0);const mx=Math.max(...vals,1);return <tr key={role}><td style={{padding:"3px 5px",fontWeight:600,fontSize:9}}>{role}</td>{vals.map((v,i)=>{const gen=(p1roleGen>0?[p1roleGen]:[1,2,3,4,5,6,7,8,9])[i];return <td key={gen} style={{padding:"3px 5px",textAlign:"center",background:`rgba(139,92,246,${(v/mx)*0.5})`,color:v>mx*0.5?"#fff":"rgba(255,255,255,0.3)",fontFamily:"'JetBrains Mono',monospace"}}>{v>0?`${v.toFixed(1)}%`:"-"}</td>})}</tr>})}</tbody></table></div>
        </Card>
      </div>}

      {phase===1&&tab==="meta"&&<div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
          <Card accent="#EF4444" title="Catch Rate Trend" sub="Average and median catch rate by generation"><ResponsiveContainer width="100%" height={220}><ComposedChart data={P1.growth_catch}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis domain={[40,120]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/>
            <Area type="monotone" dataKey="avg_cr" fill="#EF444418" stroke="none"/><Line type="monotone" dataKey="avg_cr" stroke="#EF4444" strokeWidth={3} dot={{r:4,fill:"#EF4444"}} name="Average CR"/><Line type="monotone" dataKey="med_cr" stroke="#F97316" strokeWidth={2} strokeDasharray="5 3" dot={{r:3}} name="Median CR"/>
          </ComposedChart></ResponsiveContainer></Card>
          <Card accent="#EAB308" title="Growth Rate Mix" sub="% share of each growth rate per gen"><ResponsiveContainer width="100%" height={220}><BarChart data={P1.growth_catch}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}} tickFormatter={v=>`${v}%`}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/>
            <Bar dataKey="Fast" fill="#22C55E" stackId="a"/><Bar dataKey="Medium_Fast" fill="#EAB308" stackId="a"/><Bar dataKey="Medium_Slow" fill="#F97316" stackId="a"/><Bar dataKey="Slow" fill="#EF4444" stackId="a"/><Bar dataKey="Erratic" fill="#8B5CF6" stackId="a"/><Bar dataKey="Fluctuating" fill="#3B82F6" stackId="a" radius={[4,4,0,0]}/>
          </BarChart></ResponsiveContainer></Card>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <Card accent="#4ECDC4" title="Physical Dimensions" sub="Average height & weight evolution across gens"><ResponsiveContainer width="100%" height={220}><ComposedChart data={P1.physical}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis yAxisId="h" domain={[0.9,1.6]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}} tickFormatter={v=>`${v}m`}/><YAxis yAxisId="w" orientation="right" domain={[30,120]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}} tickFormatter={v=>`${v}kg`}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/>
            <Area yAxisId="w" type="monotone" dataKey="avg_wt" fill="#4ECDC422" stroke="none"/><Line yAxisId="w" type="monotone" dataKey="avg_wt" stroke="#4ECDC4" strokeWidth={2.5} dot={{r:3}} name="Avg Weight (kg)"/><Line yAxisId="h" type="monotone" dataKey="avg_ht" stroke="#F5C542" strokeWidth={2.5} dot={{r:4}} name="Avg Height (m)"/>
          </ComposedChart></ResponsiveContainer></Card>
          <Card accent="#3B82F6" title="Defensive Score Evolution" sub="Net defensive advantage & STAB super-effectiveness"><ResponsiveContainer width="100%" height={220}><ComposedChart data={P1.defense_trends}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis yAxisId="d" domain={[-0.2,1.1]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><YAxis yAxisId="s" orientation="right" domain={[3.3,4.5]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/>
            <Bar yAxisId="d" dataKey="def_score" fill="#3B82F633" name="Def Score" radius={[4,4,0,0]}/><Line yAxisId="s" type="monotone" dataKey="avg_stab_se" stroke="#F97316" strokeWidth={2.5} dot={{r:3}} name="STAB SE Coverage"/>
          </ComposedChart></ResponsiveContainer></Card>
        </div>
      </div>}

      {/* ════════════════════════════════════════════════════ */}
      {/* PHASE 2: META ANALYSIS                                */}
      {/* ════════════════════════════════════════════════════ */}

      {phase===2&&tab==="overview"&&<div>
        <div className="g-2col" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
          <Card accent={accent} title="Team-Building Score" sub="Type (25) + Roles (25) + Power (25) + Depth (25)"><ResponsiveContainer width="100%" height={360}><BarChart data={P2.team_scores.sort((a,b)=>b.score-a.score)} layout="vertical"><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis type="number" domain={[70,105]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><YAxis dataKey="game" type="category" width={45} tick={{fontSize:9,fill:"rgba(255,255,255,0.4)"}}/><Tooltip {...TT}/>
            <Bar dataKey="score" radius={[0,6,6,0]}>{P2.team_scores.sort((a,b)=>b.score-a.score).map((d,i)=><Cell key={i} fill={d.score>=100?accent:d.score>=90?"#22C55E":d.score>=85?"#EAB308":"#F97316"}/>)}</Bar>
          </BarChart></ResponsiveContainer></Card>
          <Card accent="#3B82F6" title="Score Breakdown" sub="How each game earns its team-building points"><ResponsiveContainer width="100%" height={360}><BarChart data={P2.team_scores.sort((a,b)=>b.score-a.score)} layout="vertical"><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis type="number" domain={[0,105]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><YAxis dataKey="game" type="category" width={45} tick={{fontSize:9,fill:"rgba(255,255,255,0.4)"}}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:8}}/>
            <Bar dataKey="type_score" name="Types" fill="#22C55E" stackId="s"/><Bar dataKey="role_score" name="Roles" fill="#3B82F6" stackId="s"/><Bar dataKey="power_score" name="Power" fill="#F97316" stackId="s"/><Bar dataKey="depth_score" name="Depth" fill="#EC4899" stackId="s" radius={[0,4,4,0]}/>
          </BarChart></ResponsiveContainer></Card>
        </div>
        <Card accent="#8B5CF6" title="Defensive & Offensive Quality" sub="Average defensive advantage and STAB super-effectiveness per game">
          <ResponsiveContainer width="100%" height={200}><ComposedChart data={P2.team_scores}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="game" tick={{fontSize:8,fill:"rgba(255,255,255,0.3)"}}/><YAxis yAxisId="d" domain={[0,1]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><YAxis yAxisId="s" orientation="right" domain={[3.4,4.2]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/>
            <Bar yAxisId="d" dataKey="avg_def" fill="#8B5CF633" name="Def Advantage" radius={[4,4,0,0]}/><Line yAxisId="s" type="monotone" dataKey="avg_stab" stroke="#F97316" strokeWidth={2} dot={{r:3}} name="Avg STAB SE"/>
          </ComposedChart></ResponsiveContainer>
        </Card>
      </div>}

      {phase===2&&tab==="compare"&&<div>
        <div className="pill-row" style={{display:"flex",gap:3,flexWrap:"wrap",marginBottom:14}}>{GAMES.map(g=><Pill key={g} active={selGame===g} onClick={()=>setSelGame(g)} color={accent}>{g}</Pill>)}</div>
        <div className="g-5col" style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:8,marginBottom:12}}>
          {[[g2.n,"Pokémon",accent],[g2.avg_bst.toFixed(0),"Avg BST","#F5C542"],[g2.types_available===18?"18/18":`${g2.types_available}/18`,"Types",g2.types_available===18?"#22C55E":"#EF4444"],[gScore?.score.toFixed(1),"Score",gScore?.score>=95?accent:"#F97316"],[`${g2.sweepers+g2.attackers+g2.walls+g2.tanks}`,"Viable Roles","#8B5CF6"]].map(([v,l,c])=>(
            <Card key={l}><div style={{textAlign:"center"}}><div style={{fontSize:22,fontWeight:900,color:c,fontFamily:"'JetBrains Mono',monospace"}}>{v}</div><div style={{fontSize:8,opacity:0.4}}>{l}</div></div></Card>
          ))}
        </div>
        {g2.missing_types&&g2.missing_types.length>0&&<div style={{padding:"8px 12px",borderRadius:8,background:"rgba(239,68,68,0.08)",border:"1px solid rgba(239,68,68,0.2)",marginBottom:12,fontSize:10}}><span style={{fontWeight:700,color:"#EF4444"}}>Missing types:</span> {g2.missing_types.join(", ")}{g2.weak_types&&g2.weak_types.length>0&&<> · <span style={{fontWeight:700,color:"#F97316"}}>Weak:</span> {g2.weak_types.join(", ")}</>}</div>}
        <div className="g-3col" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,marginBottom:12}}>
          <Card accent={accent} title="Type Radar"><ResponsiveContainer width="100%" height={220}><RadarChart data={TYPES.map(t=>({type:t,count:gTypes.find(x=>x.type===t)?.count||0}))}><PolarGrid stroke="rgba(255,255,255,0.06)"/><PolarAngleAxis dataKey="type" tick={{fontSize:7,fill:"rgba(255,255,255,0.4)"}}/><PolarRadiusAxis tick={false} axisLine={false}/><Radar dataKey="count" stroke={accent} fill={accent} fillOpacity={0.2} strokeWidth={2}/></RadarChart></ResponsiveContainer></Card>
          <Card accent="#3B82F6" title="Speed Tiers">{gSpeed&&<ResponsiveContainer width="100%" height={220}><BarChart data={[{t:"120+",c:gSpeed.ultra,l:"Ultra"},{t:"95-119",c:gSpeed.fast,l:"Fast"},{t:"70-94",c:gSpeed.mid,l:"Mid"},{t:"45-69",c:gSpeed.slow,l:"Slow"},{t:"<45",c:gSpeed.trick_room,l:"TR"}]}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="t" tick={{fontSize:8,fill:"rgba(255,255,255,0.3)"}}/><YAxis tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/><Bar dataKey="c" name="Count" radius={[4,4,0,0]}>{["#EF4444","#F97316","#EAB308","#3B82F6","#8B5CF6"].map((c,i)=><Cell key={i} fill={c}/>)}</Bar></BarChart></ResponsiveContainer>}</Card>
          <Card accent="#22C55E" title="Role Balance"><ResponsiveContainer width="100%" height={220}><BarChart data={[{role:"Sweepers",n:g2.sweepers},{role:"Attackers",n:g2.attackers},{role:"Walls",n:g2.walls},{role:"Tanks",n:g2.tanks}]}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="role" tick={{fontSize:9,fill:"rgba(255,255,255,0.4)"}}/><YAxis tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/>
            <Bar dataKey="n" name="Count" radius={[4,4,0,0]}>{["#EC4899","#F97316","#3B82F6","#22C55E"].map((c,i)=><Cell key={i} fill={c}/>)}</Bar>
          </BarChart></ResponsiveContainer></Card>
        </div>
        <div className="g-2col" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          {p2gameDetail&&p2gameDetail.gens.length>0&&<Card accent="#F5C542" title="Generation Composition" sub={`${g2.label} — which gens are represented`}><ResponsiveContainer width="100%" height={200}><BarChart data={p2gameDetail.gens}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:9,fill:"rgba(255,255,255,0.4)"}}/><YAxis tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/>
            <Bar dataKey="count" radius={[4,4,0,0]}>{p2gameDetail.gens.map((d,i)=><Cell key={i} fill={GC9[i%9]}/>)}</Bar>
          </BarChart></ResponsiveContainer></Card>}
          {p2growthProf&&<Card accent="#EAB308" title="Growth & Catch Profile" sub={`Easy catch: ${p2growthProf.easy_pct}% · Hard catch: ${p2growthProf.hard_pct}%`}><div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:10}}>
            <div style={{textAlign:"center",padding:8,borderRadius:8,background:"rgba(255,255,255,0.02)"}}><div style={{fontSize:18,fontWeight:800,fontFamily:"'JetBrains Mono',monospace",color:"#EAB308"}}>{p2growthProf.avg_cr}</div><div style={{fontSize:8,opacity:0.4}}>Avg Catch Rate</div></div>
            <div style={{textAlign:"center",padding:8,borderRadius:8,background:"rgba(255,255,255,0.02)"}}><div style={{fontSize:18,fontWeight:800,fontFamily:"'JetBrains Mono',monospace",color:"#22C55E"}}>{p2growthProf.easy_pct}%</div><div style={{fontSize:8,opacity:0.4}}>Easy (CR≥150)</div></div>
            <div style={{textAlign:"center",padding:8,borderRadius:8,background:"rgba(255,255,255,0.02)"}}><div style={{fontSize:18,fontWeight:800,fontFamily:"'JetBrains Mono',monospace",color:"#EF4444"}}>{p2growthProf.hard_pct}%</div><div style={{fontSize:8,opacity:0.4}}>Hard (CR≤45)</div></div>
          </div>
          <ResponsiveContainer width="100%" height={140}><PieChart><Pie data={[{name:"Med Fast",value:p2growthProf.Medium_Fast||0},{name:"Med Slow",value:p2growthProf.Medium_Slow||0},{name:"Slow",value:p2growthProf.Slow||0},{name:"Fast",value:p2growthProf.Fast||0},{name:"Erratic",value:p2growthProf.Erratic||0},{name:"Fluct",value:p2growthProf.Fluctuating||0}].filter(d=>d.value>0)} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={55} innerRadius={25}>{["#EAB308","#F97316","#EF4444","#22C55E","#8B5CF6","#3B82F6"].map((c,i)=><Cell key={i} fill={c}/>)}</Pie><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:8}}/></PieChart></ResponsiveContainer>
          </Card>}
        </div>
        <div className="g-4col" style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginTop:12}}>
          {[["Starters",g2.starters,"#22C55E"],["Legends",g2.legends,"#F5C542"],["Mythicals",g2.mythicals,"#EC4899"],["Max BST",g2.max_bst,"#8B5CF6"]].map(([l,v,c])=>(
            <div key={l} style={{textAlign:"center",padding:10,borderRadius:8,background:"rgba(255,255,255,0.02)",border:"1px solid rgba(255,255,255,0.04)"}}><div style={{fontSize:20,fontWeight:900,color:c,fontFamily:"'JetBrains Mono',monospace"}}>{v}</div><div style={{fontSize:8,opacity:0.4}}>{l}</div></div>
          ))}
        </div>
      </div>}

      {phase===2&&tab==="types"&&<div>
        <Card accent={accent} title="Type Coverage — All 17 Games" sub="Count per type · × = missing type"><div style={{overflowX:"auto"}}><table style={{width:"100%",fontSize:8,borderCollapse:"collapse"}}><thead><tr><th style={{padding:"3px 4px",textAlign:"left",opacity:0.4,position:"sticky",left:0,background:"#0A0A12",zIndex:1}}>Type</th>{GAMES.map(g=><th key={g} style={{padding:"3px 3px",opacity:0.4,textAlign:"center",writingMode:"vertical-rl",height:40,fontSize:7}}>{g}</th>)}</tr></thead>
          <tbody>{TYPES.map(type=>{const mx=Math.max(...GAMES.map(g=>{const r=P2.type_gaps.find(d=>d.game===g&&d.type===type);return r?r.count:0}));return <tr key={type}><td style={{padding:"2px 4px",fontWeight:600,color:TC[type],position:"sticky",left:0,background:"#0A0A12",zIndex:1,fontSize:9}}>{type}</td>{GAMES.map(g=>{const r=P2.type_gaps.find(d=>d.game===g&&d.type===type);const c=r?r.count:0;const i=mx>0?c/mx:0;return <td key={g} style={{padding:"2px 3px",textAlign:"center",background:c===0?"rgba(239,68,68,0.2)":`rgba(78,205,196,${i*0.4})`,color:c===0?"#EF4444":i>0.5?"#fff":"rgba(255,255,255,0.25)",fontFamily:"'JetBrains Mono',monospace"}}>{c||"×"}</td>})}</tr>})}</tbody></table></div></Card>
        <Card accent="#22C55E" title="Type Balance Score" sub="Higher = more evenly distributed types" style={{marginTop:12}}>
          <ResponsiveContainer width="100%" height={200}><BarChart data={P2.games.map(g=>({game:g.game,balance:g.type_balance}))}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="game" tick={{fontSize:8,fill:"rgba(255,255,255,0.3)"}}/><YAxis tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/>
            <Bar dataKey="balance" name="Type Balance" radius={[4,4,0,0]}>{P2.games.map((d,i)=><Cell key={i} fill={d.type_balance>=15?"#22C55E":d.type_balance>=10?"#EAB308":"#EF4444"}/>)}</Bar>
          </BarChart></ResponsiveContainer>
        </Card>
      </div>}

      {phase===2&&tab==="speed"&&<div>
        <Card accent={accent} title="Speed Tiers — All Games" sub="Stacked by tier: 120+ / 95-119 / 70-94 / 45-69 / <45"><ResponsiveContainer width="100%" height={300}><BarChart data={P2.speed_tiers}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="game" tick={{fontSize:8,fill:"rgba(255,255,255,0.3)"}}/><YAxis tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/>
          <Bar dataKey="ultra" name="120+" fill="#EF4444" stackId="a"/><Bar dataKey="fast" name="95-119" fill="#F97316" stackId="a"/><Bar dataKey="mid" name="70-94" fill="#EAB308" stackId="a"/><Bar dataKey="slow" name="45-69" fill="#3B82F6" stackId="a"/><Bar dataKey="trick_room" name="<45" fill="#8B5CF6" stackId="a" radius={[4,4,0,0]}/>
        </BarChart></ResponsiveContainer></Card>
        <div className="g-2col" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginTop:12}}>
          <Card accent="#EC4899" title="Average Speed" sub="Mean and max speed across games"><ResponsiveContainer width="100%" height={220}><ComposedChart data={P2.speed_tiers}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="game" tick={{fontSize:8,fill:"rgba(255,255,255,0.3)"}}/><YAxis domain={[55,210]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/>
            <Line type="monotone" dataKey="avg" stroke="#EC4899" strokeWidth={2.5} dot={{r:3}} name="Avg Speed"/><Line type="monotone" dataKey="max" stroke="#F5C542" strokeWidth={2} strokeDasharray="5 3" dot={{r:3}} name="Max Speed"/>
          </ComposedChart></ResponsiveContainer></Card>
          <Card accent="#EAB308" title="Growth Profiles" sub="Catch difficulty progression across games"><ResponsiveContainer width="100%" height={220}><ComposedChart data={P2.growth_profiles}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="game" tick={{fontSize:8,fill:"rgba(255,255,255,0.3)"}}/><YAxis domain={[0,60]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}} tickFormatter={v=>`${v}%`}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/>
            <Area type="monotone" dataKey="hard_pct" fill="#EF444422" stroke="#EF4444" strokeWidth={2} name="Hard Catch %"/><Area type="monotone" dataKey="easy_pct" fill="#22C55E22" stroke="#22C55E" strokeWidth={2} name="Easy Catch %"/>
          </ComposedChart></ResponsiveContainer></Card>
        </div>
      </div>}

      {/* ════════════════════════════════════════════════════ */}
      {/* PHASE 3: FORECAST                                     */}
      {/* ════════════════════════════════════════════════════ */}

      {phase===3&&tab==="overview"&&<div>
        <div className="g-5col" style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:10,marginBottom:14}}>
          {[[lk,"Near Locks","#22C55E","Highest confidence"],[ll,"Likely","#3B82F6","Strong indicators"],[P3.all_scores.filter(s=>s.risk==="Uncertain").length,"Uncertain","#F97316","Could go either way"],[P3.all_scores.filter(s=>s.risk==="At Risk"||s.risk==="Unlikely").length,"At Risk","#EF4444","Likely excluded"],[`~${lk+ll}`,"Est. Roster",accent,"Predicted total"]].map(([v,l,c,s])=>(
            <Card key={l}><div style={{textAlign:"center"}}><div style={{fontSize:24,fontWeight:900,color:c,fontFamily:"'JetBrains Mono',monospace"}}>{v}</div><div style={{fontSize:8,opacity:0.4}}>{l}</div><div style={{fontSize:7,opacity:0.2}}>{s}</div></div></Card>
          ))}
        </div>
        <div className="g-3col" style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,marginBottom:12}}>
          <Card accent={accent} title="Risk Distribution"><ResponsiveContainer width="100%" height={220}><PieChart><Pie data={P3.risk_dist} dataKey="count" nameKey="risk" cx="50%" cy="50%" outerRadius={80} innerRadius={35} paddingAngle={2}>{P3.risk_dist.map((d,i)=><Cell key={i} fill={RC[d.risk]}/>)}</Pie><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:9}}/></PieChart></ResponsiveContainer></Card>
          <Card accent="#8B5CF6" title="Score Distribution" sub="Histogram of prediction scores"><ResponsiveContainer width="100%" height={220}><BarChart data={P3.score_distribution}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="bucket" tick={{fontSize:9,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`${v}-${v+4}`}/><YAxis tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/>
            <Bar dataKey="count" radius={[4,4,0,0]}>{P3.score_distribution.map((d,i)=><Cell key={i} fill={d.bucket>=65?"#22C55E":d.bucket>=50?"#3B82F6":d.bucket>=35?"#F97316":"#EF4444"}/>)}</Bar>
          </BarChart></ResponsiveContainer></Card>
          <Card accent="#F97316" title="Type Coverage" sub="Predicted roster representation"><ResponsiveContainer width="100%" height={220}><BarChart data={P3.type_coverage.sort((a,b)=>b.count-a.count)} layout="vertical"><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis type="number" tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><YAxis dataKey="type" type="category" width={50} tick={{fontSize:8,fill:"rgba(255,255,255,0.4)"}}/><Tooltip {...TT}/>
            <Bar dataKey="count" radius={[0,4,4,0]}>{P3.type_coverage.sort((a,b)=>b.count-a.count).map((d,i)=><Cell key={i} fill={TC[d.type]||"#555"}/>)}</Bar>
          </BarChart></ResponsiveContainer></Card>
        </div>
        <div className="g-2col" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <Card accent="#3B82F6" title="By Generation" sub="Lock + Likely + Uncertain + At Risk per gen"><ResponsiveContainer width="100%" height={220}><BarChart data={P3.gen_breakdown}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:8}}/>
            <Bar dataKey="lock" name="Lock" fill="#22C55E" stackId="a"/><Bar dataKey="likely" name="Likely" fill="#3B82F6" stackId="a"/><Bar dataKey="uncertain" name="Uncertain" fill="#F97316" stackId="a"/><Bar dataKey="at_risk" name="Risk" fill="#EF4444" stackId="a" radius={[4,4,0,0]}/>
          </BarChart></ResponsiveContainer></Card>
          <Card accent="#F5C542" title="Average Score by Gen" sub="Higher score = safer from cuts"><ResponsiveContainer width="100%" height={220}><ComposedChart data={P3.gen_breakdown}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis domain={[35,60]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/>
            <Bar dataKey="avg_score" fill="#F5C54233" name="Avg Score" radius={[4,4,0,0]}/><Line type="monotone" dataKey="avg_score" stroke="#F5C542" strokeWidth={2.5} dot={{r:4,fill:"#F5C542"}} name="Avg Score"/>
          </ComposedChart></ResponsiveContainer></Card>
        </div>
      </div>}

      {phase===3&&tab==="roster"&&<div>
        <div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:12,alignItems:"center"}}>
          <Inp value={p3search} onChange={handleP3Search} placeholder="Search..." width={140}/>
          <Sel value={p3gen} onChange={v=>setP3gen(+v)}><option value={0}>All Gens</option>{[1,2,3,4,5,6,7,8,9].map(g=><option key={g} value={g}>Gen {g}</option>)}</Sel>
          <Sel value={p3risk} onChange={setP3risk}><option value="">All Risk</option>{Object.keys(RC).map(r=><option key={r} value={r}>{r}</option>)}</Sel>
          <Sel value={p3sort} onChange={setP3sort}><option value="total">Score</option><option value="recurrence">Recurrence</option><option value="momentum">Momentum</option><option value="type_need">Type Need</option><option value="design">Design</option><option value="bst">BST</option><option value="name">Name</option></Sel>
          <span style={{fontSize:9,opacity:0.3}}>{p3f.length} results</span>
        </div>
        <Card><div style={{maxHeight:480,overflow:"auto"}}><table style={{width:"100%",fontSize:9,borderCollapse:"collapse"}}><thead><tr>{["#","Name","Type","Gen","BST","Score","Recur","Mom","Pop","T.Need","Design","Fresh","Risk","Gms"].map(h=><th key={h} style={{padding:"5px 3px",textAlign:"left",opacity:0.4,fontSize:8,background:"#0e0e18",position:"sticky",top:0,zIndex:1}}>{h}</th>)}</tr></thead>
          <tbody>{p3f.slice(0,100).map(s=>(
            <tr key={s.nat} style={{borderBottom:"1px solid rgba(255,255,255,0.02)"}}>
              <td style={{padding:"4px 3px",opacity:0.3,fontFamily:"'JetBrains Mono',monospace",fontSize:8}}>{s.nat}</td>
              <td style={{padding:"4px 3px",fontWeight:600}}>{s.name}</td>
              <td style={{padding:"4px 2px"}}><TB type={s.t1}/>{s.t2&&<TB type={s.t2}/>}</td>
              <td style={{padding:"4px 3px",opacity:0.4}}>{s.gen}</td>
              <td style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",color:accent}}>{s.bst}</td>
              <td style={{padding:"4px 3px",fontWeight:700,fontFamily:"'JetBrains Mono',monospace",color:"#F5C542"}}>{s.total}</td>
              <td style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",opacity:0.5}}>{s.recurrence}</td>
              <td style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",opacity:0.5}}>{s.momentum}</td>
              <td style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",opacity:0.5}}>{s.popularity}</td>
              <td style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",color:"#4ECDC4"}}>{s.type_need}</td>
              <td style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",color:"#EC4899"}}>{s.design}</td>
              <td style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",opacity:0.4}}>{s.gen_fresh}</td>
              <td style={{padding:"4px 3px"}}><RB risk={s.risk}/></td>
              <td style={{padding:"4px 3px",fontFamily:"'JetBrains Mono',monospace",opacity:0.4}}>{s.gc}</td>
            </tr>))}</tbody></table></div></Card>
      </div>}

      {phase===3&&tab==="risk"&&<div>
        <div className="g-3col" style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:14}}>
          {[["Gen 7","Most at-risk gen — Ultra Beasts have 28.6% recurrence","#EF4444"],["570","Modal BST of at-risk — powerful but niche designs","#F97316"],["2/17","Avg game count — appeared in very few games","#8B5CF6"]].map(([v,s,c])=>(
            <Card key={v}><div style={{display:"flex",alignItems:"center",gap:10}}><div style={{fontSize:22,fontWeight:900,color:c,fontFamily:"'JetBrains Mono',monospace"}}>{v}</div><div style={{fontSize:9,opacity:0.4,lineHeight:1.4}}>{s}</div></div></Card>
          ))}
        </div>
        <Card accent="#EF4444" title="Most Likely to Be Cut" sub="Lowest prediction scores — dominated by Gen 7 Ultra Beasts"><div style={{maxHeight:420,overflow:"auto"}}><table style={{width:"100%",fontSize:9,borderCollapse:"collapse"}}><thead><tr>{["#","Name","Gen","Type","BST","Score","Risk","Games","Rec Rate"].map(h=><th key={h} style={{padding:"5px 4px",textAlign:"left",opacity:0.4,fontSize:8,background:"#0e0e18",position:"sticky",top:0}}>{h}</th>)}</tr></thead>
          <tbody>{P3.at_risk.map(s=>(
            <tr key={s.nat} style={{borderBottom:"1px solid rgba(255,255,255,0.02)",background:"rgba(239,68,68,0.03)"}}>
              <td style={{padding:"4px 4px",opacity:0.3,fontFamily:"'JetBrains Mono',monospace"}}>{s.nat}</td>
              <td style={{padding:"4px 4px",fontWeight:600}}>{s.name}</td><td style={{padding:"4px 4px",opacity:0.4}}>{s.gen}</td>
              <td style={{padding:"4px 3px"}}><TB type={s.t1}/>{s.t2&&<TB type={s.t2}/>}</td>
              <td style={{padding:"4px 4px",fontFamily:"'JetBrains Mono',monospace"}}>{s.bst}</td>
              <td style={{padding:"4px 4px",fontWeight:700,fontFamily:"'JetBrains Mono',monospace",color:"#EF4444"}}>{s.total}</td>
              <td style={{padding:"4px 4px"}}><RB risk={s.risk}/></td>
              <td style={{padding:"4px 4px",fontFamily:"'JetBrains Mono',monospace",opacity:0.4}}>{s.gc}/17</td>
              <td style={{padding:"4px 4px",fontFamily:"'JetBrains Mono',monospace",color:s.rec_rate<30?"#EF4444":"#F97316"}}>{s.rec_rate}%</td>
            </tr>))}</tbody></table></div></Card>
      </div>}

      {phase===3&&tab==="gen"&&<div>
        <Card accent={accent} title="Inclusion Rate by Generation" sub="Lock + Likely as % of total">
          <div className="g-9col" style={{display:"grid",gridTemplateColumns:"repeat(9,1fr)",gap:8,marginBottom:16}}>{P3.gen_breakdown.map(g=>{const i=g.lock+g.likely;const p=Math.round(i/g.total*100);return <div key={g.gen} style={{textAlign:"center",padding:12,borderRadius:10,background:"rgba(255,255,255,0.02)",border:`1px solid ${p>=80?"rgba(34,197,94,0.2)":p>=60?"rgba(59,130,246,0.2)":"rgba(234,179,8,0.2)"}`}}>
            <div style={{fontSize:10,opacity:0.4,marginBottom:4}}>Gen {g.gen}</div>
            <div style={{fontSize:28,fontWeight:900,fontFamily:"'JetBrains Mono',monospace",color:p>=80?"#22C55E":p>=60?"#3B82F6":"#EAB308"}}>{p}%</div>
            <div style={{fontSize:9,opacity:0.3,marginTop:2}}>{i}/{g.total}</div>
            <div style={{fontSize:8,opacity:0.2}}>Lock: {g.lock} · Likely: {g.likely}</div>
          </div>})}</div>
        </Card>
        <div className="g-2col" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginTop:12}}>
          <Card accent="#F5C542" title="Average Prediction Score" sub="Mean score by generation — higher is safer"><ResponsiveContainer width="100%" height={220}><ComposedChart data={P3.gen_breakdown}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis domain={[35,60]} tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/>
            <Bar dataKey="avg_score" fill="#F5C54233" name="Avg Score" radius={[4,4,0,0]}/><Line type="monotone" dataKey="avg_score" stroke="#F5C542" strokeWidth={2.5} dot={{r:4,fill:"#F5C542"}} name="Avg Score"/>
          </ComposedChart></ResponsiveContainer></Card>
          <Card accent="#EC4899" title="Risk Breakdown by Gen" sub="Proportion in each risk category"><ResponsiveContainer width="100%" height={220}><BarChart data={P3.gen_breakdown}><CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/><XAxis dataKey="gen" tick={{fontSize:10,fill:"rgba(255,255,255,0.4)"}} tickFormatter={v=>`G${v}`}/><YAxis tick={{fontSize:9,fill:"rgba(255,255,255,0.3)"}}/><Tooltip {...TT}/><Legend wrapperStyle={{fontSize:8}}/>
            <Bar dataKey="lock" name="Lock" fill="#22C55E" stackId="a"/><Bar dataKey="likely" name="Likely" fill="#3B82F6" stackId="a"/><Bar dataKey="uncertain" name="Uncertain" fill="#F97316" stackId="a"/><Bar dataKey="at_risk" name="At Risk" fill="#EF4444" stackId="a" radius={[4,4,0,0]}/>
          </BarChart></ResponsiveContainer></Card>
        </div>
      </div>}
      {/* ════════════════════════════════════════════════════ */}
      {/* PHASE 5: TEAM BUILDER                                */}
      {/* ════════════════════════════════════════════════════ */}

      {phase===5&&<div style={{margin:"-16px -24px",height:"calc(100vh - 85px)"}}><TeamAnalyzer/></div>}
             </div>

      <FavoritesBadge
        favs={favs}
        allPokemon={EX}
        onViewFull={()=>{setPhase(4);setTab("favorites")}}
        onClickPokemon={(p)=>setDetailMon(p)}
      />
      <PokemonDetail pokemon={detailMon} onClose={()=>setDetailMon(null)} />
    </div>
  );
}

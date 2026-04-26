import { useState, useEffect, useRef } from "react";

const F = "'Barlow Condensed', sans-serif";

// ─── Team Meta ────────────────────────────────────────────────────────────────
const TM = {
  KC:{p:"#E31837",s:"#FFB81C"}, DAL:{p:"#003594",s:"#869397"}, SF:{p:"#AA0000",s:"#B3995D"},
  BUF:{p:"#00338D",s:"#C60C30"}, MIA:{p:"#008E97",s:"#FC4C02"}, MIN:{p:"#4F2683",s:"#FFC62F"},
  CIN:{p:"#FB4F14",s:"#FF8500"}, SEA:{p:"#002244",s:"#69BE28"}, PHI:{p:"#004C54",s:"#A5ACAF"},
  NYG:{p:"#0B2265",s:"#A71930"}, LV:{p:"#2C2C2C",s:"#A5ACAF"},  TB:{p:"#D50A0A",s:"#FF7900"},
  DEN:{p:"#FB4F14",s:"#002244"}, LAR:{p:"#003594",s:"#FFA300"}, IND:{p:"#002C5F",s:"#A2AAAD"},
  NE:{p:"#002244",s:"#C60C30"},  GB:{p:"#203731",s:"#FFB612"},  CHI:{p:"#0B162A",s:"#C83803"},
  PIT:{p:"#101820",s:"#FFB612"}, BAL:{p:"#241773",s:"#9E7C0C"}, CLE:{p:"#311D00",s:"#FF3C00"},
  HOU:{p:"#03202F",s:"#A71930"}, JAX:{p:"#006778",s:"#9F792C"}, TEN:{p:"#0C2340",s:"#4B92DB"},
  ARI:{p:"#97233F",s:"#FFB612"}, LAC:{p:"#0080C6",s:"#FFC20E"}, NO:{p:"#9F8958",s:"#101820"},
  CAR:{p:"#0085CA",s:"#101820"}, ATL:{p:"#A71930",s:"#000"},    WAS:{p:"#5A1414",s:"#FFB612"},
  DET:{p:"#0076B6",s:"#B0B7BC"},
};

// ─── PPR Scoring Engine ───────────────────────────────────────────────────────
function calcPPR(stats, pos) {
  let pts = 0;
  if (pos === "QB") {
    pts += Math.floor((stats.passYds||0) / 25);
    pts += (stats.passTDs||0) * 4;
    pts -= (stats.ints||0) * 1;
    pts += (stats.rushYds||0) >= 10 ? Math.floor((stats.rushYds||0) / 10) : 0;
    pts += (stats.rushTDs||0) * 6;
    pts -= (stats.fumbles||0) * 2;
  } else if (pos === "RB") {
    pts += Math.floor((stats.rushYds||0) / 10);
    pts += (stats.rushTDs||0) * 6;
    pts += (stats.rec||0) * 1;
    pts += Math.floor((stats.recYds||0) / 10);
    pts += (stats.recTDs||0) * 6;
    pts -= (stats.fumbles||0) * 2;
  } else if (pos === "WR" || pos === "TE") {
    pts += (stats.rec||0) * 1;
    pts += Math.floor((stats.recYds||0) / 10);
    pts += (stats.recTDs||0) * 6;
    pts -= (stats.fumbles||0) * 2;
  }
  return Math.max(0, pts);
}

function ptsBreakdown(stats, pos) {
  const lines = [];
  if (pos === "QB") {
    if (stats.passYds) lines.push(`${stats.passYds} pass yds = ${Math.floor(stats.passYds/25)} pts`);
    if (stats.passTDs) lines.push(`${stats.passTDs} pass TD = ${stats.passTDs*4} pts`);
    if (stats.ints)    lines.push(`${stats.ints} INT = -${stats.ints} pts`);
    if (stats.rushYds >= 10) lines.push(`${stats.rushYds} rush yds = ${Math.floor(stats.rushYds/10)} pts`);
    if (stats.rushTDs) lines.push(`${stats.rushTDs} rush TD = ${stats.rushTDs*6} pts`);
  } else if (pos === "RB") {
    if (stats.rushYds) lines.push(`${stats.rushYds} rush yds = ${Math.floor(stats.rushYds/10)} pts`);
    if (stats.rushTDs) lines.push(`${stats.rushTDs} rush TD = ${stats.rushTDs*6} pts`);
    if (stats.rec)     lines.push(`${stats.rec} rec = ${stats.rec} pts`);
    if (stats.recYds)  lines.push(`${stats.recYds} rec yds = ${Math.floor(stats.recYds/10)} pts`);
    if (stats.recTDs)  lines.push(`${stats.recTDs} rec TD = ${stats.recTDs*6} pts`);
  } else {
    if (stats.rec)     lines.push(`${stats.rec} rec = ${stats.rec} pts`);
    if (stats.recYds)  lines.push(`${stats.recYds} rec yds = ${Math.floor(stats.recYds/10)} pts`);
    if (stats.recTDs)  lines.push(`${stats.recTDs} rec TD = ${stats.recTDs*6} pts`);
  }
  if (stats.fumbles) lines.push(`${stats.fumbles} fumble = -${stats.fumbles*2} pts`);
  return lines;
}

// Generate realistic stats for a player
function genStats(pos, targetPts) {
  if (pos === "QB") {
    const passYds = Math.round(targetPts * 20 + (Math.random()-0.5)*40);
    const passTDs = targetPts >= 20 ? 2 : targetPts >= 12 ? 1 : 0;
    const ints = Math.random() < 0.15 ? 1 : 0;
    const rushYds = Math.random() < 0.4 ? Math.round(Math.random()*30+5) : 0;
    return { passYds, passTDs, ints, rushYds, rushTDs:0, fumbles:0 };
  } else if (pos === "RB") {
    const rushYds = Math.round(targetPts * 6 + (Math.random()-0.5)*15);
    const rushTDs = targetPts >= 16 ? 1 : 0;
    const rec = Math.round(Math.random()*4+1);
    const recYds = rec * Math.round(Math.random()*8+3);
    return { rushYds, rushTDs, rec, recYds, recTDs:0, fumbles:0 };
  } else {
    const rec = Math.round(targetPts * 0.35 + Math.random()*2);
    const recYds = Math.round(targetPts * 7 + (Math.random()-0.5)*20);
    const recTDs = targetPts >= 16 ? 1 : 0;
    return { rec, recYds, recTDs, fumbles:0 };
  }
}

// ─── Jersey SVG ───────────────────────────────────────────────────────────────
function Jersey({ team, size=44, number, isCap, isTC, injured, warn }) {
  const m = TM[team]||{p:"#4B5563",s:"#9CA3AF"};
  const uid = `j${team}${size}${number||0}`;
  const capColor = isTC ? "#FFD700" : "#E8473F";
  return (
    <div style={{position:"relative",width:size,height:size,flexShrink:0}}>
      <svg viewBox="0 0 44 44" width={size} height={size}>
        <defs><filter id={uid}><feDropShadow dx="0" dy="1" stdDeviation="1.5" floodColor="#000" floodOpacity="0.45"/></filter></defs>
        <g filter={`url(#${uid})`} opacity={injured?0.5:1}>
          <path d="M4 10 L0 18 L8 20 L10 14 Z" fill={m.s}/>
          <path d="M40 10 L44 18 L36 20 L34 14 Z" fill={m.s}/>
          <path d="M10 8 L8 20 L8 42 L36 42 L36 20 L34 8 L28 4 L26 10 L22 12 L18 10 L16 4 Z" fill={m.p}/>
          <path d="M16 4 L18 10 L22 12 L26 10 L28 4 C26 2 18 2 16 4 Z" fill={m.s}/>
          <path d="M8 22 L36 22 L36 26 L8 26 Z" fill={m.s} opacity="0.28"/>
        </g>
        {number && <text x="22" y="35" textAnchor="middle" fontSize="11" fontWeight="800" fontFamily={F} fill="white" opacity="0.92">{number}</text>}
      </svg>
      {(isCap||isTC) && (
        <div style={{position:"absolute",top:-5,right:-5,background:capColor,borderRadius:"50%",
          width:20,height:20,display:"flex",alignItems:"center",justifyContent:"center",
          fontSize:9,fontWeight:800,color:"#fff",border:"2px solid #0E0A1F",fontFamily:F,
          boxShadow:"0 2px 6px rgba(0,0,0,0.6)"}}>
          {isTC?"3x":"C"}
        </div>
      )}
      {injured && (
        <div style={{position:"absolute",bottom:-3,left:"50%",transform:"translateX(-50%)",
          background:"#F87171",borderRadius:4,padding:"2px 6px",fontSize:8,fontWeight:800,
          color:"#fff",fontFamily:F,whiteSpace:"nowrap",boxShadow:"0 1px 4px rgba(0,0,0,0.5)"}}>OUT</div>
      )}
      {warn && !injured && (
        <div style={{position:"absolute",bottom:-3,left:"50%",transform:"translateX(-50%)",
          background:"#FBBF24",borderRadius:4,padding:"2px 6px",fontSize:8,fontWeight:800,
          color:"#000",fontFamily:F,whiteSpace:"nowrap",boxShadow:"0 1px 4px rgba(0,0,0,0.5)"}}>?</div>
      )}
    </div>
  );
}

// ─── Roster — 3 QB + 5 WR + 5 RB + 2 TE = 15 total, 11 start, 4 bench ────────
const mkH = (pos, base) => [
  {wk:4,pts:Math.round(base*0.75),  stats:genStats(pos,Math.round(base*0.75))},
  {wk:5,pts:Math.round(base*1.15),  stats:genStats(pos,Math.round(base*1.15))},
  {wk:6,pts:Math.round(base*0.9),   stats:genStats(pos,Math.round(base*0.9))},
  {wk:7,pts:Math.round(base*1.2),   stats:genStats(pos,Math.round(base*1.2))},
  {wk:8,pts:base,                   stats:genStats(pos,base)},
];

// PRE_SEASON is now driven from App state (settings.preSeason)

// INIT_ROSTER is now defined in App component


// FREE_AGENTS now computed in App from masterPlayers


const NFL_FIXTURES=[
  {opp:"KC",home:false,diff:5},{opp:"DEN",home:true,diff:2},
  {opp:"LAR",home:true,diff:3},{opp:"SF",home:false,diff:5},{opp:"NYG",home:true,diff:1},
];

const NEWS_ITEMS=[
  {id:1,player:"Patrick Mahomes",team:"KC",pos:"QB",category:"Injury",title:"Mahomes full participant in practice",body:"Patrick Mahomes was a full participant in Thursday's practice and carries no injury designation heading into Week 9. Expected to start.",time:"2h ago",severity:"green"},
  {id:2,player:"CeeDee Lamb",    team:"DAL",pos:"WR",category:"Injury",title:"Lamb limited — questionable for WK9",body:"CeeDee Lamb was limited with a shoulder issue. Listed as questionable with a game-time decision expected.",time:"3h ago",severity:"yellow"},
  {id:3,player:"Davante Adams",  team:"LV", pos:"WR",category:"Injury",title:"Adams doubtful — hamstring concern",body:"Davante Adams did not practice Thursday. Listed as doubtful for Week 9. Unlikely to play.",time:"4h ago",severity:"red"},
  {id:4,player:"Christian McCaffrey",team:"SF",pos:"RB",category:"Preview",title:"McCaffrey expected 25+ carries",body:"The 49ers offensive coordinator confirmed McCaffrey will have a heavy workload in Week 9 targeting 25 or more carries.",time:"5h ago",severity:"green"},
  {id:5,player:"Travis Kelce",   team:"KC",pos:"TE",category:"Preview",title:"Kelce targeting breakout week",body:"In 4 of his last 5 games Kelce has topped 80 receiving yards. Chiefs favored by 7 with heavy passing volume expected.",time:"6h ago",severity:"green"},
  {id:6,player:"Austin Ekeler",  team:"NYG",pos:"RB",category:"Injury",title:"Ekeler — knee flagged in practice",body:"Austin Ekeler is officially questionable. Snap count limit possible.",time:"8h ago",severity:"yellow"},
  {id:7,player:"Saquon Barkley", team:"PHI",pos:"RB",category:"Preview",title:"Barkley — high target share expected",body:"Barkley has seen his target share surge after back-to-back 24+ point weeks. Favorable matchup vs CAR.",time:"10h ago",severity:"green"},
  {id:8,player:"Cooper Kupp",    team:"LAR",pos:"WR",category:"Injury",title:"Kupp doubtful — hamstring tightness",body:"Cooper Kupp has been ruled doubtful for Week 9. Managers should look for immediate replacements.",time:"12h ago",severity:"red"},
];

const CHIPS_CONFIG={
  wildcard:      {name:"Wildcard",      short:"WC", desc:"Unlimited free waivers this week. No points penalty.",color:"#818CF8"},
  freeHit:       {name:"Free Hit",      short:"FH", desc:"Pick a temporary squad for 1 week. Your squad reverts after.",color:"#34D399"},
  benchBoost:    {name:"Bench Boost",   short:"BB", desc:"Bench players score points this week.",color:"#FBBF24"},
  tripleCaptain: {name:"Triple Captain",short:"TC", desc:"Captain scores 3x points instead of 2x.",color:"#F97316"},
};

const SORT_OPTIONS=["Total Pts","GW Pts","Price","Selected %"];

const FIELD_BG = "data:image/jpeg;base64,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";

// Tournament bracket data
const TOURNAMENT_DATA = {
  round: "Round of 16",
  myMatch: {opponent:"KingdomFC", myPts:487, oppPts:461, status:"winning"},
  bracket: [
    {id:1,home:"Judah FC",away:"KingdomFC",  homePts:487,awayPts:461,status:"live",you:true},
    {id:2,home:"Ali Club",away:"NightOwls",  homePts:438,awayPts:412,status:"live",you:false},
    {id:3,home:"GridironGods",away:"EndZone",homePts:501,awayPts:489,status:"live",you:false},
    {id:4,home:"BronxBombers",away:"SandoFC",homePts:421,awayPts:399,status:"live",you:false},
    {id:5,home:"EmpireFC",away:"ChiefKing",  homePts:null,awayPts:null,status:"upcoming",you:false},
    {id:6,home:"RedZone",away:"Mahomies",    homePts:null,awayPts:null,status:"upcoming",you:false},
    {id:7,home:"Blitz Bros",away:"HarshUnited",homePts:null,awayPts:null,status:"upcoming",you:false},
    {id:8,home:"SlotBoyz",away:"PenaltyFlag",homePts:null,awayPts:null,status:"upcoming",you:false},
  ]
};

// ─── Shared UI ────────────────────────────────────────────────────────────────
function useWindowSize(){
  const [s,setS]=useState({w:window.innerWidth,h:window.innerHeight});
  useEffect(()=>{
    const h=()=>setS({w:window.innerWidth,h:window.innerHeight});
    window.addEventListener("resize",h);
    return()=>window.removeEventListener("resize",h);
  },[]);
  return s;
}

function Pill({color,children,small}){
  return <span style={{background:color+"22",color,border:`1px solid ${color}44`,
    borderRadius:4,padding:small?"1px 5px":"2px 8px",fontSize:small?9:11,
    fontWeight:700,letterSpacing:"0.05em",fontFamily:F,whiteSpace:"nowrap"}}>{children}</span>;
}

function TopBar({title,back,onBack,right}){
  return(
    <div style={{padding:"12px 16px",borderBottom:"1px solid rgba(255,255,255,0.07)",
      display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
      {back&&<button onClick={onBack} style={{background:"none",border:"none",color:"rgba(255,255,255,0.5)",
        cursor:"pointer",fontSize:20,padding:0,lineHeight:1}}>←</button>}
      <div style={{flex:1,textAlign:back?"center":"left"}}>
        {title
          ?<span style={{fontSize:12,fontWeight:800,letterSpacing:"0.12em",color:"rgba(255,255,255,0.7)",fontFamily:F,textTransform:"uppercase"}}>{title}</span>
          :<span style={{fontSize:21,fontWeight:800,letterSpacing:"0.07em",fontFamily:F}}>
            <span style={{color:"#fff"}}>FIRST </span><span style={{color:"#E8473F"}}>STRING</span>
          </span>}
      </div>
      {right||<div style={{width:back?28:0}}/>}
    </div>
  );
}

function AdBanner(){
  return(
    <div style={{height:50,background:"rgba(0,0,0,0.55)",borderTop:"1px solid rgba(255,255,255,0.05)",
      display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
      <div style={{width:"88%",maxWidth:320,height:32,background:"rgba(255,255,255,0.03)",
        border:"1px dashed rgba(255,255,255,0.1)",borderRadius:4,
        display:"flex",alignItems:"center",justifyContent:"center"}}>
        <span style={{fontSize:9,color:"rgba(255,255,255,0.18)",fontFamily:F,letterSpacing:"0.1em",textTransform:"uppercase"}}>Advertisement</span>
      </div>
    </div>
  );
}

function BottomNav({active,onChange}){
  const tabs=[
    {id:"home",   label:"Home"},
    {id:"league", label:"Leagues"},
    {id:"team",   label:"My Team"},
    {id:"profile",label:"Profile"},
  ];
  return(
    <div style={{flexShrink:0}}>
      <AdBanner/>
      <div style={{background:"rgba(9,5,22,0.98)",borderTop:"1px solid rgba(255,255,255,0.08)",display:"flex"}}>
        {tabs.map((t,i)=>(
          <button key={t.id} onClick={()=>onChange(t.id)} style={{flex:1,padding:"13px 2px 16px",
            background:"none",border:"none",cursor:"pointer",display:"flex",flexDirection:"column",
            alignItems:"center",gap:2,
            borderRight:i<tabs.length-1?"1px solid rgba(255,255,255,0.06)":"none"}}>
            <span style={{fontSize:10,fontWeight:700,letterSpacing:"0.05em",
              color:active===t.id?"#E8473F":"rgba(255,255,255,0.35)",fontFamily:F,textTransform:"uppercase"}}>{t.label}</span>
            {active===t.id&&<div style={{width:18,height:2,background:"#E8473F",borderRadius:1,marginTop:2}}/>}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Player Modal ─────────────────────────────────────────────────────────────
function PlayerModal({player,onClose,onWaiver,roster,setRoster,activeChip,onStartSub}){
  const m=TM[player.team]||{p:"#6366f1"};
  const isOwned=!!roster?.find(p=>p.id===player.id);
  const rosterP=roster?.find(p=>p.id===player.id);
  const currentRole=rosterP?(rosterP.bench?"bench":rosterP.isCap?"captain":"firststring"):null;
  const isTC=activeChip==="tripleCaptain";
  const history=player.history||[];
  const avgPts=history.length?Math.round(history.reduce((s,h)=>s+h.pts,0)/history.length):0;
  const highPts=history.length?Math.max(...history.map(h=>h.pts)):0;
  const maxPts=Math.max(...history.map(h=>h.pts),1);
  const dc=d=>d<=2?"#4ADE80":d<=3?"#FBBF24":"#F87171";

  function setRole(role){
    if(!setRoster)return;
    setRoster(prev=>prev.map(p=>{
      if(p.id===player.id){
        if(role==="firststring")return{...p,bench:false,isCap:false};
        if(role==="bench")      return{...p,bench:true,isCap:false};
        if(role==="captain")    return{...p,bench:false,isCap:true};
      }
      if(role==="captain"&&p.id!==player.id)return{...p,isCap:false};
      return p;
    }));
  }

  // FPL-style: clicking First String or Bench starts sub mode
  function handleSubAction(targetRole){
    if(!onStartSub) return;
    // captain is set directly, no sub flow needed
    if(targetRole==="captain"){setRole("captain");onClose();return;}
    // First String / Bench triggers sub selection on field
    onStartSub(player, targetRole);
    onClose();
  }

  return(
    <div style={{position:"fixed",inset:0,zIndex:300,display:"flex",alignItems:"flex-end",
      justifyContent:"center",background:"rgba(0,0,0,0.8)",backdropFilter:"blur(8px)"}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{width:"100%",maxWidth:520,maxHeight:"93vh",
        background:"linear-gradient(180deg,#1A0C38 0%,#0F0922 100%)",
        borderRadius:"20px 20px 0 0",border:"1px solid rgba(255,255,255,0.1)",borderBottom:"none",
        display:"flex",flexDirection:"column",overflow:"hidden"}}>
        <div style={{display:"flex",justifyContent:"center",paddingTop:8,flexShrink:0}}>
          <div style={{width:36,height:3,background:"rgba(255,255,255,0.2)",borderRadius:2}}/>
        </div>
        <div style={{height:3,background:`linear-gradient(90deg,${m.p},${m.p}00)`,flexShrink:0,marginTop:5}}/>
        <div style={{flex:1,overflowY:"auto",padding:"14px 16px 8px",position:"relative"}}>
          <button onClick={onClose} style={{position:"absolute",top:0,right:0,background:"rgba(255,255,255,0.07)",
            border:"none",borderRadius:"50%",width:28,height:28,color:"rgba(255,255,255,0.55)",
            cursor:"pointer",fontSize:12,display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>

          <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:12}}>
            <Jersey team={player.team} size={62} number={player.no}
              injured={player.injury==="Out"} warn={player.injury==="Questionable"||player.injury==="Doubtful"}/>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:20,fontWeight:800,color:"#fff",fontFamily:F,lineHeight:1.1}}>{player.name}</div>
              <div style={{display:"flex",gap:5,marginTop:5,flexWrap:"wrap",alignItems:"center"}}>
                <Pill color={m.p}>{player.pos}</Pill>
                <Pill color="rgba(255,255,255,0.4)">{player.team}</Pill>
                <span style={{fontSize:12,fontWeight:800,color:"#FBBF24",fontFamily:F}}>
                  ${player.price}M
                  {player.priceTrend>0&&<span style={{color:"#4ADE80",fontSize:10}}> ▲{player.priceTrend.toFixed(1)}M</span>}
                  {player.priceTrend<0&&<span style={{color:"#F87171",fontSize:10}}> ▼{Math.abs(player.priceTrend).toFixed(1)}M</span>}
                </span>
                {player.injury&&<Pill color={player.injury==="Doubtful"||player.injury==="Out"?"#F87171":"#FBBF24"} small>{player.injury}</Pill>}
              </div>
            </div>
          </div>

          {/* Stats grid */}
          <div style={{display:"flex",gap:5,marginBottom:5}}>
            {[["Total Pts",player.totalPts,"#E8473F"],["GW Pts",player.gwPts,"#FBBF24"],["Avg",avgPts,"#4ADE80"],["High",highPts,"#fff"]].map(([l,v,c])=>(
              <div key={l} style={{flex:1,background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",
                borderRadius:9,padding:"9px 4px",textAlign:"center"}}>
                <div style={{fontSize:18,fontWeight:800,color:c,fontFamily:F,lineHeight:1}}>{v}</div>
                <div style={{fontSize:8,color:"rgba(255,255,255,0.38)",marginTop:2,letterSpacing:"0.07em",textTransform:"uppercase"}}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{display:"flex",gap:5,marginBottom:12}}>
            {[["Selected",`${player.sel}%`,"rgba(255,255,255,0.7)"],["Price",`$${player.price}M`,"#FBBF24"]].map(([l,v,c])=>(
              <div key={l} style={{flex:1,background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",
                borderRadius:9,padding:"9px 4px",textAlign:"center"}}>
                <div style={{fontSize:16,fontWeight:800,color:c,fontFamily:F,lineHeight:1}}>{v}</div>
                <div style={{fontSize:8,color:"rgba(255,255,255,0.38)",marginTop:2,letterSpacing:"0.07em",textTransform:"uppercase"}}>{l}</div>
              </div>
            ))}
          </div>

          {/* Bar chart */}
          {history.length>0&&(
            <div style={{marginBottom:12}}>
              <div style={{fontSize:9,color:"rgba(255,255,255,0.38)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:7}}>Last 5 Weeks</div>
              <div style={{display:"flex",alignItems:"flex-end",gap:5,height:50}}>
                {history.map((h,i)=>(
                  <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
                    <div style={{fontSize:9,fontWeight:700,color:"#FBBF24",fontFamily:F}}>{h.pts}</div>
                    <div style={{width:"100%",background:"#E8473F",borderRadius:"3px 3px 0 0",
                      height:`${(h.pts/maxPts)*30}px`,minHeight:3}}/>
                    <div style={{fontSize:7,color:"rgba(255,255,255,0.28)",fontFamily:F}}>W{h.wk}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Next 5 Games */}
          <div style={{marginBottom:12}}>
            <div style={{fontSize:9,color:"rgba(255,255,255,0.38)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:7}}>Next 5 Games</div>
            <div style={{display:"flex",gap:4}}>
              {NFL_FIXTURES.map((f,i)=>{
                const c=dc(f.diff);
                return(
                  <div key={i} style={{flex:1,background:c+"22",border:`1px solid ${c}44`,
                    borderRadius:6,padding:"6px 2px",textAlign:"center"}}>
                    <div style={{fontSize:10,fontWeight:800,color:c,fontFamily:F}}>{f.opp}</div>
                    <div style={{fontSize:8,color:"rgba(255,255,255,0.3)",marginTop:1}}>{f.home?"H":"A"}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Role */}
          {isOwned&&rosterP&&(
            <div style={{marginBottom:12}}>
              <div style={{fontSize:9,color:"rgba(255,255,255,0.38)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:7}}>Assign Role</div>
              <div style={{display:"flex",gap:5}}>
                {[{k:"firststring",l:"First String"},{k:"bench",l:"Bench"},{k:"captain",l:isTC?"3x Captain":"Captain"}].map(r=>(
                  <button key={r.k} onClick={()=>handleSubAction(r.k)} style={{flex:1,padding:"9px 3px",
                    background:currentRole===r.k?"rgba(232,71,63,0.22)":"rgba(255,255,255,0.04)",
                    border:`1px solid ${currentRole===r.k?"#E8473F":"rgba(255,255,255,0.09)"}`,
                    borderRadius:8,color:currentRole===r.k?"#E8473F":"rgba(255,255,255,0.45)",
                    fontSize:9,fontWeight:700,letterSpacing:"0.04em",textTransform:"uppercase",
                    cursor:"pointer",fontFamily:F}}>{r.l}</button>
                ))}
              </div>
              {rosterP.isCap&&(
                <div style={{marginTop:5,fontSize:10,color:"#FBBF24",textAlign:"center",fontFamily:F,fontWeight:700}}>
                  Captain scores {isTC?"triple (3x)":"double (2x)"} points this week
                </div>
              )}
            </div>
          )}

          {/* News */}
          {player.news&&(
            <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",
              borderRadius:10,padding:"11px 13px"}}>
              <div style={{fontSize:9,color:"rgba(255,255,255,0.38)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:5}}>Latest News</div>
              {player.injury&&(
                <div style={{display:"inline-block",background:"rgba(248,113,113,0.15)",
                  border:"1px solid rgba(248,113,113,0.35)",borderRadius:4,
                  padding:"2px 8px",fontSize:9,fontWeight:700,color:"#F87171",marginBottom:5}}>{player.injury}</div>
              )}
              <div style={{fontSize:11,color:"rgba(255,255,255,0.7)",lineHeight:1.5}}>{player.news}</div>
            </div>
          )}
        </div>

        <div style={{padding:"10px 16px 24px",borderTop:"1px solid rgba(255,255,255,0.07)",
          background:"rgba(10,5,24,0.9)",flexShrink:0}}>
          <button onClick={()=>{onWaiver(player);onClose();}} style={{width:"100%",padding:"13px",
            background:"linear-gradient(135deg,#E8473F,#C73232)",border:"none",
            borderRadius:11,color:"#fff",fontSize:13,fontWeight:800,
            letterSpacing:"0.08em",textTransform:"uppercase",cursor:"pointer",fontFamily:F}}>
            {isOwned?"Waiver Out":"Add via Waiver"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── GW Summary Modal ─────────────────────────────────────────────────────────
function GWSummaryModal({roster,onClose,activeChip,onShowShare,currentWeek=1,preSeason=true}){
  const starters=roster.filter(p=>!p.bench);
  const bench=roster.filter(p=>p.bench);
  const isTC=activeChip==="tripleCaptain";
  const isBB=activeChip==="benchBoost";
  const capMult=isTC?3:2;
  const cap=starters.find(p=>p.isCap);
  const score=starters.reduce((s,p)=>s+(p.isCap?p.gwPts*capMult:p.gwPts),0)
    +(isBB?bench.reduce((s,p)=>s+p.gwPts,0):0);
  const bestP=[...starters].sort((a,b)=>b.gwPts-a.gwPts)[0];
  const m=TM[bestP?.team]||{p:"#E8473F"};

  return(
    <div style={{position:"fixed",inset:0,zIndex:400,display:"flex",alignItems:"flex-end",
      justifyContent:"center",background:"rgba(0,0,0,0.8)",backdropFilter:"blur(8px)"}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{width:"100%",maxWidth:520,maxHeight:"90vh",
        background:"linear-gradient(180deg,#1A0C38 0%,#0F0922 100%)",
        borderRadius:"20px 20px 0 0",border:"1px solid rgba(255,255,255,0.1)",borderBottom:"none",
        display:"flex",flexDirection:"column",overflow:"hidden"}}>
        <div style={{display:"flex",justifyContent:"center",paddingTop:8,flexShrink:0}}>
          <div style={{width:36,height:3,background:"rgba(255,255,255,0.18)",borderRadius:2}}/>
        </div>
        <div style={{padding:"14px 16px 0",flexShrink:0}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div style={{fontSize:13,fontWeight:800,color:"rgba(255,255,255,0.6)",letterSpacing:"0.1em",textTransform:"uppercase",fontFamily:F}}>{preSeason?"Pre-Season":`Week ${currentWeek} — Live`}</div>
            <button onClick={onClose} style={{background:"rgba(255,255,255,0.07)",border:"none",borderRadius:"50%",
              width:28,height:28,color:"rgba(255,255,255,0.55)",cursor:"pointer",
              fontSize:12,display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
          </div>
          <div style={{display:"flex",alignItems:"baseline",gap:8,marginTop:4}}>
            <div style={{fontSize:52,fontWeight:800,color:"#E8473F",fontFamily:F,lineHeight:1}}>{score}</div>
            <div style={{fontSize:14,color:"rgba(255,255,255,0.4)",fontFamily:F}}>pts</div>
          </div>
        </div>

        <div style={{flex:1,overflowY:"auto",padding:"12px 16px 24px"}}>

          {/* All players scores */}
          <div style={{fontSize:9,color:"rgba(255,255,255,0.38)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:8}}>First String</div>
          <div style={{display:"flex",flexDirection:"column",gap:4,marginBottom:12}}>
            {starters.map(p=>{
              const displayPts=p.isCap?p.gwPts*capMult:p.gwPts;
              return(
                <div key={p.id} style={{display:"flex",alignItems:"center",gap:10,
                  padding:"8px 10px",background:"rgba(255,255,255,0.03)",
                  border:"1px solid rgba(255,255,255,0.06)",borderRadius:9}}>
                  <Jersey team={p.team} size={32} number={p.no} isCap={p.isCap&&!isTC} isTC={p.isCap&&isTC}/>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:11,fontWeight:700,color:"#fff",fontFamily:F}}>{p.name}</div>
                  </div>
                  <div style={{fontSize:16,fontWeight:800,color:displayPts>=20?"#4ADE80":displayPts>=10?"#FBBF24":"#fff",fontFamily:F}}>
                    {displayPts}
                  </div>
                </div>
              );
            })}
          </div>

          {!preSeason&&(isBB||bench.length>0)&&(
            <>
              <div style={{fontSize:9,color:"rgba(255,255,255,0.38)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:8}}>
                Bench{isBB?" (Scoring)":""}
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:4}}>
                {bench.map(p=>{
                  return(
                    <div key={p.id} style={{display:"flex",alignItems:"center",gap:10,
                      padding:"8px 10px",background:"rgba(255,255,255,0.02)",
                      border:"1px solid rgba(255,255,255,0.04)",borderRadius:9,opacity:isBB?1:0.5}}>
                      <Jersey team={p.team} size={32} number={p.no}/>
                      <div style={{flex:1}}>
                        <div style={{fontSize:11,fontWeight:700,color:"#fff",fontFamily:F}}>{p.name}</div>
                      </div>
                      <div style={{fontSize:16,fontWeight:800,color:isBB?"#FBBF24":"rgba(255,255,255,0.3)",fontFamily:F}}>{p.gwPts}</div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
        {/* Share button */}
        {onShowShare&&(
          <div style={{padding:"10px 16px 16px",borderTop:"1px solid rgba(255,255,255,0.07)",flexShrink:0}}>
            <button onClick={()=>{onClose();onShowShare();}} style={{width:"100%",padding:"12px",
              background:"linear-gradient(135deg,#E8473F,#C73232)",border:"none",
              borderRadius:11,color:"#fff",fontSize:12,fontWeight:800,
              letterSpacing:"0.08em",textTransform:"uppercase",cursor:"pointer",fontFamily:F}}>
              Share This Week's Score
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Sub Confirm Modal ────────────────────────────────────────────────────────
function SubConfirmModal({playerOut,playerIn,onConfirm,onCancel}){
  if(!playerOut||!playerIn)return null;
  return(
    <div style={{position:"fixed",inset:0,zIndex:500,display:"flex",alignItems:"flex-end",
      justifyContent:"center",background:"rgba(0,0,0,0.82)",backdropFilter:"blur(8px)"}} onClick={onCancel}>
      <div onClick={e=>e.stopPropagation()} style={{width:"100%",maxWidth:480,
        background:"linear-gradient(180deg,#1C0E3E 0%,#110B2C 100%)",
        borderRadius:"20px 20px 0 0",border:"1px solid rgba(255,255,255,0.1)",
        borderBottom:"none",padding:"20px 16px 28px"}}>
        <div style={{textAlign:"center",marginBottom:16}}>
          <div style={{fontSize:11,fontWeight:800,color:"rgba(255,255,255,0.5)",
            letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:2}}>Confirm Substitution</div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:20}}>
          <div style={{flex:1,textAlign:"center"}}>
            <div style={{display:"flex",justifyContent:"center",marginBottom:6}}>
              <Jersey team={playerOut.team} size={52} number={playerOut.no}/>
            </div>
            <div style={{fontSize:12,fontWeight:800,color:"#F87171",fontFamily:F}}>{playerOut.name}</div>
            <div style={{fontSize:9,color:"rgba(255,255,255,0.4)",marginTop:2}}>→ Bench</div>
          </div>
          <div style={{fontSize:18,color:"rgba(255,255,255,0.35)"}}>⇄</div>
          <div style={{flex:1,textAlign:"center"}}>
            <div style={{display:"flex",justifyContent:"center",marginBottom:6}}>
              <Jersey team={playerIn.team} size={52} number={playerIn.no}/>
            </div>
            <div style={{fontSize:12,fontWeight:800,color:"#4ADE80",fontFamily:F}}>{playerIn.name}</div>
            <div style={{fontSize:9,color:"rgba(255,255,255,0.4)",marginTop:2}}>→ First String</div>
          </div>
        </div>
        <div style={{display:"flex",gap:8}}>
          <button onClick={onCancel} style={{flex:1,padding:"11px",background:"rgba(255,255,255,0.06)",
            border:"1px solid rgba(255,255,255,0.12)",borderRadius:10,color:"rgba(255,255,255,0.7)",
            fontSize:12,fontWeight:800,letterSpacing:"0.08em",textTransform:"uppercase",
            cursor:"pointer",fontFamily:F}}>Cancel</button>
          <button onClick={onConfirm} style={{flex:2,padding:"11px",
            background:"linear-gradient(135deg,#E8473F,#C73232)",border:"none",
            borderRadius:10,color:"#fff",fontSize:13,fontWeight:800,
            letterSpacing:"0.08em",textTransform:"uppercase",cursor:"pointer",fontFamily:F}}>Confirm Sub</button>
        </div>
      </div>
    </div>
  );
}

// ─── Chips Panel ──────────────────────────────────────────────────────────────
function ChipsPanel({chips,setChips,activeChip,setActiveChip,onClose}){
  function playChip(key){
    if(chips[key]==="used")return;
    const isNowActive=chips[key]!=="active";
    setActiveChip(isNowActive?key:null);
    setChips(prev=>({...prev,[key]:isNowActive?"active":"available"}));
  }
  return(
    <div style={{position:"fixed",inset:0,zIndex:400,display:"flex",alignItems:"flex-end",
      justifyContent:"center",background:"rgba(0,0,0,0.75)",backdropFilter:"blur(8px)"}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{width:"100%",maxWidth:480,
        background:"linear-gradient(180deg,#1C0E3E 0%,#110B2C 100%)",
        borderRadius:"20px 20px 0 0",border:"1px solid rgba(255,255,255,0.1)",
        borderBottom:"none",padding:"20px 16px 28px"}}>
        <div style={{display:"flex",justifyContent:"center",marginBottom:14}}>
          <div style={{width:36,height:3,background:"rgba(255,255,255,0.18)",borderRadius:2}}/>
        </div>
        <div style={{fontSize:14,fontWeight:800,color:"#fff",fontFamily:F,marginBottom:14,textAlign:"center"}}>Chips</div>
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          {Object.entries(CHIPS_CONFIG).map(([key,cfg])=>{
            const status=chips[key]||"available";
            const isActive=status==="active";
            const sc=status==="used"?"#F87171":isActive?"#4ADE80":"rgba(255,255,255,0.55)";
            return(
              <div key={key} style={{background:isActive?`${cfg.color}18`:"rgba(255,255,255,0.04)",
                border:`1px solid ${isActive?cfg.color:"rgba(255,255,255,0.09)"}`,
                borderRadius:11,padding:"12px 14px",display:"flex",alignItems:"center",gap:12}}>
                <div style={{width:40,height:40,borderRadius:8,flexShrink:0,
                  background:`${cfg.color}22`,border:`1px solid ${cfg.color}44`,
                  display:"flex",alignItems:"center",justifyContent:"center",
                  fontSize:11,fontWeight:800,color:cfg.color,fontFamily:F}}>{cfg.short}</div>
                <div style={{flex:1}}>
                  <div style={{fontSize:13,fontWeight:800,color:"#fff",fontFamily:F}}>{cfg.name}</div>
                  <div style={{fontSize:10,color:"rgba(255,255,255,0.45)",marginTop:2,lineHeight:1.4}}>{cfg.desc}</div>
                </div>
                <button onClick={()=>playChip(key)} disabled={status==="used"} style={{
                  padding:"7px 10px",borderRadius:8,border:`1px solid ${status==="used"?"rgba(255,255,255,0.08)":cfg.color+"44"}`,
                  cursor:status==="used"?"not-allowed":"pointer",
                  background:status==="used"?"rgba(255,255,255,0.05)":isActive?`${cfg.color}33`:`${cfg.color}22`,
                  color:sc,fontSize:10,fontWeight:800,fontFamily:F,letterSpacing:"0.06em",textTransform:"uppercase",whiteSpace:"nowrap"}}>
                  {status==="used"?"Used":isActive?"Cancel":"Play"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Field Card ───────────────────────────────────────────────────────────────
function FieldCard({player,onTap,dimmed,highlight,selected,activeChip}){
  const m=TM[player.team]||{p:"#4B5563"};
  const isBB=activeChip==="benchBoost";
  const isTC=activeChip==="tripleCaptain";
  const mult=player.isCap?(isTC?3:2):1;
  const displayPts=player.gwPts*mult;
  const injured=player.injury==="Out"||player.injury==="Doubtful";
  const questionable=player.injury==="Questionable";
  // Bench dimmed at 70% (was 42%), in sub mode dim non-targets more
  const opacity = dimmed&&!isBB ? 0.70 : 1;
  return(
    <div onClick={()=>onTap(player)} style={{display:"flex",flexDirection:"column",
      alignItems:"center",cursor:"pointer",width:"19%",minWidth:0,
      opacity,transform:selected?"scale(1.12)":"scale(1)",
      transition:"transform 0.12s,opacity 0.15s"}}>
      <Jersey team={player.team} size={40} number={player.no}
        isCap={player.isCap&&!isTC} isTC={player.isCap&&isTC}
        injured={injured} warn={questionable}/>
      <div style={{marginTop:3,
        background:selected?"rgba(255,255,255,0.25)":highlight?"rgba(251,191,36,0.22)":"rgba(3,1,12,0.85)",
        border:`2px solid ${selected?"rgba(255,255,255,0.8)":highlight?"rgba(251,191,36,0.7)":m.p+"66"}`,
        borderRadius:5,padding:"3px 4px",textAlign:"center",width:"100%",boxSizing:"border-box"}}>
        <div style={{fontSize:9,fontWeight:800,color:"#fff",fontFamily:F,
          whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",lineHeight:1.3,
          textShadow:"0 1px 3px rgba(0,0,0,0.9)"}}>
          {player.name.split(" ").pop()}
        </div>
        <div style={{fontSize:9,fontWeight:700,color:displayPts>0?"#FBBF24":"rgba(255,255,255,0.4)",lineHeight:1.2}}>
          {displayPts}{player.isCap&&<span style={{fontSize:7,color:"#E8473F",fontWeight:800}}>{isTC?" 3x":" 2x"}</span>}
        </div>
      </div>
    </div>
  );
}

// ─── My Team Screen ───────────────────────────────────────────────────────────
function MyTeamScreen({onWaiver, roster, setRoster, freeWaivers=1, displayFreeWaivers="1", chips, setChips, activeChip, setActiveChip, preSeason=true, currentWeek=1, onShowShare}){
  const [week,setWeek]=useState(currentWeek);
  const [showChips,setShowChips]=useState(false);
  const [modalP,setModalP]=useState(null);
  // FPL sub flow: subStep = {player, targetRole} where player is the one tapped in modal
  const [subStep,setSubStep]=useState(null); // {player, targetRole:"firststring"|"bench"}
  const [pendingSub,setPendingSub]=useState(null); // {from, to} — selected pair awaiting confirm
  const [showGWSummary,setShowGWSummary]=useState(false);
  const {w}=useWindowSize();

  const starters=roster.filter(p=>!p.bench);
  const bench=roster.filter(p=>p.bench);
  const isBB=activeChip==="benchBoost";
  const isTC=activeChip==="tripleCaptain";
  const capMult=isTC?3:2;
  const cap=starters.find(p=>p.isCap);
  const score=starters.reduce((s,p)=>s+(p.isCap?p.gwPts*capMult:p.gwPts),0)
    +(isBB?bench.reduce((s,p)=>s+p.gwPts,0):0);

  const weekData={
    1:{score:68,opp:"vs BUF"},2:{score:74,opp:"@ MIA"},3:{score:91,opp:"vs DAL"},
    4:{score:55,opp:"@ SF"},5:{score:82,opp:"vs MIN"},6:{score:103,opp:"@ KC"},
    7:{score:114,opp:"vs NYG"},8:{score,opp:"vs TB"},
  };
  const wd=weekData[week]||{score:0,opp:"TBD"};

  const qbs=starters.filter(p=>p.pos==="QB");
  const wrs=starters.filter(p=>p.pos==="WR");
  const rbs=starters.filter(p=>p.pos==="RB");
  const tes=starters.filter(p=>p.pos==="TE");
  const rows=[{label:"QB",players:qbs},{label:"WR",players:wrs},{label:"RB",players:rbs},{label:"TE",players:tes}];

  function canBench(player){
    const after=starters.filter(p=>p.id!==player.id);
    return after.filter(p=>p.pos==="QB").length>=1 && after.filter(p=>p.pos==="TE").length>=1;
  }

  // Called from PlayerModal when user taps "First String" or "Bench"
  function handleStartSub(player, targetRole){
    setSubStep({player, targetRole});
    setPendingSub(null);
  }

  // Called when tapping a highlighted target on the field
  function handleFieldTap(player){
    if(!subStep){
      setModalP(player);
      return;
    }
    // Cancel if tapping the same player
    if(player.id===subStep.player.id){ setSubStep(null); setPendingSub(null); return; }

    const srcIsBench=subStep.player.bench;
    const tgtIsBench=player.bench;

    // Must be opposite zones
    if(srcIsBench===tgtIsBench){ return; }

    // Formation check — if we're benching a starter
    const benchingStarter = !srcIsBench; // src is starter going to bench
    const starterBeingReplaced = srcIsBench ? player : subStep.player; // the starter going to bench
    if(!canBench(starterBeingReplaced)){
      alert(`Cannot bench ${starterBeingReplaced.name} — minimum 1 QB and 1 TE must stay on First String`);
      setSubStep(null); setPendingSub(null); return;
    }

    setPendingSub({from: subStep.player, to: player});
  }

  function confirmSub(){
    if(!pendingSub) return;
    setRoster(prev=>prev.map(p=>{
      if(p.id===pendingSub.from.id) return {...p, bench:!p.bench};
      if(p.id===pendingSub.to.id)   return {...p, bench:!p.bench};
      return p;
    }));
    setSubStep(null); setPendingSub(null);
  }

  function cancelSub(){ setSubStep(null); setPendingSub(null); }

  const inSubMode = !!subStep;

  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden"}}>

      {/* Top bar — shows Confirm button during sub mode */}
      {inSubMode ? (
        <div style={{padding:"8px 14px",background:"rgba(0,0,0,0.6)",
          borderBottom:"1px solid rgba(251,191,36,0.3)",flexShrink:0,
          display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <button onClick={cancelSub} style={{background:"none",border:"1px solid rgba(255,255,255,0.2)",
            borderRadius:7,color:"rgba(255,255,255,0.6)",cursor:"pointer",
            fontSize:11,fontWeight:700,padding:"6px 12px",fontFamily:F,letterSpacing:"0.06em",textTransform:"uppercase"}}>
            Cancel
          </button>
          <div style={{fontSize:11,fontWeight:800,color:"#FBBF24",fontFamily:F,textAlign:"center"}}>
            {pendingSub
              ? `${pendingSub.from.name.split(" ").pop()} ⇄ ${pendingSub.to.name.split(" ").pop()}`
              : `Select swap for ${subStep.player.name.split(" ").pop()}`}
          </div>
          <button onClick={confirmSub} disabled={!pendingSub}
            style={{background:pendingSub?"linear-gradient(135deg,#4ADE80,#22c55e)":"rgba(255,255,255,0.08)",
              border:"none",borderRadius:7,
              color:pendingSub?"#fff":"rgba(255,255,255,0.3)",cursor:pendingSub?"pointer":"not-allowed",
              fontSize:11,fontWeight:800,padding:"6px 12px",fontFamily:F,letterSpacing:"0.06em",textTransform:"uppercase"}}>
            Confirm
          </button>
        </div>
      ) : (
        <div style={{padding:"5px 14px",background:"rgba(232,71,63,0.1)",
          borderBottom:"1px solid rgba(232,71,63,0.2)",flexShrink:0,textAlign:"center"}}>
          <div style={{fontSize:11,fontWeight:800,color:"#E8473F",fontFamily:F,letterSpacing:"0.04em"}}>
            WAIVER DEADLINE · Fri Sep 12 · 5:45 AM
          </div>
        </div>
      )}

      {/* Stats bar — hidden during sub mode for cleanliness */}
      {!inSubMode&&(
        <div style={{display:"flex",flexShrink:0,borderBottom:"1px solid rgba(255,255,255,0.07)",background:"rgba(255,255,255,0.02)"}}>
          <div style={{flex:1,padding:"5px 4px",textAlign:"center",borderRight:"1px solid rgba(255,255,255,0.06)"}}>
            <div style={{fontSize:14,fontWeight:800,color:freeWaivers>0?"#4ADE80":"#F87171",fontFamily:F,lineHeight:1}}>{displayFreeWaivers}</div>
            <div style={{fontSize:7,color:"rgba(255,255,255,0.38)",letterSpacing:"0.05em",textTransform:"uppercase"}}>Free</div>
            {freeWaivers===0&&<div style={{fontSize:7,color:"#F87171",fontFamily:F,fontWeight:700}}>-6 pts extra</div>}
          </div>
          <div style={{flex:1,padding:"5px 4px",textAlign:"center",borderRight:"1px solid rgba(255,255,255,0.06)"}}>
            <div style={{fontSize:14,fontWeight:800,color:"#FBBF24",fontFamily:F,lineHeight:1}}>$15M</div>
            <div style={{fontSize:7,color:"rgba(255,255,255,0.38)",letterSpacing:"0.05em",textTransform:"uppercase"}}>Budget</div>
          </div>
          <div onClick={()=>setShowGWSummary(true)} style={{flex:1.4,padding:"4px 6px",textAlign:"center",
            display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:1,
            cursor:"pointer",borderRight:"1px solid rgba(255,255,255,0.06)"}}>
            <div style={{display:"flex",alignItems:"center",gap:4}}>
              <button onClick={e=>{e.stopPropagation();setWeek(w2=>Math.max(1,w2-1));}} style={{background:"none",border:"none",
                color:"rgba(255,255,255,0.4)",cursor:"pointer",fontSize:12,padding:0,lineHeight:1}}>‹</button>
              <span style={{fontSize:8,fontWeight:700,color:"rgba(255,255,255,0.5)",fontFamily:F,minWidth:28}}>WK{week}</span>
              <button onClick={e=>{e.stopPropagation();setWeek(w2=>Math.min(18,w2+1));}} style={{background:"none",border:"none",
                color:"rgba(255,255,255,0.4)",cursor:"pointer",fontSize:12,padding:0,lineHeight:1}}>›</button>
            </div>
            <div style={{fontSize:16,fontWeight:800,color:"#E8473F",fontFamily:F,lineHeight:1}}>{wd.score}</div>
          </div>
          <button onClick={()=>setShowChips(true)} style={{padding:"0 8px",background:"none",
            border:"none",borderLeft:"1px solid rgba(255,255,255,0.06)",cursor:"pointer",
            display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:2}}>
            {activeChip
              ?<div style={{fontSize:8,fontWeight:800,color:CHIPS_CONFIG[activeChip].color,fontFamily:F,letterSpacing:"0.05em",textTransform:"uppercase"}}>{CHIPS_CONFIG[activeChip].short}</div>
              :<div style={{fontSize:8,color:"rgba(255,255,255,0.38)",fontFamily:F,fontWeight:700,letterSpacing:"0.05em",textTransform:"uppercase"}}>Chips</div>}
            {activeChip&&<div style={{width:5,height:5,borderRadius:"50%",background:CHIPS_CONFIG[activeChip].color}}/>}
          </button>
        </div>
      )}

      {/* Field + Bench in one background container */}
      <div style={{flex:1,overflow:"hidden",position:"relative",display:"flex",flexDirection:"column",
        backgroundImage:`url(${FIELD_BG})`,backgroundSize:"cover",backgroundPosition:"center top",backgroundRepeat:"no-repeat"}}>
        <div style={{position:"absolute",inset:0,background:inSubMode?"rgba(0,0,0,0.45)":"rgba(0,0,0,0.25)",zIndex:0,pointerEvents:"none",transition:"background 0.2s"}}/>

        {/* Starters */}
        <div style={{flex:1,display:"flex",flexDirection:"column",justifyContent:"space-evenly",
          padding:"4px 6px 2px",position:"relative",zIndex:1}}>
          {rows.map(({label,players})=>(
            <div key={label} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
              <div style={{fontSize:7,fontWeight:800,letterSpacing:"0.12em",
                color:"rgba(255,255,255,0.55)",fontFamily:F,textTransform:"uppercase",
                background:"rgba(0,0,0,0.45)",padding:"1px 8px",borderRadius:8,textShadow:"0 1px 2px rgba(0,0,0,0.8)"}}>{label}</div>
              <div style={{display:"flex",justifyContent:"space-around",width:"100%",gap:2}}>
                {players.map(p=>{
                  const isSubSrc=subStep?.player?.id===p.id;
                  const isPendingPair=pendingSub&&(pendingSub.from.id===p.id||pendingSub.to.id===p.id);
                  const isTarget=inSubMode&&!isSubSrc&&p.bench!==subStep.player.bench;
                  return(
                    <FieldCard key={p.id} player={p} onTap={handleFieldTap}
                      dimmed={inSubMode&&!isSubSrc&&!isTarget}
                      activeChip={activeChip}
                      highlight={isTarget||isPendingPair}
                      selected={isSubSrc||isPendingPair}/>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Bench — inside same field background */}
        <div style={{flexShrink:0,borderTop:"2px dashed rgba(255,255,255,0.3)",
          padding:"3px 6px 28px",position:"relative",zIndex:1,
          background:"rgba(0,0,0,0.35)"}}>
          <div style={{textAlign:"center",marginBottom:3}}>
            <span style={{fontSize:8,fontWeight:800,letterSpacing:"0.12em",
              color:isBB?"#FBBF24":"rgba(255,255,255,0.5)",fontFamily:F,textTransform:"uppercase",
              textShadow:"0 1px 3px rgba(0,0,0,0.8)"}}>
              BENCH
            </span>
          </div>
          <div style={{display:"flex",justifyContent:"space-around"}}>
            {bench.map(p=>{
              const isSubSrc=subStep?.player?.id===p.id;
              const isPendingPair=pendingSub&&(pendingSub.from.id===p.id||pendingSub.to.id===p.id);
              const isTarget=inSubMode&&!isSubSrc&&p.bench!==subStep.player.bench;
              return(
                <FieldCard key={p.id} player={p} onTap={handleFieldTap}
                  dimmed={inSubMode&&!isSubSrc&&!isTarget?true:(!isBB&&!inSubMode)}
                  activeChip={activeChip}
                  highlight={isTarget||isPendingPair}
                  selected={isSubSrc||isPendingPair}/>
              );
            })}
          </div>
        </div>
      </div>

      {/* Modals */}
      {modalP&&<PlayerModal player={modalP} onClose={()=>setModalP(null)}
        onWaiver={p=>{setModalP(null);onWaiver(p);}}
        roster={roster} setRoster={setRoster} activeChip={activeChip}
        onStartSub={handleStartSub}/>}
      {showChips&&<ChipsPanel chips={chips} setChips={setChips}
        activeChip={activeChip} setActiveChip={setActiveChip}
        onClose={()=>setShowChips(false)}/>}
      {showGWSummary&&<GWSummaryModal roster={roster} onClose={()=>setShowGWSummary(false)} activeChip={activeChip} onShowShare={onShowShare} currentWeek={currentWeek} preSeason={preSeason}/>}
    </div>
  );
}

// ─── Waiver Browser ───────────────────────────────────────────────────────────
function WaiverBrowser({playerOut,budget,onClose,onReview,freeAgents=[]}){
  const [sortBy,setSortBy]=useState("Total Pts");
  const [search,setSearch]=useState("");
  const [pos,setPos]=useState(playerOut?.pos||"All");
  const [selected,setSel]=useState(null);
  const [modalP,setModalP]=useState(null);
  const avail=budget+(playerOut?.price||0)-(selected?.price||0);
  const list=freeAgents
    .filter(p=>playerOut?p.pos===playerOut.pos:(pos==="All"||p.pos===pos))
    .filter(p=>p.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a,b)=>{
      if(sortBy==="Total Pts")  return b.totalPts-a.totalPts;
      if(sortBy==="GW Pts")     return b.gwPts-a.gwPts;
      if(sortBy==="Price")      return b.price-a.price;
      if(sortBy==="Selected %") return b.sel-a.sel;
      return 0;
    });
  return(
    <div style={{position:"fixed",inset:0,zIndex:150,
      background:"linear-gradient(180deg,#110A2C 0%,#0C0820 100%)",
      display:"flex",flexDirection:"column",fontFamily:F,color:"#fff"}}>
      <TopBar title="Waiver Browser" back onBack={onClose}/>
      <div style={{padding:"7px 14px",borderBottom:"1px solid rgba(255,255,255,0.07)"}}>
        <div style={{display:"flex",alignItems:"center",gap:8,background:"rgba(255,255,255,0.04)",
          borderRadius:9,padding:"8px 12px"}}>
          {playerOut&&<div style={{display:"flex",alignItems:"center",gap:6}}>
            <Jersey team={playerOut.team} size={26} number={playerOut.no}/>
            <div><div style={{fontSize:7,color:"rgba(255,255,255,0.35)"}}>DROP</div>
              <div style={{fontSize:11,fontWeight:700,color:"#F87171"}}>{playerOut.name.split(" ").pop()}</div></div>
          </div>}
          <div style={{flex:1,textAlign:"center",color:"rgba(255,255,255,0.2)",fontSize:11}}>→</div>
          {selected?<div style={{display:"flex",alignItems:"center",gap:6}}>
            <Jersey team={selected.team} size={26} number={selected.no}/>
            <div><div style={{fontSize:7,color:"rgba(255,255,255,0.35)"}}>CLAIM</div>
              <div style={{fontSize:11,fontWeight:700,color:"#4ADE80"}}>{selected.name.split(" ").pop()}</div></div>
          </div>:<div style={{fontSize:10,color:"rgba(255,255,255,0.22)",fontStyle:"italic"}}>Choose below</div>}
          <div style={{marginLeft:"auto",textAlign:"right"}}>
            <div style={{fontSize:7,color:"rgba(255,255,255,0.35)"}}>BUDGET</div>
            <div style={{fontSize:14,fontWeight:800,color:avail>=0?"#4ADE80":"#F87171",fontFamily:F}}>${avail.toFixed(1)}M</div>
          </div>
        </div>
        {playerOut&&<div style={{fontSize:9,color:"rgba(251,191,36,0.65)",marginTop:4,textAlign:"center"}}>
          Same position only: {playerOut.pos} for {playerOut.pos}
        </div>}
      </div>
      <div style={{padding:"6px 14px 0",borderBottom:"1px solid rgba(255,255,255,0.07)"}}>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search players..."
          style={{width:"100%",padding:"7px 10px",background:"rgba(255,255,255,0.05)",
            border:"1px solid rgba(255,255,255,0.09)",borderRadius:8,color:"#fff",
            fontSize:12,outline:"none",boxSizing:"border-box",fontFamily:F,marginBottom:5}}/>
        <div style={{display:"flex",gap:3,marginBottom:6,flexWrap:"wrap"}}>
          <div style={{display:"flex",gap:3,flex:1}}>
            {(!playerOut?["All","QB","WR","RB","TE"]:["QB","WR","RB","TE"]).map(p=>(
              <button key={p} onClick={()=>setPos(p)} style={{padding:"4px 8px",borderRadius:5,
                background:(playerOut?playerOut.pos:pos)===p?"#E8473F":"rgba(255,255,255,0.05)",
                border:`1px solid ${(playerOut?playerOut.pos:pos)===p?"#E8473F":"rgba(255,255,255,0.09)"}`,
                color:(playerOut?playerOut.pos:pos)===p?"#fff":"rgba(255,255,255,0.45)",
                fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:F}}>{p}</button>
            ))}
          </div>
          <div style={{display:"flex",gap:3}}>
            {SORT_OPTIONS.map(s=>(
              <button key={s} onClick={()=>setSortBy(s)} style={{padding:"3px 6px",borderRadius:4,
                background:sortBy===s?"rgba(232,71,63,0.18)":"transparent",
                border:`1px solid ${sortBy===s?"rgba(232,71,63,0.45)":"rgba(255,255,255,0.07)"}`,
                color:sortBy===s?"#E8473F":"rgba(255,255,255,0.38)",
                fontSize:9,fontWeight:700,cursor:"pointer",fontFamily:F}}>{s.split(" ")[0]}</button>
            ))}
          </div>
        </div>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"8px 14px",display:"flex",flexDirection:"column",gap:5,paddingBottom:80}}>
        {list.length===0&&<div style={{textAlign:"center",padding:"30px",color:"rgba(255,255,255,0.35)",fontSize:12}}>
          No {playerOut?.pos||""} available
        </div>}
        {list.map(p=>{
          const m2=TM[p.team]||{p:"#6366f1"};
          const sel=selected?.id===p.id;
          const ok=p.price<=avail+(selected?.price||0);
          return(
            <div key={p.id} style={{display:"flex",alignItems:"center",gap:8,padding:"9px 10px",
              background:sel?"rgba(232,71,63,0.12)":"rgba(255,255,255,0.03)",
              border:`1px solid ${sel?"rgba(232,71,63,0.38)":"rgba(255,255,255,0.06)"}`,
              borderRadius:10,cursor:ok?"pointer":"not-allowed",opacity:ok?1:0.35}}
              onClick={()=>{if(ok)setSel(sel?null:p);}}>
              <Jersey team={p.team} size={36} number={p.no}
                injured={p.injury==="Out"||p.injury==="Doubtful"} warn={p.injury==="Questionable"}/>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:12,fontWeight:700,color:"#fff",fontFamily:F,
                  whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{p.name}</div>
                <div style={{display:"flex",gap:4,marginTop:1,flexWrap:"wrap"}}>
                  <span style={{fontSize:9,color:m2.p,fontWeight:600}}>{p.pos}</span>
                  <span style={{fontSize:9,color:"rgba(255,255,255,0.32)"}}>{p.team}</span>
                  <span style={{fontSize:9,color:"rgba(255,255,255,0.32)"}}>${p.price}M</span>
                  {p.priceTrend>0&&<span style={{fontSize:8,color:"#4ADE80",fontWeight:700}}>▲${p.priceTrend.toFixed(1)}</span>}
                  {p.priceTrend<0&&<span style={{fontSize:8,color:"#F87171",fontWeight:700}}>▼${Math.abs(p.priceTrend).toFixed(1)}</span>}
                  {p.injury&&<span style={{fontSize:8,color:"#F87171",fontWeight:700}}>{p.injury}</span>}
                </div>
              </div>
              <div style={{textAlign:"right",marginRight:3}}>
                <div style={{fontSize:12,fontWeight:800,color:"#fff",fontFamily:F}}>{p.totalPts}</div>
                <div style={{fontSize:7,color:"rgba(255,255,255,0.28)"}}>TOT</div>
              </div>
              <div style={{textAlign:"right",marginRight:3}}>
                <div style={{fontSize:12,fontWeight:800,color:"#FBBF24",fontFamily:F}}>{p.gwPts}</div>
                <div style={{fontSize:7,color:"rgba(255,255,255,0.28)"}}>GW</div>
              </div>
              <button onClick={e=>{e.stopPropagation();setModalP(p);}} style={{
                background:"none",border:"1px solid rgba(255,255,255,0.15)",borderRadius:5,
                color:"rgba(255,255,255,0.5)",cursor:"pointer",fontSize:9,padding:"3px 6px",fontFamily:F,fontWeight:700}}>INFO</button>
            </div>
          );
        })}
      </div>
      {selected&&(
        <div style={{padding:"10px 14px 20px",borderTop:"1px solid rgba(255,255,255,0.07)",background:"rgba(0,0,0,0.5)"}}>
          <button onClick={()=>onReview(selected)} style={{width:"100%",padding:"13px",
            background:"linear-gradient(135deg,#E8473F,#C73232)",border:"none",
            borderRadius:11,color:"#fff",fontSize:13,fontWeight:800,
            letterSpacing:"0.08em",textTransform:"uppercase",cursor:"pointer",fontFamily:F}}>
            Review Waiver Claim
          </button>
        </div>
      )}
      {modalP&&<PlayerModal player={modalP} onClose={()=>setModalP(null)}
        onWaiver={p=>{setSel(p);setModalP(null);}}/>}
    </div>
  );
}

// ─── Waiver Confirm ───────────────────────────────────────────────────────────
function WaiverConfirm({playerOut,playerIn,freeWaivers,displayFreeWaivers,onBack,onDone,onApplyWaiver}){
  const [done,setDone]=useState(false);
  const isUnlimited = freeWaivers === Infinity;
  const hitPts = (isUnlimited || freeWaivers > 0) ? 0 : -6;
  const budgetAfter=(15.0+playerOut.price-playerIn.price).toFixed(1);

  function handleSubmit(){
    // ── CRITICAL: apply roster swap immediately ──
    if(onApplyWaiver) onApplyWaiver(playerOut, playerIn);
    setDone(true);
  }

  if(done) return(
    <div style={{position:"fixed",inset:0,zIndex:400,background:"linear-gradient(180deg,#071507 0%,#0E0A1F 100%)",
      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",fontFamily:F,padding:28,textAlign:"center"}}>
      <div style={{width:52,height:52,borderRadius:"50%",background:"rgba(74,222,128,0.15)",
        border:"2px solid #4ADE80",display:"flex",alignItems:"center",justifyContent:"center",
        fontSize:20,marginBottom:12,color:"#4ADE80",fontWeight:800}}>✓</div>
      <div style={{fontSize:22,fontWeight:800,color:"#4ADE80",letterSpacing:"0.06em",marginBottom:8}}>Waiver Processed</div>
      <div style={{fontSize:14,fontWeight:800,color:"#fff",fontFamily:F,marginBottom:4}}>{playerIn.name}</div>
      <div style={{fontSize:11,color:"rgba(255,255,255,0.45)",lineHeight:1.6,marginBottom:4,maxWidth:260}}>
        added to your team
      </div>
      <div style={{fontSize:11,color:"rgba(255,255,255,0.35)",lineHeight:1.6,marginBottom:24,maxWidth:260}}>
        {playerOut.name} released
      </div>
      <button onClick={onDone} style={{padding:"12px 32px",background:"linear-gradient(135deg,#E8473F,#C73232)",
        border:"none",borderRadius:11,color:"#fff",fontSize:13,fontWeight:800,
        letterSpacing:"0.1em",textTransform:"uppercase",cursor:"pointer",fontFamily:F}}>Back to My Team</button>
    </div>
  );
  return(
    <div style={{position:"fixed",inset:0,zIndex:400,background:"linear-gradient(180deg,#110A2C 0%,#0C0820 100%)",
      display:"flex",flexDirection:"column",fontFamily:F,color:"#fff"}}>
      <TopBar title="Confirm Waiver" back onBack={onBack}/>
      <div style={{flex:1,overflowY:"auto",padding:"14px 16px 90px"}}>
        {hitPts<0&&(
          <div style={{background:"rgba(248,113,113,0.1)",border:"1px solid rgba(248,113,113,0.28)",
            borderRadius:10,padding:"10px 13px",marginBottom:14}}>
            <div style={{fontSize:12,fontWeight:800,color:"#F87171"}}>Points Deduction</div>
            <div style={{fontSize:10,color:"rgba(255,255,255,0.45)",marginTop:1}}>
              No free waivers. This deducts 6 pts next week.
            </div>
          </div>
        )}
        <div style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",
          borderRadius:14,padding:16,marginBottom:12}}>
          <div style={{fontSize:9,color:"rgba(255,255,255,0.35)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:14,textAlign:"center"}}>Waiver Claim</div>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div style={{flex:1,textAlign:"center"}}>
              <div style={{fontSize:8,color:"rgba(255,255,255,0.35)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:7}}>Dropping</div>
              <div style={{display:"flex",justifyContent:"center",marginBottom:6}}><Jersey team={playerOut.team} size={50} number={playerOut.no}/></div>
              <div style={{fontSize:13,fontWeight:800,color:"#F87171"}}>{playerOut.name}</div>
              <div style={{fontSize:9,color:"rgba(255,255,255,0.38)",marginTop:2}}>{playerOut.team} · {playerOut.pos}</div>
            </div>
            <div style={{width:28,height:28,borderRadius:"50%",background:"rgba(255,255,255,0.05)",
              border:"1px solid rgba(255,255,255,0.1)",display:"flex",alignItems:"center",
              justifyContent:"center",fontSize:12,color:"rgba(255,255,255,0.38)",flexShrink:0}}>⇄</div>
            <div style={{flex:1,textAlign:"center"}}>
              <div style={{fontSize:8,color:"rgba(255,255,255,0.35)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:7}}>Claiming</div>
              <div style={{display:"flex",justifyContent:"center",marginBottom:6}}><Jersey team={playerIn.team} size={50} number={playerIn.no}/></div>
              <div style={{fontSize:13,fontWeight:800,color:"#4ADE80"}}>{playerIn.name}</div>
              <div style={{fontSize:9,color:"rgba(255,255,255,0.38)",marginTop:2}}>{playerIn.team} · {playerIn.pos}</div>
            </div>
          </div>
        </div>
        <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",
          borderRadius:12,overflow:"hidden",marginBottom:12}}>
          {[["Free Waivers Left", isUnlimited ? "Unlimited" : (freeWaivers > 0 ? displayFreeWaivers : "0"), isUnlimited||freeWaivers>0?"#4ADE80":"#F87171"],
            ["Points Cost",hitPts<0?"-6 next week":"Free",hitPts<0?"#F87171":"#4ADE80"],
            ["Budget After",`$${budgetAfter}M`,"#FBBF24"],
            ["Processes","Before Weekly Deadline","rgba(255,255,255,0.55)"],
          ].map(([l,v,c],i)=>(
            <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",
              padding:"10px 13px",borderBottom:i<3?"1px solid rgba(255,255,255,0.05)":"none"}}>
              <span style={{fontSize:11,color:"rgba(255,255,255,0.45)"}}>{l}</span>
              <span style={{fontSize:12,fontWeight:800,color:c,fontFamily:F}}>{v}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{position:"fixed",bottom:0,left:0,right:0,padding:"10px 16px 22px",
        background:"rgba(9,5,22,0.97)",borderTop:"1px solid rgba(255,255,255,0.07)",display:"flex",gap:8}}>
        <button onClick={onBack} style={{flex:1,padding:"12px",background:"rgba(255,255,255,0.05)",
          border:"1px solid rgba(255,255,255,0.1)",borderRadius:10,color:"rgba(255,255,255,0.65)",
          fontSize:12,fontWeight:800,letterSpacing:"0.08em",textTransform:"uppercase",cursor:"pointer",fontFamily:F}}>Edit</button>
        <button onClick={handleSubmit} style={{flex:2,padding:"12px",
          background:"linear-gradient(135deg,#E8473F,#C73232)",border:"none",
          borderRadius:10,color:"#fff",fontSize:13,fontWeight:800,
          letterSpacing:"0.08em",textTransform:"uppercase",cursor:"pointer",fontFamily:F}}>Submit Waiver Claim</button>
      </div>
    </div>
  );
}

// ─── News Page ────────────────────────────────────────────────────────────────
function NewsPage({onBack}){
  const [filter,setFilter]=useState("All");
  const sc=sev=>sev==="green"?"#4ADE80":sev==="yellow"?"#FBBF24":"#F87171";
  const filtered=NEWS_ITEMS.filter(n=>filter==="All"||n.category===filter);
  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden",
      background:"linear-gradient(180deg,#12082E 0%,#0E0A1F 100%)"}}>
      <TopBar title="News Feed" back onBack={onBack}/>
      <div style={{display:"flex",gap:6,padding:"8px 16px",borderBottom:"1px solid rgba(255,255,255,0.07)",flexShrink:0,overflowX:"auto"}}>
        {["All","Injury","Preview","Waiver"].map(c=>(
          <button key={c} onClick={()=>setFilter(c)} style={{padding:"5px 12px",borderRadius:6,flexShrink:0,
            background:filter===c?"#E8473F":"rgba(255,255,255,0.05)",
            border:`1px solid ${filter===c?"#E8473F":"rgba(255,255,255,0.09)"}`,
            color:filter===c?"#fff":"rgba(255,255,255,0.45)",
            fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:F}}>{c}</button>
        ))}
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"10px 16px 80px",display:"flex",flexDirection:"column",gap:8}}>
        {filtered.map(n=>(
          <div key={n.id} style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",
            borderRadius:12,padding:"12px 14px",borderLeft:`3px solid ${sc(n.severity)}`}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
              <Jersey team={n.team} size={28} number={null}/>
              <div style={{flex:1}}>
                <div style={{fontSize:12,fontWeight:800,color:"#fff",fontFamily:F,lineHeight:1.2}}>{n.title}</div>
                <div style={{fontSize:9,color:"rgba(255,255,255,0.4)",marginTop:2}}>
                  {n.player} · {n.pos} · {n.time}
                  <span style={{marginLeft:6,padding:"1px 6px",borderRadius:3,
                    background:sc(n.severity)+"22",color:sc(n.severity),fontSize:8,fontWeight:700}}>{n.category}</span>
                </div>
              </div>
            </div>
            <div style={{fontSize:11,color:"rgba(255,255,255,0.65)",lineHeight:1.55}}>{n.body}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Games Page ───────────────────────────────────────────────────────────────
const NFL_TEAMS=["ARI","ATL","BAL","BUF","CAR","CHI","CIN","CLE","DAL","DEN","DET","GB","HOU","IND","JAX","KC","LAC","LAR","LV","MIA","MIN","NE","NO","NYG","NYJ","PHI","PIT","SEA","SF","TB","TEN","WAS"];
const SCHEDULE=(()=>{
  const wks=[];
  for(let w=1;w<=18;w++){
    const games=[];
    const ts=[...NFL_TEAMS];
    while(ts.length>=2){
      const hi=Math.floor(Math.random()*ts.length);const h=ts.splice(hi,1)[0];
      const ai=Math.floor(Math.random()*ts.length);const a=ts.splice(ai,1)[0];
      const done=w<9;
      games.push({id:`${w}-${h}-${a}`,home:h,away:a,
        homeScore:done?Math.floor(Math.random()*28)+10:null,
        awayScore:done?Math.floor(Math.random()*28)+10:null,
        time:done?"Final":["1:00 PM","4:05 PM","4:25 PM","8:20 PM","3:25 PM"][Math.floor(Math.random()*5)],
        network:["CBS","FOX","NBC","ESPN","NFL"][Math.floor(Math.random()*5)]});
    }
    wks.push({week:w,games});
  }
  return wks;
})();

function GamesPage({onBack}){
  const [week,setWeek]=useState(8);
  const wk=SCHEDULE[week-1];
  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden",
      background:"linear-gradient(180deg,#12082E 0%,#0E0A1F 100%)"}}>
      <TopBar title="Schedule" back onBack={onBack}/>
      <div style={{padding:"8px 16px",borderBottom:"1px solid rgba(255,255,255,0.07)",flexShrink:0,
        display:"flex",alignItems:"center",gap:10}}>
        <button onClick={()=>setWeek(w=>Math.max(1,w-1))} style={{background:"rgba(255,255,255,0.06)",
          border:"none",borderRadius:8,color:"#fff",cursor:"pointer",fontSize:16,padding:"5px 11px",fontFamily:F,fontWeight:800}}>‹</button>
        <div style={{flex:1,textAlign:"center"}}>
          <div style={{fontSize:16,fontWeight:800,color:"#fff",fontFamily:F}}>Week {week}</div>
          <div style={{fontSize:9,color:"rgba(255,255,255,0.4)",marginTop:1}}>{week<9?"Final Results":"Upcoming"}</div>
        </div>
        <button onClick={()=>setWeek(w=>Math.min(18,w+1))} style={{background:"rgba(255,255,255,0.06)",
          border:"none",borderRadius:8,color:"#fff",cursor:"pointer",fontSize:16,padding:"5px 11px",fontFamily:F,fontWeight:800}}>›</button>
      </div>
      <div style={{padding:"6px 16px",borderBottom:"1px solid rgba(255,255,255,0.06)",
        display:"flex",gap:3,overflowX:"auto",flexShrink:0}}>
        {Array.from({length:18},(_,i)=>i+1).map(w=>(
          <button key={w} onClick={()=>setWeek(w)} style={{width:22,height:22,borderRadius:4,flexShrink:0,
            background:w===week?"#E8473F":"rgba(255,255,255,0.06)",
            border:`1px solid ${w===week?"#E8473F":"rgba(255,255,255,0.1)"}`,
            color:w===week?"#fff":"rgba(255,255,255,0.38)",
            fontSize:8,fontWeight:700,cursor:"pointer",fontFamily:F}}>{w}</button>
        ))}
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"8px 16px 80px",display:"flex",flexDirection:"column",gap:6}}>
        {wk?.games.map(g=>{
          const hm=TM[g.home]||{p:"#555"},am=TM[g.away]||{p:"#555"};
          const final=g.homeScore!==null;
          const hw=final&&g.homeScore>g.awayScore,aw=final&&g.awayScore>g.homeScore;
          return(
            <div key={g.id} style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:12,padding:"11px 14px"}}>
              <div style={{display:"flex",alignItems:"center"}}>
                <div style={{flex:1,display:"flex",alignItems:"center",gap:7}}>
                  <div style={{width:30,height:30,borderRadius:6,background:`${am.p}33`,border:`1px solid ${am.p}44`,
                    display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,fontWeight:800,color:am.p,fontFamily:F,flexShrink:0}}>{g.away}</div>
                  <div>
                    <div style={{fontSize:12,fontWeight:aw?800:600,color:aw?"#fff":"rgba(255,255,255,0.65)",fontFamily:F}}>{g.away}</div>
                    <div style={{fontSize:8,color:"rgba(255,255,255,0.35)"}}>Away</div>
                  </div>
                </div>
                <div style={{textAlign:"center",padding:"0 8px",minWidth:72}}>
                  {final?(
                    <div style={{display:"flex",alignItems:"center",gap:5,justifyContent:"center"}}>
                      <div style={{fontSize:20,fontWeight:800,color:aw?"#fff":"rgba(255,255,255,0.45)",fontFamily:F}}>{g.awayScore}</div>
                      <div style={{fontSize:9,color:"rgba(255,255,255,0.3)",fontWeight:700}}>–</div>
                      <div style={{fontSize:20,fontWeight:800,color:hw?"#fff":"rgba(255,255,255,0.45)",fontFamily:F}}>{g.homeScore}</div>
                    </div>
                  ):(
                    <div>
                      <div style={{fontSize:12,fontWeight:800,color:"#FBBF24",fontFamily:F}}>{g.time}</div>
                      <div style={{fontSize:8,color:"rgba(255,255,255,0.4)"}}>{g.network}</div>
                    </div>
                  )}
                  <div style={{fontSize:7,color:"rgba(255,255,255,0.28)",marginTop:1}}>{final?"Final":`WK${week}`}</div>
                </div>
                <div style={{flex:1,display:"flex",alignItems:"center",gap:7,justifyContent:"flex-end"}}>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontSize:12,fontWeight:hw?800:600,color:hw?"#fff":"rgba(255,255,255,0.65)",fontFamily:F}}>{g.home}</div>
                    <div style={{fontSize:8,color:"rgba(255,255,255,0.35)"}}>Home</div>
                  </div>
                  <div style={{width:30,height:30,borderRadius:6,background:`${hm.p}33`,border:`1px solid ${hm.p}44`,
                    display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,fontWeight:800,color:hm.p,fontFamily:F,flexShrink:0}}>{g.home}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Tournament Page ──────────────────────────────────────────────────────────
function TournamentPage({onBack}){
  const td=TOURNAMENT_DATA;
  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden",
      background:"linear-gradient(180deg,#12082E 0%,#0E0A1F 100%)"}}>
      <TopBar title="Tournament" back onBack={onBack}/>
      {/* My match */}
      <div style={{padding:"12px 16px",borderBottom:"1px solid rgba(255,255,255,0.07)",flexShrink:0}}>
        <div style={{fontSize:9,color:"rgba(255,255,255,0.38)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:6}}>Your Match · {td.round}</div>
        <div style={{background:"rgba(232,71,63,0.1)",border:"1px solid rgba(232,71,63,0.25)",
          borderRadius:12,padding:"14px 16px"}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <div style={{flex:1}}>
              <div style={{fontSize:14,fontWeight:800,color:"#fff",fontFamily:F}}>Judah FC</div>
              <div style={{fontSize:9,color:"rgba(255,255,255,0.4)"}}>You</div>
            </div>
            <div style={{textAlign:"center"}}>
              <div style={{display:"flex",alignItems:"center",gap:8,justifyContent:"center"}}>
                <div style={{fontSize:28,fontWeight:800,color:"#4ADE80",fontFamily:F}}>{td.myMatch.myPts}</div>
                <div style={{fontSize:12,color:"rgba(255,255,255,0.3)"}}>vs</div>
                <div style={{fontSize:28,fontWeight:800,color:"rgba(255,255,255,0.6)",fontFamily:F}}>{td.myMatch.oppPts}</div>
              </div>
              <div style={{fontSize:9,color:"#4ADE80",fontWeight:700,fontFamily:F,marginTop:2}}>WINNING +26</div>
            </div>
            <div style={{flex:1,textAlign:"right"}}>
              <div style={{fontSize:14,fontWeight:800,color:"rgba(255,255,255,0.7)",fontFamily:F}}>{td.myMatch.opponent}</div>
              <div style={{fontSize:9,color:"rgba(255,255,255,0.4)"}}>Opponent</div>
            </div>
          </div>
        </div>
      </div>

      {/* Full bracket */}
      <div style={{flex:1,overflowY:"auto",padding:"10px 16px 80px"}}>
        <div style={{fontSize:9,color:"rgba(255,255,255,0.38)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:10}}>Full Bracket — {td.round}</div>
        <div style={{display:"flex",flexDirection:"column",gap:6}}>
          {td.bracket.map(match=>{
            const live=match.status==="live";
            const hw=live&&match.homePts>match.awayPts,aw=live&&match.awayPts>match.homePts;
            return(
              <div key={match.id} style={{background:match.you?"rgba(232,71,63,0.1)":"rgba(255,255,255,0.04)",
                border:`1px solid ${match.you?"rgba(232,71,63,0.3)":"rgba(255,255,255,0.08)"}`,
                borderRadius:11,padding:"11px 14px"}}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:4}}>
                  <div style={{fontSize:8,color:live?"#4ADE80":"rgba(255,255,255,0.35)",fontWeight:700,fontFamily:F,letterSpacing:"0.08em",textTransform:"uppercase"}}>
                    {live?"Live":"Upcoming"}{match.you?" · Your Match":""}
                  </div>
                </div>
                <div style={{display:"flex",alignItems:"center",gap:8}}>
                  <div style={{flex:1,fontSize:12,fontWeight:hw?800:600,color:hw?"#fff":"rgba(255,255,255,0.65)",fontFamily:F}}>{match.home}</div>
                  {live?(
                    <div style={{display:"flex",gap:6,alignItems:"center"}}>
                      <span style={{fontSize:15,fontWeight:800,color:hw?"#4ADE80":"rgba(255,255,255,0.6)",fontFamily:F}}>{match.homePts}</span>
                      <span style={{fontSize:10,color:"rgba(255,255,255,0.3)"}}>–</span>
                      <span style={{fontSize:15,fontWeight:800,color:aw?"#4ADE80":"rgba(255,255,255,0.6)",fontFamily:F}}>{match.awayPts}</span>
                    </div>
                  ):(
                    <div style={{fontSize:11,color:"rgba(255,255,255,0.35)",fontFamily:F}}>vs</div>
                  )}
                  <div style={{flex:1,textAlign:"right",fontSize:12,fontWeight:aw?800:600,color:aw?"#fff":"rgba(255,255,255,0.65)",fontFamily:F}}>{match.away}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Leagues Screen ───────────────────────────────────────────────────────────
const LEAGUES_DATA=[
  {id:1,name:"Overall",        type:"public",subtype:"overall", members:48291,rank:1,  pts:487,topScore:487,table:[{rank:1,name:"Judah FC",pts:487,gwPts:124,you:true},{rank:2,name:"Ali Club",pts:461,gwPts:118,you:false},{rank:3,name:"Harsh United",pts:438,gwPts:109,you:false},{rank:4,name:"Night Owls",pts:412,gwPts:103,you:false},{rank:5,name:"Sando FC",pts:399,gwPts:98,you:false}]},
  {id:2,name:"KC Chiefs Fans", type:"public",subtype:"team",    members:3214, rank:12, pts:487,topScore:521,table:[{rank:1,name:"ChiefKingdom",pts:521,gwPts:138,you:false},{rank:2,name:"RedKingdom",pts:509,gwPts:132,you:false},{rank:11,name:"...",pts:null,gwPts:null,you:false},{rank:12,name:"Judah FC",pts:487,gwPts:124,you:true},{rank:13,name:"MahomiesMVP",pts:481,gwPts:120,you:false}]},
  {id:3,name:"United States",  type:"public",subtype:"country", members:21450,rank:4,  pts:487,topScore:532,table:[{rank:1,name:"GridironGods",pts:532,gwPts:140,you:false},{rank:2,name:"EndZoneElite",pts:518,gwPts:135,you:false},{rank:3,name:"AmericaFirst",pts:501,gwPts:129,you:false},{rank:4,name:"Judah FC",pts:487,gwPts:124,you:true},{rank:5,name:"Penalty Flag",pts:471,gwPts:119,you:false}]},
  {id:4,name:"New York",       type:"public",subtype:"state",   members:1823, rank:2,  pts:487,topScore:501,table:[{rank:1,name:"EmpireFC",pts:501,gwPts:131,you:false},{rank:2,name:"Judah FC",pts:487,gwPts:124,you:true},{rank:3,name:"BrooklynBall",pts:443,gwPts:111,you:false}]},
  {id:5,name:"Friends League", type:"mini",  subtype:"mini",    members:8,    rank:2,  pts:487,topScore:501,code:"84729163",table:[{rank:1,name:"King's Court",pts:501,gwPts:131,you:false},{rank:2,name:"Judah FC",pts:487,gwPts:124,you:true},{rank:3,name:"Blitz Bros",pts:443,gwPts:111,you:false}]},
  {id:6,name:"Work Fantasy 2025",type:"mini",subtype:"mini",    members:14,   rank:4,  pts:487,topScore:528,code:"37164829",table:[{rank:1,name:"Gridiron Gods",pts:528,gwPts:138,you:false},{rank:2,name:"EndZone Elites",pts:512,gwPts:133,you:false},{rank:3,name:"Red Zone Rooks",pts:496,gwPts:127,you:false},{rank:4,name:"Judah FC",pts:487,gwPts:124,you:true}]},
];
const SL={overall:"Overall",team:"Favorite Team",country:"Country",state:"State",mini:"Mini League"};

function LeaguesScreen({userProfile, preSeason=true}){
  const [tab,setTab]=useState("public");
  const [active,setActive]=useState(null);
  const [showCreate,setShowCreate]=useState(false);
  const [showJoin,setShowJoin]=useState(false);
  const [joinCode,setJoinCode]=useState("");
  const [showTournament,setShowTournament]=useState(null);

  const myName = userProfile?.teamName || "My Team";
  const favTeam = userProfile?.favTeam;
  const country  = userProfile?.country;
  const state    = userProfile?.state;

  // Build public leagues dynamically from userProfile
  const PUBLIC_LEAGUES = [
    {id:1, name:"Overall",                       type:"public",subtype:"overall", members:48291,rank:1,  pts:preSeason?0:487,topScore:preSeason?0:487,
      table:[{rank:1,name:myName,pts:preSeason?0:487,gwPts:preSeason?0:124,you:true},{rank:2,name:"Ali Club",pts:preSeason?0:461,gwPts:preSeason?0:118,you:false},{rank:3,name:"GridironGods",pts:preSeason?0:438,gwPts:preSeason?0:109,you:false}]},
    favTeam && {id:2, name:`${favTeam} Fans`,     type:"public",subtype:"team",    members:3214, rank:preSeason?0:12, pts:preSeason?0:487,topScore:preSeason?0:521,
      table:[{rank:1,name:"ChiefKingdom",pts:preSeason?0:521,gwPts:preSeason?0:138,you:false},{rank:preSeason?1:12,name:myName,pts:preSeason?0:487,gwPts:preSeason?0:124,you:true}]},
    country && {id:3, name:country,               type:"public",subtype:"country", members:21450,rank:preSeason?0:4,  pts:preSeason?0:487,topScore:preSeason?0:532,
      table:[{rank:1,name:"GridironGods",pts:preSeason?0:532,gwPts:preSeason?0:140,you:false},{rank:preSeason?1:4,name:myName,pts:preSeason?0:487,gwPts:preSeason?0:124,you:true}]},
    state && {id:4, name:state,                   type:"public",subtype:"state",   members:1823, rank:preSeason?0:2,  pts:preSeason?0:487,topScore:preSeason?0:501,
      table:[{rank:1,name:"EmpireFC",pts:preSeason?0:501,gwPts:preSeason?0:131,you:false},{rank:preSeason?1:2,name:myName,pts:preSeason?0:487,gwPts:preSeason?0:124,you:true}]},
  ].filter(Boolean);

  const MINI_LEAGUES = [
    {id:5,name:"Friends League",    type:"mini",subtype:"mini",members:8, rank:preSeason?0:2,pts:preSeason?0:487,topScore:preSeason?0:501,code:"84729163",
      table:[{rank:1,name:"King's Court",pts:preSeason?0:501,gwPts:preSeason?0:131,you:false},{rank:preSeason?1:2,name:myName,pts:preSeason?0:487,gwPts:preSeason?0:124,you:true}]},
    {id:6,name:"Work Fantasy 2025",type:"mini",subtype:"mini",members:14,rank:preSeason?0:4,pts:preSeason?0:487,topScore:preSeason?0:528,code:"37164829",
      table:[{rank:1,name:"Gridiron Gods",pts:preSeason?0:528,gwPts:preSeason?0:138,you:false},{rank:preSeason?1:4,name:myName,pts:preSeason?0:487,gwPts:preSeason?0:124,you:true}]},
  ];

  const allLeagues=[...PUBLIC_LEAGUES,...MINI_LEAGUES];
  const filtered=tab==="public"?PUBLIC_LEAGUES:MINI_LEAGUES;
  const detail=active?allLeagues.find(l=>l.id===active):null;

  if(showTournament) return <LeagueTournamentPage league={showTournament} onBack={()=>setShowTournament(null)}/>;

  if(showCreate) return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden"}}>
      <TopBar title="Create League" back onBack={()=>setShowCreate(false)}/>
      <div style={{flex:1,overflowY:"auto",padding:"20px 16px 80px"}}>
        <div style={{marginBottom:14}}>
          <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:6}}>League Name</div>
          <input placeholder="e.g. Friday Night Football" style={{width:"100%",padding:"11px 12px",
            background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.12)",
            borderRadius:9,color:"#fff",fontSize:13,outline:"none",boxSizing:"border-box",fontFamily:F}}/>
        </div>
        <div style={{marginBottom:14}}>
          <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:6}}>League Image</div>
          <div style={{width:"100%",height:88,border:"2px dashed rgba(255,255,255,0.15)",borderRadius:10,
            display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",cursor:"pointer",gap:5,background:"rgba(255,255,255,0.03)"}}>
            <div style={{width:26,height:26,borderRadius:6,background:"rgba(232,71,63,0.15)",border:"1px solid rgba(232,71,63,0.3)",
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:"#E8473F",fontWeight:800}}>+</div>
            <div style={{fontSize:10,color:"rgba(255,255,255,0.28)",fontFamily:F}}>Upload photo (optional)</div>
          </div>
        </div>
        <div style={{marginBottom:16}}>
          <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:6}}>Max Members</div>
          <div style={{display:"flex",gap:5}}>
            {[8,12,16,20,"Unlimited"].map(n=>(
              <button key={n} style={{flex:1,padding:"8px 3px",borderRadius:7,
                background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",
                color:"rgba(255,255,255,0.6)",fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:F}}>{n}</button>
            ))}
          </div>
        </div>
        <div style={{background:"rgba(74,222,128,0.07)",border:"1px solid rgba(74,222,128,0.2)",borderRadius:10,padding:"12px 14px",marginBottom:20}}>
          <div style={{fontSize:9,color:"rgba(255,255,255,0.38)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:4}}>Your Join Code</div>
          <div style={{fontSize:28,fontWeight:800,color:"#4ADE80",fontFamily:F,letterSpacing:"0.2em"}}>2846 1973</div>
          <div style={{fontSize:10,color:"rgba(255,255,255,0.35)",marginTop:3}}>Share this 8-digit code to invite friends</div>
        </div>
        <button style={{width:"100%",padding:"13px",background:"linear-gradient(135deg,#E8473F,#C73232)",border:"none",
          borderRadius:11,color:"#fff",fontSize:13,fontWeight:800,letterSpacing:"0.08em",textTransform:"uppercase",cursor:"pointer",fontFamily:F}}>Create League</button>
      </div>
    </div>
  );

  if(showJoin) return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden"}}>
      <TopBar title="Join League" back onBack={()=>setShowJoin(false)}/>
      <div style={{flex:1,padding:"24px 16px",display:"flex",flexDirection:"column",gap:14}}>
        <div style={{fontSize:12,color:"rgba(255,255,255,0.45)",textAlign:"center",lineHeight:1.6}}>Enter the 8-digit code from your league creator</div>
        <input value={joinCode} onChange={e=>setJoinCode(e.target.value.replace(/\D/g,"").slice(0,8))} placeholder="e.g. 28461973" maxLength={8}
          style={{width:"100%",padding:"14px 12px",background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.12)",
            borderRadius:9,color:"#fff",fontSize:24,fontWeight:800,outline:"none",boxSizing:"border-box",
            fontFamily:F,letterSpacing:"0.25em",textAlign:"center"}}/>
        <button style={{width:"100%",padding:"13px",
          background:joinCode.length===8?"linear-gradient(135deg,#E8473F,#C73232)":"rgba(255,255,255,0.08)",
          border:"none",borderRadius:11,color:joinCode.length===8?"#fff":"rgba(255,255,255,0.3)",
          fontSize:13,fontWeight:800,letterSpacing:"0.08em",textTransform:"uppercase",
          cursor:joinCode.length===8?"pointer":"not-allowed",fontFamily:F}}>Join League</button>
      </div>
    </div>
  );

  if(detail) return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden"}}>
      <div style={{padding:"12px 16px",borderBottom:"1px solid rgba(255,255,255,0.07)",display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
        <button onClick={()=>setActive(null)} style={{background:"none",border:"none",color:"rgba(255,255,255,0.5)",cursor:"pointer",fontSize:20,padding:0,lineHeight:1}}>←</button>
        <div style={{flex:1,display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:36,height:36,borderRadius:8,background:"linear-gradient(135deg,rgba(232,71,63,0.3),rgba(199,50,50,0.1))",
            border:"1px solid rgba(232,71,63,0.3)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
            <div style={{fontSize:9,fontWeight:800,color:"#E8473F",fontFamily:F}}>{detail.name.slice(0,2).toUpperCase()}</div>
          </div>
          <div>
            <div style={{fontSize:14,fontWeight:800,color:"#fff",fontFamily:F}}>{detail.name}</div>
            <div style={{fontSize:9,color:"rgba(255,255,255,0.38)",marginTop:1}}>{detail.members.toLocaleString()} managers · {SL[detail.subtype]}</div>
          </div>
        </div>
        <div style={{textAlign:"right"}}>
          <div style={{fontSize:8,color:"rgba(255,255,255,0.38)"}}>RANK</div>
          <div style={{fontSize:22,fontWeight:800,color:"#E8473F",fontFamily:F}}>#{detail.rank}</div>
        </div>
      </div>
      {detail.code&&<div style={{padding:"5px 16px",background:"rgba(74,222,128,0.06)",borderBottom:"1px solid rgba(74,222,128,0.15)"}}>
        <div style={{fontSize:9,color:"#4ADE80",fontWeight:700,letterSpacing:"0.08em"}}>JOIN CODE: {detail.code.slice(0,4)} {detail.code.slice(4)}</div>
      </div>}
      <div style={{display:"flex",flexShrink:0,borderBottom:"1px solid rgba(255,255,255,0.07)"}}>
        {[["Your Pts",detail.pts,"#E8473F"],["Top Score",detail.topScore,"#FBBF24"],["Members",detail.members.toLocaleString(),"rgba(255,255,255,0.7)"]].map(([l,v,c],i)=>(
          <div key={i} style={{flex:1,textAlign:"center",padding:"9px 4px",borderRight:i<2?"1px solid rgba(255,255,255,0.06)":"none"}}>
            <div style={{fontSize:16,fontWeight:800,color:c,fontFamily:F}}>{v}</div>
            <div style={{fontSize:8,color:"rgba(255,255,255,0.35)",marginTop:2,letterSpacing:"0.07em",textTransform:"uppercase"}}>{l}</div>
          </div>
        ))}
      </div>
      {/* Tournament button */}
      <button onClick={()=>setShowTournament(detail)} style={{margin:"8px 14px",padding:"10px 14px",
        background:"linear-gradient(135deg,rgba(129,140,248,0.15),rgba(99,102,241,0.08))",
        border:"1px solid rgba(129,140,248,0.3)",borderRadius:10,cursor:"pointer",
        display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
        <div style={{textAlign:"left"}}>
          <div style={{fontSize:12,fontWeight:800,color:"#818CF8",fontFamily:F,letterSpacing:"0.05em",textTransform:"uppercase"}}>Cup Tournament</div>
          <div style={{fontSize:10,color:"rgba(129,140,248,0.6)",marginTop:1}}>QF · Your match is live</div>
        </div>
        <div style={{fontSize:14,color:"rgba(129,140,248,0.6)"}}>›</div>
      </button>
      <div style={{flex:1,overflowY:"auto",paddingBottom:80}}>
        <div style={{display:"flex",padding:"6px 14px",borderBottom:"1px solid rgba(255,255,255,0.06)"}}>
          {["Rank","Manager","GW","Total"].map((h,i)=>(
            <div key={i} style={{flex:i===1?2:1,textAlign:i===1?"left":"right",fontSize:8,fontWeight:700,color:"rgba(255,255,255,0.3)",letterSpacing:"0.07em",fontFamily:F,textTransform:"uppercase"}}>{h}</div>
          ))}
        </div>
        {detail.table.map((row,i)=>(
          row.pts===null
            ?<div key={i} style={{padding:"5px 14px",fontSize:10,color:"rgba(255,255,255,0.22)",fontFamily:F,textAlign:"center"}}>· · ·</div>
            :<div key={i} style={{display:"flex",alignItems:"center",padding:"10px 14px",
                background:row.you?"rgba(232,71,63,0.09)":"transparent",borderBottom:"1px solid rgba(255,255,255,0.04)"}}>
              <div style={{flex:1,fontSize:12,fontWeight:800,fontFamily:F,color:row.rank===1?"#FBBF24":row.you?"#E8473F":"rgba(255,255,255,0.45)"}}>{row.rank}</div>
              <div style={{flex:2,fontSize:12,fontWeight:row.you?800:600,fontFamily:F,color:row.you?"#fff":"rgba(255,255,255,0.7)"}}>
                {row.name}{row.you&&<span style={{fontSize:8,color:"#E8473F",marginLeft:5}}>YOU</span>}
              </div>
              <div style={{flex:1,textAlign:"right",fontSize:11,fontWeight:700,color:"#FBBF24",fontFamily:F}}>{row.gwPts}</div>
              <div style={{flex:1,textAlign:"right",fontSize:12,fontWeight:800,color:"#fff",fontFamily:F}}>{row.pts}</div>
            </div>
        ))}
      </div>
    </div>
  );

  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden"}}>
      <div style={{display:"flex",padding:"0 16px",borderBottom:"1px solid rgba(255,255,255,0.07)",flexShrink:0}}>
        {[["public","Public"],["mini","Mini Leagues"]].map(([k,l])=>(
          <button key={k} onClick={()=>setTab(k)} style={{flex:1,padding:"11px 4px",background:"none",border:"none",
            cursor:"pointer",fontFamily:F,fontSize:12,fontWeight:700,letterSpacing:"0.05em",
            color:tab===k?"#fff":"rgba(255,255,255,0.38)",borderBottom:tab===k?"2px solid #E8473F":"2px solid transparent"}}>{l}</button>
        ))}
      </div>
      {tab==="mini"&&<div style={{display:"flex",gap:8,padding:"10px 16px",borderBottom:"1px solid rgba(255,255,255,0.07)",flexShrink:0}}>
        <button onClick={()=>setShowCreate(true)} style={{flex:1,padding:"9px",background:"linear-gradient(135deg,#E8473F,#C73232)",
          border:"none",borderRadius:9,color:"#fff",fontSize:12,fontWeight:800,letterSpacing:"0.07em",textTransform:"uppercase",cursor:"pointer",fontFamily:F}}>Create League</button>
        <button onClick={()=>setShowJoin(true)} style={{flex:1,padding:"9px",background:"rgba(255,255,255,0.05)",
          border:"1px solid rgba(255,255,255,0.12)",borderRadius:9,color:"rgba(255,255,255,0.75)",fontSize:12,fontWeight:800,
          letterSpacing:"0.07em",textTransform:"uppercase",cursor:"pointer",fontFamily:F}}>Join League</button>
      </div>}
      {tab==="public"&&<div style={{padding:"7px 16px",borderBottom:"1px solid rgba(255,255,255,0.06)",flexShrink:0}}>
        <div style={{fontSize:9,color:"rgba(255,255,255,0.28)",lineHeight:1.5}}>Auto-enrolled based on your profile — overall, favorite team, country and state.</div>
      </div>}
      <div style={{flex:1,overflowY:"auto",padding:"10px 16px",display:"flex",flexDirection:"column",gap:7,paddingBottom:80}}>
        {filtered.map(lg=>(
          <div key={lg.id} onClick={()=>setActive(lg.id)}
            style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:12,padding:"12px 13px",cursor:"pointer",display:"flex",alignItems:"center",gap:11}}>
            <div style={{width:42,height:42,borderRadius:9,flexShrink:0,background:"linear-gradient(135deg,rgba(232,71,63,0.22),rgba(199,50,50,0.08))",
              border:"1px solid rgba(232,71,63,0.25)",display:"flex",alignItems:"center",justifyContent:"center"}}>
              <div style={{fontSize:11,fontWeight:800,color:"#E8473F",fontFamily:F}}>{lg.name.slice(0,2).toUpperCase()}</div>
            </div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:13,fontWeight:800,color:"#fff",fontFamily:F,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{lg.name}</div>
              <div style={{fontSize:9,color:"rgba(255,255,255,0.38)",marginTop:2}}>{lg.members.toLocaleString()} managers{lg.type==="public"&&` · ${SL[lg.subtype]}`}</div>
            </div>
            <div style={{textAlign:"right",flexShrink:0}}>
              <div style={{fontSize:22,fontWeight:800,color:"#E8473F",fontFamily:F,lineHeight:1}}>#{lg.rank}</div>
              <div style={{fontSize:7,color:"rgba(255,255,255,0.35)",letterSpacing:"0.07em",textTransform:"uppercase"}}>Your Rank</div>
            </div>
            <div style={{color:"rgba(255,255,255,0.22)",fontSize:13}}>›</div>
          </div>
        ))}
        {filtered.length===0&&<div style={{textAlign:"center",padding:"40px 20px"}}>
          <div style={{fontSize:13,fontWeight:700,color:"rgba(255,255,255,0.35)",fontFamily:F}}>No mini leagues yet</div>
          <div style={{fontSize:10,color:"rgba(255,255,255,0.22)",marginTop:4}}>Create or join a league to get started</div>
        </div>}
      </div>
    </div>
  );
}

// ─── Home Screen ──────────────────────────────────────────────────────────────
function HomeScreen({onShowNews,onShowGames,onShowTournament,onShowShare,roster,userProfile,setUserProfile,liveScore=0,preSeason=true,currentWeek=1,hasCaptain=false}){
  const [showGWSummary,setShowGWSummary]=useState(false);
  const demoRoster=roster||INIT_ROSTER;
  const teamName=userProfile?.teamName||"My Team";
  const teamPhoto=userProfile?.teamPhoto||null;
  const favTeam=userProfile?.favTeam;
  const country=userProfile?.country;
  const state=userProfile?.state;
  const initials=teamName.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();
  const subtitle=[favTeam&&`${favTeam} Fan`,state||country].filter(Boolean).join(" · ");

  return(
    <div style={{overflowY:"auto",paddingBottom:80}}>
      <div style={{padding:"14px 16px 12px",
        background:"linear-gradient(135deg,rgba(232,71,63,0.13) 0%,transparent 60%)",
        borderBottom:"1px solid rgba(255,255,255,0.06)"}}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
          {/* Tappable team photo — opens device photo library */}
          <label style={{width:52,height:52,borderRadius:12,flexShrink:0,cursor:"pointer",
            background:teamPhoto?`url(${teamPhoto}) center/cover no-repeat`:"linear-gradient(135deg,rgba(232,71,63,0.3),rgba(199,50,50,0.1))",
            backgroundSize:"cover",
            border:"2px solid rgba(232,71,63,0.4)",
            display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
            position:"relative",overflow:"hidden"}}>
            {!teamPhoto&&<div style={{fontSize:16,fontWeight:800,color:"#E8473F",fontFamily:F}}>{initials||"?"}</div>}
            <div style={{position:"absolute",bottom:0,left:0,right:0,background:"rgba(0,0,0,0.5)",
              fontSize:6,fontWeight:700,color:"rgba(255,255,255,0.85)",textAlign:"center",
              padding:"2px 0",fontFamily:F,letterSpacing:"0.05em"}}>EDIT</div>
            <input type="file" accept="image/*" style={{display:"none"}}
              onChange={e=>{
                const file=e.target.files[0];
                if(file&&setUserProfile){const url=URL.createObjectURL(file);setUserProfile(prev=>({...prev,teamPhoto:url}));}
              }}/>
          </label>
          <div style={{flex:1}}>
            <div style={{fontSize:24,fontWeight:800,color:"#fff",fontFamily:F,lineHeight:1}}>{teamName}</div>
            {subtitle&&<div style={{fontSize:10,color:"rgba(255,255,255,0.4)",marginTop:3}}>{subtitle}</div>}
          </div>
        </div>
        {/* 3 stat boxes — middle one is clickable */}
        <div style={{display:"flex",gap:8}}>
          <div style={{flex:1,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:11,padding:"12px 6px",textAlign:"center"}}>
            <div style={{fontSize:34,fontWeight:800,color:"rgba(255,255,255,0.75)",fontFamily:F,lineHeight:1}}>{preSeason?"—":"94"}</div>
            <div style={{fontSize:8,color:"rgba(255,255,255,0.38)",marginTop:4,letterSpacing:"0.08em",textTransform:"uppercase"}}>Avg Score</div>
          </div>
          <button onClick={()=>setShowGWSummary(true)} style={{flex:1,background:"rgba(232,71,63,0.12)",
            border:"2px solid rgba(232,71,63,0.4)",borderRadius:11,padding:"12px 6px",textAlign:"center",
            cursor:"pointer",position:"relative"}}>
            <div style={{fontSize:34,fontWeight:800,color:"#E8473F",fontFamily:F,lineHeight:1}}>{liveScore}</div>
            <div style={{fontSize:8,color:"rgba(255,255,255,0.5)",marginTop:4,letterSpacing:"0.08em",textTransform:"uppercase"}}>My Score</div>
            <div style={{fontSize:7,color:"rgba(232,71,63,0.7)",marginTop:2,fontFamily:F}}>tap for details</div>
          </button>
          <div style={{flex:1,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(74,222,128,0.15)",borderRadius:11,padding:"12px 6px",textAlign:"center"}}>
            <div style={{fontSize:34,fontWeight:800,color:"#4ADE80",fontFamily:F,lineHeight:1}}>{preSeason?"—":"138"}</div>
            <div style={{fontSize:8,color:"rgba(255,255,255,0.38)",marginTop:4,letterSpacing:"0.08em",textTransform:"uppercase"}}>Top Score</div>
          </div>
        </div>
      </div>

      {/* Deadline with live countdown */}
      <div style={{margin:"12px 16px 0",background:"rgba(251,191,36,0.07)",border:"1px solid rgba(251,191,36,0.2)",borderRadius:11,padding:"12px 16px"}}>
        <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:8,textAlign:"center"}}>{preSeason?"WK1":`WK${currentWeek}`} Waiver Deadline</div>
        <DeadlineCountdown/>
        <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",marginTop:6,textAlign:"center",fontFamily:F}}>
          1 free waiver available · Friday 5:45 AM
        </div>
      </div>

      {showGWSummary&&<GWSummaryModal roster={demoRoster} onClose={()=>setShowGWSummary(false)} activeChip={null} onShowShare={onShowShare} currentWeek={currentWeek} preSeason={preSeason}/>}
      {/* Feature buttons - full width stacked */}
      <div style={{margin:"12px 16px 0",display:"flex",flexDirection:"column",gap:8}}>
        <button onClick={onShowNews} style={{width:"100%",padding:"14px 16px",background:"rgba(255,255,255,0.05)",
          border:"1px solid rgba(255,255,255,0.1)",borderRadius:10,cursor:"pointer",
          display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:32,height:32,borderRadius:7,background:"rgba(248,113,113,0.15)",
            border:"1px solid rgba(248,113,113,0.3)",display:"flex",alignItems:"center",
            justifyContent:"center",fontSize:14,color:"#F87171",fontWeight:800,fontFamily:F,flexShrink:0}}>N</div>
          <div style={{textAlign:"left"}}>
            <div style={{fontSize:13,fontWeight:700,color:"#fff",fontFamily:F,letterSpacing:"0.05em",textTransform:"uppercase"}}>News</div>
            <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",marginTop:1}}>Injuries, previews and waiver wire updates</div>
          </div>
          <div style={{marginLeft:"auto",color:"rgba(255,255,255,0.25)",fontSize:14}}>›</div>
        </button>
        <button onClick={onShowGames} style={{width:"100%",padding:"14px 16px",background:"rgba(255,255,255,0.05)",
          border:"1px solid rgba(255,255,255,0.1)",borderRadius:10,cursor:"pointer",
          display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:32,height:32,borderRadius:7,background:"rgba(74,222,128,0.15)",
            border:"1px solid rgba(74,222,128,0.3)",display:"flex",alignItems:"center",
            justifyContent:"center",fontSize:14,color:"#4ADE80",fontWeight:800,fontFamily:F,flexShrink:0}}>G</div>
          <div style={{textAlign:"left"}}>
            <div style={{fontSize:13,fontWeight:700,color:"#fff",fontFamily:F,letterSpacing:"0.05em",textTransform:"uppercase"}}>Games</div>
            <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",marginTop:1}}>NFL schedule, scores and results weeks 1–18</div>
          </div>
          <div style={{marginLeft:"auto",color:"rgba(255,255,255,0.25)",fontSize:14}}>›</div>
        </button>
        <button onClick={onShowTournament} style={{width:"100%",padding:"14px 16px",
          background:"rgba(129,140,248,0.08)",border:"1px solid rgba(129,140,248,0.25)",borderRadius:10,cursor:"pointer",
          display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:32,height:32,borderRadius:7,background:"rgba(129,140,248,0.2)",
            border:"1px solid rgba(129,140,248,0.4)",display:"flex",alignItems:"center",
            justifyContent:"center",fontSize:14,color:"#818CF8",fontWeight:800,fontFamily:F,flexShrink:0}}>T</div>
          <div style={{textAlign:"left"}}>
            <div style={{fontSize:13,fontWeight:700,color:"#818CF8",fontFamily:F,letterSpacing:"0.05em",textTransform:"uppercase"}}>Tournament</div>
            <div style={{fontSize:10,color:"rgba(129,140,248,0.7)",marginTop:1}}>First String Cup — Round of 16 live</div>
          </div>
          <div style={{marginLeft:"auto",color:"rgba(129,140,248,0.4)",fontSize:14}}>›</div>
        </button>
      </div>
    </div>
  );
}

// ─── Profile Screen ───────────────────────────────────────────────────────────
function ProfileScreen({onShowWaiverHistory,onShowNotifications,onShowAppIcon,userProfile,setUserProfile,preSeason=true,liveScore=0}){
  const [tab,setTab]=useState("season");
  const chips=[{name:"Bench Boost",status:"available"},{name:"Triple Captain",status:"available"},{name:"Wildcard",status:"available"},{name:"Free Hit",status:"used",usedIn:"WK6"}];
  const gwH=preSeason?[]:[{wk:1,pts:68},{wk:2,pts:74},{wk:3,pts:91},{wk:4,pts:55},{wk:5,pts:82},{wk:6,pts:103},{wk:7,pts:114},{wk:8,pts:124}];
  const maxGW=Math.max(...gwH.map(g=>g.pts));
  const sh=[{season:"2022/23",pts:1057,rank:"10,876,500"},{season:"2023/24",pts:1637,rank:"8,794,586"},{season:"2024/25",pts:487,rank:"312,401"}];

  const teamName=userProfile?.teamName||"My Team";
  const country=userProfile?.country||"";
  const state=userProfile?.state||"";
  const favTeam=userProfile?.favTeam||"";
  const teamPhoto=userProfile?.teamPhoto||null;
  const photoBgColors=["#E8473F","#4ADE80","#FBBF24","#818CF8","#34D399"];
  const photoBg=photoBgColors[userProfile?.photoBg||0];
  const initials=teamName.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();
  const location=[state,country].filter(Boolean).join(" · ");

  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden"}}>
      <div style={{padding:"14px 16px 10px",borderBottom:"1px solid rgba(255,255,255,0.07)",
        background:"linear-gradient(135deg,rgba(232,71,63,0.1) 0%,transparent 60%)",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            {/* Team photo — tappable, opens photo library */}
            <label style={{width:46,height:46,borderRadius:"50%",cursor:"pointer",flexShrink:0,position:"relative",
              background:teamPhoto?`url(${teamPhoto}) center/cover no-repeat`:"linear-gradient(135deg,#E8473F,#C73232)",
              backgroundSize:"cover",
              display:"flex",alignItems:"center",justifyContent:"center",overflow:"hidden"}}>
              {!teamPhoto&&<div style={{fontSize:14,fontWeight:800,color:"#fff",fontFamily:F}}>{initials||"?"}</div>}
              <div style={{position:"absolute",bottom:0,left:0,right:0,background:"rgba(0,0,0,0.45)",
                fontSize:6,fontWeight:700,color:"rgba(255,255,255,0.8)",textAlign:"center",
                padding:"2px 0",fontFamily:F}}>EDIT</div>
              <input type="file" accept="image/*" style={{display:"none"}}
                onChange={e=>{
                  const file=e.target.files[0];
                  if(file&&setUserProfile){const url=URL.createObjectURL(file);setUserProfile(prev=>({...prev,teamPhoto:url}));}
                }}/>
            </label>
            <div>
              <div style={{fontSize:16,fontWeight:800,color:"#fff",fontFamily:F}}>{teamName}</div>
              {location&&<div style={{fontSize:9,color:"rgba(255,255,255,0.45)",marginTop:1}}>{location}</div>}
            </div>
          </div>
          <button style={{padding:"6px 11px",background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.12)",
            borderRadius:8,color:"rgba(255,255,255,0.65)",fontSize:10,fontWeight:700,cursor:"pointer",
            fontFamily:F,letterSpacing:"0.06em",textTransform:"uppercase"}}>Manage</button>
        </div>
        {favTeam&&<div style={{fontSize:10,fontWeight:700,color:"rgba(255,255,255,0.4)",marginTop:6,fontFamily:F}}>{teamName} · {favTeam} Fan</div>}
      </div>
      <div style={{display:"flex",flexShrink:0,borderBottom:"1px solid rgba(255,255,255,0.07)"}}>
        {[["season","Current Season"],["manager","Manager Profile"]].map(([k,l])=>(
          <button key={k} onClick={()=>setTab(k)} style={{flex:1,padding:"10px 4px",background:"none",border:"none",cursor:"pointer",
            fontFamily:F,fontSize:11,fontWeight:700,letterSpacing:"0.05em",
            color:tab===k?"#fff":"rgba(255,255,255,0.38)",borderBottom:tab===k?"2px solid #E8473F":"2px solid transparent"}}>{l}</button>
        ))}
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"14px 16px 80px"}}>
        {tab==="season"&&(
          <div>
            <div style={{fontSize:10,fontWeight:800,color:"rgba(255,255,255,0.45)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:9}}>Team Overview</div>
            <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:12,overflow:"hidden",marginBottom:14}}>
              {[
                ["Gameweek Points", preSeason?"0":"124","#FBBF24"],
                ["Overall Points",  preSeason?"0":"487","#fff"],
                ["Overall Rank",    preSeason?"Unranked":"312,401","#fff"],
                ["Free Waivers",    "∞","#4ADE80"],
                ["Waivers This Week","0","#fff"],
                ["Bank","$15.0M","#FBBF24"],
                ["Squad Value","$63.8M","#fff"]
              ].map(([l,v,c],i,a)=>(
                <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 13px",borderBottom:i<a.length-1?"1px solid rgba(255,255,255,0.05)":"none"}}>
                  <span style={{fontSize:12,color:"rgba(255,255,255,0.52)"}}>{l}</span>
                  <span style={{fontSize:13,fontWeight:800,color:c,fontFamily:F}}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{fontSize:10,fontWeight:800,color:"rgba(255,255,255,0.45)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:9}}>Chips</div>
            <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:12,overflow:"hidden",marginBottom:14}}>
              {chips.map((c,i)=>(
                <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 13px",borderBottom:i<chips.length-1?"1px solid rgba(255,255,255,0.05)":"none"}}>
                  <span style={{fontSize:12,color:"rgba(255,255,255,0.52)"}}>{c.name}</span>
                  <span style={{padding:"3px 9px",borderRadius:5,fontSize:10,fontWeight:800,fontFamily:F,letterSpacing:"0.05em",textTransform:"uppercase",
                    background:c.status==="available"?"rgba(74,222,128,0.14)":"rgba(248,113,113,0.14)",
                    border:`1px solid ${c.status==="available"?"rgba(74,222,128,0.38)":"rgba(248,113,113,0.38)"}`,
                    color:c.status==="available"?"#4ADE80":"#F87171"}}>
                    {c.status==="available"?"Available":c.usedIn?`Used ${c.usedIn}`:"Used"}
                  </span>
                </div>
              ))}
            </div>
            <button style={{width:"100%",padding:"12px",background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",
              borderRadius:10,color:"rgba(255,255,255,0.75)",fontSize:12,fontWeight:800,letterSpacing:"0.08em",
              textTransform:"uppercase",cursor:"pointer",fontFamily:F,marginBottom:6}}>Gameweek History</button>
            <button onClick={onShowWaiverHistory} style={{width:"100%",padding:"12px",background:"rgba(255,255,255,0.05)",
              border:"1px solid rgba(255,255,255,0.1)",borderRadius:10,color:"rgba(255,255,255,0.75)",
              fontSize:12,fontWeight:800,letterSpacing:"0.08em",textTransform:"uppercase",cursor:"pointer",fontFamily:F,marginBottom:6,
              display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <span>Waiver History</span><span style={{color:"rgba(255,255,255,0.3)"}}>›</span>
            </button>
            <button onClick={onShowNotifications} style={{width:"100%",padding:"12px",background:"rgba(255,255,255,0.05)",
              border:"1px solid rgba(255,255,255,0.1)",borderRadius:10,color:"rgba(255,255,255,0.75)",
              fontSize:12,fontWeight:800,letterSpacing:"0.08em",textTransform:"uppercase",cursor:"pointer",fontFamily:F,marginBottom:6,
              display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <span>Notifications</span><span style={{color:"rgba(255,255,255,0.3)"}}>›</span>
            </button>
            <button onClick={onShowAppIcon} style={{width:"100%",padding:"12px",background:"rgba(255,255,255,0.05)",
              border:"1px solid rgba(255,255,255,0.1)",borderRadius:10,color:"rgba(255,255,255,0.75)",
              fontSize:12,fontWeight:800,letterSpacing:"0.08em",textTransform:"uppercase",cursor:"pointer",fontFamily:F,marginBottom:14,
              display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <span>App Icon</span><span style={{color:"rgba(255,255,255,0.3)"}}>›</span>
            </button>
            <div style={{fontSize:10,fontWeight:800,color:"rgba(255,255,255,0.45)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:9}}>Points Per Week</div>
            <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:12,padding:"12px 14px"}}>
              <div style={{display:"flex",alignItems:"flex-end",gap:4,height:56}}>
                {gwH.map((g,i)=>(
                  <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
                    <div style={{fontSize:7,fontWeight:700,color:"#FBBF24",fontFamily:F}}>{g.pts}</div>
                    <div style={{width:"100%",background:"#E8473F",borderRadius:"2px 2px 0 0",height:`${(g.pts/maxGW)*36}px`,minHeight:3}}/>
                    <div style={{fontSize:7,color:"rgba(255,255,255,0.28)",fontFamily:F}}>W{g.wk}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {tab==="manager"&&(
          <div>
            <div style={{fontSize:10,fontWeight:800,color:"rgba(255,255,255,0.45)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:9}}>My Team Badge</div>
            <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:12,padding:"14px",marginBottom:14,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <div style={{width:68,height:68,borderRadius:10,background:"linear-gradient(135deg,rgba(232,71,63,0.2),rgba(199,50,50,0.05))",
                border:"2px dashed rgba(232,71,63,0.3)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:3}}>
                <div style={{width:22,height:22,borderRadius:5,background:"rgba(232,71,63,0.2)",border:"1px solid rgba(232,71,63,0.4)",
                  display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,color:"#E8473F",fontWeight:800}}>+</div>
                <div style={{fontSize:7,color:"rgba(255,255,255,0.28)",fontFamily:F}}>Generate</div>
              </div>
              <button style={{padding:"9px 14px",background:"linear-gradient(135deg,#E8473F,#C73232)",border:"none",borderRadius:9,
                color:"#fff",fontSize:11,fontWeight:800,letterSpacing:"0.06em",textTransform:"uppercase",cursor:"pointer",fontFamily:F}}>Generate Badge</button>
            </div>
            <div style={{fontSize:10,fontWeight:800,color:"rgba(255,255,255,0.45)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:9}}>Season History</div>
            <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:12,overflow:"hidden"}}>
              <div style={{display:"flex",padding:"7px 13px",borderBottom:"1px solid rgba(255,255,255,0.06)",background:"rgba(255,255,255,0.03)"}}>
                {["Season","Points","Rank"].map((h,i)=>(
                  <div key={i} style={{flex:i===2?1.3:1,textAlign:i===0?"left":"right",fontSize:8,fontWeight:700,
                    color:"rgba(255,255,255,0.32)",letterSpacing:"0.07em",fontFamily:F,textTransform:"uppercase"}}>{h}</div>
                ))}
              </div>
              {sh.map((row,i)=>(
                <div key={i} style={{display:"flex",padding:"10px 13px",borderBottom:i<sh.length-1?"1px solid rgba(255,255,255,0.05)":"none",
                  background:i===sh.length-1?"rgba(232,71,63,0.06)":"transparent"}}>
                  <div style={{flex:1,fontSize:12,fontWeight:i===sh.length-1?800:600,color:i===sh.length-1?"#fff":"rgba(255,255,255,0.6)",fontFamily:F}}>
                    {row.season}{i===sh.length-1&&<span style={{fontSize:7,color:"#E8473F",marginLeft:5}}>NOW</span>}
                  </div>
                  <div style={{flex:1,textAlign:"right",fontSize:13,fontWeight:800,color:"#FBBF24",fontFamily:F}}>{row.pts.toLocaleString()}</div>
                  <div style={{flex:1.3,textAlign:"right",fontSize:11,color:"rgba(255,255,255,0.5)",fontFamily:F}}>{row.rank}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Deadline Countdown ───────────────────────────────────────────────────────
function useCountdown(targetDate){
  const calc=()=>{
    const diff=new Date(targetDate)-new Date();
    if(diff<=0) return {d:0,h:0,m:0,s:0};
    return {
      d:Math.floor(diff/86400000),
      h:Math.floor((diff%86400000)/3600000),
      m:Math.floor((diff%3600000)/60000),
      s:Math.floor((diff%60000)/1000),
    };
  };
  const [t,setT]=useState(calc);
  useEffect(()=>{const id=setInterval(()=>setT(calc()),1000);return()=>clearInterval(id);},[]);
  return t;
}

function DeadlineCountdown(){
  // Set deadline ~2 days from now for demo
  const deadline=new Date(Date.now()+2*86400000+14*3600000+32*60000);
  const {d,h,m,s}=useCountdown(deadline);
  const urgent=d===0&&h<3;
  return(
    <div style={{display:"flex",alignItems:"center",gap:8,justifyContent:"center"}}>
      {[[d,"D"],[h,"H"],[m,"M"],[s,"S"]].map(([val,label])=>(
        <div key={label} style={{textAlign:"center"}}>
          <div style={{fontSize:20,fontWeight:800,color:urgent?"#F87171":"#FBBF24",fontFamily:F,lineHeight:1,minWidth:26}}>
            {String(val).padStart(2,"0")}
          </div>
          <div style={{fontSize:8,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em"}}>{label}</div>
        </div>
      ))}
    </div>
  );
}

// ─── Waiver History ───────────────────────────────────────────────────────────
function WaiverHistoryPage({onBack, waiverHistory=[]}){
  const allHistory = [...waiverHistory].reverse(); // newest first
  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden",
      background:"linear-gradient(180deg,#12082E 0%,#0E0A1F 100%)"}}>
      <TopBar title="Waiver History" back onBack={onBack}/>
      <div style={{flex:1,overflowY:"auto",padding:"12px 16px 80px",display:"flex",flexDirection:"column",gap:8}}>
        {allHistory.length===0&&(
          <div style={{textAlign:"center",padding:"40px 20px"}}>
            <div style={{fontSize:13,fontWeight:700,color:"rgba(255,255,255,0.35)",fontFamily:F}}>No waiver claims yet</div>
            <div style={{fontSize:10,color:"rgba(255,255,255,0.22)",marginTop:4}}>Your submitted waivers will appear here</div>
          </div>
        )}
        {allHistory.map((w,i)=>{
          const ok=w.status==="success";
          return(
            <div key={i} style={{background:"rgba(255,255,255,0.04)",
              border:`1px solid ${ok?"rgba(74,222,128,0.2)":"rgba(248,113,113,0.2)"}`,
              borderRadius:12,padding:"12px 14px",
              borderLeft:`3px solid ${ok?"#4ADE80":"#F87171"}`}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <div style={{fontSize:9,color:"rgba(255,255,255,0.38)",letterSpacing:"0.08em",textTransform:"uppercase"}}>{w.date||"Pre-Season"}</div>
                <div style={{padding:"2px 8px",borderRadius:4,fontSize:9,fontWeight:800,fontFamily:F,
                  background:ok?"rgba(74,222,128,0.15)":"rgba(248,113,113,0.15)",
                  border:`1px solid ${ok?"rgba(74,222,128,0.35)":"rgba(248,113,113,0.35)"}`,
                  color:ok?"#4ADE80":"#F87171",letterSpacing:"0.06em",textTransform:"uppercase"}}>
                  {ok?"Processed":"Failed"}
                </div>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <div style={{flex:1,display:"flex",alignItems:"center",gap:8}}>
                  <Jersey team={w.dropped.team} size={32} number={w.dropped.no}/>
                  <div>
                    <div style={{fontSize:11,fontWeight:700,color:"#F87171",fontFamily:F}}>{w.dropped.name}</div>
                    <div style={{fontSize:9,color:"rgba(255,255,255,0.38)"}}>{w.dropped.pos} · Dropped</div>
                  </div>
                </div>
                <div style={{color:"rgba(255,255,255,0.3)",fontSize:16}}>→</div>
                <div style={{flex:1,display:"flex",alignItems:"center",gap:8}}>
                  <Jersey team={w.claimed.team} size={32} number={w.claimed.no}/>
                  <div>
                    <div style={{fontSize:11,fontWeight:700,color:"#4ADE80",fontFamily:F}}>{w.claimed.name}</div>
                    <div style={{fontSize:9,color:"rgba(255,255,255,0.38)"}}>{w.claimed.pos} · Claimed</div>
                  </div>
                </div>
              </div>
              {w.note&&<div style={{marginTop:8,fontSize:10,color:"#F87171",fontFamily:F,fontStyle:"italic"}}>{w.note}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Share Screen ─────────────────────────────────────────────────────────────
function ShareScreen({onClose,roster,userProfile,liveScore=0,preSeason=true,currentWeek=1}){
  const teamName=userProfile?.teamName||"My Team";
  const starters=roster.filter(p=>!p.bench);
  const best=[...starters].sort((a,b)=>b.gwPts-a.gwPts)[0];
  const bm=TM[best?.team]||{p:"#E8473F"};
  return(
    <div style={{position:"fixed",inset:0,zIndex:500,background:"rgba(0,0,0,0.85)",backdropFilter:"blur(12px)",
      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:20}}
      onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{width:"100%",maxWidth:360,
        background:"linear-gradient(135deg,#1A0C38 0%,#12082E 100%)",
        borderRadius:20,border:"1px solid rgba(255,255,255,0.15)",overflow:"hidden"}}>
        {/* Card top */}
        <div style={{background:"linear-gradient(135deg,#E8473F,#C73232)",padding:"20px 20px 16px"}}>
          <div style={{fontSize:13,fontWeight:800,color:"rgba(255,255,255,0.8)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:4}}>First String Fantasy</div>
          <div style={{fontSize:14,fontWeight:800,color:"#fff",fontFamily:F,marginBottom:2}}>{teamName} · {preSeason?"Pre-Season":`Week ${currentWeek}`}</div>
          <div style={{fontSize:48,fontWeight:800,color:"#fff",fontFamily:F,lineHeight:1}}>{liveScore}</div>
          <div style={{fontSize:12,color:"rgba(255,255,255,0.7)",marginTop:2}}>points this week</div>
        </div>
        {/* Best player */}
        {best&&(
          <div style={{padding:"14px 20px",borderBottom:"1px solid rgba(255,255,255,0.07)",
            display:"flex",alignItems:"center",gap:12}}>
            <Jersey team={best.team} size={44} number={best.no} isCap={best.isCap}/>
            <div>
              <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em",textTransform:"uppercase"}}>Best Player</div>
              <div style={{fontSize:15,fontWeight:800,color:"#fff",fontFamily:F}}>{best.name}</div>
              <div style={{fontSize:12,color:bm.p,fontWeight:700,fontFamily:F}}>{best.isCap?best.gwPts*2:best.gwPts} pts{best.isCap?" (Captain)":""}</div>
            </div>
          </div>
        )}
        {/* Stats row */}
        <div style={{display:"flex",padding:"12px 20px",gap:0}}>
          {[["Season Total",preSeason?"0":"487","#E8473F"],["Overall Rank",preSeason?"Unranked":"312,401","#FBBF24"]].map(([l,v,c],i)=>(
            <div key={i} style={{flex:1,textAlign:"center",borderRight:i<2?"1px solid rgba(255,255,255,0.07)":"none"}}>
              <div style={{fontSize:15,fontWeight:800,color:c,fontFamily:F}}>{v}</div>
              <div style={{fontSize:8,color:"rgba(255,255,255,0.35)",marginTop:2,letterSpacing:"0.06em",textTransform:"uppercase"}}>{l}</div>
            </div>
          ))}
        </div>
        {/* Branding */}
        <div style={{padding:"10px 20px 16px",textAlign:"center"}}>
          <div style={{fontSize:10,color:"rgba(255,255,255,0.25)",fontFamily:F,letterSpacing:"0.06em"}}>
            firststring.app · Play now
          </div>
        </div>
        {/* Actions */}
        <div style={{display:"flex",gap:8,padding:"0 16px 16px"}}>
          <button style={{flex:1,padding:"12px",background:"linear-gradient(135deg,#E8473F,#C73232)",border:"none",
            borderRadius:10,color:"#fff",fontSize:12,fontWeight:800,letterSpacing:"0.06em",
            textTransform:"uppercase",cursor:"pointer",fontFamily:F}}>Share</button>
          <button onClick={onClose} style={{flex:1,padding:"12px",background:"rgba(255,255,255,0.07)",
            border:"1px solid rgba(255,255,255,0.12)",borderRadius:10,color:"rgba(255,255,255,0.7)",
            fontSize:12,fontWeight:800,letterSpacing:"0.06em",textTransform:"uppercase",cursor:"pointer",fontFamily:F}}>Close</button>
        </div>
      </div>
    </div>
  );
}

// ─── Notifications Page ───────────────────────────────────────────────────────
function NotificationsPage({onBack}){
  const [settings,setSettings]=useState({
    deadline:true, waiverResult:true, injuryAlert:true,
    scoreUpdate:false, leagueActivity:true, weeklyReminder:true,
  });
  const items=[
    {key:"deadline",      label:"Waiver Deadline",   desc:"Reminder 24h before each week's deadline"},
    {key:"waiverResult",  label:"Waiver Results",    desc:"When your waiver claim is processed"},
    {key:"injuryAlert",   label:"Injury Alerts",     desc:"When a player on your team gets injured"},
    {key:"scoreUpdate",   label:"Live Score Updates",desc:"Points as they score during games"},
    {key:"leagueActivity",label:"League Activity",   desc:"When someone in your league makes a move"},
    {key:"weeklyReminder",label:"Weekly Summary",    desc:"Your gameweek result every Tuesday"},
  ];
  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden",
      background:"linear-gradient(180deg,#12082E 0%,#0E0A1F 100%)"}}>
      <TopBar title="Notifications" back onBack={onBack}/>
      <div style={{flex:1,overflowY:"auto",padding:"14px 16px 80px"}}>
        <div style={{fontSize:11,color:"rgba(255,255,255,0.45)",marginBottom:16,lineHeight:1.5}}>
          Manage your push notification preferences. Deadline and injury alerts are recommended.
        </div>
        <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",
          borderRadius:12,overflow:"hidden"}}>
          {items.map((item,i)=>(
            <div key={item.key} style={{display:"flex",alignItems:"center",padding:"13px 14px",
              borderBottom:i<items.length-1?"1px solid rgba(255,255,255,0.05)":"none"}}>
              <div style={{flex:1}}>
                <div style={{fontSize:13,fontWeight:700,color:"#fff",fontFamily:F}}>{item.label}</div>
                <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",marginTop:2}}>{item.desc}</div>
              </div>
              <div onClick={()=>setSettings(s=>({...s,[item.key]:!s[item.key]}))}
                style={{width:44,height:24,borderRadius:12,cursor:"pointer",transition:"background 0.2s",
                  background:settings[item.key]?"#E8473F":"rgba(255,255,255,0.12)",
                  position:"relative",flexShrink:0}}>
                <div style={{width:18,height:18,borderRadius:"50%",background:"#fff",
                  position:"absolute",top:3,transition:"left 0.2s",
                  left:settings[item.key]?23:3,boxShadow:"0 1px 4px rgba(0,0,0,0.4)"}}/>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── App Icon Preview ─────────────────────────────────────────────────────────
function AppIconPage({onBack}){
  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden",
      background:"linear-gradient(180deg,#12082E 0%,#0E0A1F 100%)"}}>
      <TopBar title="App Icon" back onBack={onBack}/>
      <div style={{flex:1,overflowY:"auto",padding:"24px 16px 80px",display:"flex",flexDirection:"column",alignItems:"center",gap:24}}>
        {/* Main icon */}
        <div style={{width:120,height:120,borderRadius:28,
          background:"linear-gradient(135deg,#E8473F 0%,#C73232 50%,#9B1A1A 100%)",
          boxShadow:"0 8px 32px rgba(232,71,63,0.5)",
          display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:2}}>
          <div style={{fontSize:11,fontWeight:800,color:"rgba(255,255,255,0.9)",letterSpacing:"0.08em",fontFamily:F}}>FIRST</div>
          <div style={{fontSize:11,fontWeight:800,color:"rgba(255,255,255,0.9)",letterSpacing:"0.08em",fontFamily:F}}>STRING</div>
          <div style={{width:40,height:2,background:"rgba(255,255,255,0.5)",borderRadius:1,margin:"2px 0"}}/>
          <svg width="28" height="20" viewBox="0 0 44 32">
            <path d="M4 10 L0 18 L8 20 L10 14 Z" fill="rgba(255,255,255,0.8)"/>
            <path d="M40 10 L44 18 L36 20 L34 14 Z" fill="rgba(255,255,255,0.8)"/>
            <path d="M10 8 L8 20 L8 32 L36 32 L36 20 L34 8 L28 4 L26 10 L22 12 L18 10 L16 4 Z" fill="rgba(255,255,255,0.9)"/>
            <path d="M16 4 L18 10 L22 12 L26 10 L28 4 C26 2 18 2 16 4 Z" fill="rgba(255,255,255,0.6)"/>
          </svg>
        </div>
        <div style={{fontSize:14,fontWeight:700,color:"rgba(255,255,255,0.6)",fontFamily:F,letterSpacing:"0.08em"}}>FIRST STRING</div>

        {/* Size previews */}
        <div style={{display:"flex",gap:16,alignItems:"flex-end"}}>
          {[{size:60,r:14,label:"60pt"},{size:40,r:10,label:"40pt"},{size:29,r:7,label:"29pt"},{size:20,r:5,label:"20pt"}].map(({size,r,label})=>(
            <div key={size} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6}}>
              <div style={{width:size,height:size,borderRadius:r,
                background:"linear-gradient(135deg,#E8473F,#9B1A1A)",
                display:"flex",alignItems:"center",justifyContent:"center",
                boxShadow:"0 4px 12px rgba(232,71,63,0.4)"}}>
                <div style={{width:size*0.45,height:size*0.35}}>
                  <svg viewBox="0 0 44 32" width="100%" height="100%">
                    <path d="M4 10 L0 18 L8 20 L10 14 Z" fill="rgba(255,255,255,0.8)"/>
                    <path d="M40 10 L44 18 L36 20 L34 14 Z" fill="rgba(255,255,255,0.8)"/>
                    <path d="M10 8 L8 20 L8 32 L36 32 L36 20 L34 8 L28 4 L26 10 L22 12 L18 10 L16 4 Z" fill="rgba(255,255,255,0.9)"/>
                    <path d="M16 4 L18 10 L22 12 L26 10 L28 4 C26 2 18 2 16 4 Z" fill="rgba(255,255,255,0.6)"/>
                  </svg>
                </div>
              </div>
              <div style={{fontSize:9,color:"rgba(255,255,255,0.35)",fontFamily:F}}>{label}</div>
            </div>
          ))}
        </div>

        <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",
          borderRadius:12,padding:"14px 16px",width:"100%",maxWidth:320}}>
          <div style={{fontSize:11,fontWeight:800,color:"rgba(255,255,255,0.5)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:8}}>Design Notes</div>
          {["Red gradient background (#E8473F → #9B1A1A)","White jersey silhouette centered","FIRST STRING wordmark below jersey","Rounded corners per Apple/Google guidelines","Works at all sizes 20pt–1024pt"].map((n,i)=>(
            <div key={i} style={{fontSize:11,color:"rgba(255,255,255,0.55)",marginBottom:4,paddingLeft:12,position:"relative"}}>
              <div style={{position:"absolute",left:0,top:5,width:4,height:4,borderRadius:"50%",background:"#E8473F"}}/>
              {n}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Draft Flow ──────────────────────────────────────────────────────────────
const SALARY_CAP = 85.0;
const POSITION_LIMITS = {QB:3, WR:5, RB:5, TE:2};
const POSITION_MINIMUMS = {QB:1, WR:1, RB:1, TE:1};

// Full player pool for drafting
const DRAFT_POOL = [
  // QBs
  {id:1, name:"Patrick Mahomes",    pos:"QB",team:"KC", no:15,price:7.0,sel:81.2,injury:null},
  {id:2, name:"Josh Allen",         pos:"QB",team:"BUF",no:17,price:6.8,sel:76.4,injury:null},
  {id:3, name:"Jalen Hurts",        pos:"QB",team:"PHI",no:1, price:6.5,sel:69.3,injury:null},
  {id:22,name:"Lamar Jackson",      pos:"QB",team:"BAL",no:8, price:6.5,sel:72.3,injury:null},
  {id:23,name:"Kyler Murray",       pos:"QB",team:"ARI",no:1, price:5.5,sel:44.2,injury:null},
  {id:30,name:"Dak Prescott",       pos:"QB",team:"DAL",no:4, price:6.0,sel:55.1,injury:null},
  {id:31,name:"Joe Burrow",         pos:"QB",team:"CIN",no:9, price:6.2,sel:58.3,injury:null},
  {id:32,name:"Justin Herbert",     pos:"QB",team:"LAC",no:10,price:5.8,sel:49.8,injury:null},
  // WRs
  {id:4, name:"CeeDee Lamb",        pos:"WR",team:"DAL",no:88,price:6.0,sel:58.7,injury:null},
  {id:5, name:"Tyreek Hill",        pos:"WR",team:"MIA",no:10,price:5.5,sel:54.3,injury:null},
  {id:6, name:"Ja'Marr Chase",      pos:"WR",team:"CIN",no:1, price:6.2,sel:62.1,injury:null},
  {id:7, name:"Justin Jefferson",   pos:"WR",team:"MIN",no:18,price:6.5,sel:71.4,injury:null},
  {id:8, name:"Stefon Diggs",       pos:"WR",team:"BUF",no:14,price:5.0,sel:41.2,injury:null},
  {id:33,name:"Davante Adams",      pos:"WR",team:"LV", no:17,price:5.2,sel:38.9,injury:null},
  {id:34,name:"D.K. Metcalf",       pos:"WR",team:"SEA",no:14,price:4.8, sel:36.2,injury:null},
  {id:35,name:"Jaylen Waddle",      pos:"WR",team:"MIA",no:17,price:4.5, sel:42.1,injury:null},
  {id:36,name:"Mike Evans",         pos:"WR",team:"TB", no:13,price:4.5, sel:44.1,injury:null},
  {id:37,name:"Cooper Kupp",        pos:"WR",team:"LAR",no:10,price:4.8, sel:36.8,injury:null},
  {id:38,name:"Amari Cooper",       pos:"WR",team:"BUF",no:2, price:4.2, sel:30.1,injury:null},
  // RBs
  {id:9, name:"Christian McCaffrey",pos:"RB",team:"SF", no:23,price:6.5,sel:78.1,injury:null},
  {id:10,name:"Austin Ekeler",      pos:"RB",team:"NYG",no:30,price:4.5, sel:40.2,injury:null},
  {id:11,name:"Tony Pollard",       pos:"RB",team:"DAL",no:20,price:4.2, sel:35.1,injury:null},
  {id:12,name:"Derrick Henry",      pos:"RB",team:"TB", no:22,price:4.8, sel:47.8,injury:null},
  {id:13,name:"Saquon Barkley",     pos:"RB",team:"PHI",no:26,price:5.5,sel:65.7,injury:null},
  {id:39,name:"Nick Chubb",         pos:"RB",team:"CIN",no:24,price:5.0,sel:60.4,injury:null},
  {id:40,name:"Josh Jacobs",        pos:"RB",team:"GB", no:8, price:4.5, sel:38.4,injury:null},
  {id:41,name:"Alvin Kamara",       pos:"RB",team:"NO", no:41,price:4.8, sel:45.1,injury:null},
  {id:42,name:"Dalvin Cook",        pos:"RB",team:"NYJ",no:4, price:4.0, sel:29.3,injury:null},
  {id:43,name:"Jonathan Taylor",    pos:"RB",team:"IND",no:28,price:5.2,sel:52.6,injury:null},
  // TEs
  {id:14,name:"Travis Kelce",       pos:"TE",team:"KC", no:87,price:5.8,sel:55.9,injury:null},
  {id:15,name:"George Kittle",      pos:"TE",team:"SF", no:85,price:5.2,sel:49.2,injury:null},
  {id:44,name:"Dallas Goedert",     pos:"TE",team:"PHI",no:88,price:4.5, sel:38.2,injury:null},
  {id:45,name:"Mark Andrews",       pos:"TE",team:"BAL",no:89,price:5.0,sel:47.3,injury:null},
  {id:46,name:"Sam LaPorta",        pos:"TE",team:"DAL",no:82,price:4.0, sel:33.4,injury:null},
  {id:47,name:"T.J. Hockenson",     pos:"TE",team:"MIN",no:87,price:4.2, sel:35.8,injury:null},
];

function DraftFlow({onComplete, masterPlayers=[]}){
  const DRAFT_POOL = masterPlayers.length > 0 ? masterPlayers : [];
  const [squad,setSquad]=useState([]); // selected player ids
  const [posFilter,setPosFilter]=useState("ALL");
  const [search,setSearch]=useState("");
  const [sortBy,setSortBy]=useState("Price");

  const totalSpent=squad.reduce((s,id)=>{const p=DRAFT_POOL.find(x=>x.id===id);return s+(p?.price||0);},0);
  const remaining=SALARY_CAP-totalSpent;
  const posCounts=squad.reduce((acc,id)=>{
    const p=DRAFT_POOL.find(x=>x.id===id);
    if(p) acc[p.pos]=(acc[p.pos]||0)+1;
    return acc;
  },{});

  function canAdd(player){
    if(squad.includes(player.id)) return false; // already added
    if(squad.length>=15) return false; // team full
    if(player.price>remaining+0.001) return false; // over budget
    if((posCounts[player.pos]||0)>=(POSITION_LIMITS[player.pos]||0)) return false; // position full
    return true;
  }

  function toggle(player){
    if(squad.includes(player.id)){
      setSquad(prev=>prev.filter(id=>id!==player.id));
    } else if(canAdd(player)){
      setSquad(prev=>[...prev,player.id]);
    }
  }

  // Validation
  const isComplete = squad.length===15;
  const posErrors = Object.entries(POSITION_MINIMUMS).filter(([pos,min])=>(posCounts[pos]||0)<min);

  const filteredPool = DRAFT_POOL
    .filter(p=>posFilter==="ALL"||p.pos===posFilter)
    .filter(p=>p.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a,b)=>sortBy==="Price"?b.price-a.price:sortBy==="Name"?a.name.localeCompare(b.name):b.sel-a.sel);

  function handleComplete(){
    // Build roster from selected players with default lineup
    const selected=squad.map(id=>DRAFT_POOL.find(p=>p.id===id)).filter(Boolean);
    // Default: 2QB+4WR+4RB+1TE start, 1QB+1WR+1RB+1TE bench
    const byPos={QB:[],WR:[],RB:[],TE:[]};
    selected.forEach(p=>byPos[p.pos]?.push(p));
    const rosterBuilt=[
      ...(byPos.QB||[]).map((p,i)=>({...p,bench:i>=2,isCap:i===0,gwPts:0,totalPts:0,priceTrend:0.0,history:[],stats:genStats(p.pos,0),news:"Ready for WK1."})),
      ...(byPos.WR||[]).map((p,i)=>({...p,bench:i>=4,isCap:false,gwPts:0,totalPts:0,priceTrend:0.0,history:[],stats:genStats(p.pos,0),news:"Ready for WK1."})),
      ...(byPos.RB||[]).map((p,i)=>({...p,bench:i>=4,isCap:false,gwPts:0,totalPts:0,priceTrend:0.0,history:[],stats:genStats(p.pos,0),news:"Ready for WK1."})),
      ...(byPos.TE||[]).map((p,i)=>({...p,bench:i>=1,isCap:false,gwPts:0,totalPts:0,priceTrend:0.0,history:[],stats:genStats(p.pos,0),news:"Ready for WK1."})),
    ];
    onComplete(rosterBuilt);
  }

  const posColors={QB:"#818CF8",WR:"#34D399",RB:"#F97316",TE:"#FBBF24"};

  return(
    <div style={{height:"100vh",display:"flex",flexDirection:"column",
      background:"linear-gradient(160deg,#12082E 0%,#0E0A1F 100%)",
      fontFamily:F,color:"#fff",overflow:"hidden"}}>

      {/* Header */}
      <div style={{padding:"10px 16px",borderBottom:"1px solid rgba(255,255,255,0.07)",flexShrink:0}}>
        <div style={{fontSize:11,fontWeight:800,color:"rgba(255,255,255,0.4)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:4}}>Build Your Squad</div>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          {/* Budget */}
          <div style={{flex:1,background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",
            borderRadius:8,padding:"6px 10px"}}>
            <div style={{fontSize:7,color:"rgba(255,255,255,0.38)",letterSpacing:"0.08em",textTransform:"uppercase"}}>Budget Left</div>
            <div style={{fontSize:16,fontWeight:800,color:remaining<5?"#F87171":"#4ADE80",fontFamily:F,lineHeight:1}}>${remaining.toFixed(1)}M</div>
          </div>
          {/* Players selected */}
          <div style={{flex:1,background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",
            borderRadius:8,padding:"6px 10px"}}>
            <div style={{fontSize:7,color:"rgba(255,255,255,0.38)",letterSpacing:"0.08em",textTransform:"uppercase"}}>Players</div>
            <div style={{fontSize:16,fontWeight:800,color:"#fff",fontFamily:F,lineHeight:1}}>{squad.length}<span style={{fontSize:10,color:"rgba(255,255,255,0.38)"}}>/15</span></div>
          </div>
          {/* Position counts */}
          <div style={{display:"flex",gap:4}}>
            {["QB","WR","RB","TE"].map(pos=>(
              <div key={pos} style={{textAlign:"center",background:`${posColors[pos]}18`,
                border:`1px solid ${posColors[pos]}44`,borderRadius:6,padding:"4px 6px"}}>
                <div style={{fontSize:9,fontWeight:800,color:posColors[pos],fontFamily:F}}>{posCounts[pos]||0}/{POSITION_LIMITS[pos]}</div>
                <div style={{fontSize:7,color:"rgba(255,255,255,0.4)"}}>{pos}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={{padding:"6px 16px",borderBottom:"1px solid rgba(255,255,255,0.07)",flexShrink:0}}>
        <div style={{display:"flex",gap:4,marginBottom:6}}>
          {["ALL","QB","WR","RB","TE"].map(p=>(
            <button key={p} onClick={()=>setPosFilter(p)} style={{padding:"4px 10px",borderRadius:5,
              background:posFilter===p?(posColors[p]||"#E8473F"):"rgba(255,255,255,0.05)",
              border:`1px solid ${posFilter===p?(posColors[p]||"#E8473F"):"rgba(255,255,255,0.09)"}`,
              color:posFilter===p?"#fff":"rgba(255,255,255,0.45)",
              fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:F}}>{p}</button>
          ))}
          <div style={{marginLeft:"auto",display:"flex",gap:3}}>
            {["Price","Selected %","Name"].map(s=>(
              <button key={s} onClick={()=>setSortBy(s)} style={{padding:"3px 7px",borderRadius:4,
                background:sortBy===s?"rgba(232,71,63,0.18)":"transparent",
                border:`1px solid ${sortBy===s?"rgba(232,71,63,0.45)":"rgba(255,255,255,0.07)"}`,
                color:sortBy===s?"#E8473F":"rgba(255,255,255,0.38)",
                fontSize:9,fontWeight:700,cursor:"pointer",fontFamily:F}}>{s.split(" ")[0]}</button>
            ))}
          </div>
        </div>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search players..."
          style={{width:"100%",padding:"6px 10px",background:"rgba(255,255,255,0.05)",
            border:"1px solid rgba(255,255,255,0.09)",borderRadius:7,color:"#fff",
            fontSize:11,outline:"none",boxSizing:"border-box",fontFamily:F}}/>
      </div>

      {/* Player list */}
      <div style={{flex:1,overflowY:"auto",padding:"6px 16px",display:"flex",flexDirection:"column",gap:4,paddingBottom:100}}>
        {filteredPool.map(p=>{
          const m=TM[p.pos]==="QB"?{p:"#818CF8"}:TM[p.team]||{p:"#555"};
          const selected=squad.includes(p.id);
          const ok=canAdd(p);
          const posColor=posColors[p.pos]||"#fff";
          const teamColor=(TM[p.team]||{p:"#555"}).p;
          return(
            <div key={p.id} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 10px",
              background:selected?"rgba(74,222,128,0.1)":"rgba(255,255,255,0.03)",
              border:`1px solid ${selected?"rgba(74,222,128,0.35)":"rgba(255,255,255,0.06)"}`,
              borderRadius:9,opacity:(!selected&&!ok)?0.35:1,cursor:selected||ok?"pointer":"not-allowed"}}
              onClick={()=>toggle(p)}>
              <Jersey team={p.team} size={36} number={p.no}/>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:12,fontWeight:700,color:"#fff",fontFamily:F,
                  whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{p.name}</div>
                <div style={{display:"flex",gap:5,marginTop:1,alignItems:"center"}}>
                  <span style={{fontSize:9,fontWeight:700,color:posColor}}>{p.pos}</span>
                  <span style={{fontSize:9,color:"rgba(255,255,255,0.35)"}}>{p.team}</span>
                  <span style={{fontSize:9,color:"rgba(255,255,255,0.35)"}}>{p.sel}% owned</span>
                </div>
              </div>
              <div style={{textAlign:"right",flexShrink:0}}>
                <div style={{fontSize:14,fontWeight:800,color:"#FBBF24",fontFamily:F}}>${p.price}M</div>
              </div>
              <div style={{width:24,height:24,borderRadius:"50%",flexShrink:0,
                background:selected?"rgba(74,222,128,0.25)":"rgba(255,255,255,0.06)",
                border:`2px solid ${selected?"#4ADE80":"rgba(255,255,255,0.15)"}`,
                display:"flex",alignItems:"center",justifyContent:"center",
                fontSize:12,color:selected?"#4ADE80":"rgba(255,255,255,0.3)"}}>
                {selected?"✓":"+"}
              </div>
            </div>
          );
        })}
      </div>

      {/* Confirm bar */}
      <div style={{position:"fixed",bottom:0,left:0,right:0,padding:"10px 16px 22px",
        background:"rgba(9,5,22,0.97)",borderTop:"1px solid rgba(255,255,255,0.07)"}}>
        {posErrors.length>0&&squad.length===15&&(
          <div style={{fontSize:10,color:"#F87171",marginBottom:6,textAlign:"center",fontFamily:F}}>
            Need at least 1 {posErrors.map(([pos])=>pos).join(", ")}
          </div>
        )}
        <button onClick={handleComplete}
          disabled={!isComplete||posErrors.length>0}
          style={{width:"100%",padding:"13px",
            background:isComplete&&posErrors.length===0?"linear-gradient(135deg,#E8473F,#C73232)":"rgba(255,255,255,0.08)",
            border:"none",borderRadius:11,
            color:isComplete&&posErrors.length===0?"#fff":"rgba(255,255,255,0.3)",
            fontSize:13,fontWeight:800,letterSpacing:"0.08em",textTransform:"uppercase",
            cursor:isComplete&&posErrors.length===0?"pointer":"not-allowed",fontFamily:F}}>
          {squad.length<15?`Select ${15-squad.length} more player${15-squad.length!==1?"s":""}`:
           posErrors.length>0?"Fix lineup":"Confirm Squad"}
        </button>
      </div>
    </div>
  );
}

// ─── Onboarding Flow ──────────────────────────────────────────────────────────
const NFL_TEAMS_LIST=["ARI","ATL","BAL","BUF","CAR","CHI","CIN","CLE","DAL","DEN","DET","GB","HOU","IND","JAX","KC","LAC","LAR","LV","MIA","MIN","NE","NO","NYG","NYJ","PHI","PIT","SEA","SF","TB","TEN","WAS"];
const COUNTRIES=["United States","Canada","United Kingdom","Australia","Mexico","Germany","Brazil","Other"];
const US_STATES=["Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut","Delaware","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa","Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan","Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire","New Jersey","New Mexico","New York","North Carolina","North Dakota","Ohio","Oklahoma","Oregon","Pennsylvania","Rhode Island","South Carolina","South Dakota","Tennessee","Texas","Utah","Vermont","Virginia","Washington","West Virginia","Wisconsin","Wyoming"];

function OnboardingFlow({onComplete}){
  const [step,setStep]=useState(0);
  const [teamName,setTeamName]=useState("");
  const [teamPhoto,setTeamPhoto]=useState(null);
  const [photoBg,setPhotoBg]=useState(0);
  const [favTeam,setFavTeam]=useState(null);
  const [country,setCountry]=useState(null);
  const [state,setState]=useState(null);
  const [notifications,setNotifications]=useState(true);

  const photoBgColors=["#E8473F","#4ADE80","#FBBF24","#818CF8","#34D399"];
  const initials=teamName.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();

  const steps=[
    // Step 0: Welcome — no icon, no subtitle, feature titles only
    <div key={0} style={{display:"flex",flexDirection:"column",alignItems:"center",height:"100%",justifyContent:"center",padding:"0 28px",textAlign:"center"}}>
      <div style={{fontSize:36,fontWeight:800,color:"#fff",fontFamily:F,marginBottom:32,letterSpacing:"0.04em"}}>
        <span style={{color:"#fff"}}>FIRST </span><span style={{color:"#E8473F"}}>STRING</span>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:10,width:"100%",maxWidth:300}}>
        {["Salary cap roster","Waiver wire","Leagues","Scoring"].map(t=>(
          <div key={t} style={{display:"flex",gap:12,alignItems:"center",background:"rgba(255,255,255,0.04)",
            border:"1px solid rgba(255,255,255,0.08)",borderRadius:10,padding:"13px 14px"}}>
            <div style={{width:8,height:8,borderRadius:"50%",background:"#E8473F",flexShrink:0}}/>
            <div style={{fontSize:14,fontWeight:700,color:"#fff",fontFamily:F}}>{t}</div>
          </div>
        ))}
      </div>
    </div>,

    // Step 1: Team name + photo upload
    <div key={1} style={{display:"flex",flexDirection:"column",height:"100%",padding:"24px 24px",gap:16}}>
      <div style={{fontSize:24,fontWeight:800,color:"#fff",fontFamily:F}}>Name Your Team</div>
      <div style={{fontSize:12,color:"rgba(255,255,255,0.45)",lineHeight:1.5}}>This is how you'll appear in all leagues and leaderboards.</div>
      {/* Team photo upload */}
      <div style={{display:"flex",alignItems:"center",gap:14}}>
        <label style={{width:64,height:64,borderRadius:14,flexShrink:0,cursor:"pointer",
          background:teamPhoto?`url(${teamPhoto}) center/cover no-repeat`:"rgba(255,255,255,0.06)",
          backgroundSize:"cover",
          border:"2px dashed rgba(255,255,255,0.2)",
          display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
          position:"relative",overflow:"hidden"}}>
          {teamPhoto
            ? null
            : <>
                <div style={{fontSize:22,color:"rgba(255,255,255,0.4)"}}>📷</div>
                <div style={{fontSize:7,fontWeight:700,color:"rgba(255,255,255,0.5)",fontFamily:F,marginTop:2,letterSpacing:"0.04em"}}>ADD PHOTO</div>
              </>}
          <input type="file" accept="image/*" style={{display:"none"}}
            onChange={e=>{
              const file=e.target.files[0];
              if(file){const url=URL.createObjectURL(file);setTeamPhoto(url);}
            }}/>
        </label>
        <div style={{flex:1}}>
          <div style={{fontSize:12,fontWeight:700,color:"#fff",fontFamily:F,marginBottom:4}}>Team Photo</div>
          <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",lineHeight:1.4}}>Optional. Tap to choose from your photo library. You can add or change this later in your profile.</div>
        </div>
      </div>
      <input value={teamName} onChange={e=>setTeamName(e.target.value)} placeholder=""
        style={{width:"100%",padding:"14px 14px",background:"rgba(255,255,255,0.06)",
          border:`1px solid ${teamName?"rgba(232,71,63,0.5)":"rgba(255,255,255,0.12)"}`,
          borderRadius:10,color:"#fff",fontSize:18,fontWeight:700,outline:"none",
          boxSizing:"border-box",fontFamily:F}}/>
      <div style={{fontSize:11,color:"rgba(255,255,255,0.3)"}}>You can change this later in your profile.</div>
    </div>,

    // Step 2: Favorite team
    <div key={2} style={{display:"flex",flexDirection:"column",height:"100%",padding:"24px 20px",gap:12}}>
      <div style={{fontSize:22,fontWeight:800,color:"#fff",fontFamily:F}}>Favorite NFL Team</div>
      <div style={{fontSize:12,color:"rgba(255,255,255,0.45)"}}>You'll be auto-enrolled in your team's fan league.</div>
      <div style={{flex:1,overflowY:"auto",display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,paddingBottom:8}}>
        {NFL_TEAMS_LIST.map(t=>{
          const m=TM[t]||{p:"#555"};
          return(
            <button key={t} onClick={()=>setFavTeam(t)} style={{
              padding:"10px 4px",borderRadius:9,cursor:"pointer",
              background:favTeam===t?m.p+"44":"rgba(255,255,255,0.04)",
              border:`2px solid ${favTeam===t?m.p:"rgba(255,255,255,0.08)"}`,
              display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
              <div style={{width:28,height:28,borderRadius:5,background:m.p,
                display:"flex",alignItems:"center",justifyContent:"center",
                fontSize:8,fontWeight:800,color:"#fff",fontFamily:F}}>{t}</div>
              <div style={{fontSize:9,fontWeight:700,color:favTeam===t?"#fff":"rgba(255,255,255,0.5)",fontFamily:F}}>{t}</div>
            </button>
          );
        })}
      </div>
    </div>,

    // Step 3: Country
    <div key={3} style={{display:"flex",flexDirection:"column",height:"100%",padding:"24px 20px",gap:12}}>
      <div style={{fontSize:22,fontWeight:800,color:"#fff",fontFamily:F}}>Your Country</div>
      <div style={{fontSize:12,color:"rgba(255,255,255,0.45)"}}>You'll be auto-enrolled in your country's public league.</div>
      <div style={{flex:1,overflowY:"auto",display:"flex",flexDirection:"column",gap:6}}>
        {COUNTRIES.map(c=>(
          <button key={c} onClick={()=>setCountry(c)} style={{
            padding:"13px 14px",borderRadius:10,cursor:"pointer",textAlign:"left",
            background:country===c?"rgba(232,71,63,0.15)":"rgba(255,255,255,0.04)",
            border:`1px solid ${country===c?"rgba(232,71,63,0.5)":"rgba(255,255,255,0.08)"}`,
            color:country===c?"#fff":"rgba(255,255,255,0.65)",
            fontSize:13,fontWeight:700,fontFamily:F}}>
            {c}
          </button>
        ))}
      </div>
    </div>,

    // Step 4: State (US only)
    country==="United States"?(
      <div key={4} style={{display:"flex",flexDirection:"column",height:"100%",padding:"24px 20px",gap:12}}>
        <div style={{fontSize:22,fontWeight:800,color:"#fff",fontFamily:F}}>Your State</div>
        <div style={{fontSize:12,color:"rgba(255,255,255,0.45)"}}>You'll be auto-enrolled in your state's public league.</div>
        <div style={{flex:1,overflowY:"auto",display:"flex",flexDirection:"column",gap:5}}>
          {US_STATES.map(s=>(
            <button key={s} onClick={()=>setState(s)} style={{
              padding:"11px 14px",borderRadius:9,cursor:"pointer",textAlign:"left",
              background:state===s?"rgba(232,71,63,0.15)":"rgba(255,255,255,0.04)",
              border:`1px solid ${state===s?"rgba(232,71,63,0.5)":"rgba(255,255,255,0.08)"}`,
              color:state===s?"#fff":"rgba(255,255,255,0.65)",
              fontSize:12,fontWeight:700,fontFamily:F}}>
              {s}
            </button>
          ))}
        </div>
      </div>
    ) : null,

    // Step 5: Notifications
    <div key={5} style={{display:"flex",flexDirection:"column",height:"100%",padding:"24px 24px",gap:16,alignItems:"center",textAlign:"center"}}>
      <div style={{fontSize:52,marginBottom:4}}>🔔</div>
      <div style={{fontSize:22,fontWeight:800,color:"#fff",fontFamily:F}}>Stay in the Loop</div>
      <div style={{fontSize:13,color:"rgba(255,255,255,0.5)",lineHeight:1.6,maxWidth:280}}>
        Get deadline reminders, waiver results, and injury alerts so you never miss a move.
      </div>
      <button onClick={()=>setNotifications(true)} style={{width:"100%",maxWidth:300,padding:"14px",
        background:"linear-gradient(135deg,#E8473F,#C73232)",border:"none",borderRadius:11,
        color:"#fff",fontSize:14,fontWeight:800,letterSpacing:"0.08em",textTransform:"uppercase",
        cursor:"pointer",fontFamily:F}}>Enable Notifications</button>
      <button onClick={()=>setNotifications(false)} style={{background:"none",border:"none",
        color:"rgba(255,255,255,0.3)",cursor:"pointer",fontSize:12,fontFamily:F}}>Not now</button>
    </div>,
  ].filter(Boolean);

  const totalSteps=steps.length;
  const canNext=
    step===0 ? true :
    step===1 ? teamName.trim().length>=2 :
    step===2 ? !!favTeam :
    step===3 ? !!country :
    (country==="United States"&&step===4) ? !!state :
    true;

  return(
    <div style={{height:"100vh",display:"flex",flexDirection:"column",
      background:"linear-gradient(160deg,#12082E 0%,#0E0A1F 100%)",
      fontFamily:F,color:"#fff",overflow:"hidden"}}>
      {/* Progress bar */}
      <div style={{height:3,background:"rgba(255,255,255,0.08)",flexShrink:0}}>
        <div style={{height:"100%",background:"#E8473F",transition:"width 0.3s",
          width:`${((step+1)/totalSteps)*100}%`}}/>
      </div>
      <div style={{padding:"12px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
        <div style={{fontSize:10,color:"rgba(255,255,255,0.3)",letterSpacing:"0.08em"}}>
          {step+1} of {totalSteps}
        </div>
        {step>0&&<button onClick={()=>setStep(s=>s-1)} style={{background:"none",border:"none",
          color:"rgba(255,255,255,0.4)",cursor:"pointer",fontSize:11,fontFamily:F,fontWeight:700,
          letterSpacing:"0.06em",textTransform:"uppercase"}}>Back</button>}
      </div>

      <div style={{flex:1,overflow:"hidden"}}>{steps[step]}</div>

      <div style={{padding:"12px 20px 28px",flexShrink:0}}>
        <button onClick={()=>{if(step<totalSteps-1)setStep(s=>s+1);else onComplete({teamName,teamPhoto,photoBg,favTeam,country,state,notifications});}}
          disabled={!canNext}
          style={{width:"100%",padding:"14px",
            background:canNext?"linear-gradient(135deg,#E8473F,#C73232)":"rgba(255,255,255,0.08)",
            border:"none",borderRadius:11,
            color:canNext?"#fff":"rgba(255,255,255,0.3)",
            fontSize:14,fontWeight:800,letterSpacing:"0.08em",textTransform:"uppercase",
            cursor:canNext?"pointer":"not-allowed",fontFamily:F}}>
          {step===totalSteps-1?"Get Started":"Continue"}
        </button>
      </div>
    </div>
  );
}

// ─── League Tournament ────────────────────────────────────────────────────────
function LeagueTournamentPage({league,onBack}){
  const bracket=[
    {r:"QF",matches:[
      {home:"Judah FC",away:"Ali Club",    homePts:487,awayPts:461,status:"live",you:true},
      {home:"GridironGods",away:"EndZone",  homePts:501,awayPts:489,status:"live",you:false},
      {home:"Night Owls",away:"Sando FC",  homePts:412,awayPts:399,status:"live",you:false},
      {home:"EmpireFC",away:"BronxBombers",homePts:421,awayPts:398,status:"live",you:false},
    ]},
    {r:"SF",matches:[
      {home:"Winner QF1",away:"Winner QF2",homePts:null,awayPts:null,status:"upcoming",you:false},
      {home:"Winner QF3",away:"Winner QF4",homePts:null,awayPts:null,status:"upcoming",you:false},
    ]},
    {r:"Final",matches:[
      {home:"Winner SF1",away:"Winner SF2",homePts:null,awayPts:null,status:"upcoming",you:false},
    ]},
  ];
  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%",overflow:"hidden",
      background:"linear-gradient(180deg,#12082E 0%,#0E0A1F 100%)"}}>
      <TopBar title={`${league.name} · Cup`} back onBack={onBack}/>
      <div style={{flex:1,overflowY:"auto",padding:"12px 16px 80px"}}>
        {bracket.map(({r,matches})=>(
          <div key={r} style={{marginBottom:20}}>
            <div style={{fontSize:10,fontWeight:800,color:"rgba(255,255,255,0.38)",
              letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:8}}>{r}</div>
            <div style={{display:"flex",flexDirection:"column",gap:6}}>
              {matches.map((m,i)=>{
                const live=m.status==="live";
                const hw=live&&m.homePts>m.awayPts;
                const aw=live&&m.awayPts>m.homePts;
                return(
                  <div key={i} style={{background:m.you?"rgba(232,71,63,0.1)":"rgba(255,255,255,0.04)",
                    border:`1px solid ${m.you?"rgba(232,71,63,0.3)":"rgba(255,255,255,0.08)"}`,
                    borderRadius:10,padding:"10px 13px"}}>
                    <div style={{fontSize:8,color:live?"#4ADE80":"rgba(255,255,255,0.3)",
                      fontWeight:700,letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:6}}>
                      {live?"Live":m.status==="upcoming"?"Upcoming":"Final"}{m.you?" · Your Match":""}
                    </div>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <div style={{flex:1,fontSize:12,fontWeight:hw?800:600,
                        color:hw?"#fff":"rgba(255,255,255,0.65)",fontFamily:F}}>{m.home}</div>
                      {live?(
                        <div style={{display:"flex",gap:5,alignItems:"center"}}>
                          <span style={{fontSize:16,fontWeight:800,color:hw?"#4ADE80":"rgba(255,255,255,0.5)",fontFamily:F}}>{m.homePts}</span>
                          <span style={{fontSize:9,color:"rgba(255,255,255,0.25)"}}>–</span>
                          <span style={{fontSize:16,fontWeight:800,color:aw?"#4ADE80":"rgba(255,255,255,0.5)",fontFamily:F}}>{m.awayPts}</span>
                        </div>
                      ):(
                        <div style={{fontSize:10,color:"rgba(255,255,255,0.3)",fontFamily:F}}>vs</div>
                      )}
                      <div style={{flex:1,textAlign:"right",fontSize:12,fontWeight:aw?800:600,
                        color:aw?"#fff":"rgba(255,255,255,0.65)",fontFamily:F}}>{m.away}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
// ─── Master Player Pool (single source of truth) ─────────────────────────────
// All players live here. Roster = subset owned by user. Free agents = rest.
const MASTER_PLAYERS = [
  // QBs
  {id:1, name:"Patrick Mahomes",    pos:"QB",team:"KC", no:15,price:7.0,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"Full practice. Expected to start WK1."},
  {id:2, name:"Josh Allen",         pos:"QB",team:"BUF",no:17,price:6.8,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"No injury concerns heading into WK1."},
  {id:3, name:"Jalen Hurts",        pos:"QB",team:"PHI",no:1, price:6.5,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"Full participant. Healthy."},
  {id:31,name:"Lamar Jackson",      pos:"QB",team:"BAL",no:8, price:6.5,priceTrend:0.2, gwPts:0,totalPts:0,injury:null,          news:"Full participant. No concerns."},
  {id:32,name:"Dak Prescott",       pos:"QB",team:"DAL",no:4, price:6.0,priceTrend:0.0, gwPts:0,totalPts:0,injury:null,          news:"Full practice. Ready WK1."},
  {id:33,name:"Joe Burrow",         pos:"QB",team:"CIN",no:9, price:6.2,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"No injury concerns."},
  {id:34,name:"Kyler Murray",       pos:"QB",team:"ARI",no:1, price:5.5,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"Full participant."},
  {id:35,name:"Justin Herbert",     pos:"QB",team:"LAC",no:10,price:5.8,priceTrend:0.0, gwPts:0,totalPts:0,injury:null,          news:"Healthy heading into WK1."},
  // WRs
  {id:4, name:"CeeDee Lamb",        pos:"WR",team:"DAL",no:88,price:6.0,priceTrend:-0.1,gwPts:0,totalPts:0,injury:"Questionable",news:"Limited practice. Questionable WK1."},
  {id:5, name:"Tyreek Hill",        pos:"WR",team:"MIA",no:10,price:5.5,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"Cleared to play. Full practice."},
  {id:6, name:"Ja'Marr Chase",      pos:"WR",team:"CIN",no:1, price:6.2,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"Lead receiver. No injury issues."},
  {id:7, name:"Justin Jefferson",   pos:"WR",team:"MIN",no:18,price:6.5,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"Full participant Thursday."},
  {id:8, name:"Stefon Diggs",       pos:"WR",team:"BUF",no:14,price:5.0,priceTrend:0.0, gwPts:0,totalPts:0,injury:null,          news:"Target share improving."},
  {id:40,name:"Davante Adams",      pos:"WR",team:"LV", no:17,price:5.2,priceTrend:-0.1,gwPts:0,totalPts:0,injury:null,          news:"Full practice. No concerns."},
  {id:41,name:"D.K. Metcalf",       pos:"WR",team:"SEA",no:14,price:4.8,priceTrend:-0.1,gwPts:0,totalPts:0,injury:null,          news:"No concerns."},
  {id:42,name:"Jaylen Waddle",      pos:"WR",team:"MIA",no:17,price:4.5,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"Healthy. Strong matchup."},
  {id:43,name:"Mike Evans",         pos:"WR",team:"TB", no:13,price:4.5,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"Red zone favorite."},
  {id:44,name:"Cooper Kupp",        pos:"WR",team:"LAR",no:10,price:4.8,priceTrend:-0.1,gwPts:0,totalPts:0,injury:"Doubtful",    news:"Hamstring — day to day."},
  {id:45,name:"Amari Cooper",       pos:"WR",team:"BUF",no:2, price:4.2,priceTrend:0.0, gwPts:0,totalPts:0,injury:null,          news:"Full target share expected."},
  // RBs
  {id:9, name:"Christian McCaffrey",pos:"RB",team:"SF", no:23,price:6.5,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"Full practice. WK1 starter confirmed."},
  {id:10,name:"Austin Ekeler",      pos:"RB",team:"NYG",no:30,price:4.5,priceTrend:-0.1,gwPts:0,totalPts:0,injury:"Questionable",news:"Knee issue flagged. Questionable WK1."},
  {id:11,name:"Tony Pollard",       pos:"RB",team:"DAL",no:20,price:4.2,priceTrend:0.0, gwPts:0,totalPts:0,injury:null,          news:"Role split expected in WK1."},
  {id:12,name:"Derrick Henry",      pos:"RB",team:"TB", no:22,price:4.8,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"Workhorse back. Heavy WK1 usage expected."},
  {id:13,name:"Saquon Barkley",     pos:"RB",team:"PHI",no:26,price:5.5,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"Feature back. Great WK1 matchup."},
  {id:50,name:"Nick Chubb",         pos:"RB",team:"CIN",no:24,price:5.0,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"No designations. Bell cow."},
  {id:51,name:"Josh Jacobs",        pos:"RB",team:"GB", no:8, price:4.5,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"Lead back. Good matchup."},
  {id:52,name:"Alvin Kamara",       pos:"RB",team:"NO", no:41,price:4.8,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"Feature back role confirmed."},
  {id:53,name:"Dalvin Cook",        pos:"RB",team:"NYJ",no:4, price:4.0,priceTrend:0.0, gwPts:0,totalPts:0,injury:null,          news:"Shared backfield role."},
  {id:54,name:"Jonathan Taylor",    pos:"RB",team:"IND",no:28,price:5.2,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"Healthy and ready for WK1."},
  // TEs
  {id:14,name:"Travis Kelce",       pos:"TE",team:"KC", no:87,price:5.8,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"Fully healthy. WK1 starter confirmed."},
  {id:15,name:"George Kittle",      pos:"TE",team:"SF", no:85,price:5.2,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"Back from preseason. Fully healthy."},
  {id:60,name:"Dallas Goedert",     pos:"TE",team:"PHI",no:88,price:4.5,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"Fully healthy."},
  {id:61,name:"Mark Andrews",       pos:"TE",team:"BAL",no:89,price:5.0,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"Back to full health."},
  {id:62,name:"Sam LaPorta",        pos:"TE",team:"DAL",no:82,price:4.0,priceTrend:0.1, gwPts:0,totalPts:0,injury:null,          news:"No concerns."},
  {id:63,name:"T.J. Hockenson",     pos:"TE",team:"MIN",no:87,price:4.2,priceTrend:0.0, gwPts:0,totalPts:0,injury:null,          news:"Healthy heading into WK1."},
].map(p=>({...p, history:[], stats:genStats(p.pos,0), sel:0}));

// Build INIT_ROSTER from master pool — 15 players, default lineup
// 2 QB start + 4 WR start + 4 RB start + 1 TE start = 11 starters, 4 bench (1 of each pos)
const INIT_ROSTER = [
  {...MASTER_PLAYERS.find(p=>p.id===1),  bench:false,isCap:true},  // Mahomes - starter, cap
  {...MASTER_PLAYERS.find(p=>p.id===2),  bench:false,isCap:false}, // Allen - starter
  {...MASTER_PLAYERS.find(p=>p.id===3),  bench:true, isCap:false}, // Hurts - bench
  {...MASTER_PLAYERS.find(p=>p.id===4),  bench:false,isCap:false}, // Lamb - starter
  {...MASTER_PLAYERS.find(p=>p.id===5),  bench:false,isCap:false}, // Hill - starter
  {...MASTER_PLAYERS.find(p=>p.id===6),  bench:false,isCap:false}, // Chase - starter
  {...MASTER_PLAYERS.find(p=>p.id===7),  bench:false,isCap:false}, // Jefferson - starter
  {...MASTER_PLAYERS.find(p=>p.id===8),  bench:true, isCap:false}, // Diggs - bench
  {...MASTER_PLAYERS.find(p=>p.id===9),  bench:false,isCap:false}, // McCaffrey - starter
  {...MASTER_PLAYERS.find(p=>p.id===10), bench:false,isCap:false}, // Ekeler - starter
  {...MASTER_PLAYERS.find(p=>p.id===11), bench:false,isCap:false}, // Pollard - starter
  {...MASTER_PLAYERS.find(p=>p.id===12), bench:false,isCap:false}, // Henry - starter
  {...MASTER_PLAYERS.find(p=>p.id===13), bench:true, isCap:false}, // Barkley - bench
  {...MASTER_PLAYERS.find(p=>p.id===14), bench:false,isCap:false}, // Kelce - starter
  {...MASTER_PLAYERS.find(p=>p.id===15), bench:true, isCap:false}, // Kittle - bench
];

// Calculate sel% from rosters — call after any roster change
function calcSelPct(masterPlayers, userRoster, totalTeams=1){
  const ownedIds = new Set(userRoster.map(p=>p.id));
  return masterPlayers.map(p=>({
    ...p,
    sel: ownedIds.has(p.id) ? Math.round((1/Math.max(totalTeams,1))*1000)/10 : 0,
  }));
}

export default function App(){
  const [onboarded,setOnboarded]=useState(false);
  const [drafted,setDrafted]=useState(false);
  const [userProfile,setUserProfile]=useState({teamName:"",teamPhoto:null,favTeam:null,country:null,state:null,photoBg:0});
  const [tab,setTab]=useState("home");
  const [subPage,setSubPage]=useState(null);
  const [waiverOut,setWaiverOut]=useState(null);
  const [waiverIn,setWaiverIn]=useState(null);
  const [showBrowser,setShowBrowser]=useState(false);
  const [showConfirm,setShowConfirm]=useState(false);
  const [showShare,setShowShare]=useState(false);
  const [roster,setRoster]=useState(INIT_ROSTER);
  // Master player pool — drives free agents and sel%
  const [masterPlayers,setMasterPlayers]=useState(()=>calcSelPct(MASTER_PLAYERS,INIT_ROSTER));
  // Chips lifted to App so they survive tab navigation
  const [chips,setChips]=useState({wildcard:"available",freeHit:"available",benchBoost:"available",tripleCaptain:"available"});
  const [activeChip,setActiveChip]=useState(null);
  // Season state
  const [preSeason,setPreSeason]=useState(true);
  const [currentWeek,setCurrentWeek]=useState(1);
  const [freeWaivers,setFreeWaivers]=useState(Infinity);
  const [waiverHistory,setWaiverHistory]=useState([]);
  const {w}=useWindowSize();

  // Recalc sel% whenever roster changes
  useEffect(()=>{
    setMasterPlayers(calcSelPct(MASTER_PLAYERS, roster, 1));
  },[roster]);

  // Free agents = master players NOT in user's roster
  const ownedIds = new Set(roster.map(p=>p.id));
  const freeAgents = masterPlayers.filter(p=>!ownedIds.has(p.id));

  // Live score from current roster
  const starters=roster.filter(p=>!p.bench);
  const isTC=activeChip==="tripleCaptain";
  const isBB=activeChip==="benchBoost";
  const capMult=isTC?3:2;
  const liveScore=starters.reduce((s,p)=>s+(p.isCap?p.gwPts*capMult:p.gwPts),0)
    +(isBB?roster.filter(p=>p.bench).reduce((s,p)=>s+p.gwPts,0):0);
  const hasCaptain=roster.some(p=>p.isCap&&!p.bench);

  function openWaiver(p){setWaiverOut(p);setShowBrowser(true);}
  function handleReview(p){setWaiverIn(p);setShowBrowser(false);setShowConfirm(true);}

  function applyWaiverRoster(pOut,pIn){
    const benchSlot=pOut.bench;
    // Build the new player from master pool data so sel/news/stats are fresh
    const masterP=masterPlayers.find(mp=>mp.id===pIn.id)||pIn;
    const newPlayer={
      ...masterP,
      bench:benchSlot,isCap:false,owned:true,
      history:preSeason?[]:masterP.history||[],
      stats:masterP.stats||genStats(masterP.pos,masterP.gwPts),
    };
    setRoster(prev=>[...prev.filter(p=>p.id!==pOut.id),newPlayer]);
    setWaiverHistory(prev=>[...prev,{
      date:preSeason?`Pre-Season WK${currentWeek}`:`WK${currentWeek}`,
      status:"success",
      dropped:{name:pOut.name,team:pOut.team,pos:pOut.pos,no:pOut.no},
      claimed:{name:pIn.name, team:pIn.team, pos:pIn.pos, no:pIn.no},
    }]);
    if(freeWaivers!==Infinity) setFreeWaivers(prev=>Math.max(0,prev-1));
  }

  function handleDone(){
    setShowConfirm(false);
    setWaiverOut(null);
    setWaiverIn(null);
    setTab("team");
  }

  const scale=Math.max(0.78,Math.min(1.15,w/390));
  const displayFreeWaivers=freeWaivers===Infinity?"∞":String(freeWaivers);

  if(!onboarded) return(
    <div style={{fontSize:`${scale*100}%`}}>
      <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800&display=swap" rel="stylesheet"/>
      <OnboardingFlow onComplete={(profile)=>{setUserProfile(prev=>({...prev,...profile}));setOnboarded(true);}}/>
    </div>
  );

  if(!drafted) return(
    <div style={{fontSize:`${scale*100}%`}}>
      <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800&display=swap" rel="stylesheet"/>
      <DraftFlow
        masterPlayers={masterPlayers}
        onComplete={(builtRoster)=>{
          setRoster(builtRoster);
          setDrafted(true);
        }}/>
    </div>
  );

  return(
    <div style={{height:"100vh",width:"100vw",display:"flex",flexDirection:"column",
      background:"linear-gradient(160deg,#12082E 0%,#0E0A1F 60%,#180A2A 100%)",
      fontFamily:F,color:"#fff",overflow:"hidden",fontSize:`${scale*100}%`}}>
      <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800&display=swap" rel="stylesheet"/>

      {!subPage&&<TopBar/>}

      <div style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>
        {tab==="home"&&!subPage&&<HomeScreen
          onShowNews={()=>setSubPage("news")}
          onShowGames={()=>setSubPage("games")}
          onShowTournament={()=>setSubPage("tournament")}
          onShowShare={()=>setShowShare(true)}
          roster={roster}
          liveScore={liveScore}
          preSeason={preSeason}
          currentWeek={currentWeek}
          hasCaptain={hasCaptain}
          userProfile={userProfile}
          setUserProfile={setUserProfile}/>}
        {tab==="home"&&subPage==="news"&&<NewsPage onBack={()=>setSubPage(null)}/>}
        {tab==="home"&&subPage==="games"&&<GamesPage onBack={()=>setSubPage(null)}/>}
        {tab==="home"&&subPage==="tournament"&&<TournamentPage onBack={()=>setSubPage(null)}/>}
        {tab==="team"&&<MyTeamScreen
          onWaiver={openWaiver}
          roster={roster} setRoster={setRoster}
          freeWaivers={freeWaivers} displayFreeWaivers={displayFreeWaivers}
          chips={chips} setChips={setChips}
          activeChip={activeChip} setActiveChip={setActiveChip}
          preSeason={preSeason} currentWeek={currentWeek}
          onShowShare={()=>setShowShare(true)}/>}
        {tab==="league"&&<LeaguesScreen userProfile={userProfile} preSeason={preSeason}/>}
        {tab==="profile"&&!subPage&&<ProfileScreen
          userProfile={userProfile} setUserProfile={setUserProfile}
          liveScore={liveScore} preSeason={preSeason}
          onShowWaiverHistory={()=>setSubPage("waiverHistory")}
          onShowNotifications={()=>setSubPage("notifications")}
          onShowAppIcon={()=>setSubPage("appIcon")}/>}
        {tab==="profile"&&subPage==="waiverHistory"&&<WaiverHistoryPage onBack={()=>setSubPage(null)} waiverHistory={waiverHistory}/>}
        {tab==="profile"&&subPage==="notifications"&&<NotificationsPage onBack={()=>setSubPage(null)}/>}
        {tab==="profile"&&subPage==="appIcon"&&<AppIconPage onBack={()=>setSubPage(null)}/>}
      </div>

      {!subPage&&<BottomNav active={tab} onChange={t=>{setTab(t);setSubPage(null);}}/>}

      {showBrowser&&<WaiverBrowser
        playerOut={waiverOut}
        freeAgents={freeAgents}
        budget={15.0}
        onClose={()=>setShowBrowser(false)}
        onReview={handleReview}/>}
      {showConfirm&&waiverOut&&waiverIn&&(
        <WaiverConfirm playerOut={waiverOut} playerIn={waiverIn}
          freeWaivers={freeWaivers} displayFreeWaivers={displayFreeWaivers}
          onBack={()=>{setShowConfirm(false);setShowBrowser(true);}}
          onApplyWaiver={applyWaiverRoster}
          onDone={handleDone}/>
      )}
      {showShare&&<ShareScreen onClose={()=>setShowShare(false)} roster={roster} userProfile={userProfile}
        liveScore={liveScore} preSeason={preSeason} currentWeek={currentWeek}/>}
    </div>
  );
}
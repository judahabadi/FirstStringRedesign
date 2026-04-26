import { useState, useEffect } from "react";

const F = "'Barlow Condensed', sans-serif";
const MONO = "'JetBrains Mono', monospace";

// ─── Data ─────────────────────────────────────────────────────────────────────
const INIT_PLAYERS = [
  {id:1,  name:"Patrick Mahomes",    pos:"QB",team:"KC", no:15,price:7.0, priceTrend:0.1, injury:null,          active:true, sel:81.2},
  {id:2,  name:"Josh Allen",         pos:"QB",team:"BUF",no:17,price:6.8, priceTrend:0.1, injury:null,          active:true, sel:76.4},
  {id:3,  name:"Jalen Hurts",        pos:"QB",team:"PHI",no:1, price:6.5, priceTrend:0.0, injury:null,          active:true, sel:69.3},
  {id:22, name:"Lamar Jackson",      pos:"QB",team:"BAL",no:8, price:6.5, priceTrend:0.2, injury:null,          active:true, sel:72.3},
  {id:30, name:"Dak Prescott",       pos:"QB",team:"DAL",no:4, price:6.0, priceTrend:0.0, injury:null,          active:true, sel:55.1},
  {id:4,  name:"CeeDee Lamb",        pos:"WR",team:"DAL",no:88,price:6.0, priceTrend:-0.1,injury:"Questionable",active:true, sel:58.7},
  {id:5,  name:"Tyreek Hill",        pos:"WR",team:"MIA",no:10,price:5.5, priceTrend:0.1, injury:null,          active:true, sel:54.3},
  {id:6,  name:"Ja'Marr Chase",      pos:"WR",team:"CIN",no:1, price:6.2, priceTrend:0.2, injury:null,          active:true, sel:62.1},
  {id:7,  name:"Justin Jefferson",   pos:"WR",team:"MIN",no:18,price:6.5, priceTrend:0.1, injury:null,          active:true, sel:71.4},
  {id:8,  name:"Stefon Diggs",       pos:"WR",team:"BUF",no:14,price:5.0, priceTrend:0.0, injury:null,          active:true, sel:41.2},
  {id:9,  name:"Christian McCaffrey",pos:"RB",team:"SF", no:23,price:6.5, priceTrend:0.2, injury:null,          active:true, sel:78.1},
  {id:10, name:"Austin Ekeler",      pos:"RB",team:"NYG",no:30,price:4.5, priceTrend:-0.1,injury:"Questionable",active:true, sel:40.2},
  {id:11, name:"Tony Pollard",       pos:"RB",team:"DAL",no:20,price:4.2, priceTrend:0.0, injury:null,          active:true, sel:35.1},
  {id:12, name:"Derrick Henry",      pos:"RB",team:"TB", no:22,price:4.8, priceTrend:0.1, injury:null,          active:true, sel:47.8},
  {id:13, name:"Saquon Barkley",     pos:"RB",team:"PHI",no:26,price:5.5, priceTrend:0.2, injury:null,          active:true, sel:65.7},
  {id:14, name:"Travis Kelce",       pos:"TE",team:"KC", no:87,price:5.8, priceTrend:0.1, injury:null,          active:true, sel:55.9},
  {id:15, name:"George Kittle",      pos:"TE",team:"SF", no:85,price:5.2, priceTrend:0.0, injury:null,          active:true, sel:49.2},
  {id:44, name:"Dallas Goedert",     pos:"TE",team:"PHI",no:88,price:4.5, priceTrend:0.1, injury:null,          active:true, sel:38.2},
  {id:45, name:"Mark Andrews",       pos:"TE",team:"BAL",no:89,price:5.0, priceTrend:0.1, injury:null,          active:true, sel:47.3},
];

const INIT_USERS = [
  {id:1,name:"Judah Abadi",   teamName:"Judah FC",     favTeam:"KC", state:"NY",pts:487,gwPts:124,rank:1,  freeWaivers:1,  roster:15,joined:"Sep 1"},
  {id:2,name:"Alex Cohen",    teamName:"Ali Club",     favTeam:"BUF",state:"NJ",pts:461,gwPts:118,rank:2,  freeWaivers:1,  roster:15,joined:"Sep 1"},
  {id:3,name:"Harsh Patel",   teamName:"Harsh United", favTeam:"MIN",state:"IL",pts:438,gwPts:109,rank:3,  freeWaivers:0,  roster:15,joined:"Sep 2"},
  {id:4,name:"Sam Torres",    teamName:"Night Owls",   favTeam:"DAL",state:"TX",pts:412,gwPts:103,rank:4,  freeWaivers:1,  roster:15,joined:"Sep 1"},
  {id:5,name:"Mike Johnson",  teamName:"Sando FC",     favTeam:"SF", state:"CA",pts:399,gwPts:98, rank:5,  freeWaivers:1,  roster:15,joined:"Sep 3"},
  {id:6,name:"Dan Williams",  teamName:"GridironGods", favTeam:"PHI",state:"PA",pts:532,gwPts:140,rank:999,freeWaivers:"∞",roster:12,joined:"Sep 1"},
  {id:7,name:"Emma Davis",    teamName:"EndZoneElite", favTeam:"MIA",state:"FL",pts:518,gwPts:135,rank:999,freeWaivers:"∞",roster:15,joined:"Sep 4"},
];

// INIT_LEAGUES now defined in App component with full NFL/country/state leagues

const WEEKS = Array.from({length:18},(_,i)=>i+1);
const POSITIONS = ["QB","WR","RB","TE"];
const NFL_TEAMS = ["ARI","ATL","BAL","BUF","CAR","CHI","CIN","CLE","DAL","DEN","DET","GB","HOU","IND","JAX","KC","LAC","LAR","LV","MIA","MIN","NE","NO","NYG","NYJ","PHI","PIT","SEA","SF","TB","TEN","WAS"];
const INJURY_OPTIONS = ["None","Questionable","Doubtful","Out","IR"];

function calcPPR(stats, pos) {
  let p = 0;
  if(pos==="QB"){
    p+=Math.floor((stats.passYds||0)/25);p+=(stats.passTDs||0)*4;
    p-=(stats.ints||0);p+=Math.floor((stats.rushYds||0)/10);
    p+=(stats.rushTDs||0)*6;p-=(stats.fumbles||0)*2;
  } else if(pos==="RB"){
    p+=Math.floor((stats.rushYds||0)/10);p+=(stats.rushTDs||0)*6;
    p+=(stats.rec||0);p+=Math.floor((stats.recYds||0)/10);
    p+=(stats.recTDs||0)*6;p-=(stats.fumbles||0)*2;
  } else {
    p+=(stats.rec||0);p+=Math.floor((stats.recYds||0)/10);
    p+=(stats.recTDs||0)*6;p-=(stats.fumbles||0)*2;
  }
  return Math.max(0,p);
}

// ─── Shared UI ────────────────────────────────────────────────────────────────
function Badge({color,children}){
  const C={green:{bg:"rgba(74,222,128,.15)",bd:"rgba(74,222,128,.35)",tx:"#4ADE80"},red:{bg:"rgba(248,113,113,.15)",bd:"rgba(248,113,113,.35)",tx:"#F87171"},yellow:{bg:"rgba(251,191,36,.15)",bd:"rgba(251,191,36,.35)",tx:"#FBBF24"},blue:{bg:"rgba(129,140,248,.15)",bd:"rgba(129,140,248,.35)",tx:"#818CF8"},orange:{bg:"rgba(249,115,22,.15)",bd:"rgba(249,115,22,.35)",tx:"#F97316"},gray:{bg:"rgba(255,255,255,.07)",bd:"rgba(255,255,255,.15)",tx:"rgba(255,255,255,.5)"}};
  const c=C[color]||C.gray;
  return <span style={{background:c.bg,border:"1px solid "+(c.bd),color:c.tx,borderRadius:5,padding:"3px 8px",fontSize:10,fontWeight:700,fontFamily:F,letterSpacing:"0.05em",textTransform:"uppercase",whiteSpace:"nowrap"}}>{children}</span>;
}

function Toggle({value,onChange,color="#E8473F"}){
  return(
    <div onClick={()=>onChange(!value)} style={{width:46,height:26,borderRadius:13,cursor:"pointer",flexShrink:0,
      background:value?color:"rgba(255,255,255,0.12)",position:"relative",transition:"background 0.2s"}}>
      <div style={{width:20,height:20,borderRadius:"50%",background:"#fff",position:"absolute",
        top:3,left:value?23:3,transition:"left 0.2s",boxShadow:"0 1px 4px rgba(0,0,0,0.4)"}}/>
    </div>
  );
}

function Btn({children,onClick,variant="primary",disabled,full}){
  const S={
    primary:{bg:"linear-gradient(135deg,#E8473F,#C73232)",color:"#fff",border:"none"},
    secondary:{bg:"rgba(255,255,255,0.08)",color:"rgba(255,255,255,0.8)",border:"1px solid rgba(255,255,255,0.12)"},
    danger:{bg:"rgba(248,113,113,0.12)",color:"#F87171",border:"1px solid rgba(248,113,113,0.3)"},
    success:{bg:"rgba(74,222,128,0.12)",color:"#4ADE80",border:"1px solid rgba(74,222,128,0.3)"},
    ghost:{bg:"transparent",color:"rgba(255,255,255,0.45)",border:"1px solid rgba(255,255,255,0.1)"},
  };
  const s=S[variant]||S.primary;
  return(
    <button onClick={onClick} disabled={disabled}
      style={{background:s.bg,color:s.color,border:s.border,borderRadius:9,
        padding:"11px 16px",fontSize:12,fontWeight:800,letterSpacing:"0.06em",
        textTransform:"uppercase",cursor:disabled?"not-allowed":"pointer",
        fontFamily:F,opacity:disabled?0.4:1,width:full?"100%":"auto",
        whiteSpace:"nowrap",textAlign:"center"}}>
      {children}
    </button>
  );
}

function Field({label,value,onChange,type="text",placeholder=""}){
  return(
    <div style={{display:"flex",flexDirection:"column",gap:5}}>
      {label&&<label style={{fontSize:10,fontWeight:700,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em",textTransform:"uppercase",fontFamily:F}}>{label}</label>}
      <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
        style={{background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.12)",
          borderRadius:8,padding:"11px 12px",color:"#fff",fontSize:13,fontFamily:F,outline:"none",width:"100%",boxSizing:"border-box"}}
        onFocus={e=>e.target.style.borderColor="rgba(232,71,63,0.6)"}
        onBlur={e=>e.target.style.borderColor="rgba(255,255,255,0.12)"}/>
    </div>
  );
}

function Sel({label,value,onChange,options}){
  return(
    <div style={{display:"flex",flexDirection:"column",gap:5}}>
      {label&&<label style={{fontSize:10,fontWeight:700,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em",textTransform:"uppercase",fontFamily:F}}>{label}</label>}
      <select value={value} onChange={e=>onChange(e.target.value)}
        style={{background:"#1a1030",border:"1px solid rgba(255,255,255,0.12)",
          borderRadius:8,padding:"11px 12px",color:"#fff",fontSize:13,fontFamily:F,outline:"none",width:"100%",cursor:"pointer"}}>
        {options.map(o=><option key={o.value||o} value={o.value||o}>{o.label||o}</option>)}
      </select>
    </div>
  );
}

function Sheet({title,onClose,children}){
  return(
    <div style={{position:"fixed",inset:0,zIndex:500,background:"rgba(0,0,0,0.75)",backdropFilter:"blur(8px)",
      display:"flex",alignItems:"flex-end",justifyContent:"center"}} onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{width:"100%",maxWidth:520,maxHeight:"90vh",
        background:"linear-gradient(180deg,#1C1038,#130a28)",
        borderRadius:"18px 18px 0 0",border:"1px solid rgba(255,255,255,0.1)",borderBottom:"none",
        display:"flex",flexDirection:"column",overflow:"hidden"}}>
        <div style={{display:"flex",justifyContent:"center",paddingTop:8,flexShrink:0}}>
          <div style={{width:36,height:3,background:"rgba(255,255,255,0.2)",borderRadius:2}}/>
        </div>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",
          padding:"12px 18px",borderBottom:"1px solid rgba(255,255,255,0.07)",flexShrink:0}}>
          <div style={{fontSize:15,fontWeight:800,color:"#fff",fontFamily:F}}>{title}</div>
          <button onClick={onClose} style={{background:"rgba(255,255,255,0.08)",border:"none",borderRadius:"50%",
            width:30,height:30,color:"rgba(255,255,255,0.5)",cursor:"pointer",fontSize:13,
            display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
        </div>
        <div style={{flex:1,overflowY:"auto",padding:"16px 18px 28px"}}>{children}</div>
      </div>
    </div>
  );
}

function Confirm({title,body,onConfirm,onCancel,danger}){
  return(
    <div style={{position:"fixed",inset:0,zIndex:600,background:"rgba(0,0,0,0.8)",backdropFilter:"blur(8px)",
      display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div style={{width:"100%",maxWidth:320,background:"linear-gradient(180deg,#1C1038,#130a28)",
        borderRadius:14,border:"1px solid rgba(255,255,255,0.1)",padding:20}}>
        <div style={{fontSize:15,fontWeight:800,color:"#fff",fontFamily:F,marginBottom:8}}>{title}</div>
        <div style={{fontSize:12,color:"rgba(255,255,255,0.55)",lineHeight:1.6,marginBottom:18}}>{body}</div>
        <div style={{display:"flex",gap:8}}>
          <Btn onClick={onCancel} variant="ghost">Cancel</Btn>
          <Btn onClick={onConfirm} variant={danger?"danger":"primary"} full>Confirm</Btn>
        </div>
      </div>
    </div>
  );
}

function Toast({msg,type,onClose}){
  useEffect(()=>{const t=setTimeout(onClose,3000);return()=>clearTimeout(t);},[]);
  const isErr=type==="error";
  return(
    <div style={{position:"fixed",bottom:84,left:16,right:16,zIndex:700,maxWidth:480,margin:"0 auto",
      background:isErr?"rgba(248,113,113,0.15)":"rgba(74,222,128,0.15)",
      border:"1px solid "+(isErr?"rgba(248,113,113,0.4)":"rgba(74,222,128,0.4)"),
      borderRadius:12,padding:"13px 16px",color:isErr?"#F87171":"#4ADE80",
      fontSize:13,fontWeight:700,fontFamily:F,boxShadow:"0 8px 32px rgba(0,0,0,0.4)"}}>
      {isErr?"✕":"✓"} {msg}
    </div>
  );
}

// ─── Bottom Nav ───────────────────────────────────────────────────────────────
const TABS=[
  {id:"home",    label:"Home"},
  {id:"gameweek",label:"Week"},
  {id:"players", label:"Players"},
  {id:"stats",   label:"Stats"},
  {id:"users",   label:"Users"},
  {id:"leagues", label:"Leagues"},
  {id:"settings",label:"Settings"},
];

function BottomNav({active,onChange}){
  return(
    <div style={{flexShrink:0,background:"rgba(8,4,20,0.98)",borderTop:"1px solid rgba(255,255,255,0.08)",
      display:"flex",overflowX:"auto",paddingBottom:"env(safe-area-inset-bottom)"}}>
      {TABS.map((t,i)=>(
        <button key={t.id} onClick={()=>onChange(t.id)} style={{
          flex:"0 0 auto",minWidth:60,padding:"11px 8px 13px",
          background:"none",border:"none",cursor:"pointer",
          display:"flex",flexDirection:"column",alignItems:"center",gap:3,
          borderRight:i<TABS.length-1?"1px solid rgba(255,255,255,0.05)":"none"}}>
          <span style={{fontSize:9,fontWeight:700,letterSpacing:"0.05em",
            color:active===t.id?"#E8473F":"rgba(255,255,255,0.32)",
            fontFamily:F,textTransform:"uppercase"}}>
            {t.label}
          </span>
          {active===t.id&&<div style={{width:16,height:2,background:"#E8473F",borderRadius:1}}/>}
        </button>
      ))}
    </div>
  );
}

// ─── Top Bar ──────────────────────────────────────────────────────────────────
function TopBar({settings}){
  return(
    <div style={{flexShrink:0,padding:"12px 16px",borderBottom:"1px solid rgba(255,255,255,0.07)",
      display:"flex",alignItems:"center",justifyContent:"space-between",
      background:"rgba(0,0,0,0.3)"}}>
      <div>
        <div style={{fontSize:18,fontWeight:800,fontFamily:F,letterSpacing:"0.06em",lineHeight:1}}>
          <span style={{color:"#fff"}}>FIRST </span><span style={{color:"#E8473F"}}>STRING</span>
        </div>
        <div style={{fontSize:8,color:"rgba(255,255,255,0.3)",letterSpacing:"0.12em",marginTop:1}}>ADMIN</div>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:6}}>
        <Badge color={settings.preSeason?"yellow":"green"}>{settings.preSeason?"Pre-Season":"WK"+settings.currentWeek}</Badge>
        <Badge color={settings.deadlineOpen?"green":"red"}>{settings.deadlineOpen?"Open":"Closed"}</Badge>
      </div>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function DashboardView({players,users,leagues,settings}){
  const injured=players.filter(p=>p.injury&&p.injury!=="None").length;
  const avgScore=Math.round(users.reduce((s,u)=>s+u.gwPts,0)/users.length);

  return(
    <div style={{flex:1,overflowY:"auto",padding:"16px",paddingBottom:90}}>
      <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:12}}>Overview</div>

      {/* Stat cards */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:14}}>
        {[
          {label:"Users",        value:users.length,    color:"#fff"},
          {label:"Avg GW Score", value:avgScore,         color:"#FBBF24"},
          {label:"Leagues",      value:leagues.length,   color:"#818CF8"},
          {label:"Injured",      value:injured,          color:"#F87171"},
        ].map(({label,value,color})=>(
          <div key={label} style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",
            borderRadius:11,padding:"14px 14px"}}>
            <div style={{fontSize:9,color:"rgba(255,255,255,0.38)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:4}}>{label}</div>
            <div style={{fontSize:30,fontWeight:800,color,fontFamily:F,lineHeight:1}}>{value}</div>
          </div>
        ))}
      </div>

      {/* System status */}
      <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:12,padding:"14px",marginBottom:14}}>
        <div style={{fontSize:10,fontWeight:800,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:10}}>System Status</div>
        {[
          ["Mode",       settings.preSeason?"Pre-Season":"In-Season", settings.preSeason?"yellow":"green"],
          ["Week",       "Week "+settings.currentWeek,              "blue"],
          ["Deadline",   settings.deadlineOpen?"OPEN":"CLOSED",        settings.deadlineOpen?"green":"red"],
          ["Salary Cap", "$"+settings.salaryCap+"M",                   "gray"],
        ].map(([l,v,c])=>(
          <div key={l} style={{display:"flex",justifyContent:"space-between",alignItems:"center",
            padding:"8px 0",borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
            <span style={{fontSize:12,color:"rgba(255,255,255,0.5)"}}>{l}</span>
            <Badge color={c}>{v}</Badge>
          </div>
        ))}
      </div>

      {/* Top managers */}
      <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:12,padding:"14px",marginBottom:14}}>
        <div style={{fontSize:10,fontWeight:800,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:10}}>
          Top Managers — WK{settings.currentWeek}
        </div>
        {[...users].sort((a,b)=>b.gwPts-a.gwPts).slice(0,5).map((u,i)=>(
          <div key={u.id} style={{display:"flex",alignItems:"center",gap:10,padding:"7px 0",
            borderBottom:"1px solid rgba(255,255,255,0.04)"}}>
            <div style={{fontSize:12,fontWeight:800,color:i===0?"#FBBF24":"rgba(255,255,255,0.28)",fontFamily:F,minWidth:20}}>#{i+1}</div>
            <div style={{flex:1,fontSize:12,color:"#fff",fontFamily:F}}>{u.teamName}</div>
            <div style={{fontSize:14,fontWeight:800,color:"#E8473F",fontFamily:F}}>{u.gwPts}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Gameweek ─────────────────────────────────────────────────────────────────
function GameweekView({settings,setSettings,users,setUsers,toast,onAutoAdvanceTournament}){
  const [confirm,setConfirm]=useState(null);
  const [countdown,setCountdown]=useState("--:--:--");

  // Live countdown to next deadline
  useEffect(()=>{
    function calc(){
      const dayNames=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
      const targetDay=dayNames.indexOf(settings.deadlineDay);
      const timeParts=(settings.deadlineTime||"05:45").split(":");
      const hh=parseInt(timeParts[0])||5;
      const mm=parseInt(timeParts[1])||45;
      const now=new Date();
      const next=new Date(now);
      next.setHours(hh,mm,0,0);
      const daysUntil=(targetDay-now.getDay()+7)%7;
      next.setDate(now.getDate()+(daysUntil===0&&now>=next?7:daysUntil));
      const diff=next-now;
      if(diff<=0){setCountdown("00:00:00");return;}
      const d=Math.floor(diff/86400000);
      const h=Math.floor((diff%86400000)/3600000);
      const m=Math.floor((diff%3600000)/60000);
      const s=Math.floor((diff%60000)/1000);
      setCountdown(d>0?d+"d "+h+"h "+m+"m":String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0"));
    }
    calc();
    const t=setInterval(calc,1000);
    return()=>clearInterval(t);
  },[settings.deadlineDay,settings.deadlineTime]);

  function advanceWeek(){
    if(settings.currentWeek>=18)return;
    setSettings(s=>({...s,currentWeek:s.currentWeek+1,deadlineOpen:true}));
    setUsers(p=>p.map(u=>({...u,freeWaivers:1})));
    toast("Advanced to Week "+(settings.currentWeek+1)+". Waivers reset.");
  }

  return(
    <div style={{flex:1,overflowY:"auto",padding:"16px",paddingBottom:90}}>
      <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:12}}>Gameweek Control</div>

      {/* Big week display */}
      <div style={{background:"linear-gradient(135deg,rgba(232,71,63,0.15),rgba(199,50,50,0.05))",
        border:"1px solid rgba(232,71,63,0.25)",borderRadius:14,padding:"20px",marginBottom:12,textAlign:"center"}}>
        <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",letterSpacing:"0.1em",textTransform:"uppercase",marginBottom:4}}>Current Week</div>
        <div style={{fontSize:56,fontWeight:800,color:"#E8473F",fontFamily:F,lineHeight:1}}>WK{settings.currentWeek}</div>
        <div style={{marginTop:12}}>
          <Btn onClick={()=>setConfirm("advance")} disabled={settings.currentWeek>=18}>
            → Advance to WK{Math.min(18,settings.currentWeek+1)}
          </Btn>
        </div>
      </div>

      {/* Deadline */}
      <div style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:12,padding:"14px",marginBottom:12}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
          <div>
            <div style={{fontSize:13,fontWeight:800,color:"#fff",fontFamily:F}}>Waiver Deadline</div>
            <div style={{fontSize:10,color:"rgba(255,255,255,0.38)",marginTop:2}}>Controls if waivers can be submitted</div>
          </div>
          <Badge color={settings.deadlineOpen?"green":"red"}>{settings.deadlineOpen?"OPEN":"CLOSED"}</Badge>
        </div>
        <div style={{display:"flex",gap:8}}>
          <Btn onClick={()=>{setSettings(s=>({...s,deadlineOpen:!s.deadlineOpen}));toast(settings.deadlineOpen?"Deadline closed.":"Deadline opened.");}}
            variant={settings.deadlineOpen?"danger":"success"} full>
            {settings.deadlineOpen?"Close Deadline":"Open Deadline"}
          </Btn>
          <Btn onClick={()=>setConfirm("waivers")} variant="secondary" full>Process</Btn>
        </div>
      </div>

      {/* Countdown to next auto deadline */}
      <div style={{background:"rgba(251,191,36,0.07)",border:"1px solid rgba(251,191,36,0.2)",borderRadius:12,padding:"14px",marginBottom:12}}>
        <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:6}}>
          Next Auto-Deadline · {settings.deadlineDay} {settings.deadlineTime}
        </div>
        <div style={{fontSize:30,fontWeight:800,color:"#FBBF24",fontFamily:F,letterSpacing:"0.05em"}}>{countdown}</div>
        <div style={{fontSize:10,color:"rgba(255,255,255,0.35)",marginTop:4}}>
          Deadline will auto-close, waivers process, week advances and free waivers reset automatically.
        </div>
      </div>

      {/* Tournament advance */}
      <div style={{background:"rgba(129,140,248,0.07)",border:"1px solid rgba(129,140,248,0.2)",borderRadius:12,padding:"14px",marginBottom:12}}>
        <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:8}}>Tournament</div>
        <div style={{fontSize:12,color:"rgba(255,255,255,0.55)",marginBottom:10}}>
          Advance all league tournaments to the next round. Winners from H2H matchups progress automatically.
        </div>
        <Btn onClick={()=>setConfirm("tournament")} variant="ghost">🏆 Advance All Tournaments</Btn>
      </div>
      {/* Quick actions */}
      <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:12}}>
        {[
          {label:"Reset All Free Waivers (→1)",  action:()=>{setUsers(p=>p.map(u=>({...u,freeWaivers:1})));toast("Free waivers reset to 1 for all users.");}},
          {label:"Toggle Pre-Season Mode",        action:()=>{setSettings(s=>({...s,preSeason:!s.preSeason}));toast("Pre-Season "+(settings.preSeason?"OFF":"ON")+".");}},
          {label:"Recalculate All Scores",        action:()=>toast("All scores recalculated.")},
          {label:"Send Deadline Reminder Push",   action:()=>toast("Push notification sent to all users.")},
        ].map(({label,action})=>(
          <button key={label} onClick={action} style={{background:"rgba(255,255,255,0.04)",
            border:"1px solid rgba(255,255,255,0.08)",borderRadius:10,padding:"13px 14px",
            color:"rgba(255,255,255,0.75)",fontSize:13,fontWeight:700,fontFamily:F,
            cursor:"pointer",textAlign:"left",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            {label}<span style={{color:"rgba(255,255,255,0.25)",fontSize:16}}>›</span>
          </button>
        ))}
      </div>

      {/* Week dots */}
      <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:12,padding:"14px"}}>
        <div style={{fontSize:10,fontWeight:800,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:10}}>Season Timeline</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
          {WEEKS.map(w=>{
            const isCur=w===settings.currentWeek;
            const isPast=w<settings.currentWeek;
            const wBg=isCur?"#E8473F":isPast?"rgba(74,222,128,0.12)":"rgba(255,255,255,0.05)";
            const wBd=isCur?"#E8473F":isPast?"rgba(74,222,128,0.25)":"rgba(255,255,255,0.08)";
            const wColor=isCur?"#fff":isPast?"#4ADE80":"rgba(255,255,255,0.35)";
            return(
              <div key={w} style={{width:32,height:32,borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",
                background:wBg,border:"1px solid "+wBd,color:wColor,
                fontSize:11,fontWeight:800,fontFamily:F}}>
                {w}
              </div>
            );
          })}
        </div>
      </div>

      {confirm==="advance"&&<Confirm title="Advance Week?" body={"Move to Week "+(settings.currentWeek+1)+" and reset all free waivers to 1."} onConfirm={()=>{advanceWeek();setConfirm(null);}} onCancel={()=>setConfirm(null)}/>}
      {confirm==="waivers"&&<Confirm title="Process Waivers?" body="Run all pending waiver claims in reverse standings order and close the deadline." onConfirm={()=>{setSettings(s=>({...s,deadlineOpen:false}));toast("Waivers processed.");setConfirm(null);}} onCancel={()=>setConfirm(null)}/>}
      {confirm==="tournament"&&<Confirm title="Advance Tournaments?" body="All league tournaments will advance to the next round. H2H winners progress automatically. This cannot be undone." onConfirm={()=>{onAutoAdvanceTournament&&onAutoAdvanceTournament();setConfirm(null);}} onCancel={()=>setConfirm(null)}/>}
    </div>
  );
}

// ─── Players ──────────────────────────────────────────────────────────────────
function PlayersView({players,setPlayers,toast}){
  const [search,setSearch]=useState("");
  const [posFilter,setPosFilter]=useState("ALL");
  const [editing,setEditing]=useState(null);
  const [adding,setAdding]=useState(false);
  const [newP,setNewP]=useState({name:"",pos:"WR",team:"DAL",no:"",price:"5.0",injury:"None",active:true});

  const posColors={QB:"blue",WR:"green",RB:"orange",TE:"yellow"};
  const injColor=i=>i==="Out"||i==="IR"?"red":i==="Doubtful"?"red":i==="Questionable"?"yellow":"green";

  const filtered=players
    .filter(p=>posFilter==="ALL"||p.pos===posFilter)
    .filter(p=>p.name.toLowerCase().includes(search.toLowerCase()));

  function save(updated){
    setPlayers(prev=>prev.map(p=>p.id===updated.id?updated:p));
    setEditing(null);
    toast(updated.name+" saved.");
  }

  function addPlayer(){
    const p={...newP,id:Date.now(),price:parseFloat(newP.price)||5,no:parseInt(newP.no)||0,sel:0,priceTrend:0,news:"",injury:newP.injury==="None"?null:newP.injury};
    setPlayers(prev=>[...prev,p]);
    setAdding(false);
    setNewP({name:"",pos:"WR",team:"DAL",no:"",price:"5.0",injury:"None",active:true});
    toast(p.name+" added.");
  }

  return(
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
      {/* Search + filter */}
      <div style={{padding:"12px 16px",borderBottom:"1px solid rgba(255,255,255,0.07)",flexShrink:0}}>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search players..."
          style={{width:"100%",background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.1)",
            borderRadius:8,padding:"9px 12px",color:"#fff",fontSize:13,fontFamily:F,outline:"none",
            boxSizing:"border-box",marginBottom:8}}/>
        <div style={{display:"flex",gap:5,overflowX:"auto"}}>
          {["ALL",...POSITIONS].map(p=>(
            <button key={p} onClick={()=>setPosFilter(p)} style={{padding:"5px 12px",borderRadius:6,flexShrink:0,
              background:posFilter===p?"#E8473F":"rgba(255,255,255,0.05)",
              border:"1px solid "+(posFilter===p?"#E8473F":"rgba(255,255,255,0.09)"),
              color:posFilter===p?"#fff":"rgba(255,255,255,0.45)",
              fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:F}}>{p}</button>
          ))}
          <button onClick={()=>setAdding(true)} style={{marginLeft:"auto",padding:"5px 12px",borderRadius:6,flexShrink:0,
            background:"linear-gradient(135deg,#E8473F,#C73232)",border:"none",
            color:"#fff",fontSize:10,fontWeight:800,cursor:"pointer",fontFamily:F}}>+ Add</button>
        </div>
      </div>

      {/* Player cards */}
      <div style={{flex:1,overflowY:"auto",padding:"10px 16px",display:"flex",flexDirection:"column",gap:6,paddingBottom:80}}>
        {filtered.map(p=>(
          <div key={p.id} onClick={()=>setEditing({...p,injury:p.injury||"None"})}
            style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",
              borderRadius:11,padding:"12px 14px",cursor:"pointer",opacity:p.active?1:0.45,
              display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:36,height:36,borderRadius:8,flexShrink:0,
              background:"rgba(255,255,255,0.06)",display:"flex",alignItems:"center",justifyContent:"center",
              fontSize:12,fontWeight:800,color:"rgba(255,255,255,0.5)",fontFamily:F}}>
              {p.no}
            </div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:13,fontWeight:800,color:"#fff",fontFamily:F,
                whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{p.name}</div>
              <div style={{display:"flex",gap:5,marginTop:3,flexWrap:"wrap"}}>
                <Badge color={posColors[p.pos]||"gray"}>{p.pos}</Badge>
                <span style={{fontSize:10,color:"rgba(255,255,255,0.4)"}}>{p.team}</span>
                {p.injury&&p.injury!=="None"&&<Badge color={injColor(p.injury)}>{p.injury}</Badge>}
              </div>
            </div>
            <div style={{textAlign:"right",flexShrink:0}}>
              <div style={{fontSize:14,fontWeight:800,color:"#FBBF24",fontFamily:F}}>${p.price}M</div>
              <div style={{fontSize:9,color:"rgba(255,255,255,0.3)",marginTop:1}}>
                {p.priceTrend>0&&<span style={{color:"#4ADE80"}}>▲</span>}
                {p.priceTrend<0&&<span style={{color:"#F87171"}}>▼</span>}
                {p.priceTrend===0&&"—"}
              </div>
            </div>
            <div style={{color:"rgba(255,255,255,0.2)",fontSize:16,marginLeft:2}}>›</div>
          </div>
        ))}
      </div>

      {/* Edit sheet */}
      {editing&&(
        <Sheet title={editing.name} onClose={()=>setEditing(null)}>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <Field label="Name" value={editing.name} onChange={v=>setEditing(e=>({...e,name:v}))}/>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              <Sel label="Position" value={editing.pos} onChange={v=>setEditing(e=>({...e,pos:v}))} options={POSITIONS.map(x=>({value:x,label:x}))}/>
              <Sel label="Team" value={editing.team} onChange={v=>setEditing(e=>({...e,team:v}))} options={NFL_TEAMS.map(x=>({value:x,label:x}))}/>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
              <Field label="Jersey #" value={String(editing.no)} type="number" onChange={v=>setEditing(e=>({...e,no:parseInt(v)||0}))}/>
              <Field label="Price $M" value={String(editing.price)} type="number" onChange={v=>setEditing(e=>({...e,price:parseFloat(v)||0}))}/>
              <Field label="Trend" value={String(editing.priceTrend)} type="number" onChange={v=>setEditing(e=>({...e,priceTrend:parseFloat(v)||0}))}/>
            </div>
            <Sel label="Injury Status" value={editing.injury||"None"} onChange={v=>setEditing(e=>({...e,injury:v}))} options={INJURY_OPTIONS.map(x=>({value:x,label:x}))}/>
            <Field label="News / Notes" value={editing.news||""} onChange={v=>setEditing(e=>({...e,news:v}))} placeholder="Injury update..."/>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",background:"rgba(255,255,255,0.04)",borderRadius:9,padding:"11px 12px"}}>
              <span style={{fontSize:13,color:"#fff",fontFamily:F}}>Active</span>
              <Toggle value={editing.active} onChange={v=>setEditing(e=>({...e,active:v}))}/>
            </div>
            <div style={{display:"flex",gap:8,marginTop:4}}>
              <Btn onClick={()=>setEditing(null)} variant="ghost" full>Cancel</Btn>
              <Btn onClick={()=>save(editing)} full>Save</Btn>
            </div>
          </div>
        </Sheet>
      )}

      {/* Add player sheet */}
      {adding&&(
        <Sheet title="Add New Player" onClose={()=>setAdding(false)}>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <Field label="Full Name" value={newP.name} onChange={v=>setNewP(p=>({...p,name:v}))} placeholder="e.g. Garrett Wilson"/>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              <Sel label="Position" value={newP.pos} onChange={v=>setNewP(p=>({...p,pos:v}))} options={POSITIONS.map(x=>({value:x,label:x}))}/>
              <Sel label="Team" value={newP.team} onChange={v=>setNewP(p=>({...p,team:v}))} options={NFL_TEAMS.map(x=>({value:x,label:x}))}/>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              <Field label="Jersey #" value={newP.no} type="number" onChange={v=>setNewP(p=>({...p,no:v}))}/>
              <Field label="Price $M" value={newP.price} type="number" onChange={v=>setNewP(p=>({...p,price:v}))}/>
            </div>
            <div style={{display:"flex",gap:8,marginTop:4}}>
              <Btn onClick={()=>setAdding(false)} variant="ghost" full>Cancel</Btn>
              <Btn onClick={addPlayer} disabled={!newP.name} full>Add Player</Btn>
            </div>
          </div>
        </Sheet>
      )}
    </div>
  );
}

// ─── Stats ────────────────────────────────────────────────────────────────────
function StatsView({players,setPlayers,settings,setUsers,users,toast}){
  const [week,setWeek]=useState(settings.currentWeek);
  const [stats,setStats]=useState({});
  const [posFilter,setPosFilter]=useState("ALL");
  const [expanded,setExpanded]=useState(null);

  const filtered=players.filter(p=>p.active&&(posFilter==="ALL"||p.pos===posFilter));
  const FIELDS={QB:[["passYds","Pass Yds"],["passTDs","Pass TD"],["ints","INT"],["rushYds","Rush Yds"],["rushTDs","Rush TD"],["fumbles","Fum"]],WR:[["rec","Rec"],["recYds","Rec Yds"],["recTDs","Rec TD"],["fumbles","Fum"]],RB:[["rushYds","Rush Yds"],["rushTDs","Rush TD"],["rec","Rec"],["recYds","Rec Yds"],["recTDs","Rec TD"],["fumbles","Fum"]],TE:[["rec","Rec"],["recYds","Rec Yds"],["recTDs","Rec TD"],["fumbles","Fum"]]};

  const getScore=p=>calcPPR(stats[p.id]||{},p.pos);

  return(
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
      {/* Controls */}
      <div style={{padding:"12px 16px",borderBottom:"1px solid rgba(255,255,255,0.07)",flexShrink:0}}>
        <div style={{display:"flex",gap:8,marginBottom:8,alignItems:"center"}}>
          <select value={String(week)} onChange={e=>setWeek(parseInt(e.target.value))}
            style={{background:"#1a1030",border:"1px solid rgba(255,255,255,0.12)",borderRadius:7,
              padding:"8px 10px",color:"#fff",fontSize:12,fontFamily:F,outline:"none",flex:1}}>
            {WEEKS.map(w=><option key={w} value={w}>Week {w}</option>)}
          </select>
          <button onClick={()=>{
            // Actually update player gwPts from entered stats
            const updatedCount = Object.keys(stats).length;
            if(updatedCount === 0){ toast("No stats entered yet.","error"); return; }
            setPlayers(prev=>prev.map(p=>{
              if(!stats[p.id]) return p;
              return {...p, gwPts: calcPPR(stats[p.id], p.pos)};
            }));
            toast("WK"+week+" stats saved. "+updatedCount+" player"+(updatedCount!==1?"s":"")+" updated.");
          }}
            style={{background:"linear-gradient(135deg,#4ADE80,#22c55e)",border:"none",borderRadius:8,
              padding:"8px 14px",color:"#fff",fontSize:11,fontWeight:800,fontFamily:F,cursor:"pointer",flexShrink:0,
              letterSpacing:"0.06em",textTransform:"uppercase"}}>Save</button>
        </div>
        <div style={{display:"flex",gap:5,overflowX:"auto"}}>
          {["ALL",...POSITIONS].map(p=>(
            <button key={p} onClick={()=>setPosFilter(p)} style={{padding:"5px 12px",borderRadius:6,flexShrink:0,
              background:posFilter===p?"#E8473F":"rgba(255,255,255,0.05)",
              border:"1px solid "+(posFilter===p?"#E8473F":"rgba(255,255,255,0.09)"),
              color:posFilter===p?"#fff":"rgba(255,255,255,0.45)",
              fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:F}}>{p}</button>
          ))}
        </div>
      </div>

      {/* Player stat rows */}
      <div style={{flex:1,overflowY:"auto",padding:"10px 16px",display:"flex",flexDirection:"column",gap:6,paddingBottom:80}}>
        {filtered.map(p=>{
          const score=getScore(p);
          const isOpen=expanded===p.id;
          const fields=FIELDS[p.pos]||FIELDS.WR;
          return(
            <div key={p.id} style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:11,overflow:"hidden"}}>
              {/* Header row */}
              <div onClick={()=>setExpanded(isOpen?null:p.id)}
                style={{display:"flex",alignItems:"center",gap:10,padding:"12px 14px",cursor:"pointer"}}>
                <div style={{flex:1}}>
                  <div style={{fontSize:13,fontWeight:800,color:"#fff",fontFamily:F}}>{p.name}</div>
                  <div style={{fontSize:10,color:"rgba(255,255,255,0.38)",marginTop:2}}>{p.pos} · {p.team}</div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontSize:9,color:"rgba(255,255,255,0.35)",letterSpacing:"0.06em"}}>PPR PTS</div>
                  <div style={{fontSize:18,fontWeight:800,fontFamily:F,color:score>=20?"#4ADE80":score>=10?"#FBBF24":"rgba(255,255,255,0.6)",lineHeight:1}}>{score}</div>
                </div>
                <div style={{color:"rgba(255,255,255,0.25)",fontSize:14,transform:isOpen?"rotate(90deg)":"none",transition:"transform 0.15s"}}>›</div>
              </div>
              {/* Stat inputs */}
              {isOpen&&(
                <div style={{padding:"8px 14px 14px",borderTop:"1px solid rgba(255,255,255,0.06)",
                  display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>
                  {fields.map(([field,label])=>(
                    <div key={field} style={{display:"flex",flexDirection:"column",gap:4}}>
                      <label style={{fontSize:9,color:"rgba(255,255,255,0.35)",letterSpacing:"0.06em",textTransform:"uppercase",fontFamily:F}}>{label}</label>
                      <input type="number" min="0" placeholder="0"
                        value={stats[p.id]?.[field]||""}
                        onChange={e=>setStats(prev=>({...prev,[p.id]:{...prev[p.id],[field]:parseInt(e.target.value)||0}}))}
                        style={{background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.12)",
                          borderRadius:6,padding:"7px 8px",color:"#fff",fontSize:13,
                          fontFamily:MONO,outline:"none",width:"100%",boxSizing:"border-box",textAlign:"center"}}/>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Users ────────────────────────────────────────────────────────────────────
function UsersView({users,setUsers,toast}){
  const [selected,setSelected]=useState(null);
  const [search,setSearch]=useState("");
  const [confirm,setConfirm]=useState(null);

  const filtered=users.filter(u=>u.name.toLowerCase().includes(search.toLowerCase())||u.teamName.toLowerCase().includes(search.toLowerCase()));

  function editWaivers(uid,val){
    setUsers(prev=>prev.map(u=>u.id===uid?{...u,freeWaivers:val==="∞"?"∞":parseInt(val)||0}:u));
  }

  return(
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <div style={{padding:"12px 16px",borderBottom:"1px solid rgba(255,255,255,0.07)",flexShrink:0}}>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search managers..."
          style={{width:"100%",background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.1)",
            borderRadius:8,padding:"9px 12px",color:"#fff",fontSize:13,fontFamily:F,outline:"none",boxSizing:"border-box"}}/>
      </div>

      <div style={{flex:1,overflowY:"auto",padding:"10px 16px",display:"flex",flexDirection:"column",gap:6,paddingBottom:80}}>
        {filtered.map(u=>(
          <div key={u.id} onClick={()=>setSelected(u)}
            style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",
              borderRadius:11,padding:"12px 14px",cursor:"pointer",
              display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:40,height:40,borderRadius:10,background:"linear-gradient(135deg,rgba(232,71,63,0.3),rgba(199,50,50,0.1))",
              border:"1px solid rgba(232,71,63,0.25)",display:"flex",alignItems:"center",justifyContent:"center",
              fontSize:13,fontWeight:800,color:"#E8473F",fontFamily:F,flexShrink:0}}>
              {u.teamName.slice(0,2).toUpperCase()}
            </div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:13,fontWeight:800,color:"#fff",fontFamily:F,
                whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{u.teamName}</div>
              <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",marginTop:2}}>{u.name} · {u.favTeam} · {u.state}</div>
            </div>
            <div style={{textAlign:"right",flexShrink:0}}>
              <div style={{fontSize:14,fontWeight:800,color:"#E8473F",fontFamily:F}}>{u.pts}</div>
              <div style={{fontSize:9,color:"rgba(255,255,255,0.35)"}}>pts</div>
            </div>
            <div style={{color:"rgba(255,255,255,0.2)",fontSize:16}}>›</div>
          </div>
        ))}
      </div>

      {selected&&(
        <Sheet title={selected.teamName} onClose={()=>setSelected(null)}>
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {/* Stats */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              {[["Manager",selected.name],["Joined",selected.joined],["Fav Team",selected.favTeam],["State",selected.state],["Season Pts",selected.pts],["GW Pts",selected.gwPts],["Rank",selected.rank===999?"Unranked":"#"+selected.rank],["Roster",selected.roster+"/15"]].map(([l,v])=>(
                <div key={l} style={{background:"rgba(255,255,255,0.04)",borderRadius:8,padding:"10px 12px"}}>
                  <div style={{fontSize:9,color:"rgba(255,255,255,0.35)",marginBottom:2,letterSpacing:"0.06em",textTransform:"uppercase"}}>{l}</div>
                  <div style={{fontSize:13,fontWeight:700,color:"#fff",fontFamily:F}}>{v}</div>
                </div>
              ))}
            </div>
            {/* Edit waivers */}
            <div style={{background:"rgba(255,255,255,0.04)",borderRadius:9,padding:"12px"}}>
              <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:8}}>Free Waivers</div>
              <div style={{display:"flex",gap:8,alignItems:"center"}}>
                <input type="text" value={String(users.find(u=>u.id===selected.id)?.freeWaivers||0)}
                  onChange={e=>editWaivers(selected.id,e.target.value)}
                  style={{background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.12)",
                    borderRadius:7,padding:"9px 12px",color:"#fff",fontSize:16,fontWeight:800,
                    fontFamily:MONO,outline:"none",width:80,textAlign:"center"}}/>
                <Btn onClick={()=>{editWaivers(selected.id,1);toast("Waiver reset to 1.");}} variant="secondary">Reset to 1</Btn>
                <Btn onClick={()=>{editWaivers(selected.id,"∞");toast("Set to unlimited.");}} variant="secondary">∞</Btn>
              </div>
            </div>
            {/* Danger actions */}
            <div style={{display:"flex",gap:8,marginTop:4}}>
              <Btn onClick={()=>setConfirm({type:"ban",user:selected})} variant="danger" full>Suspend</Btn>
              <Btn onClick={()=>setConfirm({type:"reset",user:selected})} variant="danger" full>Reset Team</Btn>
            </div>
          </div>
        </Sheet>
      )}

      {confirm?.type==="ban"&&<Confirm title="Suspend User?" body={"Suspend "+confirm.user.name+"? They will lose access to their team."} danger onConfirm={()=>{toast(confirm.user.name+" suspended.","error");setConfirm(null);setSelected(null);}} onCancel={()=>setConfirm(null)}/>}
      {confirm?.type==="reset"&&<Confirm title="Reset Team?" body={"Reset "+confirm.user.teamName+"'s roster? This cannot be undone."} danger onConfirm={()=>{
        setUsers(prev=>prev.map(u=>u.id===confirm.user.id?{...u,roster:0,pts:0,gwPts:0,rank:999,freeWaivers:"∞"}:u));
        toast(confirm.user.teamName+" reset.","error");setConfirm(null);setSelected(null);}} onCancel={()=>setConfirm(null)}/>}
    </div>
  );
}

// ─── Leagues ──────────────────────────────────────────────────────────────────
function LeaguesView({leagues,setLeagues,users,toast}){
  const [selected,setSelected]=useState(null);
  const [adding,setAdding]=useState(false);
  const [newL,setNewL]=useState({name:"",type:"mini"});
  const [confirm,setConfirm]=useState(null);
  const [filter,setFilter]=useState("all"); // all, public, mini, team, country, state

  function addLeague(){
    const l={...newL,id:Date.now(),members:0,active:true,code:Math.floor(10000000+Math.random()*90000000).toString()};
    setLeagues(prev=>[...prev,l]);
    setAdding(false);
    toast("'"+l.name+"' created.");
  }

  return(
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <div style={{padding:"12px 16px",borderBottom:"1px solid rgba(255,255,255,0.07)",flexShrink:0,
        display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em",textTransform:"uppercase"}}>{leagues.length} Leagues</div>
        <button onClick={()=>setAdding(true)}
          style={{background:"linear-gradient(135deg,#E8473F,#C73232)",border:"none",borderRadius:8,
            padding:"7px 14px",color:"#fff",fontSize:11,fontWeight:800,fontFamily:F,cursor:"pointer",
            letterSpacing:"0.06em",textTransform:"uppercase"}}>+ Create</button>
      </div>

      <div style={{padding:"8px 16px",borderBottom:"1px solid rgba(255,255,255,0.07)",flexShrink:0,display:"flex",gap:5,overflowX:"auto"}}>
        {[["all","All"],["public","Public"],["mini","Mini"],["team","Team"],["country","Country"],["state","State"]].map(([k,l])=>(
          <button key={k} onClick={()=>setFilter(k)} style={{padding:"5px 10px",borderRadius:6,flexShrink:0,
            background:filter===k?"#E8473F":"rgba(255,255,255,0.05)",
            border:"1px solid "+(filter===k?"#E8473F":"rgba(255,255,255,0.09)"),
            color:filter===k?"#fff":"rgba(255,255,255,0.45)",
            fontSize:10,fontWeight:700,cursor:"pointer",fontFamily:F}}>{l}</button>
        ))}
      </div>

      <div style={{flex:1,overflowY:"auto",padding:"10px 16px",display:"flex",flexDirection:"column",gap:6,paddingBottom:80}}>
        {leagues
          .filter(l=>filter==="all"||filter===l.type||(filter==="team"&&l.subtype==="team")||(filter==="country"&&l.subtype==="country")||(filter==="state"&&l.subtype==="state"))
          .map(l=>(
          <div key={l.id} onClick={()=>setSelected(l)}
            style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.08)",
              borderRadius:11,padding:"12px 14px",cursor:"pointer",display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:42,height:42,borderRadius:9,background:"rgba(255,255,255,0.06)",
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,
              color:"rgba(255,255,255,0.5)",fontFamily:F,flexShrink:0}}>
              {l.name.slice(0,2).toUpperCase()}
            </div>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:13,fontWeight:800,color:"#fff",fontFamily:F,
                whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{l.name}</div>
              <div style={{display:"flex",gap:5,marginTop:3,alignItems:"center"}}>
                <Badge color={l.type==="public"?"blue":"orange"}>{l.subtype||l.type}</Badge>
                <span style={{fontSize:10,color:"rgba(255,255,255,0.35)"}}>{l.members.toLocaleString()} members</span>
                {l.tournamentRound&&<Badge color="gray">Cup: {l.tournamentRound}</Badge>}
                {!l.active&&<Badge color="gray">Inactive</Badge>}
              </div>
            </div>
            <div style={{color:"rgba(255,255,255,0.2)",fontSize:16}}>›</div>
          </div>
        ))}
      </div>

      {selected&&(
        <Sheet title={selected.name} onClose={()=>setSelected(null)}>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              {[["Type",selected.type],["Members",selected.members.toLocaleString()],["Status",selected.active?"Active":"Inactive"],...(selected.code?[["Join Code",selected.code]]:[])]
                .map(([l,v])=>(
                  <div key={l} style={{background:"rgba(255,255,255,0.04)",borderRadius:8,padding:"10px 12px"}}>
                    <div style={{fontSize:9,color:"rgba(255,255,255,0.35)",marginBottom:2,letterSpacing:"0.06em",textTransform:"uppercase"}}>{l}</div>
                    <div style={{fontSize:13,fontWeight:700,color:"#fff",fontFamily:l==="Join Code"?MONO:F}}>{v}</div>
                  </div>
                ))}
            </div>

            {/* Top 3 */}
            <div style={{background:"rgba(255,255,255,0.03)",borderRadius:9,padding:"12px"}}>
              <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:8}}>Standings Preview</div>
              {[...users].sort((a,b)=>b.pts-a.pts).slice(0,3).map((u,i)=>(
                <div key={u.id} style={{display:"flex",gap:8,padding:"6px 0",
                  borderBottom:"1px solid rgba(255,255,255,0.04)",alignItems:"center"}}>
                  <span style={{fontSize:11,fontWeight:800,color:i===0?"#FBBF24":"rgba(255,255,255,0.3)",fontFamily:F,minWidth:20}}>#{i+1}</span>
                  <span style={{flex:1,fontSize:12,color:"#fff",fontFamily:F}}>{u.teamName}</span>
                  <span style={{fontSize:13,fontWeight:800,color:"#FBBF24",fontFamily:F}}>{u.pts}</span>
                </div>
              ))}
            </div>

            {/* Tournament */}
            <div>
              <div style={{fontSize:10,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:8}}>Tournament Round</div>
              <div style={{display:"flex",gap:5}}>
                {["R16","QF","SF","Final"].map((r,i)=>(
                  <button key={r} onClick={()=>toast("Tournament advanced to "+r+".")} style={{flex:1,padding:"9px 4px",borderRadius:7,
                    background:i===0?"rgba(232,71,63,0.2)":"rgba(255,255,255,0.05)",
                    border:"1px solid "+(i===0?"rgba(232,71,63,0.4)":"rgba(255,255,255,0.1)"),
                    color:i===0?"#E8473F":"rgba(255,255,255,0.4)",fontSize:10,fontWeight:800,
                    fontFamily:F,cursor:"pointer"}}>
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div style={{display:"flex",gap:8}}>
              <Btn onClick={()=>{setLeagues(p=>p.map(l=>l.id===selected.id?{...l,active:!l.active}:l));toast("League "+(selected.active?"deactivated":"activated")+".");setSelected(null);}} variant="secondary" full>
                {selected.active?"Deactivate":"Activate"}
              </Btn>
              {selected.type==="mini"&&<Btn onClick={()=>setConfirm(selected)} variant="danger" full>Delete</Btn>}
            </div>
          </div>
        </Sheet>
      )}

      {adding&&(
        <Sheet title="Create League" onClose={()=>setAdding(false)}>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <Field label="League Name" value={newL.name} onChange={v=>setNewL(l=>({...l,name:v}))} placeholder="e.g. Friday Night League"/>
            <Sel label="Type" value={newL.type} onChange={v=>setNewL(l=>({...l,type:v}))} options={[{value:"mini",label:"Mini League"},{value:"public",label:"Public League"}]}/>
            <div style={{display:"flex",gap:8,marginTop:4}}>
              <Btn onClick={()=>setAdding(false)} variant="ghost" full>Cancel</Btn>
              <Btn onClick={addLeague} disabled={!newL.name} full>Create</Btn>
            </div>
          </div>
        </Sheet>
      )}

      {confirm&&<Confirm title="Delete League?" body={"Delete '"+confirm.name+"'? This cannot be undone."} danger onConfirm={()=>{setLeagues(p=>p.filter(l=>l.id!==confirm.id));toast("League deleted.","error");setConfirm(null);setSelected(null);}} onCancel={()=>setConfirm(null)}/>}
    </div>
  );
}

// ─── Settings ─────────────────────────────────────────────────────────────────
function SettingsView({settings,setSettings,toast}){
  const [d,setD]=useState({...settings});

  return(
    <div style={{flex:1,overflowY:"auto",padding:"16px",paddingBottom:90}}>
      <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:12}}>System Settings</div>

      {/* Toggles */}
      <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:12,overflow:"hidden",marginBottom:12}}>
        {[
          {label:"Pre-Season Mode",    sub:"Show 0 scores, unlimited waivers", key:"preSeason"},
          {label:"Waiver Deadline Open",sub:"Allow waiver submissions",         key:"deadlineOpen"},
        ].map(({label,sub,key},i)=>(
          <div key={key} style={{display:"flex",alignItems:"center",justifyContent:"space-between",
            padding:"14px 14px",borderBottom:i<1?"1px solid rgba(255,255,255,0.06)":"none"}}>
            <div>
              <div style={{fontSize:13,fontWeight:700,color:"#fff",fontFamily:F}}>{label}</div>
              <div style={{fontSize:10,color:"rgba(255,255,255,0.35)",marginTop:2}}>{sub}</div>
            </div>
            <Toggle value={d[key]} onChange={v=>setD(s=>({...s,[key]:v}))} color={key==="deadlineOpen"?"#4ADE80":"#E8473F"}/>
          </div>
        ))}
      </div>

      {/* Roster config */}
      <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:12,padding:"14px",marginBottom:12}}>
        <div style={{fontSize:10,fontWeight:800,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:12}}>Roster & Scoring</div>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          <Field label="Salary Cap ($M)" value={String(d.salaryCap)} type="number" onChange={v=>setD(s=>({...s,salaryCap:parseFloat(v)||85}))}/>
          <Sel label="Scoring System" value={d.scoringSystem||"ppr"} onChange={v=>setD(s=>({...s,scoringSystem:v}))}
            options={[{value:"ppr",label:"Full PPR (Yahoo)"},{value:"half",label:"Half PPR"},{value:"std",label:"Standard"}]}/>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <Field label="Max QB" value={String(d.maxQB||3)} type="number" onChange={v=>setD(s=>({...s,maxQB:parseInt(v)||3}))}/>
            <Field label="Max WR" value={String(d.maxWR||5)} type="number" onChange={v=>setD(s=>({...s,maxWR:parseInt(v)||5}))}/>
            <Field label="Max RB" value={String(d.maxRB||5)} type="number" onChange={v=>setD(s=>({...s,maxRB:parseInt(v)||5}))}/>
            <Field label="Max TE" value={String(d.maxTE||2)} type="number" onChange={v=>setD(s=>({...s,maxTE:parseInt(v)||2}))}/>
          </div>
        </div>
      </div>

      {/* Deadline schedule */}
      <div style={{background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.07)",borderRadius:12,padding:"14px",marginBottom:16}}>
        <div style={{fontSize:10,fontWeight:800,color:"rgba(255,255,255,0.4)",letterSpacing:"0.08em",textTransform:"uppercase",marginBottom:12}}>Deadline Schedule</div>
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          <Sel label="Day" value={d.deadlineDay||"Friday"} onChange={v=>setD(s=>({...s,deadlineDay:v}))}
            options={["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"].map(x=>({value:x,label:x}))}/>
          <Field label="Time" value={d.deadlineTime||"05:45"} type="time" onChange={v=>setD(s=>({...s,deadlineTime:v}))}/>
        </div>
      </div>

      <Btn onClick={()=>{setSettings(d);toast("Settings saved.");}} full>Save All Settings</Btn>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
const ALL_NFL_TEAMS = ["ARI","ATL","BAL","BUF","CAR","CHI","CIN","CLE","DAL","DEN","DET","GB","HOU","IND","JAX","KC","LAC","LAR","LV","MIA","MIN","NE","NO","NYG","NYJ","PHI","PIT","SEA","SF","TB","TEN","WAS"];
const ALL_COUNTRIES = ["United States","Canada","United Kingdom","Australia","Mexico","Germany","Brazil","Japan","France","Spain","Ireland","New Zealand","South Africa","Other"];
const ALL_STATES = ["Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut","Delaware","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa","Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan","Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire","New Jersey","New Mexico","New York","North Carolina","North Dakota","Ohio","Oklahoma","Oregon","Pennsylvania","Rhode Island","South Carolina","South Dakota","Tennessee","Texas","Utah","Vermont","Virginia","Washington","West Virginia","Wisconsin","Wyoming"];

// Generate all public leagues
const INIT_LEAGUES = [
  {id:1,name:"Overall",type:"public",subtype:"overall",members:48291,active:true,tournamentRound:"QF"},
  ...ALL_NFL_TEAMS.map((t,i)=>({id:100+i,name:t+" Fans",type:"public",subtype:"team",members:Math.floor(500+Math.random()*5000),active:true,tournamentRound:"QF",teamTag:t})),
  ...ALL_COUNTRIES.map((c,i)=>({id:200+i,name:c,type:"public",subtype:"country",members:Math.floor(1000+Math.random()*20000),active:true,tournamentRound:"QF",countryTag:c})),
  ...ALL_STATES.map((s,i)=>({id:300+i,name:s,type:"public",subtype:"state",members:Math.floor(100+Math.random()*2000),active:true,tournamentRound:"QF",stateTag:s})),
  {id:5,name:"Friends League",  type:"mini",subtype:"mini",members:8, active:true,code:"84729163",tournamentRound:"QF"},
  {id:6,name:"Work Fantasy 2025",type:"mini",subtype:"mini",members:14,active:true,code:"37164829",tournamentRound:"QF"},
];

const TOURNAMENT_ROUNDS = ["R16","QF","SF","Final","Champion"];

export default function App(){
  const [page,setPage]=useState("home");
  const [players,setPlayers]=useState(INIT_PLAYERS);
  const [users,setUsers]=useState(INIT_USERS);
  const [leagues,setLeagues]=useState(INIT_LEAGUES);
  const [settings,setSettings]=useState({
    preSeason:true, currentWeek:1, deadlineOpen:true,
    salaryCap:85, scoringSystem:"ppr",
    maxQB:3, maxWR:5, maxRB:5, maxTE:2,
    deadlineDay:"Friday", deadlineTime:"05:45",
  });
  const [toastMsg,setToastMsg]=useState(null);

  function toast(msg,type="success"){setToastMsg({msg,type});}

  // ── Auto-deadline: compute next deadline from settings, fire when reached ──
  useEffect(()=>{
    const dayNames=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    const targetDay=dayNames.indexOf(settings.deadlineDay);
    const timeParts2=(settings.deadlineTime||"05:45").split(":");
    const hh=parseInt(timeParts2[0])||5;
    const mm=parseInt(timeParts2[1])||45;

    function getNextDeadline(){
      const now=new Date();
      const next=new Date(now);
      next.setHours(hh,mm,0,0);
      const daysUntil=(targetDay-now.getDay()+7)%7;
      next.setDate(now.getDate()+(daysUntil===0&&now>=next?7:daysUntil));
      return next;
    }

    const deadline=getNextDeadline();
    const msUntil=deadline-new Date();
    if(msUntil<=0)return;

    const timer=setTimeout(()=>{
      if(!settings.deadlineOpen)return;
      // Auto-fire: close deadline, advance week, reset waivers
      setSettings(s=>{
        const nextWeek=Math.min(18,s.currentWeek+1);
        return {...s,deadlineOpen:false,currentWeek:nextWeek,preSeason:false};
      });
      setUsers(prev=>prev.map(u=>({...u,freeWaivers:1})));
      toast("⏰ Deadline fired! Advanced to Week "+Math.min(18,settings.currentWeek+1)+". Waivers processed and reset.");
    }, msUntil);

    return()=>clearTimeout(timer);
  },[settings.deadlineDay,settings.deadlineTime,settings.deadlineOpen]);

  // ── Tournament auto-advance: when a week closes, advance winners ──
  function autoAdvanceTournament(){
    const ROUND_ORDER=["R16","QF","SF","Final","Champion"];
    setLeagues(prev=>prev.map(lg=>{
      const curIdx=ROUND_ORDER.indexOf(lg.tournamentRound||"QF");
      if(curIdx<0||curIdx>=ROUND_ORDER.length-1)return lg;
      return {...lg,tournamentRound:ROUND_ORDER[curIdx+1]};
    }));
    toast("🏆 Tournament advanced — winners progressed to next round.");
  }

  return(
    <div style={{display:"flex",flexDirection:"column",height:"100vh",width:"100vw",overflow:"hidden",
      background:"linear-gradient(160deg,#0d0820 0%,#130a28 60%,#0d0820 100%)",
      fontFamily:F,color:"#fff"}}>
      <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet"/>
      <style>{`*{box-sizing:border-box;}input[type=number]::-webkit-inner-spin-button{opacity:0.3;}input,select,button{-webkit-tap-highlight-color:transparent;}`}</style>

      <TopBar settings={settings}/>

      <div style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>
        {page==="home"     &&<DashboardView players={players} users={users} leagues={leagues} settings={settings}/>}
        {page==="gameweek" &&<GameweekView  settings={settings} setSettings={setSettings} users={users} setUsers={setUsers} toast={toast} onAutoAdvanceTournament={autoAdvanceTournament}/>}
        {page==="players"  &&<PlayersView   players={players} setPlayers={setPlayers} toast={toast}/>}
        {page==="stats"    &&<StatsView     players={players} setPlayers={setPlayers} settings={settings} setUsers={setUsers} users={users} toast={toast}/>}
        {page==="users"    &&<UsersView     users={users} setUsers={setUsers} toast={toast}/>}
        {page==="leagues"  &&<LeaguesView   leagues={leagues} setLeagues={setLeagues} users={users} toast={toast}/>}
        {page==="settings" &&<SettingsView  settings={settings} setSettings={setSettings} toast={toast}/>}
      </div>

      <BottomNav active={page} onChange={setPage}/>
      {toastMsg&&<Toast msg={toastMsg.msg} type={toastMsg.type} onClose={()=>setToastMsg(null)}/>}
    </div>
  );
}
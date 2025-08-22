// Full Fitness Tick Sheet App: Plan & Stats tabs, weekly logging, Recharts charts
const { useEffect, useMemo, useState } = React;
const { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, LineChart, Line, Legend } = window.Recharts;

const DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const WALK_PLAN = {Mon:"30 min brisk walk",Tue:"30 min brisk walk",Wed:"30 min brisk walk",Thu:"30 min brisk walk",Fri:"30 min brisk walk",Sat:"60 min walk",Sun:"60 min walk"};
const WEEK_SESSIONS = { 1: ["A","B"], 2: ["C","D"], 3: ["E","F"] };
const SESSION_DETAILS = {
  A:{ title:"A (Upper + Core)", lines:["Wall/Incline Push-ups – 8–12 reps","Band/Seated Rows – 8–12 reps","Shoulder Press – 8–10 reps","Front Plank – 20–30 sec","Side Plank – 15–20 sec each side"] },
  B:{ title:"B (Lower + Core)", lines:["Chair Squats – 8–12 reps","Step-ups (low step) – 6–8 reps/leg","Glute Bridges – 10–12 reps","Calf Raises – 10–12 reps","Dead Bug – 6–8 reps/side"] },
  C:{ title:"C (Full Body Circuit)", lines:["Chair Squats – 10 reps","Incline Push-ups – 6–8 reps","Band Rows – 10 reps","Glute Bridge – 10 reps","Bird-Dog – 6 reps/side"] },
  D:{ title:"D (Mobility + Strength)", lines:["Cat-Cow stretch – 5 reps","Hip Flexor Stretch – 20 sec/side","Supported Lunges – 6–8 reps/leg","Band Pull-Apart – 8–10 reps","Seated Core Twist – 6–8 reps/side"] },
  E:{ title:"E (Stability & Balance)", lines:["Sit-to-Stand – 8–12 reps","Step-through Lunges – 6 reps/leg","Wall Push-ups – 8–12 reps","Single-Leg Balance – 10–15 sec/side","Bird-Dog – 8 reps/side"] },
  F:{ title:"F (Strength Endurance)", lines:["Squats (3-sec hold) – 8 reps","Glute Bridge (3-sec hold) – 8 reps","Band/Light DB Rows – 10 reps","Shoulder Press – 8 reps","Plank – 20–30 sec"] },
};
const STORAGE_KEY = "fitness-pwa-logs-v1";

function getISOWeek(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7; // Monday=1..Sunday=7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return { week: weekNo, year: d.getUTCFullYear() };
}

function App(){
  const [activeTab, setActiveTab] = useState("plan"); // plan | stats
  const [week, setWeek] = useState(1); // 1..3
  const [strengthDay1, setStrengthDay1] = useState("Tue");
  const [strengthDay2, setStrengthDay2] = useState("Thu");
  const [ticks, setTicks] = useState({});
  const [showMotivation, setShowMotivation] = useState(true);
  const [logs, setLogs] = useState([]);

  // Load & persist
  useEffect(()=>{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(raw){
      try{
        const s = JSON.parse(raw);
        if(s.week) setWeek(s.week);
        if(s.strengthDay1) setStrengthDay1(s.strengthDay1);
        if(s.strengthDay2) setStrengthDay2(s.strengthDay2);
        if(s.ticks) setTicks(s.ticks);
        if(Array.isArray(s.logs)) setLogs(s.logs);
        if(typeof s.showMotivation === "boolean") setShowMotivation(s.showMotivation);
        if(s.activeTab) setActiveTab(s.activeTab);
      }catch{}
    }
  },[]);
  useEffect(()=>{
    localStorage.setItem(STORAGE_KEY, JSON.stringify({activeTab, week, strengthDay1, strengthDay2, ticks, showMotivation, logs}));
  },[activeTab, week, strengthDay1, strengthDay2, ticks, showMotivation, logs]);

  const weekSessions = WEEK_SESSIONS[week];
  const checklist = useMemo(()=>{
    const items = DAYS.map(d=>({id:`${d}-walk`, label:`${d}: ${WALK_PLAN[d]}`, type:"walk", day:d}));
    items.push({ id:`S1-${strengthDay1}`, label:`Strength Session 1 (${strengthDay1}) – ${weekSessions[0]}`, type:"strength1", day:strengthDay1 });
    items.push({ id:`S2-${strengthDay2}`, label:`Strength Session 2 (${strengthDay2}) – ${weekSessions[1]}`, type:"strength2", day:strengthDay2 });
    return items;
  },[strengthDay1, strengthDay2, weekSessions]);

  const weeklyTarget = 7;
  const ticksThisWeek = checklist.reduce((acc, it)=>acc+(ticks[it.id]?1:0), 0);
  const successRate = Math.round((ticksThisWeek/weeklyTarget)*100);

  const toggle = (id)=> setTicks(t=>({...t, [id]: !t[id]}));
  const resetTicks = ()=> setTicks({});

  // Weekly logging
  const endWeekAndLog = ()=>{
    const {week:isoWeek, year} = getISOWeek();
    const entry = {
      id:`${year}-W${isoWeek}`,
      date: new Date().toISOString().slice(0,10),
      isoWeek, year,
      successRate,
      ticks: ticksThisWeek, target: weeklyTarget,
      weekPlan: week, s1: strengthDay1, s2: strengthDay2,
    };
    const withoutSame = (logs||[]).filter(l=>l.id !== entry.id);
    const updated = [...withoutSame, entry].sort((a,b)=>a.date.localeCompare(b.date));
    setLogs(updated);
    resetTicks();
    setActiveTab("stats");
  };

  // Stats derived
  const last12 = [...(logs||[])].sort((a,b)=>a.date.localeCompare(b.date)).slice(-12);
  const avgRate = last12.length ? Math.round(last12.reduce((s,x)=>s+x.successRate,0)/last12.length) : 0;
  const bestRate = last12.length ? Math.max(...last12.map(x=>x.successRate)) : 0;
  const streak = (()=>{
    let c=0; for(let i=last12.length-1;i>=0;i--){ if(last12[i].successRate>=71) c++; else break; } return c;
  })();

  // UI helpers
  const motivationTips = [
    "2‑Minute Rule: just start for 120 seconds.",
    "Shrink it: 10‑minute mini‑session still counts.",
    "Habit anchor: after coffee, do 10 squats.",
    "Ask future‑you: How will I feel in 30 minutes?",
    "Protect the streak: something > nothing.",
  ];
  const [tipIndex,setTipIndex]=useState(0);
  const nextTip = ()=> setTipIndex(i=>(i+1)%motivationTips.length);

  return (
    React.createElement("div",{className:"container"},
      React.createElement("header",{className:"row",style:{justifyContent:"space-between"}},
        React.createElement("div",null,
          React.createElement("h1",null,"Fitness Tick Sheet"),
          React.createElement("div",{className:"small"},"3‑week rolling plan • saved offline")
        ),
        React.createElement("div",{className:"row"},
          React.createElement("label",{className:"small"},"Week"),
          React.createElement("select",{value:week,onChange:e=>setWeek(Number(e.target.value))},
            React.createElement("option",{value:1},"1 – Sessions A & B"),
            React.createElement("option",{value:2},"2 – Sessions C & D"),
            React.createElement("option",{value:3},"3 – Sessions E & F"),
          ),
          React.createElement("button",{className:"btn",onClick:resetTicks},"Reset ticks"),
          React.createElement("button",{className:"btn",title:"Save this week and reset",onClick:endWeekAndLog},"End week & log"),
        )
      ),
      React.createElement("div",{className:"tabs"},
        React.createElement("button",{className:`tab ${activeTab==="plan"?"active":""}`,onClick:()=>setActiveTab("plan")},"Plan"),
        React.createElement("button",{className:`tab ${activeTab==="stats"?"active":""}`,onClick:()=>setActiveTab("stats")},"Stats"),
      ),

      activeTab==="plan"
      ? React.createElement(React.Fragment,null,
          // Motivation
          React.createElement("section",{className:"card",id:"motivationCard"},
            React.createElement("div",{className:"row",style:{justifyContent:"space-between"}},
              React.createElement("h2",null,"Motivation Backup"),
              React.createElement("button",{className:"btn small",onClick:()=>setShowMotivation(v=>!v)}, showMotivation?"Hide":"Show")
            ),
            showMotivation && React.createElement(React.Fragment,null,
              React.createElement("ul",{className:"small"},
                React.createElement("li",null,"2‑Minute Rule — start and momentum will follow."),
                React.createElement("li",null,"Shrink the session — 5–10 min still counts."),
                React.createElement("li",null,"Habit anchor — pair with coffee/teeth."),
                React.createElement("li",null,"Future‑me check — how will I feel if I do/skip?"),
                React.createElement("li",null,"Protect the streak — something > nothing.")
              ),
              React.createElement("div",{className:"space"}),
              React.createElement("div",{className:"tip"},
                React.createElement("span",{className:"small"},React.createElement("strong",null,"Quick nudge: "), motivationTips[tipIndex]),
                React.createElement("button",{className:"btn small",onClick:nextTip},"Next tip")
              )
            )
          ),
          React.createElement("div",{className:"space"}),

          // Strength day selectors
          React.createElement("section",{className:"card"},
            React.createElement("h2",null,"This Week’s Strength Days"),
            React.createElement("div",{className:"space"}),
            React.createElement("div",{className:"row"},
              React.createElement("div",{className:"row"},
                React.createElement("span",{className:"small",style:{minWidth:"80px"}},"Session 1"),
                React.createElement("select",{value:strengthDay1,onChange:e=>setStrengthDay1(e.target.value)},
                  DAYS.map(d=>React.createElement("option",{key:d,value:d},d))
                )
              ),
              React.createElement("div",{className:"row"},
                React.createElement("span",{className:"small",style:{minWidth:"80px"}},"Session 2"),
                React.createElement("select",{value:strengthDay2,onChange:e=>setStrengthDay2(e.target.value)},
                  DAYS.map(d=>React.createElement("option",{key:d,value:d},d))
                )
              ),
              React.createElement("div",{className:"pill",id:"progressPill"},`Target: ${weeklyTarget} • Done: ${ticksThisWeek} (${successRate}%)`)
            )
          ),
          React.createElement("div",{className:"space"}),

          // Checklist
          React.createElement("section",{className:"card"},
            React.createElement("h2",null,"Weekly Checklist"),
            React.createElement("div",{className:"space"}),
            React.createElement("div",{className:"list"},
              checklist.map(it=>React.createElement("label",{key:it.id,className:"item"},
                React.createElement("div",{className:"row",style:{gap:"8px"}},
                  React.createElement("input",{type:"checkbox",checked:!!ticks[it.id],onChange:()=>toggle(it.id)}),
                  React.createElement("span",null,it.label)
                ),
                (it.type==="strength1"||it.type==="strength2") && React.createElement("span",{className:"badge"},`Session ${it.type==="strength1"?weekSessions[0]:weekSessions[1]}`)
              ))
            )
          ),
          React.createElement("div",{className:"space"}),

          // This week's workouts
          React.createElement("section",{className:"card"},
            React.createElement("h2",null,"This Week’s Workouts"),
            React.createElement("div",{className:"small"},"Do 2 sets per exercise. When it feels easy, move to 3."),
            React.createElement("div",{className:"space"}),
            React.createElement("div",{className:"grid grid-2"},
              weekSessions.map(code=>React.createElement("div",{key:code,className:"card"},
                React.createElement("div",{className:"small",style:{fontWeight:"600"}},`Session ${code} — ${SESSION_DETAILS[code].title}`),
                React.createElement("ul",{className:"small"}, SESSION_DETAILS[code].lines.map((ln,i)=>React.createElement("li",{key:i},ln)))
              ))
            )
          ),
          React.createElement("div",{className:"space"}),

          // 3-week reference
          React.createElement("section",{className:"card"},
            React.createElement("h2",null,"3‑Week Cycle Reference"),
            React.createElement("div",{className:"space"}),
            React.createElement("div",{className:"grid grid-3"},
              [1,2,3].map(w=>React.createElement("div",{key:w,className:"card"},
                React.createElement("div",{className:"small",style:{fontWeight:"600"}},`Week ${w}: Sessions ${WEEK_SESSIONS[w][0]} & ${WEEK_SESSIONS[w][1]}`),
                WEEK_SESSIONS[w].map(code=>React.createElement("div",{key:code},
                  React.createElement("div",{className:"small",style:{fontWeight:"600"}},`Session ${code} — ${SESSION_DETAILS[code].title}`),
                  React.createElement("ul",{className:"small"}, SESSION_DETAILS[code].lines.map((ln,i)=>React.createElement("li",{key:i},ln)))
                ))
              ))
            )
          )
        )
      : React.createElement("section",{className:"card"},
          React.createElement("h2",null,"Progress & Stats"),
          React.createElement("div",{className:"small"},"Tap “End week & log” to snapshot your progress."),
          React.createElement("div",{className:"space"}),
          React.createElement("div",{className:"cards"},
            React.createElement("div",{className:"kpi"}, React.createElement("div",{className:"small"},"12‑week average"), React.createElement("div",{style:{fontWeight:700,fontSize:24}}, `${last12.length?Math.round(last12.reduce((s,x)=>s+x.successRate,0)/last12.length):0}%`)),
            React.createElement("div",{className:"kpi"}, React.createElement("div",{className:"small"},"Best week"), React.createElement("div",{style:{fontWeight:700,fontSize:24}}, `${last12.length?Math.max(...last12.map(x=>x.successRate)):0}%`)),
            React.createElement("div",{className:"kpi"}, React.createElement("div",{className:"small"},"Streak ≥5/7"), React.createElement("div",{style:{fontWeight:700,fontSize:24}}, (()=>{let c=0; for(let i=last12.length-1;i>=0;i--){ if(last12[i].successRate>=71) c++; else break;} return `${c} wk`;})())),
          ),
          React.createElement("div",{className:"space"}),
          React.createElement("div",{style:{height:260,width:"100%"}}, 
            React.createElement(ResponsiveContainer,{width:"100%",height:"100%"},
              React.createElement(BarChart,{data:last12.map(d=>({name:`${String(d.isoWeek).padStart(2,"0")}/${String(d.year).slice(-2)}`, rate:d.successRate}))},
                React.createElement(CartesianGrid,{strokeDasharray:"3 3"}),
                React.createElement(XAxis,{dataKey:"name"}),
                React.createElement(YAxis,{domain:[0,100], tickFormatter:v=>`${v}%`}),
                React.createElement(Tooltip,{formatter:v=>`${v}%`}),
                React.createElement(Bar,{dataKey:"rate"})
              )
            )
          ),
          React.createElement("div",{className:"space"}),
          React.createElement("div",{style:{height:260,width:"100%"}}, 
            React.createElement(ResponsiveContainer,{width:"100%",height:"100%"},
              React.createElement(LineChart,{data:last12.map(d=>({name:`${String(d.isoWeek).padStart(2,"0")}/${String(d.year).slice(-2)}`, ticks:d.ticks}))},
                React.createElement(CartesianGrid,{strokeDasharray:"3 3"}),
                React.createElement(XAxis,{dataKey:"name"}),
                React.createElement(YAxis,{domain:[0,7]}),
                React.createElement(Tooltip,null),
                React.createElement(Legend,null),
                React.createElement(Line,{type:"monotone", dataKey:"ticks"})
              )
            )
          ),
          React.createElement("div",{className:"space"}),
          React.createElement("div",{className:"row"},
            React.createElement("button",{className:"btn",onClick:()=>setLogs([])},"Clear logs")
          )
        ),

      React.createElement("footer",null,"Built for your plan • Mon–Fri 30 min walk • Sat–Sun 60 min walk • Strength ×2 weekly")
    )
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(React.createElement(App));

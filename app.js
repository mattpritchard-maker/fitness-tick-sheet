// Fitness Tick Sheet PWA (no build tools). Data persists via localStorage.
const DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
const WALK = {Mon:"30 min brisk walk",Tue:"30 min brisk walk",Wed:"30 min brisk walk",Thu:"30 min brisk walk",Fri:"30 min brisk walk",Sat:"60 min walk",Sun:"60 min walk"};
const WEEK_SESSIONS = {1:["A","B"],2:["C","D"],3:["E","F"]};
const DETAILS = {
  A:{title:"A (Upper + Core)",lines:["Wall/Incline Push-ups – 8–12 reps","Band/Seated Rows – 8–12 reps","Shoulder Press – 8–10 reps","Front Plank – 20–30 sec","Side Plank – 15–20 sec each side"]},
  B:{title:"B (Lower + Core)",lines:["Chair Squats – 8–12 reps","Step-ups (low step) – 6–8 reps/leg","Glute Bridges – 10–12 reps","Calf Raises – 10–12 reps","Dead Bug – 6–8 reps/side"]},
  C:{title:"C (Full Body Circuit)",lines:["Chair Squats – 10 reps","Incline Push-ups – 6–8 reps","Band Rows – 10 reps","Glute Bridge – 10 reps","Bird-Dog – 6 reps/side"]},
  D:{title:"D (Mobility + Strength)",lines:["Cat-Cow stretch – 5 reps","Hip Flexor Stretch – 20 sec/side","Supported Lunges – 6–8 reps/leg","Band Pull-Apart – 8–10 reps","Seated Core Twist – 6–8 reps/side"]},
  E:{title:"E (Stability & Balance)",lines:["Sit-to-Stand – 8–12 reps","Step-through Lunges – 6 reps/leg","Wall Push-ups – 8–12 reps","Single-Leg Balance – 10–15 sec/side","Bird-Dog – 8 reps/side"]},
  F:{title:"F (Strength Endurance)",lines:["Squats (3-sec hold) – 8 reps","Glute Bridge (3-sec hold) – 8 reps","Band/Light DB Rows – 10 reps","Shoulder Press – 8 reps","Plank – 20–30 sec"]},
};
const STORAGE = "fitness-pwa-v1";

function save(state){ localStorage.setItem(STORAGE, JSON.stringify(state)); }
function load(){ try{ return JSON.parse(localStorage.getItem(STORAGE))||null }catch{return null} }

function App(){
  const [week, setWeek] = React.useState(1);
  const [s1, setS1] = React.useState("Tue");
  const [s2, setS2] = React.useState("Thu");
  const [ticks, setTicks] = React.useState({});
  const [showMotivation, setShowMotivation] = React.useState(true);
  const tips = ["2‑Minute Rule: just start for 120 seconds.","Shrink it: 10‑minute mini‑session still counts.","Habit anchor: after coffee, do 10 squats.","Ask future‑you: How will I feel in 30 minutes?","Protect the streak: something > nothing."];
  const [tipIndex,setTipIndex]=React.useState(0);

  React.useEffect(()=>{
    const s = load();
    if(s){ setWeek(s.week||1); setS1(s.s1||"Tue"); setS2(s.s2||"Thu"); setTicks(s.ticks||{}); setShowMotivation(s.showMotivation!==false); }
  },[]);
  React.useEffect(()=>{ save({week,s1,s2,ticks,showMotivation}); },[week,s1,s2,ticks,showMotivation]);

  const wk = WEEK_SESSIONS[week];
  const items = React.useMemo(()=>{
    const arr = DAYS.map(d=>({id:`${d}-walk`, label:`${d}: ${WALK[d]}`, type:"walk", day:d}));
    arr.push({id:`S1-${s1}`, label:`Strength Session 1 (${s1}) – ${wk[0]}`, type:"s1", day:s1});
    arr.push({id:`S2-${s2}`, label:`Strength Session 2 (${s2}) – ${wk[1]}`, type:"s2", day:s2});
    return arr;
  },[s1,s2,week]);

  const done = items.reduce((a,it)=>a+(ticks[it.id]?1:0),0);
  const toggle=id=>setTicks(t=>({...t,[id]:!t[id]}));
  const reset=()=>setTicks({});

  React.useEffect(()=>{
    // Populate day selectors
    const s1Sel = document.getElementById("s1");
    const s2Sel = document.getElementById("s2");
    const opts = DAYS.map(d=>`<option value="${d}">${d}</option>`).join("");
    s1Sel.innerHTML = opts; s2Sel.innerHTML=opts;
    s1Sel.value = s1; s2Sel.value = s2;
  },[]);

  React.useEffect(()=>{
    document.getElementById("progressPill").textContent = `Target: 7 • Done: ${done}`;
  },[done]);

  // Expose controls outside React (simple wiring)
  React.useEffect(()=>{
    const weekSelect=document.getElementById("weekSelect");
    const resetBtn=document.getElementById("resetBtn");
    const tog=document.getElementById("toggleMotivation");
    const next=document.getElementById("nextTip");
    const tip=document.getElementById("tipText");
    const s1Sel=document.getElementById("s1");
    const s2Sel=document.getElementById("s2");
    weekSelect.value=String(week);
    tip.textContent = tips[tipIndex];
    const wH=(e)=>setWeek(Number(e.target.value));
    const rH=()=>reset();
    const tH=()=>setShowMotivation(v=>{const n=!v; tog.textContent = n? "Hide":"Show"; return n;});
    const nH=()=>setTipIndex(i=>{const n=(i+1)%tips.length; tip.textContent=tips[n]; return n;});
    const s1H=(e)=>setS1(e.target.value);
    const s2H=(e)=>setS2(e.target.value);
    weekSelect.addEventListener("change",wH);
    resetBtn.addEventListener("click",rH);
    tog.addEventListener("click",tH);
    next.addEventListener("click",nH);
    s1Sel.addEventListener("change",s1H);
    s2Sel.addEventListener("change",s2H);
    return ()=>{
      weekSelect.removeEventListener("change",wH);
      resetBtn.removeEventListener("click",rH);
      tog.removeEventListener("click",tH);
      next.removeEventListener("click",nH);
      s1Sel.removeEventListener("change",s1H);
      s2Sel.removeEventListener("change",s2H);
    };
  },[week,tips,tipIndex]);

  return React.createElement(React.Fragment,{},
    React.createElement("div",{id:"list"},
      items.map(it=>React.createElement("label",{key:it.id,className:"item"},
        React.createElement("div",{className:"row",style:{gap:"8px"}},
          React.createElement("input",{type:"checkbox",checked:!!ticks[it.id],onChange:()=>toggle(it.id)}),
          React.createElement("span",null,it.label)
        ),
        (it.type==="s1"||it.type==="s2") && React.createElement("span",{className:"badge"},`Session ${it.type==="s1"?wk[0]:wk[1]}`)
      ))
    ),
    React.createElement("div",{className:"space"}),
    React.createElement("div",{id:"workouts",className:"grid grid-2"},
      wk.map(code=>React.createElement("div",{key:code,className:"card"},
        React.createElement("div",{className:"small",style:{fontWeight:"600"}},`Session ${code} — ${DETAILS[code].title}`),
        React.createElement("ul",{className:"small"},DETAILS[code].lines.map((ln,i)=>React.createElement("li",{key:i},ln)))
      ))
    ),
    React.createElement("div",{className:"space"}),
    React.createElement("div",{id:"ref",className:"grid grid-3"},
      [1,2,3].map(w=>React.createElement("div",{key:w,className:"card"},
        React.createElement("div",{className:"small",style:{fontWeight:"600"}},`Week ${w}: Sessions ${WEEK_SESSIONS[w][0]} & ${WEEK_SESSIONS[w][1]}`),
        WEEK_SESSIONS[w].map(code=>React.createElement("div",{key:code},
          React.createElement("div",{className:"small",style:{fontWeight:"600"}},`Session ${code} — ${DETAILS[code].title}`),
          React.createElement("ul",{className:"small"},DETAILS[code].lines.map((ln,i)=>React.createElement("li",{key:i},ln)))
        ))
      ))
    )
  );
}

const root = ReactDOM.createRoot(document.getElementById("checklist"));
root.render(React.createElement(App));
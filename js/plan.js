/* Muscle Factory — profile + rule-based plan builder + coach schedule payment.
   Fixed training rules (no AI). Profile is kept in this browser only (localStorage). */
(function(){
/* ===== Owner: fill these in — they show in the "Coach-made schedule" section ===== */
const PAY={fee:'',bank:'',accName:'',accNo:'',branch:''};
const WA='94712029308';
/* ================================================================================== */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='mf_profile_v1';
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}};
const save=v=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}};

const GOALS={muscle:['Build muscle','Size and shape — the classic bodybuilding route.'],fat:['Lose fat','Burn more, keep your muscle, feel lighter.'],strength:['Get stronger','Lift heavier on the big lifts.'],fit:['Stay fit & healthy','Energy, fitness and a body that feels good.']};
const LEVELS={beginner:['Beginner','New, or back after a long break'],intermediate:['Intermediate','Training regularly for 6+ months'],advanced:['Advanced','2+ years of serious training']};
const FOCUS={full:'Full body',upper:'Upper body',lower:'Lower body',custom:'Pick muscles'};
const MUS=['chest','back','shoulders','arms','core','legs','glutes'];
const MLABEL={chest:'Chest',back:'Back',shoulders:'Shoulders',arms:'Arms',core:'Core / abs',legs:'Legs',glutes:'Glutes'};
const PRESET={full:MUS.slice(),upper:['chest','back','shoulders','arms','core'],lower:['legs','glutes','core']};

/* ---------- body map (front + back) ---------- */
const R='class="bm" data-m';
const bodyMap=`<svg viewBox="0 0 300 330" class="bodymap" role="group" aria-label="Tap the muscles you want to train">
<g class="sil"><circle cx="75" cy="28" r="15"/><rect x="68" y="40" width="14" height="14" rx="4"/><path d="M50 160h50l4 30H46z"/><circle cx="31" cy="178" r="7"/><circle cx="119" cy="178" r="7"/><path d="M52 300h20v14H48zM78 300h20l4 14H78z"/>
<circle cx="225" cy="28" r="15"/><rect x="218" y="40" width="14" height="14" rx="4"/><circle cx="181" cy="178" r="7"/><circle cx="269" cy="178" r="7"/><path d="M202 300h20v14h-24zM228 300h20l4 14h-24z"/></g>
<g ${R}="shoulders"><ellipse cx="47" cy="70" rx="14" ry="12"/><ellipse cx="103" cy="70" rx="14" ry="12"/><ellipse cx="197" cy="70" rx="14" ry="12"/><ellipse cx="253" cy="70" rx="14" ry="12"/></g>
<g ${R}="chest"><path d="M74 62C62 60 54 66 52 78c2 14 12 22 22 20z"/><path d="M76 62c12-2 20 4 22 16-2 14-12 22-22 20z"/></g>
<g ${R}="arms"><ellipse cx="39" cy="104" rx="9" ry="24"/><ellipse cx="111" cy="104" rx="9" ry="24"/><ellipse cx="33" cy="148" rx="7" ry="20"/><ellipse cx="117" cy="148" rx="7" ry="20"/><ellipse cx="189" cy="104" rx="9" ry="24"/><ellipse cx="261" cy="104" rx="9" ry="24"/><ellipse cx="183" cy="148" rx="7" ry="20"/><ellipse cx="267" cy="148" rx="7" ry="20"/></g>
<g ${R}="core"><rect x="61" y="101" width="28" height="58" rx="9"/></g>
<g ${R}="legs"><ellipse cx="63" cy="222" rx="13" ry="36"/><ellipse cx="87" cy="222" rx="13" ry="36"/><ellipse cx="62" cy="280" rx="9" ry="22"/><ellipse cx="88" cy="280" rx="9" ry="22"/><ellipse cx="213" cy="226" rx="13" ry="32"/><ellipse cx="237" cy="226" rx="13" ry="32"/><ellipse cx="212" cy="280" rx="10" ry="22"/><ellipse cx="238" cy="280" rx="10" ry="22"/></g>
<g ${R}="back"><path d="M211 56h28l14 20-6 40-10 40h-24l-10-40-6-40z"/></g>
<g ${R}="glutes"><ellipse cx="213" cy="178" rx="14" ry="15"/><ellipse cx="237" cy="178" rx="14" ry="15"/></g>
<text x="75" y="328" text-anchor="middle">Front</text><text x="225" y="328" text-anchor="middle">Back</text></svg>`;

/* ---------- form ---------- */
const opt=(name,obj,type='radio')=>Object.entries(obj).map(([v,[t,d]])=>`<label class="opt"><input type="${type}" name="${name}" value="${v}"><span><b>${t}</b><small>${d}</small></span></label>`).join('');
const seg=(name,vals,suf='')=>vals.map(v=>`<label class="sg"><input type="radio" name="${name}" value="${v}"><span>${v}${suf}</span></label>`).join('');
const app=$('planApp');if(!app)return;
app.innerHTML=`<ol class="dots" id="pDots"><li class="on">Profile</li><li>Goal</li><li>Body focus</li><li>Your plan</li></ol>
<form id="pf" novalidate>
<fieldset class="pstep" data-s="1"><legend>Create your profile</legend>
 <div class="fg">
  <label class="fl wide">Full name<input name="name" autocomplete="name" required placeholder="e.g. Nuwan Perera"></label>
  <label class="fl">Gmail address<input name="email" type="email" autocomplete="email" required placeholder="you@gmail.com"></label>
  <label class="fl">WhatsApp number <i>optional</i><input name="phone" type="tel" autocomplete="tel" placeholder="07X XXX XXXX"></label>
  <label class="fl">Age<input name="age" type="number" inputmode="numeric" min="13" max="85" required placeholder="years"></label>
  <div class="fl"><span>Gender</span><div class="segs">${seg('sex',['Male','Female'])}</div></div>
  <label class="fl">Height<span class="unit"><input name="height" type="number" inputmode="decimal" min="120" max="230" required placeholder="170"><em>cm</em></span></label>
  <label class="fl">Weight<span class="unit"><input name="weight" type="number" inputmode="decimal" min="30" max="250" required placeholder="65"><em>kg</em></span></label>
 </div></fieldset>
<fieldset class="pstep" data-s="2" hidden><legend>What's your goal?</legend>
 <div class="opts">${opt('goal',GOALS)}</div>
 <h4>Training experience</h4><div class="opts three">${opt('level',LEVELS)}</div>
 <div class="fg two"><div class="fl"><span>Days per week</span><div class="segs">${seg('days',[2,3,4,5,6])}</div></div>
 <div class="fl"><span>Time per session</span><div class="segs">${seg('mins',[45,60,75,90],' min')}</div></div></div>
 <label class="fl wide">Injuries or pain we should know about <i>optional</i><input name="injury" placeholder="e.g. lower back pain, old knee injury"></label>
</fieldset>
<fieldset class="pstep" data-s="3" hidden><legend>Which body area do you want to train?</legend>
 <div class="segs big" id="focusSeg">${Object.entries(FOCUS).map(([v,t])=>`<label class="sg"><input type="radio" name="focus" value="${v}"><span>${t}</span></label>`).join('')}</div>
 <div class="mapwrap">${bodyMap}<div><p class="note">Tap the body or tick the boxes. Choosing muscles yourself switches to “Pick muscles”.</p>
 <div class="mchips">${MUS.map(m=>`<label class="mc"><input type="checkbox" name="mus" value="${m}"><span>${MLABEL[m]}</span></label>`).join('')}</div>
 <label class="mc cardio"><input type="checkbox" name="cardio" value="1"><span>Add extra cardio</span></label></div></div>
</fieldset>
<p class="err" id="pErr" role="alert"></p>
<div class="pnav"><button type="button" class="btn" id="pBack" hidden>Back</button><button type="submit" class="btn p" id="pNext">Next</button></div>
</form><div id="planOut" hidden></div>`;

const form=$('pf'),steps=[...form.querySelectorAll('.pstep')],dots=[...$('pDots').children];
let step=1;
function show(n){step=n;steps.forEach(f=>f.hidden=+f.dataset.s!==n);dots.forEach((d,i)=>{d.classList.toggle('on',i<n);d.classList.toggle('now',i===n-1)});
  $('pBack').hidden=n===1;$('pNext').textContent=n===3?'Build my plan':'Next';$('pErr').textContent='';form.hidden=false;$('planOut').hidden=true;}
const val=n=>{const el=form.elements[n];if(!el)return'';if(el instanceof RadioNodeList||el.length&&el[0]&&el[0].type==='radio'){const c=[...form.querySelectorAll(`[name="${n}"]`)].find(x=>x.checked);return c?c.value:''}return el.value.trim();};
function setVal(n,v){form.querySelectorAll(`[name="${n}"]`).forEach(x=>{if(x.type==='radio'||x.type==='checkbox')x.checked=Array.isArray(v)?v.includes(x.value):String(x.value)===String(v);else x.value=v??''});}
function check(n){const e=[];
  if(n===1){if(!val('name'))e.push('your name');if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val('email')))e.push('a valid Gmail address');
    const a=+val('age');if(!(a>=13&&a<=85))e.push('your age (13–85)');if(!val('sex'))e.push('gender');
    const h=+val('height');if(!(h>=120&&h<=230))e.push('height in cm');const w=+val('weight');if(!(w>=30&&w<=250))e.push('weight in kg');}
  if(n===2){if(!val('goal'))e.push('a goal');if(!val('level'))e.push('your experience');if(!val('days'))e.push('days per week');if(!val('mins'))e.push('session time');}
  if(n===3){if(!val('focus'))e.push('a body area');if(val('focus')==='custom'&&!mus().length)e.push('at least one muscle');}
  $('pErr').textContent=e.length?'Please add '+e.join(', ')+'.':'';return !e.length;}
const mus=()=>[...form.querySelectorAll('[name="mus"]:checked')].map(x=>x.value);
function syncMap(){const m=mus();app.querySelectorAll('.bm').forEach(g=>g.classList.toggle('on',m.includes(g.dataset.m)));}
function applyFocus(f){if(PRESET[f])setVal('mus',PRESET[f]);syncMap();}
form.addEventListener('change',e=>{if(e.target.name==='focus')applyFocus(e.target.value);if(e.target.name==='mus'){setVal('focus','custom');syncMap();}});
app.querySelector('.bodymap').addEventListener('click',e=>{const g=e.target.closest('.bm');if(!g)return;const m=g.dataset.m,cur=mus();
  setVal('mus',cur.includes(m)?cur.filter(x=>x!==m):[...cur,m]);setVal('focus','custom');syncMap();});
$('pBack').onclick=()=>show(step-1);
form.addEventListener('submit',e=>{e.preventDefault();if(!check(step))return;if(step<3){show(step+1);form.scrollIntoView({behavior:'smooth',block:'start'});return;}
  const p=read();save(p);render(p);});
function read(){return {name:val('name'),email:val('email'),phone:val('phone'),age:+val('age'),sex:val('sex'),height:+val('height'),weight:+val('weight'),
  goal:val('goal'),level:val('level'),days:+val('days'),mins:+val('mins'),injury:val('injury'),focus:val('focus'),mus:mus(),cardio:!!form.querySelector('[name="cardio"]:checked')};}

/* ---------- training rules ---------- */
// c = compound, adv = skip for beginners, side = push/pull for arms
const POOL={
 chest:[{n:'Chest Press Machine',id:'chest',c:1},{n:'Flat Bench Press',id:'bench',c:1,adv:1},{n:'Incline Dumbbell Press',c:1},{n:'Pec Deck',id:'pec'},{n:'Push-ups',bw:1}],
 back:[{n:'Lat Pulldown',id:'lat',c:1},{n:'Seated Cable Row',id:'row',c:1},{n:'One-arm Dumbbell Row',c:1},{n:'Assisted Pull-ups',c:1},{n:'Straight-arm Cable Pulldown'}],
 shoulders:[{n:'Shoulder Press Machine',id:'shoulder',c:1,side:'push'},{n:'Dumbbell Lateral Raise',side:'push'},{n:'Face Pull (cable)',side:'pull'},{n:'Dumbbell Shoulder Press',c:1,side:'push'},{n:'Reverse Pec Deck (rear delts)',side:'pull'}],
 arms:[{n:'Dumbbell Biceps Curl',id:'curl',side:'pull'},{n:'Triceps Pushdown',id:'pushdown',side:'push'},{n:'Hammer Curl',side:'pull'},{n:'Overhead Triceps Extension',side:'push'}],
 legs:[{n:'Leg Press',id:'legpress',c:1},{n:'Barbell Back Squat',id:'squat',c:1,adv:1},{n:'Leg Extension',id:'legext'},{n:'Seated Leg Curl',id:'legcurl'},{n:'Walking Lunges',c:1},{n:'Standing Calf Raise'}],
 glutes:[{n:'Hip Thrust',c:1},{n:'Romanian Deadlift',c:1},{n:'Deadlift',id:'deadlift',c:1,adv:1},{n:'Cable Kickback'}],
 core:[{n:'Plank',t:1},{n:'Hanging Leg Raise',id:'legraise',adv:1},{n:'Cable Crunch'},{n:'Dead Bug',t:0}]};
const T={
 FB:{name:'Full body',g:[['legs'],['chest'],['back'],['shoulders'],['glutes'],['arms'],['core'],['back'],['legs']]},
 UP:{name:'Upper body',g:[['chest'],['back'],['shoulders'],['back'],['chest'],['arms','pull'],['arms','push'],['core']]},
 LO:{name:'Lower body',g:[['legs'],['glutes'],['legs'],['core'],['glutes'],['legs'],['core']]},
 PU:{name:'Push — chest, shoulders, triceps',g:[['chest'],['shoulders','push'],['chest'],['arms','push'],['shoulders','push'],['arms','push'],['core']]},
 PL:{name:'Pull — back & biceps',g:[['back'],['back'],['shoulders','pull'],['arms','pull'],['back'],['arms','pull'],['core']]},
 LG:{name:'Legs & glutes',g:[['legs'],['glutes'],['legs'],['legs'],['core'],['glutes'],['legs']]},
 LQ:{name:'Legs — quads focus',g:[['legs'],['legs'],['glutes'],['legs'],['core'],['legs']]},
 LH:{name:'Legs — hamstrings & glutes',g:[['glutes'],['legs'],['glutes'],['legs'],['core'],['glutes']]}};
const DAYS={2:[0,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,2,4,5],6:[0,1,2,3,4,5]};
const WD=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const CARDIO=[{n:'Incline treadmill walk',id:'tread'},{n:'Stationary bike intervals',id:'bike'},{n:'Rowing machine',id:'rower'}];
function split(p){const d=p.days;
  if(p.focus==='full')return d<=3?Array(d).fill('FB'):d===4?['UP','LO','UP','LO']:d===5?['PU','PL','LG','UP','LO']:['PU','PL','LG','PU','PL','LG'];
  if(p.focus==='upper')return Array.from({length:d},(_,i)=>['PU','PL','UP'][i%3]);
  if(p.focus==='lower')return Array.from({length:d},(_,i)=>['LQ','LH','LO'][i%3]);
  return null;}
function customDays(p){const G=p.mus.length?p.mus:MUS,d=p.days,per=Math.min(G.length,G.length<=2?G.length:3);const out=[];
  for(let i=0;i<d;i++){const gs=[];for(let j=0;j<per;j++)gs.push(G[(i*per+j)%G.length]);const uniq=[...new Set(gs)];
    out.push({name:uniq.map(g=>MLABEL[g]).join(' + '),g:uniq.flatMap(g=>[[g],[g]]).sort((a,b)=>uniq.indexOf(a[0])-uniq.indexOf(b[0]))});}
  return out;}
function rx(p,ex,first){const g=p.goal,lv=p.level;
  const sets=lv==='beginner'?(g==='fat'||g==='fit'?2:3):lv==='intermediate'?(ex.c?4:3):4;
  if(ex.t!=null)return{sets:3,reps:lv==='beginner'?'20–30 s':'30–45 s',rest:'45 s'};
  if(g==='strength')return ex.c&&first?{sets:lv==='beginner'?3:5,reps:'4–6',rest:'2–3 min'}:ex.c?{sets,reps:'6–8',rest:'2 min'}:{sets:3,reps:'8–10',rest:'90 s'};
  if(g==='muscle')return ex.c?{sets,reps:'8–10',rest:'90 s'}:{sets,reps:'10–12',rest:'60 s'};
  if(g==='fat')return{sets,reps:'12–15',rest:'30–45 s'};
  return{sets,reps:'10–12',rest:'60 s'};}
function build(p){const N={45:4,60:5,75:6,90:7}[p.mins]||5,beg=p.level==='beginner';
  const sp=split(p),days=sp?sp.map((k,i)=>({name:T[k].name,g:T[k].g,v:sp.slice(0,i).filter(x=>x===k).length})):customDays(p).map(d=>({...d,v:0}));
  const slots=DAYS[p.days];
  return days.map((d,i)=>{const used=new Set(),list=[];const cnt={};
    for(const [grp,side] of d.g){if(list.length>=N)break;
      let pool=POOL[grp].filter(e=>!(beg&&e.adv)&&(!side||e.side===side));
      const k=(cnt[grp+(side||'')]=(cnt[grp+(side||'')]||0)+1)-1,start=(d.v*2+k)%pool.length;
      let e=null;for(let j=0;j<pool.length;j++){const c=pool[(start+j)%pool.length];if(!used.has(c.n)){e=c;break;}}
      if(e){used.add(e.n);list.push({...e,...rx(p,e,list.length===0)});}}
    list.sort((a,b)=>(b.c||0)-(a.c||0));
    const cmin=p.goal==='fat'?20:p.goal==='fit'?15:p.cardio?15:0;const cardio=(cmin||p.cardio)?{...CARDIO[i%3],mins:Math.max(cmin,p.cardio?15:0)}:null;
    return {day:WD[slots[i]],name:d.name,list,cardio};});}
function nutrition(p){const bmr=10*p.weight+6.25*p.height-5*p.age+(p.sex==='Male'?5:-161),af=p.days<=3?1.375:p.days<=5?1.55:1.725;
  let kcal=bmr*af;kcal+=p.goal==='fat'?-450:p.goal==='muscle'?250:p.goal==='strength'?150:0;kcal=Math.max(kcal,p.sex==='Male'?1500:1200);
  const bmi=p.weight/((p.height/100)**2),cat=bmi<18.5?'Underweight':bmi<25?'Healthy':bmi<30?'Overweight':'Obese';
  return {bmi:bmi.toFixed(1),cat,kcal:Math.round(kcal/50)*50,protein:Math.round(p.weight*(p.goal==='fat'?2:p.goal==='fit'?1.4:1.8)),water:(p.weight*.035+(p.days>=4?.5:.3)).toFixed(1)};}
function focusLabel(p){return p.focus==='custom'?p.mus.map(m=>MLABEL[m]).join(', '):FOCUS[p.focus];}

/* ---------- result ---------- */
let lastText='';
function render(p,quiet){const plan=build(p),n=nutrition(p),first=esc(p.name.split(' ')[0]);
  const notes=[];if(p.age<18)notes.push('You are under 18 — train with a coach watching your form, and keep weights moderate.');
  if(p.age>=50)notes.push('Take an extra 5 minutes to warm up your joints, and progress slowly.');
  if(p.injury)notes.push(`You mentioned “${esc(p.injury)}”. Show this plan to a coach before starting, and skip any exercise that causes pain.`);
  if(p.focus==='upper')notes.push('Upper-body only: adding at least one leg day later will keep your body balanced and boost results.');
  if(p.level==='beginner')notes.push('Start with weights you can lift for every rep with good form. Add a little weight when all sets feel easy.');
  else notes.push('Add weight or a rep each week (progressive overload). Take an easier week every 6–8 weeks.');
  const week=WD.map((d,i)=>{const k=plan.find(x=>x.day===d);return `<li class="${k?'tr':''}"><b>${d.slice(0,3)}</b><span>${k?esc(k.name.split(' —')[0]):'Rest'}</span></li>`}).join('');
  const cards=plan.map((d,i)=>`<article class="dcard"><header><span>Day ${i+1} · ${d.day}</span><h4>${esc(d.name)}</h4></header>
    <p class="wu">Warm-up: 5–8 min easy cardio + 1–2 light sets of the first exercise.</p>
    <table><thead><tr><th>Exercise</th><th>Sets × reps</th><th>Rest</th></tr></thead><tbody>${d.list.map(e=>`<tr><td>${e.id?`<button class="how" data-id="${e.id}">${esc(e.n)} <em>How to ▸</em></button>`:esc(e.n)}</td><td class="num">${e.sets} × ${e.reps}</td><td class="num">${e.rest}</td></tr>`).join('')}
    ${d.cardio?`<tr class="cd"><td><button class="how" data-id="${d.cardio.id}">${d.cardio.n} <em>How to ▸</em></button></td><td class="num">${d.cardio.mins} min</td><td class="num">—</td></tr>`:''}</tbody></table>
    <p class="wu">Cool-down: 5 min easy walk + stretch the muscles you trained.</p></article>`).join('');
  lastText=`MUSCLE FACTORY PLAN — ${p.name}\n${GOALS[p.goal][0]} · ${LEVELS[p.level][0]} · ${p.days} days/week · ${focusLabel(p)}\nBMI ${n.bmi} (${n.cat}) · ~${n.kcal} kcal/day · ${n.protein} g protein · ${n.water} L water\n\n`+
    plan.map((d,i)=>`DAY ${i+1} (${d.day}) — ${d.name}\n`+d.list.map(e=>`• ${e.n}: ${e.sets} × ${e.reps}, rest ${e.rest}`).join('\n')+(d.cardio?`\n• ${d.cardio.n}: ${d.cardio.mins} min`:'')).join('\n\n');
  const out=$('planOut');out.innerHTML=`<div class="phead"><div><span class="kick">Your plan is ready</span><h3>Hi ${first}, here’s your ${p.days}-day ${esc(focusLabel(p).toLowerCase())} plan</h3>
    <p class="tags"><span>${GOALS[p.goal][0]}</span><span>${LEVELS[p.level][0]}</span><span>${p.mins} min sessions</span><span>${esc(p.email)}</span></p></div>
    <div class="pact"><button class="btn" id="pEdit" type="button">Edit answers</button><button class="btn" id="pCopy" type="button">Copy plan</button><a class="btn p" id="pWa" href="#">Send to a coach</a></div></div>
   <div class="kpis"><div><b>${n.bmi}</b><span>BMI · ${n.cat}</span></div><div><b>${n.kcal.toLocaleString()}</b><span>Calories a day (est.)</span></div><div><b>${n.protein} g</b><span>Protein a day</span></div><div><b>${n.water} L</b><span>Water a day</span></div></div>
   <ol class="week">${week}</ol><div class="dcards">${cards}</div>
   <div class="pnotes"><h4>Coach notes</h4><ul>${notes.map(x=>`<li>${x}</li>`).join('')}</ul>
   <p class="note">General guidance from fixed training rules, not medical advice. Calorie and protein numbers are estimates. Your profile is saved only in this browser.</p></div>`;
  form.hidden=true;out.hidden=false;dots.forEach(d=>{d.classList.add('on');d.classList.remove('now')});dots[3].classList.add('now');
  $('pEdit').onclick=()=>show(1);
  $('pCopy').onclick=async ev=>{const b=ev.currentTarget;try{await navigator.clipboard.writeText(lastText);b.textContent='Copied ✓';}catch(e){b.textContent='Copy blocked — select text';}setTimeout(()=>b.textContent='Copy plan',1800);};
  $('pWa').href=waLink(p,true);
  updateCoach(p);if(!quiet)out.scrollIntoView({behavior:'smooth',block:'start'});}
$('planOut').addEventListener('click',ev=>{const b=ev.target.closest('.how');if(b&&window.MF_openEx)window.MF_openEx(b.dataset.id,b);});

/* ---------- WhatsApp + coach payment section ---------- */
function waLink(p,withPlan){let m='Hi Muscle Factory! I want to join the gym and get a personal schedule from a coach.';
  if(p)m+=`\n\nName: ${p.name}\nGmail: ${p.email}${p.phone?`\nPhone: ${p.phone}`:''}\nAge: ${p.age}\nGender: ${p.sex}\nHeight: ${p.height} cm\nWeight: ${p.weight} kg\nGoal: ${GOALS[p.goal][0]}\nExperience: ${LEVELS[p.level][0]}\nDays per week: ${p.days}\nFocus: ${focusLabel(p)}${p.injury?`\nInjuries: ${p.injury}`:''}`;
  m+=withPlan?'\n\nI made a starter plan on your website. Can a coach check it and make my full schedule?':'\n\nI have paid the schedule fee — payment slip attached.';
  return `https://wa.me/${WA}?text=${encodeURIComponent(m)}`;}
function updateCoach(p){const a=$('waCoach');if(a)a.href=waLink(p,false);const s=$('coachWho');if(s)s.textContent=p?`Your profile (${p.name}) will be added to the message.`:'Tip: build your profile above first — it gets added to the message automatically.';}
function fillPay(){const f=(id,v)=>{const el=$(id);if(!el)return;el.textContent=v||'To be added';el.classList.toggle('blank',!v);};
  f('payFee',PAY.fee);f('payBank',PAY.bank);f('payName',PAY.accName);f('payNo',PAY.accNo);f('payBranch',PAY.branch);
  const c=$('copyAcc');if(c){c.hidden=!PAY.accNo;c.onclick=async()=>{try{await navigator.clipboard.writeText(PAY.accNo);c.textContent='Copied ✓'}catch(e){c.textContent='Copy blocked'}setTimeout(()=>c.textContent='Copy number',1800)};}}
fillPay();

/* ---------- start ---------- */
const saved=load();
if(saved&&saved.name){for(const k in saved)setVal(k,saved[k]);syncMap();render(saved,true);}
else{setVal('days',3);setVal('mins',60);setVal('focus','full');applyFocus('full');show(1);updateCoach(null);}
})();

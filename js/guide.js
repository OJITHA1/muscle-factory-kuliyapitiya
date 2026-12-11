/* Muscle Factory — Machine Guide
   Side-view athlete rig + animated machine demos. No images: everything is drawn in SVG. */
(function(){
const R2D=180/Math.PI, D2R=Math.PI/180;
const dir=(a,l)=>[Math.sin(a*D2R)*l,Math.cos(a*D2R)*l];
const add=(p,v)=>[p[0]+v[0],p[1]+v[1]], sub=(p,v)=>[p[0]-v[0],p[1]-v[1]];
const ang=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1])*R2D;
const lerp=(a,b,k)=>a+(b-a)*k;
const f1=n=>n.toFixed(1);
function ik2(A,B,l1,l2,bend){const dx=B[0]-A[0],dy=B[1]-A[1];let d=Math.hypot(dx,dy);d=Math.max(Math.abs(l1-l2)+.01,Math.min(d,l1+l2-.01));
  const a=Math.atan2(dy,dx),b=Math.acos((l1*l1+d*d-l2*l2)/(2*l1*d)),t=a+bend*b;return [A[0]+l1*Math.cos(t),A[1]+l1*Math.sin(t)];}
function mix(A,B,k){const o={};for(const key in A){const a=A[key],b=B[key];
  if(typeof a==='number'&&typeof b==='number')o[key]=lerp(a,b,k);else if(Array.isArray(a)&&Array.isArray(b))o[key]=[lerp(a[0],b[0],k),lerp(a[1],b[1],k)];else o[key]=a;}return o;}
const ss=x=>x*x*(3-2*x);
// rep tempo: lift ~40%, pause, lower ~45% (controlled), pause
const tempo=p=>p<.4?ss(p/.4):p<.5?1:p<.95?1-ss((p-.5)/.45):0;

/* ---------- drawing helpers ---------- */
const F='#3d4049',F2='#5d626d',PAD='#22232a',CAB='#cfd2d8',ST='#2c2e35';
const Ln=(a,b,w,c,o='')=>`<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${o?` opacity="${o}"`:''}/>`;
const Rc=(x,y,w,h,c,rx=3)=>`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${rx}" fill="${c}"/>`;
const Ci=(p,r,c,st='')=>`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="${c}"${st}/>`;
const FLOOR=262;
function stack(x,lift){let s=Ln([x+4,FLOOR],[x+4,FLOOR-118],2,'#777')+Ln([x+26,FLOOR],[x+26,FLOOR-118],2,'#777');
  for(let i=0;i<11;i++){const y=FLOOR-9*(i+1)-(i>=7?lift:0);s+=Rc(x,y,30,8,i>=7?'#ff4122':ST,1.5)+Rc(x+2,y+1.5,26,1.4,'#ffffff18',0);}
  return s+Rc(x+11,FLOOR-112-lift,8,12,'#888',2);}
const top=(x,lift)=>[x+15,FLOOR-112-lift];
function plate(p,r){return Ci(p,r,'#1b1c21',' stroke="#ff4122" stroke-width="3"')+Ci(p,r*.62,'none',' stroke="#3a3c44" stroke-width="2"')+Ci(p,3.5,'#9a9da5');}
const db=p=>Ci(p,9,'#1b1c21',' stroke="#5d626d" stroke-width="2.5"')+Ci(p,2.5,'#9a9da5');
const pulley=p=>Ci(p,5,'#777',' stroke="#2c2e35" stroke-width="2"');

/* ---------- athlete rig ---------- */
const SK1='#d49a6b',SK2='#9e6440',TOP='#e8371b',TOP2='#a8240f',SHO='#1d1f24',SHOE='#efede8',BEARD='#231a15';
function solve(q){
  let H,K,A,K2,A2;
  if(q.ax!=null){A=[q.ax,q.ay];K=sub(A,dir(q.s,50));H=sub(K,dir(q.h,52));}
  else{H=[q.x,q.y];if(q.ank){A=q.ank;K=ik2(H,A,52,50,q.kb??-1);}else{K=add(H,dir(q.h,52));A=add(K,dir(q.s,50));}}
  if(q.ank2){A2=q.ank2;K2=ik2(H,A2,52,50,q.kb??-1);}else if(q.h2!=null){K2=add(H,dir(q.h2,52));A2=add(K2,dir(q.s2,50));}else{K2=K;A2=A;}
  const S=add(H,dir(q.t,68)),Hd=add(S,dir(q.t+(q.nk||0),19));
  let E,W,E2,W2;
  if(q.hand){W=q.hand;E=ik2(S,W,40,38,q.eb??1);}else{E=add(S,dir(q.u,40));W=add(E,dir(q.f,38));}
  if(q.hand2){W2=q.hand2;E2=ik2(S,W2,40,38,q.eb??1);}else if(q.u2!=null){E2=add(S,dir(q.u2,40));W2=add(E2,dir(q.f2,38));}else{E2=E;W2=W;}
  const T=add(A,dir(q.ft??ang(K,A)+90,15)),T2=add(A2,dir(q.ft2??q.ft??ang(K2,A2)+90,15));
  return {H,K,A,K2,A2,S,Hd,E,W,E2,W2,T,T2,t:q.t};}
function leg(H,K,A,T,c,dark){return Ln(H,K,19,c)+Ln(K,A,14,c)+Ln(H,add(H,[(K[0]-H[0])*.5,(K[1]-H[1])*.5]),22,dark?'#141519':SHO)+Ln(A,T,8,SHOE)+Ln(add(A,[0,3]),add(T,[0,3]),3,'#ff4122');}
function arm(S,E,W,c){return Ln(S,E,14,c)+Ln(E,W,11,c)+Ci(W,6.2,c);}
const GLOW='#ffcd1c';
function body(P,hl){const t=P.t,fr=t-90,bk=t+90;let s='';
  s+=arm(P.S,P.E2,P.W2,SK2)+leg(P.H,P.K2,P.A2,P.T2,SK2,1);
  const hb=add(P.H,dir(bk,11)),hf=add(P.H,dir(fr,12)),cf=add(add(P.S,dir(fr,15)),dir(t,-16)),sf=add(P.S,dir(fr,9)),sb=add(P.S,dir(bk,13)),mb=add(add(P.H,dir(t,34)),dir(bk,12));
  const tor=`M${f1(hb[0])} ${f1(hb[1])}L${f1(hf[0])} ${f1(hf[1])}Q${f1(cf[0]-(cf[0]-hf[0])*.1)} ${f1(cf[1]+(hf[1]-cf[1])*.35)} ${f1(cf[0])} ${f1(cf[1])}Q${f1(sf[0])} ${f1(sf[1])} ${f1(sf[0])} ${f1(sf[1])}L${f1(sb[0])} ${f1(sb[1])}Q${f1(mb[0])} ${f1(mb[1])} ${f1(hb[0])} ${f1(hb[1])}Z`;
  s+=`<path d="${tor}" fill="${TOP}"/><path d="${tor}" fill="none" stroke="${TOP2}" stroke-width="1.2"/>`;
  if(hl.includes('torso'))s+=`<path d="${tor}" fill="${GLOW}" opacity=".35"/>`;
  s+=Ci(P.H,12.5,SHO);
  s+=Ln(P.S,P.Hd,10,SK1)+Ci(P.Hd,11.5,SK1);
  // beard arc (front-lower half of the head) + eye + ear
  let b='';for(let a=fr-20;a<=t+215;a+=15){const p=add(P.Hd,dir(a,9.2));b+=(b?'L':'M')+f1(p[0])+' '+f1(p[1]);}
  s+=`<path d="${b}" fill="none" stroke="${BEARD}" stroke-width="6" stroke-linecap="round"/>`+Ci(add(add(P.Hd,dir(fr,6.5)),dir(t,3)),1.4,'#1c1512')+Ci(add(P.Hd,dir(bk,1.5)),2.4,SK2);
  s+=leg(P.H,P.K,P.A,P.T,SK1);
  if(hl.includes('thigh'))s+=Ln(add(P.H,[(P.K[0]-P.H[0])*.66,(P.K[1]-P.H[1])*.66]),P.K,14,GLOW,'.42');
  if(hl.includes('shin'))s+=Ln(P.K,P.A,10,GLOW,'.42');
  s+=arm(P.S,P.E,P.W,SK1);
  if(hl.includes('delt'))s+=Ci(P.S,8.5,GLOW,' opacity=".5"');
  if(hl.includes('uarm'))s+=Ln(P.S,P.E,10,GLOW,'.42');
  if(hl.includes('farm'))s+=Ln(P.E,P.W,8,GLOW,'.42');
  return s;}

/* ---------- the machines ---------- */
const seatLegs={h:88,s:2};
const EX=[
{id:'lat',name:'Lat Pulldown',aka:'Cable pulldown',cat:'Back',muscles:['Lats','Upper back','Biceps'],level:'Beginner',hl:['torso','uarm','farm'],
 how:['Set the thigh pad so your legs are locked in snugly.','Stand up, take a wide overhand grip on the bar, then sit down with arms straight.','Lean back slightly, chest up, and pull the bar to your upper chest by driving elbows down.','Squeeze your back for a second, then let the bar rise slowly until arms are straight.'],
 tips:['Think “elbows to back pockets”, not “hands down”.','Keep the chest proud the whole time.'],
 avoid:['Pulling the bar behind the neck.','Swinging the torso back to move the weight.'],sets:'3 × 10–12',
 A:{x:170,y:212,t:186,u:172,f:176,...seatLegs},B:{x:170,y:212,t:194,u:-10,f:160,...seatLegs},
 eq:(P)=>{const lift=Math.max(0,(P.W[1]-67)*.45);return Ln([110,FLOOR],[110,24],8,F)+Ln([110,26],[196,26],7,F)+stack(96,lift)+Ln(top(96,lift),[110,30],1.6,CAB)+Ln([110,30],[172,30],1.6,CAB)+pulley([172,30])+pulley([110,30])+Ln([172,30],P.W,1.6,CAB)
   +Ln([170,FLOOR],[170,220],6,F2)+Rc(138,213,66,11,PAD,5)+Ln([214,FLOOR],[214,190],5,F2)+Rc(201,183,34,11,PAD,5)+`<ellipse cx="${f1(P.W[0])}" cy="${f1(P.W[1])}" rx="18" ry="4" fill="#8a8d95"/>`;}},
{id:'row',name:'Seated Cable Row',aka:'Low row',cat:'Back',muscles:['Mid back','Lats','Rear delts','Biceps'],level:'Beginner',hl:['torso','uarm'],
 how:['Sit on the bench with feet on the foot plates and knees softly bent.','Grab the handle, sit tall and push your hips back until your arms are straight.','Pull the handle to your belly button, squeezing shoulder blades together.','Return slowly until arms are straight, keeping your back flat.'],
 tips:['Lead with the elbows and keep them close to the body.','Pause at your stomach for a one-count squeeze.'],
 avoid:['Rocking far back and forth for momentum.','Rounding the lower back at the front.'],sets:'3 × 10–12',
 A:{x:150,y:236,t:160,ank:[245,244],hand:[247,210]},B:{x:150,y:236,t:186,ank:[245,244],hand:[176,206]},
 eq:(P)=>{const lift=Math.max(0,(247-P.W[0])*.42);return Rc(80,240,120,10,PAD,4)+Ln([100,FLOOR],[100,250],6,F2)+Ln([185,FLOOR],[185,250],6,F2)+Ln([80,FLOOR-2],[330,FLOOR-2],6,F)
   +Rc(250,224,8,32,F2,2)+Ln([318,FLOOR],[318,128],8,F)+stack(326,lift)+pulley([268,232])+Ln(P.W,[268,232],1.6,CAB)+Ln([268,232],[318,240],1.6,CAB)+Ln(top(326,lift),[318,132],1.6,CAB)
   +`<path d="M${f1(P.W[0]-2)} ${f1(P.W[1]-9)}L${f1(P.W[0]+8)} ${f1(P.W[1])}L${f1(P.W[0]-2)} ${f1(P.W[1]+9)}" stroke="#8a8d95" stroke-width="3" fill="none"/>`;}},
{id:'chest',name:'Chest Press Machine',aka:'Seated chest press',cat:'Chest',muscles:['Chest','Front delts','Triceps'],level:'Beginner',hl:['torso','delt','farm'],
 how:['Adjust the seat so the handles line up with the middle of your chest.','Sit back against the pad, feet flat, and grip the handles.','Press forward until your arms are almost straight — don’t lock the elbows hard.','Let the handles come back slowly until you feel a stretch across the chest.'],
 tips:['Keep shoulder blades pinned to the pad.','Breathe out as you press.'],
 avoid:['Seat too low (stresses the shoulders).','Letting the weight stack slam between reps.'],sets:'3 × 8–12',
 A:{x:160,y:212,t:178,hand:[186,150],...seatLegs},B:{x:160,y:212,t:178,hand:[238,150],...seatLegs},
 eq:(P)=>{const lift=Math.max(0,(P.W[0]-186)*.5);return Ln([160,FLOOR],[160,222],6,F2)+Rc(128,213,72,11,PAD,5)+Rc(128,126,13,90,PAD,6)+Ln([134,214],[134,FLOOR],5,F2)
   +stack(56,lift)+Ln([70,FLOOR],[70,40],7,F)+Ln([70,44],[150,44],6,F)+Ci([150,52],6,F2)+Ln([150,52],[P.W[0]-2,P.W[1]-12],6,F2)+Ln(top(56,lift),[70,44],1.6,CAB);},
 fr:(P)=>Ln([P.W[0],P.W[1]-11],[P.W[0],P.W[1]+9],5,'#8a8d95')},
{id:'pec',name:'Pec Deck',aka:'Machine chest fly',cat:'Chest',muscles:['Chest','Front delts'],level:'Beginner',hl:['torso','uarm'],
 how:['Set the seat so your upper arms are level with your shoulders.','Place forearms (or hands) on the pads with elbows slightly bent.','Bring the pads together in a wide hugging arc in front of your chest.','Open back up slowly until you feel a light stretch — no further.'],
 tips:['Imagine squeezing a big tree trunk.','Keep the same elbow bend the whole set.'],
 avoid:['Letting the pads pull your arms too far back.','Shrugging the shoulders up.'],sets:'3 × 12–15',
 A:{x:160,y:212,t:178,u:-78,f:180,...seatLegs},B:{x:160,y:212,t:178,u:78,f:180,...seatLegs},
 eq:(P)=>{const lift=Math.abs(P.E[0]-P.S[0])<30?Math.max(0,30-Math.abs(P.E[0]-P.S[0]-40)*.35):12;return Ln([160,FLOOR],[160,222],6,F2)+Rc(128,213,72,11,PAD,5)+Rc(130,122,12,94,PAD,6)+Ln([136,214],[136,FLOOR],5,F2)
   +Ln([162,FLOOR],[162,70],7,F)+Ci([162,76],7,F2)+Ln([162,76],[P.E[0],P.W[1]-4],5,F2)+Rc(P.E[0]-6,P.W[1]-6,12,P.E[1]-P.W[1]+8,PAD,5);}},
{id:'shoulder',name:'Shoulder Press Machine',aka:'Seated overhead press',cat:'Shoulders',muscles:['Shoulders','Triceps','Upper chest'],level:'Beginner',hl:['delt','uarm','farm'],
 how:['Set the seat so the handles start at about shoulder height.','Sit tall with your back on the pad and grip the handles.','Press straight up until your arms are nearly straight overhead.','Lower under control back to shoulder height.'],
 tips:['Keep your ribs down — don’t arch your lower back.','Wrists stacked over elbows.'],
 avoid:['Locking out hard and bouncing at the bottom.','Lifting your hips off the seat.'],sets:'3 × 8–12',
 A:{x:160,y:212,t:182,u:24,f:177,...seatLegs},B:{x:160,y:212,t:182,u:177,f:180,...seatLegs},
 eq:(P)=>{const lift=Math.max(0,(142-P.W[1])*.35);return Ln([160,FLOOR],[160,222],6,F2)+Rc(128,213,72,11,PAD,5)+Rc(128,110,13,106,PAD,6)+Ln([134,214],[134,FLOOR],5,F2)
   +stack(60,lift)+Ln([105,FLOOR],[105,140],7,F)+Ci([105,140],6,F2)+Ln([105,140],[P.W[0]-3,P.W[1]+4],6,F2)+Ln(top(60,lift),[105,140],1.6,CAB);},
 fr:(P)=>Ln([P.W[0]-8,P.W[1]],[P.W[0]+8,P.W[1]],5,'#8a8d95')},
{id:'bench',name:'Flat Bench Press',aka:'Barbell bench',cat:'Chest',muscles:['Chest','Triceps','Front delts'],level:'Intermediate',hl:['torso','farm','delt'],
 how:['Lie on the bench with eyes under the bar and feet flat on the floor.','Grip slightly wider than shoulders, squeeze shoulder blades together and unrack.','Lower the bar to your lower chest with elbows at about 45°.','Press up and slightly back until arms are straight over your shoulders.'],
 tips:['Always use a spotter or safety bars when going heavy.','Keep a slight arch and glutes on the bench.'],
 avoid:['Bouncing the bar off your chest.','Flaring elbows straight out to the sides.'],sets:'4 × 6–10',
 A:{x:232,y:206,t:270,u:180,f:180,h:80,s:-5},B:{x:232,y:206,t:270,u:52,f:178,h:80,s:-5},
 eq:(P)=>Rc(120,211,124,11,PAD,5)+Ln([140,FLOOR],[140,222],6,F2)+Ln([228,FLOOR],[228,222],6,F2)+Ln([150,FLOOR],[150,104],7,F)+Rc(146,122,14,6,F2,2)+plate(P.W,30)},
{id:'pushdown',name:'Triceps Pushdown',aka:'Cable pushdown',cat:'Arms',muscles:['Triceps'],level:'Beginner',hl:['farm','uarm'],
 how:['Attach a straight bar or rope to the high pulley.','Stand close, lean forward slightly and pin your elbows to your sides.','Push the bar down until your arms are fully straight.','Let it rise slowly to chest height — elbows stay still.'],
 tips:['Only your forearms should move.','Spread the rope apart at the bottom for an extra squeeze.'],
 avoid:['Letting elbows drift forward.','Using your body weight to push.'],sets:'3 × 12–15',
 A:{ax:205,ay:257,t:170,h:8,s:-4,u:12,f:122},B:{ax:205,ay:257,t:170,h:8,s:-4,u:12,f:8},
 eq:(P)=>{const lift=Math.max(0,(P.W[1]-146)*1.3);return Ln([276,FLOOR],[276,24],8,F)+Ln([276,26],[246,26],7,F)+pulley([248,30])+stack(286,lift)+Ln([248,30],P.W,1.6,CAB)+Ln([276,30],top(286,lift),1.6,CAB);},
 fr:(P)=>Ln([P.W[0]-6,P.W[1]+1],[P.W[0]+10,P.W[1]-1],4,'#8a8d95')},
{id:'curl',name:'Dumbbell Biceps Curl',aka:'Standing curl',cat:'Arms',muscles:['Biceps','Forearms'],level:'Beginner',hl:['uarm','farm'],
 how:['Stand tall holding a dumbbell in each hand, palms facing forward.','Keep elbows close to your sides.','Curl the weights up toward your shoulders, squeezing the biceps.','Lower slowly all the way down to straight arms.'],
 tips:['Turn the pinky up slightly at the top.','Take 2–3 seconds on the way down.'],
 avoid:['Swinging the hips to lift.','Elbows drifting forward at the top.'],sets:'3 × 10–12',
 A:{ax:205,ay:257,t:179,h:2,s:-2,u:4,f:6},B:{ax:205,ay:257,t:179,h:2,s:-2,u:8,f:152},
 eq:()=>'',fr:(P)=>db(P.W)},
{id:'legpress',name:'Leg Press',aka:'45° sled press',cat:'Legs',muscles:['Quads','Glutes','Hamstrings'],level:'Beginner',hl:['thigh','glute'],
 how:['Sit with your back flat on the pad and feet shoulder-width on the plate.','Push the plate up and release the safety handles.','Lower the sled until your knees reach about 90°.','Press through your heels back up — stop just before locking the knees.'],
 tips:['Keep your lower back glued to the pad.','Knees follow the direction of your toes.'],
 avoid:['Locking the knees straight at the top.','Going so deep your hips roll off the pad.'],sets:'4 × 10–12',
 A:{x:150,y:222,t:236,ank:[205,180],hand:[166,214],ft:225},B:{x:150,y:222,t:236,ank:[229,156],hand:[166,214],ft:225},
 eq:(P)=>{const v=[.707,-.707],pp=[.707,.707],a=P.A,c=add(a,[v[0]*14,v[1]*14]);return Ln([60,FLOOR-4],[300,FLOOR-4],8,F)+Ln([186,250],[330,108],7,F)+Ln([70,FLOOR],[70,240],6,F2)+Rc(66,226,100,12,PAD,5)+Ln([150,232],[72,176],18,PAD)
   +Ln(add(c,[-pp[0]*26,-pp[1]*26]),add(c,[pp[0]*26,pp[1]*26]),10,F2)+Ln(add(c,[v[0]*6,v[1]*6]),add(c,[v[0]*30,v[1]*30]),5,F)+plate(add(add(c,[v[0]*30,v[1]*30]),[pp[0]*16,pp[1]*16]),18);}},
{id:'legext',name:'Leg Extension',aka:'Quad extension',cat:'Legs',muscles:['Quads'],level:'Beginner',hl:['thigh'],
 how:['Set the back pad so your knees line up with the machine’s pivot point.','Hook your ankles behind the roller pad and hold the side handles.','Straighten your legs until they’re level, squeezing the thighs.','Lower slowly back to the start.'],
 tips:['Pause for a second at the top.','Point toes up toward the ceiling.'],
 avoid:['Kicking the weight up fast.','Lifting your hips off the seat.'],sets:'3 × 12–15',
 A:{x:170,y:206,t:184,h:90,s:10,u:6,f:30},B:{x:170,y:206,t:184,h:90,s:88,u:6,f:30},
 eq:(P)=>{const rc=add(add(P.A,dir(ang(P.K,P.A)+90,10)),dir(ang(P.K,P.A),-6)),lift=Math.max(0,(ang(P.K,P.A)-10)*.35);
   return Ln([170,FLOOR],[170,216],6,F2)+Rc(136,207,92,11,PAD,5)+Rc(136,124,13,90,PAD,6)+stack(70,lift)+Ln([120,FLOOR],[120,206],7,F)+Ln([120,206],[222,206],5,F)+Ci([222,206],5,F2)+Ln([222,206],rc,5,F2)+Ci(rc,7.5,PAD);}},
{id:'legcurl',name:'Seated Leg Curl',aka:'Hamstring curl',cat:'Legs',muscles:['Hamstrings','Calves'],level:'Beginner',hl:['thigh','shin'],
 how:['Sit with your knees lined up with the pivot and the roller on your lower calves.','Lower the thigh pad so it holds your legs firmly.','Curl your heels down and back under the seat as far as you can.','Let the pad rise slowly back to straight legs.'],
 tips:['Squeeze the back of your thighs at the bottom.','Keep your hips pressed into the seat.'],
 avoid:['Using a weight so heavy your hips lift.','Rushing the return.'],sets:'3 × 10–12',
 A:{x:170,y:206,t:184,h:90,s:78,u:6,f:30},B:{x:170,y:206,t:184,h:90,s:-14,u:6,f:30},
 eq:(P)=>{const rc=add(P.A,dir(ang(P.K,P.A)-90,10)),lift=Math.max(0,(78-ang(P.K,P.A))*.3);
   return Ln([170,FLOOR],[170,216],6,F2)+Rc(136,207,92,11,PAD,5)+Rc(136,124,13,90,PAD,6)+stack(70,lift)+Ln([238,FLOOR],[238,180],6,F)+Rc(198,186,44,10,PAD,5)+Ci([222,206],5,F2)+Ln([222,206],rc,5,F2)+Ci(rc,7.5,PAD);}},
{id:'squat',name:'Barbell Back Squat',aka:'Squat rack',cat:'Legs',muscles:['Quads','Glutes','Core','Lower back'],level:'Intermediate',hl:['thigh','glute'],
 how:['Set the bar at upper-chest height in the rack with safety bars just below squat depth.','Step under, rest the bar on your upper back, grip it tight and stand up.','Take two steps back, brace your core and sit down between your heels.','Go to at least thighs-level, then drive up through mid-foot.'],
 tips:['Chest up, knees pushed out over the toes.','Take a big breath and brace before each rep.'],
 avoid:['Heels lifting off the floor.','Knees caving inward.'],sets:'4 × 6–10',
 A:{ax:205,ay:257,t:178,h:2,s:-2},B:{ax:205,ay:257,t:142,h:82,s:-32},
 pre:(q)=>{const H=sub(sub([q.ax,q.ay],dir(q.s,50)),dir(q.h,52)),S=add(H,dir(q.t,68)),bar=add(add(S,dir(q.t+90,9)),dir(q.t,-3));q.hand=add(bar,[4,6]);q.eb=-1;q._bar=bar;return q;},
 eq:(P,q)=>Ln([160,FLOOR],[160,60],7,F)+Ln([262,FLOOR],[262,60],7,F)+Ln([150,196],[272,196],4,F2)+plate(q._bar,30)},
{id:'deadlift',name:'Deadlift',aka:'Conventional deadlift',cat:'Back',muscles:['Hamstrings','Glutes','Lower back','Traps'],level:'Intermediate',hl:['torso','glute','thigh'],
 how:['Stand with mid-foot under the bar, feet hip-width apart.','Hinge down and grip the bar just outside your legs; shins touch the bar.','Flatten your back, chest up, take the slack out of the bar.','Push the floor away and stand tall, then lower the bar the same way.'],
 tips:['Keep the bar dragging close to your legs.','Hips and shoulders rise together.'],
 avoid:['Rounding the lower back.','Jerking the bar off the floor.'],sets:'3 × 5',
 A:{ax:200,ay:257,t:118,h:64,s:-12,u:-3,f:-2},B:{ax:200,ay:257,t:180,h:0,s:0,u:-2,f:-1},
 eq:(P)=>plate([P.W[0],P.W[1]+2],30)},
{id:'tread',name:'Treadmill',aka:'Running machine',cat:'Cardio',muscles:['Heart & lungs','Legs'],level:'All levels',hl:['thigh','shin'],cyc:true,T:0.9,
 how:['Stand on the side rails and clip the safety key to your clothes.','Start at a slow walk, then step onto the moving belt.','Raise speed or incline a little at a time.','Slow down to a walk for 2–3 minutes before stopping.'],
 tips:['Look ahead, not at your feet.','Land softly under your hips.'],
 avoid:['Holding the handrails while running.','Jumping off a moving belt.'],sets:'20–30 min',
 pose:(p)=>{const w=2*Math.PI*p,h=26*Math.sin(w),h2=26*Math.sin(w+Math.PI),kn=x=>Math.max(0,Math.sin(x+2.6))*62+6,u=-34*Math.sin(w);
   return {x:190,y:135-Math.abs(Math.cos(w))*3,t:172,h,s:h-kn(w),h2,s2:h2-kn(w+Math.PI),u,f:u+95,u2:-u,f2:-u+95};},
 eq:(P,q,time)=>{const off=(time*90)%20;return `<path d="M105 244L300 240" stroke="#2c2e35" stroke-width="12" stroke-linecap="round"/><path d="M105 238L300 234" stroke="#55606a" stroke-width="2" stroke-dasharray="8 12" stroke-dashoffset="${f1(off)}"/>`
   +Ln([290,236],[278,108],7,F)+Rc(262,96,30,18,'#14151a',4)+Rc(266,100,22,6,'#ff4122',2)+Ln([280,140],[214,142],5,F2);}},
{id:'bike',name:'Stationary Bike',aka:'Spin bike',cat:'Cardio',muscles:['Heart & lungs','Quads','Glutes'],level:'All levels',hl:['thigh'],cyc:true,T:1.2,
 how:['Set the seat to hip height when standing next to the bike.','Sit, strap your feet in and hold the handlebars lightly.','Pedal smoothly, adding resistance with the knob.','Ease off the resistance and spin easy for the last few minutes.'],
 tips:['A small knee bend at the bottom of the pedal stroke is ideal.','Keep shoulders relaxed.'],
 avoid:['Seat so low your knees come up high.','Bouncing in the saddle — add resistance instead.'],sets:'20–40 min',
 pose:(p)=>{const th=2*Math.PI*p,C=[222,236],r=17;return {x:166,y:166,t:150,ank:[C[0]+Math.cos(th)*r,C[1]+Math.sin(th)*r-3],ank2:[C[0]-Math.cos(th)*r,C[1]-Math.sin(th)*r-3],hand:[250,130],hand2:[250,130],eb:1};},
 eq:(P,q,time)=>{const th=(time/1.2)*2*Math.PI,C=[222,236],a=[C[0]+Math.cos(th)*17,C[1]+Math.sin(th)*17];return Ln([120,FLOOR],[310,FLOOR],7,F)+Ln([170,180],[200,FLOOR],7,F)+Ln([200,FLOOR],[258,140],7,F)+Rc(146,170,40,8,PAD,4)+Ln([252,128],[262,140],6,F2)+Rc(240,124,22,6,PAD,3)
   +Ci([282,226],26,'#1b1c21',' stroke="#5d626d" stroke-width="4"')+Ci(C,7,F2)+Ln(C,a,4,'#888')+Ln(C,[C[0]*2-a[0],C[1]*2-a[1]],4,'#555');}},
{id:'rower',name:'Rowing Machine',aka:'Ergometer',cat:'Cardio',muscles:['Back','Legs','Core','Heart & lungs'],level:'All levels',hl:['thigh','torso','uarm'],cyc:true,T:2.4,
 how:['Strap your feet in so the strap crosses the widest part of your foot.','Start at the catch: shins vertical, arms straight, leaning slightly forward.','Drive with the legs first, then swing the body back, then pull the handle to your ribs.','Return in reverse: arms, body, then bend the knees.'],
 tips:['Power comes ~60% legs, 20% body, 20% arms.','Recover twice as slowly as you drive.'],
 avoid:['Pulling with the arms before the legs push.','Hunching the shoulders.'],sets:'10–20 min',
 pose:(p)=>{const seg=(a,b)=>p<a?0:p>b?1:ss((p-a)/(b-a));const Lg=seg(0,.22)-seg(.72,.95),Bk=seg(.12,.3)-seg(.6,.74),Ar=seg(.22,.38)-seg(.42,.58);
   const x=232-80*Lg,t=158+36*Bk,S=add([x,232],dir(t,68)),ext=[S[0]+72,S[1]+20],rib=[S[0]+30,S[1]+42];
   return {x,y:232,t,ank:[296,238],hand:[lerp(ext[0],rib[0],Ar),lerp(ext[1],rib[1],Ar)],eb:1};},
 eq:(P)=>Ln([70,246],[330,246],7,F)+Ln([80,FLOOR],[80,246],5,F2)+Ln([330,FLOOR],[330,236],7,F)+Rc(P.H[0]-20,238,40,8,PAD,4)+Rc(300,222,8,30,F2,2)+Ci([338,222],20,'#1b1c21',' stroke="#5d626d" stroke-width="4"')+Ln(P.W,[324,222],1.6,CAB)+Ln([P.W[0],P.W[1]-8],[P.W[0],P.W[1]+8],4,'#8a8d95')},
{id:'legraise',name:'Hanging Leg Raise',aka:'Pull-up bar / captain’s chair',cat:'Core',muscles:['Lower abs','Hip flexors','Grip'],level:'Intermediate',hl:['torso','thigh'],
 how:['Hang from the bar with an overhand grip, arms straight.','Brace your core so your body doesn’t swing.','Lift your legs up in front until they’re level with your hips.','Lower slowly back down without swinging.'],
 tips:['Beginners: bend the knees to make it easier.','Tilt your pelvis up at the top to really hit the abs.'],
 avoid:['Swinging to get the legs up.','Dropping the legs fast.'],sets:'3 × 8–12',
 A:{t:180,h:2,s:2},B:{t:186,h:88,s:92},
 pre:(q)=>{const S=[200,118];const H=sub(S,dir(q.t,68));q.x=H[0];q.y=H[1];q.hand=[200,40];q.eb=-1;return q;},
 eq:()=>Ln([136,FLOOR],[136,30],8,F)+Ln([264,FLOOR],[264,30],8,F)+Ln([130,34],[270,34],6,F2)}
];
EX.forEach(e=>{e.find=e.find||null;});
window.MF_EX=EX;

function frameSVG(e,p,time){let q;
  if(e.cyc)q=e.pose(p);else q=mix(e.A,e.B,tempo(p));
  if(e.pre)q=e.pre(Object.assign({},q));
  const P=solve(q);
  return `<line x1="40" y1="${FLOOR+1}" x2="360" y2="${FLOOR+1}" stroke="#2e3038" stroke-width="2"/>`+(e.eq?e.eq(P,q,time||0):'')+body(P,e.hl||[])+(e.fr?e.fr(P,q):'');}
window.MF_frame=frameSVG;

/* ---------- UI: grid + modal ---------- */
const grid=document.getElementById('eqGrid'),chips=document.getElementById('eqChips');
if(!grid)return;
const cats=['All','Chest','Back','Shoulders','Arms','Legs','Core','Cardio'];
let cur='All';
chips.innerHTML=cats.map(c=>`<button class="chip${c===cur?' on':''}" data-c="${c}" aria-pressed="${c===cur}">${c}<span>${c==='All'?EX.length:EX.filter(e=>e.cat===c).length}</span></button>`).join('');
function renderGrid(){grid.innerHTML=EX.filter(e=>cur==='All'||e.cat===cur).map(e=>`<button class="eq" data-id="${e.id}">
  <svg viewBox="40 20 330 260" aria-hidden="true">${frameSVG(e,e.cyc?.15:.45,0)}</svg>
  <span class="eqc">${e.cat}</span><b>${e.name}</b><small>${e.muscles.slice(0,3).join(' · ')}</small><em>Watch how →</em></button>`).join('');}
renderGrid();
chips.addEventListener('click',ev=>{const b=ev.target.closest('.chip');if(!b)return;cur=b.dataset.c;chips.querySelectorAll('.chip').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});renderGrid();});
grid.addEventListener('click',ev=>{const b=ev.target.closest('.eq');if(b)openEx(b.dataset.id,b);});

const md=document.getElementById('eqModal'),demo=document.getElementById('eqDemo');
let me=null,raf=0,t0=0,paused=false,speed=1,clock=0,lastT=0,opener=null;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function loop(now){const dt=Math.min(.05,(now-lastT)/1000);lastT=now;if(!paused)clock+=dt*speed;
  const T=me.T||3.2,p=(clock/T)%1;demo.innerHTML=frameSVG(me,p,clock);
  document.getElementById('eqBar').style.width=(p*100).toFixed(1)+'%';
  raf=requestAnimationFrame(loop);}
function fill(e){me=e;const $=id=>document.getElementById(id);
  $('eqCat').textContent=e.cat+' · '+e.level;$('eqName').textContent=e.name;$('eqAka').textContent='Also called: '+e.aka;
  $('eqMus').innerHTML=e.muscles.map(m=>`<span>${m}</span>`).join('');
  $('eqHow').innerHTML=e.how.map(s=>`<li>${s}</li>`).join('');$('eqTips').innerHTML=e.tips.map(s=>`<li>${s}</li>`).join('');
  $('eqAvoid').innerHTML=e.avoid.map(s=>`<li>${s}</li>`).join('');$('eqSets').textContent=e.sets;
  clock=0;}
function openEx(id,from){const e=EX.find(x=>x.id===id);if(!e)return;opener=from||document.activeElement;fill(e);md.hidden=false;document.body.style.overflow='hidden';
  paused=calm;document.getElementById('eqPlay').textContent=paused?'Play':'Pause';cancelAnimationFrame(raf);lastT=performance.now();raf=requestAnimationFrame(loop);
  md.querySelector('.mx').focus();}
function close(){md.hidden=true;document.body.style.overflow='';cancelAnimationFrame(raf);if(opener&&opener.focus)opener.focus();}
window.MF_openEx=openEx;
md.addEventListener('click',ev=>{if(ev.target===md||ev.target.closest('.mx'))close();});
document.addEventListener('keydown',ev=>{if(md.hidden)return;if(ev.key==='Escape')close();if(ev.key==='ArrowRight')step(1);if(ev.key==='ArrowLeft')step(-1);});
function step(d){const list=EX.filter(e=>cur==='All'||e.cat===cur);let i=list.indexOf(me);if(i<0){list.splice(0,list.length,...EX);i=EX.indexOf(me);}fill(list[(i+d+list.length)%list.length]);}
document.getElementById('eqPrev').onclick=()=>step(-1);document.getElementById('eqNext').onclick=()=>step(1);
document.getElementById('eqPlay').onclick=ev=>{paused=!paused;ev.currentTarget.textContent=paused?'Play':'Pause';};
document.getElementById('eqSlow').onclick=ev=>{speed=speed===1?.5:1;ev.currentTarget.textContent=speed===1?'Slow-mo':'Normal speed';ev.currentTarget.setAttribute('aria-pressed',speed!==1);};
})();

const $=s=>document.querySelector(s),val=id=>$('#'+id).value.trim(),num=id=>Math.max(0,Number(val(id))||0);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const day=(d=new Date)=>d.toLocaleDateString('en-CA'),ago=n=>{const d=new Date;d.setDate(d.getDate()-n);return day(d)};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const lib={Chest:'Bench press,Incline dumbbell press,Push-up',Back:'Pull-up,Barbell row,Lat pulldown,Deadlift',Shoulders:'Overhead press,Lateral raise',Biceps:'Barbell curl,Hammer curl',Triceps:'Triceps pushdown,Dips',Forearms:'Wrist curl',Legs:'Squat,Leg press,Romanian deadlift,Lunge',Calves:'Standing calf raise',Abs:'Plank,Hanging leg raise'};
const ex=Object.entries(lib).flatMap(([m,l])=>l.split(',').map(n=>({id:n,n,m})));
const split=(n,a)=>({id:n,n,ex:a.split(',')});
const fresh=()=>({profile:{},targets:{cal:0,protein:0,carbs:0,fat:0,water:0},ex,routines:[split('Push','Bench press,Overhead press,Incline dumbbell press,Triceps pushdown'),split('Pull','Pull-up,Barbell row,Lat pulldown,Barbell curl'),split('Legs','Squat,Romanian deadlift,Leg press,Standing calf raise')],active:null,sessions:[],foods:[],meals:[],water:{},rec:{},weight:{},restEnd:0,rest:90});
let S=fresh(),db,tab='home';
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('apex',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
function save(){const t=db.transaction('kv','readwrite');t.objectStore('kv').put(S,'state');t.onabort=()=>alert('Save failed. Check phone storage.')}
const sec=(h,b)=>`<section><h2>${h}</h2>${b}</section>`;
const btn=(a,t,v='',c='')=>`<button class="${c}" data-a="${a}" data-v="${esc(v)}">${t}</button>`;
const inp=(id,label,v='',type='number')=>`<input id="${id}" type="${type}" inputmode="${type=='number'?'decimal':'text'}" min="0" step="any" placeholder="${label}" aria-label="${label}" value="${esc(v)}">`;
const totals=d=>S.meals.filter(m=>m.d==d).reduce((t,m)=>(['cal','p','c','f'].forEach(k=>t[k]+=m[k]),t),{cal:0,p:0,c:0,f:0});
const vol=s=>s.items.reduce((a,i)=>a+i.sets.filter(x=>!x.warm).reduce((b,x)=>b+x.w*x.r,0),0);
const name=id=>esc(S.ex.find(e=>e.id==id)?.n||id);
function streak(){const on=d=>S.sessions.some(s=>s.d==d)||S.rec[d]?.rest;let i=on(day())?0:1,n=0;while(on(ago(i++)))n++;return n}
function recovery(r){if(!r)return'Not logged';if(r.fatigue>=4||Math.max(0,...Object.values(r.sore))>=4||(r.sleep&&r.sleep<6))return'Take it easy';return r.energy>=3&&r.sleep>=7?'Ready to train':'Moderate'}
function tips(){const r=S.rec[day()],w=S.sessions.filter(s=>s.d>=ago(6)).length,t=[];
if(recovery(r)=='Take it easy')t.push('Your log suggests lighter loads or a rest day.');
if(!r)t.push('Log recovery to get readiness advice.');
if(S.sessions.length&&!w)t.push('No sessions in 7 days. Restart with a shorter, lighter workout.');
if(w>5)t.push('6+ sessions this week. Plan a rest day.');
if(S.targets.protein&&totals(day()).p<S.targets.protein)t.push(`${Math.round(S.targets.protein-totals(day()).p)} g protein left to reach your target.`);
return t.map(x=>`<p>${x}</p>`).join('')||'<p>Your records show nothing to adjust today.</p>'}
const stat=(l,v)=>`<div><small>${l}</small><span class="big">${v}</span></div>`;
const of=(v,t,u='')=>Math.round(v)+(t?` <small>/ ${t}</small>`:'')+u;
const chart=(h,a)=>sec(h,a.some(x=>x[1])?`<div class="bars">${a.map(([d,v])=>`<i title="${d}: ${Math.round(v)}" style="height:${v/Math.max(...a.map(x=>x[1]))*100}%"></i>`).join('')}</div><small>${a[0][0]} to ${a.at(-1)[0]}, peak ${Math.round(Math.max(...a.map(x=>x[1])))}</small>`:'<p>Log data to see this chart.</p>');
const views={
home(){const d=day(),t=totals(d),g=S.targets,r=S.rec[d]||{sore:{}},done=S.sessions.filter(s=>s.d==d);
return sec(`Welcome${S.profile.name?', '+esc(S.profile.name):''}`,`<p>${S.active?'In progress: '+esc(S.active.name):done.length?'Completed: '+done.map(s=>esc(s.name)).join(', '):'No workout logged today.'}</p>${btn('go',S.active?'Resume workout':'Start a workout','workout','p')}`)+
sec('Today',`<div class="grid">${stat('Calories',of(t.cal,g.cal))}${stat('Protein',of(t.p,g.protein,' g'))}${stat('Carbs',of(t.c,g.carbs,' g'))}${stat('Fats',of(t.f,g.fat,' g'))}${stat('Water',of(S.water[d]||0,g.water,' ml'))}${stat('Sleep',(r.sleep||0)+' h')}${stat('Streak',streak()+' days')}${stat('This week',S.sessions.filter(s=>s.d>=ago(6)).length+' workouts')}</div><p>Recovery: ${recovery(S.rec[d])}</p>`)+
sec('Coach',tips())+
sec('Recovery journal',inp('sleep','Sleep hours',r.sleep)+['quality','energy','fatigue'].map(k=>inp(k,k[0].toUpperCase()+k.slice(1)+' (1-5)',r[k])).join('')+'<p>Soreness, 0-5</p><div class="grid">'+Object.keys(lib).map(m=>inp('s'+m,m,r.sore[m])).join('')+'</div>'+inp('rnotes','Recovery notes',r.notes,'text')+`<label class="row">Rest day <input id="isrest" type="checkbox" ${r.rest?'checked':''}></label>`+btn('saveRec','Save recovery','','p'))},
workout(){const a=S.active;if(a){const it=a.items[a.i];let prev;if(it)prev=[...S.sessions].reverse().flatMap(s=>s.items).find(x=>x.ex==it.ex&&x.sets.length);
return sec(esc(a.name),it?`<small>Exercise ${a.i+1} of ${a.items.length}${it.skipped?', skipped':''}</small><span class="big">${name(it.ex)}</span><p>Last time: ${prev?prev.sets.map(x=>`${x.w}×${x.r}${x.warm?' warm-up':''}`).join(', '):'no record'}</p>${it.sets.map((x,n)=>`<div class="row">Set ${n+1}: ${x.w} kg × ${x.r}${x.warm?' (warm-up)':''}${btn('delSet','Remove',n)}</div>`).join('')}<div class="grid">${inp('w','Weight (kg)',it.sets.at(-1)?.w)}${inp('r','Reps')}</div><label class="row">Warm-up set <input id="warm" type="checkbox"></label>${inp('rest','Rest seconds',S.rest)}${btn('addSet','Save set','','p')}<br>${btn('prev','Previous')}${btn('next','Next')}${btn('skip','Skip')}`:'<p>Add an exercise to begin.</p>')+
sec('Session',`<select id="addex">${S.ex.map(e=>`<option value="${esc(e.id)}">${esc(e.n)}</option>`).join('')}</select>${btn('addEx','Add exercise')}${inp('cool','Cooldown minutes',a.cool)}<textarea id="notes" placeholder="Workout notes">${esc(a.notes||'')}</textarea>${btn('finish','Finish workout','','p')}${btn('discard','Discard')}`)}
return sec('Routines',S.routines.map(r=>`<div class="row"><div>${esc(r.n)}<br><small>${r.ex.map(name).join(', ')}</small></div><div>${btn('start','Start',r.id,'p')}${btn('delR','Delete',r.id)}</div></div>`).join('')+btn('start','Start empty workout'))+
sec('Exercise library',`<p>Tick exercises to build a routine.</p><input id="q" placeholder="Search name or muscle">${S.ex.map(e=>`<label class="row ex"><span>${esc(e.n)} <small>${esc(e.m)}</small></span><input type="checkbox" value="${esc(e.id)}"></label>`).join('')}${inp('rname','Routine name','','text')}${btn('newR','Save routine','','p')}`)+
sec('Custom exercise',inp('exn','Exercise name','','text')+`<select id="exm">${Object.keys(lib).map(m=>`<option>${m}</option>`).join('')}</select>`+btn('newEx','Add exercise'))},
nutrition(){const d=day();return sec('Log food',`<select id="meal"><option>Breakfast<option>Lunch<option>Dinner<option>Snacks</select><input id="food" list="foods" placeholder="Food name (search saved)"><datalist id="foods">${S.foods.map(f=>`<option value="${esc(f.n)}">`).join('')}</datalist>${inp('g','Quantity (g)')}<p>For a new food, enter values per 100 g from its label. Leave blank for a saved food.</p><div class="grid">${inp('cal','Calories')}${inp('p','Protein g')}${inp('c','Carbs g')}${inp('f','Fat g')}</div>${btn('addMeal','Add to log','','p')}`)+
sec('Water',`<span class="big">${S.water[d]||0} ml</span>${btn('water','+250 ml',250)}${btn('water','+500 ml',500)}${btn('water','−250 ml',-250)}`)+
sec('History',S.meals.slice(-30).reverse().map(m=>`<div class="row"><div>${esc(m.n)}, ${m.g} g<br><small>${m.d} ${m.meal}: ${Math.round(m.cal)} kcal, ${Math.round(m.p)} g protein</small></div>${btn('delMeal','Remove',m.id)}</div>`).join('')||'<p>No food logged yet.</p>')},
progress(){const days=n=>[...Array(n)].map((_,i)=>ago(n-1-i)),pr={};
S.sessions.forEach(s=>s.items.forEach(i=>i.sets.forEach(x=>{if(!x.warm&&(!pr[i.ex]||x.w>pr[i.ex].w))pr[i.ex]={...x,d:s.d}})));
const w=Object.entries(S.weight).sort().slice(-30);
return sec('Body weight',inp('bw','Weight today (kg)')+btn('weigh','Save weight','','p'))+chart('Weight (kg)',w.length?w:[['',0]])+
chart('Workout volume, 14 days (kg)',days(14).map(d=>[d,S.sessions.filter(s=>s.d==d).reduce((a,s)=>a+vol(s),0)]))+
chart('Workouts per day, 30 days',days(30).map(d=>[d,S.sessions.filter(s=>s.d==d).length]))+
chart('Calories, 7 days',days(7).map(d=>[d,totals(d).cal]))+chart('Protein, 7 days (g)',days(7).map(d=>[d,totals(d).p]))+
sec('Strength by exercise',`<select id="pick"><option value="">Choose exercise</option>${Object.keys(pr).map(k=>`<option value="${esc(k)}">${name(k)}</option>`).join('')}</select><div id="str"></div>`)+
sec('Personal records',Object.entries(pr).map(([k,x])=>`<div class="row">${name(k)}<span>${x.w} kg × ${x.r}</span></div>`).join('')||'<p>Finish a workout to set records.</p>')+
sec('Training history',[...S.sessions].reverse().slice(0,30).map(s=>`<div class="row"><div>${esc(s.name)}<br><small>${s.d}, ${s.min} min, ${Math.round(vol(s))} kg. ${esc(s.notes||'')}</small></div></div>`).join('')||'<p>No workouts yet.</p>')},
profile(){const p=S.profile;return sec('About you',['name','age','height (cm)','experience','goal','training days','diet','schedule'].map(k=>inp('p_'+k.split(' ')[0],k[0].toUpperCase()+k.slice(1),p[k.split(' ')[0]],'text')).join(''))+
sec('Daily targets',Object.entries({cal:'Calories',protein:'Protein (g)',carbs:'Carbs (g)',fat:'Fat (g)',water:'Water (ml)'}).map(([k,l])=>`<small>${l}</small>`+inp('t_'+k,l,S.targets[k]||'')).join('')+btn('saveP','Save profile','','p'))+
sec('Your data',`<p>Stored only on this phone. Export a backup regularly.</p>${btn('exp','Export backup')}<p>Import a backup (replaces current data)</p><input id="file" type="file" accept=".json">${btn('wipe','Delete all data')}`)}};
function render(){$('#app').innerHTML=views[tab]();$('nav').innerHTML=Object.keys(views).map(v=>btn('go',v[0].toUpperCase()+v.slice(1),v,v==tab?'on':'')).join('')}
const item=id=>({ex:id,sets:[]});
const A={
go:v=>{tab=v;scrollTo(0,0)},
start:id=>{const r=S.routines.find(r=>r.id==id);S.active={name:r?.n||'Workout',start:Date.now(),i:0,items:(r?.ex||[]).map(item)}},
addSet:()=>{const r=num('r');if(!r)return alert('Enter reps.');const it=S.active.items[S.active.i];it.skipped=false;it.sets.push({w:num('w'),r,warm:$('#warm').checked});S.rest=num('rest');S.restEnd=Date.now()+S.rest*1000},
delSet:n=>S.active.items[S.active.i].sets.splice(n,1),
prev:()=>S.active.i=Math.max(0,S.active.i-1),
next:()=>S.active.i=Math.min(S.active.items.length-1,S.active.i+1),
skip:()=>{S.active.items[S.active.i].skipped=true;A.next()},
addEx:()=>{S.active.items.push(item(val('addex')));S.active.i=S.active.items.length-1},
finish:()=>{const a=S.active;if(!a.items.some(i=>i.sets.length))return alert('Save at least one set, or discard.');S.sessions.push({...a,d:day(new Date(a.start)),min:Math.round((Date.now()-a.start)/60000)});S.active=null;S.restEnd=0},
discard:()=>{if(confirm('Discard this workout?')){S.active=null;S.restEnd=0}},
stopRest:()=>S.restEnd=0,
newR:()=>{const ids=[...document.querySelectorAll('.ex input:checked')].map(x=>x.value);if(!val('rname')||!ids.length)return alert('Name the routine and tick exercises.');S.routines.push({id:uid(),n:val('rname'),ex:ids})},
delR:id=>{if(confirm('Delete routine?'))S.routines=S.routines.filter(r=>r.id!=id)},
newEx:()=>{if(val('exn'))S.ex.push({id:uid(),n:val('exn'),m:val('exm')})},
addMeal:()=>{const n=val('food'),g=num('g');let f=S.foods.find(x=>x.n.toLowerCase()==n.toLowerCase());const typed=['cal','p','c','f'].some(val);
if(!n||!g)return alert('Enter food name and grams.');if(!f&&!typed)return alert('New food: enter its values per 100 g.');
if(typed){const v={n,cal:num('cal'),p:num('p'),c:num('c'),f:num('f')};f?Object.assign(f,v):S.foods.push(f=v)}
S.meals.push({id:uid(),d:day(),meal:val('meal'),n:f.n,g,cal:f.cal*g/100,p:f.p*g/100,c:f.c*g/100,f:f.f*g/100})},
delMeal:id=>S.meals=S.meals.filter(m=>m.id!=id),
water:v=>S.water[day()]=Math.max(0,(S.water[day()]||0)+Number(v)),
saveRec:()=>{const five=id=>Math.min(5,num(id));S.rec[day()]={sleep:Math.min(24,num('sleep')),quality:five('quality'),energy:five('energy'),fatigue:five('fatigue'),sore:Object.fromEntries(Object.keys(lib).map(m=>[m,five('s'+m)])),notes:val('rnotes'),rest:$('#isrest').checked}},
weigh:()=>{if(num('bw'))S.weight[day()]=num('bw')},
saveP:()=>{document.querySelectorAll('[id^=p_]').forEach(e=>S.profile[e.id.slice(2)]=e.value.trim());for(const k in S.targets)S.targets[k]=num('t_'+k);alert('Profile saved.')},
exp:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=`apex-backup-${day()}.json`;a.click()},
wipe:()=>{if(confirm('Delete ALL data permanently?'))S=fresh()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;A[a](b.dataset.v);save();if(!['exp','saveP'].includes(a)&&!(a=='stopRest'))render();tick()});
document.addEventListener('input',e=>{const t=e.target;if(t.id=='q')document.querySelectorAll('.ex').forEach(r=>r.style.display=r.textContent.toLowerCase().includes(t.value.toLowerCase())?'':'none');
if(S.active&&(t.id=='notes'||t.id=='cool')){S.active[t.id]=t.value;save()}});
document.addEventListener('change',async e=>{const t=e.target;
if(t.id=='pick')$('#str').innerHTML=t.value?chart('Top weight per session (kg)',S.sessions.map(s=>[s.d,Math.max(0,...s.items.filter(i=>i.ex==t.value).flatMap(i=>i.sets.filter(x=>!x.warm).map(x=>x.w)))]).filter(x=>x[1]).slice(-20)):'';
if(t.id=='file'&&t.files[0])try{const d=JSON.parse(await t.files[0].text()),base=fresh();if(!Object.keys(base).every(k=>k=='active'||(typeof d[k]==typeof base[k]&&Array.isArray(d[k])==Array.isArray(base[k]))))throw 0;if(confirm('Replace all current data?')){S=d;save();render()}}catch{alert('That is not a valid APEX backup.')}});
function tick(){const left=Math.ceil((S.restEnd-Date.now())/1000);$('#timer').hidden=!(left>0);if(left>0)$('#timer span').textContent=`Rest ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`;
else if(S.restEnd){S.restEnd=0;save();navigator.vibrate?.([300,100,300]);if(window.Notification?.permission=='granted')navigator.serviceWorker?.ready.then(r=>r.showNotification('APEX: rest is over'))}}
document.addEventListener('click',e=>{if(e.target.dataset.a=='addSet'&&window.Notification?.permission=='default')Notification.requestPermission()});
(async()=>{try{db=await idb();await new Promise((ok,no)=>{const r=db.transaction('kv').objectStore('kv').get('state');r.onsuccess=()=>{if(r.result)S=r.result;ok()};r.onerror=no})}catch{$('#app').textContent='Storage unavailable. Open APEX in normal (not incognito) Chrome.';return}
$('#date').textContent=new Date().toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'});render();setInterval(tick,500);navigator.serviceWorker?.register('service-worker.js');navigator.storage?.persist?.()})();

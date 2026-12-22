/* ---- Daily summary: water, steps, workout, morning weight + the 2-week calorie check ---- */

const dy_svg=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const DY_IC={
  water:dy_svg('<path d="M12 3.5c3.6 4.3 6 7.3 6 10.5a6 6 0 01-12 0c0-3.2 2.4-6.2 6-10.5z"/><path d="M9.2 14.5a2.9 2.9 0 002.3 2.7"/>'),
  steps:dy_svg('<path d="M3.5 15.5V9.5c2 1.5 4 1.3 5-.8l2 .3c1.2 2.5 3.5 4 7 4.5 2 .3 3 1.3 3 3v1h-17z"/><path d="M3.5 17.5V20h17v-2.5M11.5 11l1.3-1.3M14 12.6l1.2-1.3"/>'),
  lift:dy_svg('<rect x="4" y="7" width="3.5" height="10" rx="1.5"/><rect x="16.5" y="7" width="3.5" height="10" rx="1.5"/><path d="M2 10v4M22 10v4M7.5 12h9"/>'),
  weight:dy_svg('<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M8 11a4.5 4.5 0 018 0zM12 11l1.5-2.2"/>'),
  x:dy_svg('<path d="M6 6l12 12M18 6L6 18"/>')
};

/* ---- helpers ---- */
const dy_shift=(k,n)=>{const d=parseKey(k);d.setDate(d.getDate()+n);return keyOf(d)};
const dy_last=(end,n)=>Array.from({length:n},(_,i)=>dy_shift(end,i-n+1));
const dy_md=k=>parseKey(k).toLocaleDateString(undefined,{month:'short',day:'numeric'});
const dy_water=k=>(day(k).water||[]).reduce((a,x)=>a+(+x.oz||0),0);
const dy_mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
/* average of the weigh-ins in the 7 days ending on k */
function dy_avg(k){const w=dy_last(k,7).map(x=>+day(x).weight).filter(x=>x>0);return w.length?{a:dy_mean(w),n:w.length}:null}
/* 7-day averages skip days with nothing logged, like the food averages do */
const dy_waterAvg=k=>dy_mean(dy_last(k,7).map(dy_water).filter(x=>x>0));
const dy_stepsAvg=k=>dy_mean(dy_last(k,7).map(x=>+day(x).steps).filter(x=>x>0));
/* change one day and save it */
function dy_edit(fn){const d=day(cur);fn(d);S.days[cur]=d;saveDay(cur);render()}

/* "16 oz", "16", "1 bottle", "half a bottle", "1 1/2 bottles", "500 ml", "2 cups" -> ounces */
function dy_parse(txt){
  const s=String(txt||'').toLowerCase().replace(/½/g,' 1/2').replace(/¼/g,' 1/4').replace(/¾/g,' 3/4').replace(/,/g,'.').trim();
  const m=s.match(/^(?:(\d+)\s+(\d+)\/(\d+)|(\d+)\/(\d+)|(\d*\.?\d+)|(half)(?:\s+an?)?|(an?|one)(?=\s))?\s*([a-z. ]*)$/);
  if(!m||!s)return null;
  const has=m.slice(1,9).some(Boolean);
  const n=m[1]?+m[1]+m[2]/m[3]:m[4]?m[4]/m[5]:m[6]?+m[6]:m[7]?.5:1;
  const u=m[9].replace(/\./g,'').trim(),b=T().bottle;
  const per=u===''&&has||/^(oz|ozs|ounces?|fl oz|fluid ounces?)$/.test(u)&&has?1:/^(bottles?|btl|containers?)$/.test(u)?b:/^(cups?|glass|glasses)$/.test(u)?8:/^(ml|milliliters?|millilitres?)$/.test(u)&&has?1/29.5735:/^(l|liters?|litres?)$/.test(u)&&has?33.814:0;
  const oz=r1(n*per);
  if(!(oz>0)||oz>400)return null;
  return {oz,label:per===b&&/^(b|c)/.test(u)&&!/^cup/.test(u)?`${r1(n*100)/100} bottle${n>1?'s':''}`:''};
}
function dy_addWater(w){
  dy_edit(d=>{d.water=(d.water||[]).concat({id:uid(),at:Date.now(),oz:w.oz,label:w.label||''})});
  const left=T().water-dy_water(cur);toast(`Added ${r1(w.oz)} oz. ${left>0?r1(left)+' oz to go':'Water goal reached'}`);
}

/* ---- the summary under the calorie ring ---- */
function dy_workout(k){
  const plan=work_planFor(k),done=day(k).workouts||[];
  const hit=plan&&done.find(w=>w.name===plan.name);
  if(hit||done.length)return {name:(hit||done[done.length-1]).name,sub:'Logged',on:true};
  if(active&&(active.date||cur)===k)return {name:active.name,sub:'In progress'};
  return plan?{name:plan.name,sub:'Not logged yet'}:{name:'Rest day',sub:'Nothing to log'};
}
function dy_render(){
  const t=T(),d=day(cur),oz=dy_water(cur),left=r1(t.water-oz),st=+d.steps||0,w=dy_workout(cur),av=dy_avg(cur);
  const stepSub=!st?`Goal ${dy_k(t.stepLo)}–${dy_k(t.stepHi)}`:st<t.stepLo?`${(t.stepLo-st).toLocaleString()} to go`:st<=t.stepHi?'In your range':'Above your range';
  const c=dy_check();
  $('#dy').innerHTML=`<section class="dy-water" aria-label="Water">
<button class="dy-wt" data-dy="water" aria-label="Water: ${r1(oz)} of ${t.water} ounces. Open water log"><span class="ib">${DY_IC.water}</span><span class="tx"><span class="v"><b>${r1(oz)}</b> / ${t.water} oz</span><small>${left>0?`${left} oz to go`:'Water goal reached'}</small></span></button>
<div class="dy-tr" role="progressbar" aria-label="Water" aria-valuemin="0" aria-valuemax="${t.water}" aria-valuenow="${r0(oz)}"><i style="width:${Math.min(100,oz/t.water*100)}%"></i></div>
<div class="dy-q"><button data-oz="bottle">+ 1 bottle</button><button data-oz="16">+ 16 oz</button><button data-dy="water">Other</button></div>
</section>
<div class="dy-tiles">
<button class="dy-tile steps${st>=t.stepLo?' on':''}" data-dy="steps"><span class="h">${DY_IC.steps}Steps</span><b>${st?st.toLocaleString():'Add'}</b><small>${stepSub}</small></button>
<button class="dy-tile lift${w.on?' on':''}" data-dy="work"><span class="h">${DY_IC.lift}Workout</span><b>${esc(w.name)}</b><small>${w.sub}</small></button>
<button class="dy-tile weight${d.weight?' on':''}" data-dy="weight"><span class="h">${DY_IC.weight}Weight</span><b>${d.weight?`${r1(d.weight)}<i> lb</i>`:'Add'}</b><small>${av?`7-day avg ${r1(av.a)}`:'Morning weigh-in'}</small></button>
</div>
${c&&c.ready?`<button class="dy-due" data-dy="check">Your 2-week calorie check is ready<span>See it</span></button>`:''}`;
}
const dy_k=n=>n%1000?n.toLocaleString():n/1000+'k';
$('#v-today').addEventListener('click',e=>{const b=e.target.closest('[data-dy],[data-oz]');if(!b)return;
  if(b.dataset.oz)return dy_addWater(b.dataset.oz==='bottle'?{oz:T().bottle,label:'1 bottle'}:{oz:+b.dataset.oz});
  ({water:dy_waterSheet,steps:dy_stepsSheet,weight:dy_weightSheet,work:()=>go('work'),check:()=>{go('prog');$('#pg-plan').scrollIntoView({block:'center'})}})[b.dataset.dy]()});

/* ---- water sheet ---- */
function dy_waterSheet(){
  const b=T().bottle,when=cur===keyOf(new Date())?'today':'on '+dy_md(cur);
  sheet('Water',`<div class="dy-sh"><div id="dw-top"></div>
<form id="dw-f" autocomplete="off"><label for="dw-i">How much did you drink?</label><div class="dy-in"><input id="dw-i" placeholder="16 oz or 1 bottle" enterkeyhint="done"><button class="pri" type="submit">Add</button></div><p class="note" id="dw-p" aria-live="polite">1 bottle = ${b} oz. A plain number counts as ounces.</p></form>
<div class="chips" id="dw-q">${['8 oz','12 oz','16 oz','1 bottle','2 bottles'].map(x=>`<button type="button" data-w="${x}">${x}</button>`).join('')}</div>
<h3>Logged ${when}</h3><ul class="dy-log" id="dw-l"></ul>
<h3>Last 7 days</h3><div id="dw-w"></div>
<button type="button" class="ghost" id="dw-g">Change goal or bottle size</button></div>`);
  const draw=()=>{
    const t=T(),oz=dy_water(cur),left=r1(t.water-oz),its=day(cur).water||[],ks=dy_last(cur,7),mx=Math.max(t.water,...ks.map(dy_water)),avg=dy_waterAvg(cur);
    $('#dw-top').innerHTML=`<p class="dy-big"><b>${r1(oz)}</b> of ${t.water} oz</p><p class="note">${left>0?`${left} oz to go`:'Goal reached. Nice work!'}</p>`;
    $('#dw-l').innerHTML=its.length?its.map(x=>`<li><span><b>${r1(x.oz)} oz</b>${x.label?` <small>${esc(x.label)}</small>`:''}</span><small>${esc(new Date(x.at).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}))}</small><button type="button" data-rm="${esc(x.id)}" aria-label="Remove ${r1(x.oz)} ounces">${DY_IC.x}</button></li>`).join(''):'<li class="note">Nothing yet.</li>';
    $('#dw-w').innerHTML=`<div class="dy-wk">${ks.map(k=>{const v=dy_water(k);return `<div class="${v>=t.water?'hit':''}"><small>${v?r0(v):'–'}</small><span><i style="height:${v?Math.max(4,v/mx*100):0}%"></i></span><small>${parseKey(k).toLocaleDateString(undefined,{weekday:'short'})}</small></div>`}).join('')}</div><p class="note">${avg?`Weekly average: <b>${r0(avg)} oz</b> a day, over the days you logged water.`:'Your weekly average shows up once you log some water.'}</p>`;
  };
  draw();
  const add=v=>{const w=dy_parse(v);if(!w){toast('Try "16 oz" or "1 bottle"');return}dy_addWater(w);$('#dw-i').value='';hint();draw()};
  const hint=()=>{const v=$('#dw-i').value.trim(),w=dy_parse(v);$('#dw-p').textContent=v?(w?`That's ${w.oz} oz`:'Try "16 oz" or "1 bottle"'):`1 bottle = ${b} oz. A plain number counts as ounces.`};
  $('#dw-i').addEventListener('input',hint);
  $('#dw-f').addEventListener('submit',e=>{e.preventDefault();add($('#dw-i').value)});
  $('#dw-q').addEventListener('click',e=>{const x=e.target.closest('[data-w]');if(x)add(x.dataset.w)});
  $('#dw-l').addEventListener('click',e=>{const x=e.target.closest('[data-rm]');if(!x)return;dy_edit(d=>{d.water=(d.water||[]).filter(z=>z.id!==x.dataset.rm)});draw()});
  $('#dw-g').addEventListener('click',()=>{close();go('set');$('#t-water').scrollIntoView({block:'center'});$('#t-water').focus({preventScroll:true})});
}

/* ---- steps + weight sheets ---- */
function dy_numSheet(o){
  sheet(o.title,`<form class="dy-sh" id="dn-f" autocomplete="off"><label for="dn-i">${o.label}</label><div class="dy-in"><input id="dn-i" type="number" min="0" step="${o.step}" inputmode="${o.step==='1'?'numeric':'decimal'}" value="${o.val||''}" placeholder="${o.ph}"><button class="pri" type="submit">Save</button></div><p class="note">${o.note}</p></form>`);
  setTimeout(()=>$('#dn-i')?.focus(),80);
  $('#dn-f').addEventListener('submit',e=>{e.preventDefault();const raw=$('#dn-i').value,v=+raw;
    if(raw===''&&!o.val||v<0){toast('Type a number first');return}
    dy_edit(d=>o.save(d,v));close();toast(v?o.done:'Cleared')});
}
const dy_for=()=>cur===keyOf(new Date())?'today':dy_md(cur);
function dy_stepsSheet(){const t=T(),a=dy_stepsAvg(cur);
  dy_numSheet({title:'Steps',label:`Total steps for ${dy_for()}`,step:'1',val:day(cur).steps,ph:'8000',done:'Steps saved',
    note:`Goal: ${t.stepLo.toLocaleString()} to ${t.stepHi.toLocaleString()} a day.${a?` Your 7-day average is ${r0(a).toLocaleString()}.`:''} Type the total from your phone or watch.`,save:(d,v)=>{d.steps=r0(v)}})}
function dy_weightSheet(){const a=dy_avg(cur);
  dy_numSheet({title:'Morning weight',label:`Weigh-in for ${dy_for()}, in lb`,step:'0.1',val:day(cur).weight,ph:'0.0',done:'Weight saved',
    note:a?`7-day average: ${r1(a.a)} lb from ${a.n} weigh-in${a.n>1?'s':''}.`:'Weigh in first thing, before you eat. Your plan goes by the weekly average, so one odd day is fine.',save:(d,v)=>{d.weight=r1(v)}})}

/* ---- 2-week calorie check ----
   Compares three weekly averages, so each of the last two weeks has its own rate of loss.
   The first check waits three weeks for that; after that it comes every two. */
function dy_check(){
  const p=S.profile;if(!p||!p.start||!(+p.goal<0))return null;
  const today=keyOf(new Date()),due=dy_shift(p.checked||p.start,p.checked?14:21);
  const w=[0,-7,-14].map(o=>dy_avg(dy_shift(today,o)));
  const rate=(a,b)=>a&&b&&a.n>=3&&b.n>=3?Math.round((b.a-a.a)*100)/100:null;
  const wk=rate(w[0],w[1]),prev=rate(w[1],w[2]);
  let act=null;
  if(today>=due&&wk!==null&&prev!==null)act=wk<.5&&prev<.5?'cut':wk>2&&prev>2?'add':'keep';
  return {due,wk,prev,act,ready:!!act,late:today>=due};
}
const DY_ADJ={carbs:{cal:-120,c:-30,f:0},fat:{cal:-125,c:0,f:-14},add:{cal:150,c:38,f:0}};
function dy_adjust(k){
  const p=S.profile,t=T(),a=DY_ADJ[k];
  if(a)p.t=Object.assign({},t,{cal:t.cal+a.cal,c:Math.max(0,t.c+a.c),f:Math.max(0,t.f+a.f)}); /* protein never moves */
  p.checked=keyOf(new Date());saveProfile();set_dirty=false;render();
  toast(a?`Now ${p.t.cal.toLocaleString()} kcal. Protein stays at ${p.t.p} g`:'Targets unchanged. Next check in 2 weeks');
}
const dy_loss=r=>r>=0?`lost ${r.toFixed(1)} lb`:`gained ${(-r).toFixed(1)} lb`;
function dy_renderPlan(){
  const el=$('#pg-plan'),c=dy_check(),p=S.profile,t=T();el.hidden=!c;if(!c)return;
  const now=dy_avg(keyOf(new Date())),lo=+p.gLo,hi=+p.gHi,mon=n=>{const d=parseKey(p.start);d.setMonth(d.getMonth()+n);return d.toLocaleDateString(undefined,{month:'short',year:'numeric'})};
  const goal=lo&&hi?`<p class="note"><b>Goal ${lo}–${hi} lb</b> between ${mon(4)} and ${mon(6)}.${now&&now.a>hi?` ${r1(now.a-hi)} to ${r1(now.a-lo)} lb to go.`:now?' You are in your goal range.':''}</p>`:'';
  const two=c.act?`You ${dy_loss(c.prev)} the week before last and ${dy_loss(c.wk)} last week. `:'';
  let msg,btn='';
  if(c.act==='cut'){msg=`<b>Time to trim.</b> ${two}That is under 0.5 lb a week twice in a row, so take a little off carbs or fat.`;
    btn=`<button class="pri" data-adj="carbs">−30 g carbs (−120 kcal)</button><button class="pri" data-adj="fat">−14 g fat (−125 kcal)</button><button class="ghost" data-adj="keep">Leave it for now</button>`}
  else if(c.act==='add'){msg=`<b>Losing too fast.</b> ${two}That is over 2 lb a week twice in a row, so add 150 calories.`;
    btn=`<button class="pri" data-adj="add">+38 g carbs (+150 kcal)</button><button class="ghost" data-adj="keep">Leave it for now</button>`}
  else if(c.act){const a=(c.wk+c.prev)/2;msg=`<b>${a>=1&&a<=1.5?'Right on pace.':'No change needed.'}</b> ${two}Keep eating ${t.cal.toLocaleString()} kcal.`;btn='<button class="pri" data-adj="keep">Got it</button>'}
  else if(c.late)msg='<b>Your calorie check needs more weigh-ins.</b> It compares three weeks, with at least 3 morning weigh-ins in each.';
  else msg=`<b>Next calorie check: ${dy_md(c.due)}.</b> Weigh in at least 3 mornings a week so it has enough to go on.`;
  el.innerHTML=`<div class="pg-h"><h2>Cutting plan</h2><span class="pg-chip">1–1.5 lb/wk</span></div>${goal}<p class="pg-tip${c.act==='keep'?' pg-ok':c.act?' pg-hi':''}">${msg}</p>${btn?`<div class="dy-adj">${btn}</div>`:''}<p class="note">${t.cal.toLocaleString()} kcal · ${t.p} g protein (never goes down) · ${t.c} g carbs · ${t.f} g fat</p>`;
}
$('#v-prog').addEventListener('click',e=>{const b=e.target.closest('[data-adj]');if(b)dy_adjust(b.dataset.adj)});

/* ---- midnight: a screen left open moves on to the new day, so water, steps and food start fresh ---- */
let dy_today=keyOf(new Date());
function dy_roll(){const now=keyOf(new Date());if(now===dy_today||$('#sheet').classList.contains('on'))return;
  if(cur===dy_today)cur=now;dy_today=now;render()}
setInterval(dy_roll,15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)dy_roll()});

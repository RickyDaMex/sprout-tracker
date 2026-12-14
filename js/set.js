/* ==== Targets view, first-run onboarding, capabilities wiring (set module) ==== */

/* ---- little doodles (inline SVG, stroke = currentColor) ---- */
const set_SVG={
  sprout:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M24 42V24"/><path d="M24 26c0-7-5-11-13-11 0 7 5 11 13 11z" fill="currentColor" fill-opacity=".18"/><path d="M24 22c0-7 5-12 13-12 0 8-5 12-13 12z" fill="currentColor" fill-opacity=".18"/><path d="M14 42h20"/></svg>',
  bulk:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 30h20l-3 12H17z" fill="currentColor" fill-opacity=".15"/><path d="M24 30V16"/><path d="M24 20c-1-5-5-8-10-8 0 5 4 8 10 8z" fill="currentColor" fill-opacity=".2"/><path d="M24 17c1-5 5-9 11-9 0 6-5 9-11 9z" fill="currentColor" fill-opacity=".2"/></svg>',
  recomp:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M24 10v30M14 40h20"/><path d="M10 16h28"/><path d="M10 16l-5 11h10zM38 16l-5 11h10z" fill="currentColor" fill-opacity=".15"/><circle cx="24" cy="9" r="2.5" fill="currentColor"/></svg>',
  cut:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 38C12 22 22 11 38 10c0 16-10 27-26 28z" fill="currentColor" fill-opacity=".15"/><path d="M12 38l16-17"/><path d="M20 30h-6M25 25v-6"/></svg>',
  person:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4-7 8-7s7 2.5 8 7"/></svg>',
  target:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>',
  leaf:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19C5 10 10 5 20 4c0 10-5 15-15 15z"/><path d="M5 19l8-8"/></svg>',
  bowl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11h18a9 9 0 01-18 0z"/><path d="M9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4"/></svg>',
  copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/></svg>'
};
const set_GOALS=[
  {v:'250',name:'Lean bulk',sub:'Build muscle, gain slowly',tag:'+250 kcal',svg:set_SVG.bulk},
  {v:'0',name:'Recomp',sub:'Build muscle, hold weight',tag:'Maintenance',svg:set_SVG.recomp},
  {v:'-400',name:'Cut',sub:'Lose fat, keep muscle',tag:'−400 kcal',svg:set_SVG.cut}
];
const set_ACTS=[['1.2','Mostly sitting'],['1.375','Lifting 2–3 days a week'],['1.55','Lifting 4–5 days a week'],['1.725','Lifting 6+ days or active job']];

/* ---- shared form pieces (px = id prefix, 's' in the view, 'ob' in onboarding) ---- */
function set_statsHTML(px){
  return `<div class="set-f">
<span class="set-lab" id="${px}-sexl">Sex</span>
<div class="set-seg" role="radiogroup" aria-labelledby="${px}-sexl" id="${px}-sex">
<button type="button" role="radio" aria-checked="true" data-val="m">Male</button><button type="button" role="radio" aria-checked="false" data-val="f">Female</button></div></div>
<div class="set-g2">
<div class="set-f"><label for="${px}-age">Age</label><div class="set-unit"><input id="${px}-age" type="number" inputmode="numeric" min="13" max="99" placeholder="28"><span>yrs</span></div></div>
<div class="set-f"><label for="${px}-wt">Weight</label><div class="set-unit"><input id="${px}-wt" type="number" inputmode="decimal" min="60" max="600" placeholder="170"><span>lb</span></div></div>
</div>
<div class="set-f"><span class="set-lab" id="${px}-htl">Height</span>
<div class="set-g2" role="group" aria-labelledby="${px}-htl">
<div class="set-unit"><input id="${px}-ft" type="number" inputmode="numeric" min="3" max="8" placeholder="5" aria-label="Height, feet"><span>ft</span></div>
<div class="set-unit"><input id="${px}-in" type="number" inputmode="numeric" min="0" max="11" placeholder="10" aria-label="Height, inches"><span>in</span></div>
</div></div>
<div class="set-f"><label for="${px}-act">How active are you?</label><select id="${px}-act">${set_ACTS.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></div>`;
}
function set_goalHTML(px){
  return `<div class="set-goals" role="radiogroup" aria-label="Goal" id="${px}-goal">${set_GOALS.map(g=>`<button type="button" role="radio" aria-checked="false" data-val="${g.v}" class="set-goal">
<span class="set-gico">${g.svg}</span><span class="set-gtx"><b>${g.name}</b><small>${g.sub}</small></span><span class="set-gtag">${g.tag}</span></button>`).join('')}</div>`;
}
const set_el=id=>document.getElementById(id);
function set_radio(id){return set_el(id)?.querySelector('[aria-checked=true]')?.dataset.val??null}
function set_pick(id,val){const g=set_el(id);if(!g)return;g.querySelectorAll('[role=radio]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.val===String(val))))}
/* clicks + arrow keys on a radiogroup; cb runs after a change */
function set_bindRadio(id,cb){const g=set_el(id);if(!g)return;
  g.addEventListener('click',e=>{const b=e.target.closest('[role=radio]');if(!b)return;set_pick(id,b.dataset.val);cb&&cb()});
  g.addEventListener('keydown',e=>{if(!['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key))return;e.preventDefault();
    const bs=[...g.querySelectorAll('[role=radio]')];let i=bs.findIndex(b=>b.getAttribute('aria-checked')==='true');
    i=(i+(/Right|Down/.test(e.key)?1:bs.length-1))%bs.length;set_pick(id,bs[i].dataset.val);bs[i].focus();cb&&cb()});
}
function set_read(px){
  const v=id=>set_el(px+'-'+id)?.value??'';
  return {sex:set_radio(px+'-sex')||'m',age:+v('age')||null,ft:+v('ft')||null,inch:v('in')===''?null:+v('in'),wt:+v('wt')||null,act:v('act')||'1.55',goal:set_radio(px+'-goal')||'250'};
}
function set_fill(px,p){
  p=p||{};set_pick(px+'-sex',p.sex||'m');set_pick(px+'-goal',p.goal??'250');
  const put_=(id,x)=>{const e=set_el(px+'-'+id);if(e)e.value=x??''};
  put_('age',p.age);put_('ft',p.ft);put_('in',p.inch);put_('wt',p.wt);
  const a=set_el(px+'-act');if(a)a.value=set_ACTS.some(x=>x[0]===String(p.act))?String(p.act):'1.55';
}

/* ---- the maths: Mifflin-St Jeor; protein 1 g/lb (1.1 on a cut), fat 0.3 g/lb, carbs the rest ---- */
function set_calc(s){
  const ht=((+s.ft||0)*12+(+s.inch||0))*2.54,lb=+s.wt,age=+s.age,act=+s.act||1.55,goal=+s.goal||0;
  if(!age||!lb||ht<90)return null;
  const kg=lb/2.2046,bmr=10*kg+6.25*ht-5*age+(s.sex==='f'?-161:5),maint=bmr*act;
  const cal=Math.round((maint+goal)/10)*10,p=Math.round(lb*(goal<0?1.1:1)),f=Math.round(lb*.3),c=Math.max(50,Math.round((cal-p*4-f*9)/4));
  return {cal,p,c,f,maint:Math.round(maint/10)*10,goal,lb};
}
function set_splitHTML(t){
  const k={p:t.p*4,c:t.c*4,f:t.f*9},sum=k.p+k.c+k.f||1,pc=x=>Math.round(k[x]/sum*100);
  return `<div class="set-split" role="img" aria-label="Calories split: protein ${pc('p')}%, carbs ${pc('c')}%, fat ${pc('f')}%">
<i class="set-sp" style="width:${k.p/sum*100}%"></i><i class="set-sc" style="width:${k.c/sum*100}%"></i><i class="set-sf" style="width:${k.f/sum*100}%"></i></div>
<div class="set-legend"><span><i class="set-sp"></i>Protein ${pc('p')}%</span><span><i class="set-sc"></i>Carbs ${pc('c')}%</span><span><i class="set-sf"></i>Fat ${pc('f')}%</span></div>`;
}
const set_WHY=`<p>Muscle is built from protein. When you lift, your body repairs and adds to the muscle you worked, and it needs a steady supply of protein to do that. Around 1 g per lb of body weight a day is a simple target that covers it with room to spare.</p>
<p>On a cut it goes up a little (1.1 g per lb), because eating less makes your body more willing to use muscle for fuel, and extra protein helps you hold on to it. Protein also keeps you full, which makes staying lean easier.</p>`;

/* ---- markup for this view (owned by this module) ---- */
document.querySelector('#v-set').innerHTML=`<div class="wrap set-v">
<div class="set-hd"><span class="set-hdico">${set_SVG.sprout}</span><div><h2>Your targets</h2><p>Tell us a little about you and we'll grow a plan to match.</p></div></div>

<section class="set-card" aria-labelledby="set-h1">
<h3 class="set-ch" id="set-h1"><span>${set_SVG.person}</span>About you</h3>
${set_statsHTML('s')}
</section>

<section class="set-card" aria-labelledby="set-h2">
<h3 class="set-ch" id="set-h2"><span>${set_SVG.leaf}</span>Your goal</h3>
${set_goalHTML('s')}
</section>

<section class="set-card" aria-labelledby="set-h3">
<h3 class="set-ch" id="set-h3"><span>${set_SVG.target}</span>Your daily targets</h3>
<div class="set-cal"><label for="t-cal">Calories a day</label><div class="set-calin"><input id="t-cal" type="number" inputmode="numeric" min="0"><span>kcal</span></div></div>
<div id="set-split"></div>
<div class="set-macros">
<div class="set-m set-mp"><label for="t-p"><i></i>Protein</label><div class="set-unit"><input id="t-p" type="number" inputmode="numeric" min="0"><span>g</span></div><small id="set-kp"></small></div>
<div class="set-m set-mc"><label for="t-c"><i></i>Carbs</label><div class="set-unit"><input id="t-c" type="number" inputmode="numeric" min="0"><span>g</span></div><small id="set-kc"></small></div>
<div class="set-m set-mf"><label for="t-f"><i></i>Fat</label><div class="set-unit"><input id="t-f" type="number" inputmode="numeric" min="0"><span>g</span></div><small id="set-kf"></small></div>
</div>
<p class="set-note" id="tnote" aria-live="polite"></p>
<div class="set-btns"><button type="button" class="ghost hid" id="set-reset">Use suggested</button><button type="button" class="pri" id="tsave">Save targets</button></div>
</section>

<section class="set-card set-why" aria-labelledby="set-h4">
<h3 class="set-ch" id="set-h4"><span>${set_SVG.bowl}</span>Why so much protein?</h3>
${set_WHY}
</section>

<section class="set-card" aria-labelledby="set-h5">
<h3 class="set-ch" id="set-h5"><span>${set_SVG.copy}</span>Your data</h3>
<p class="set-note" id="datanote"></p>
<div class="grid2"><button type="button" class="pri" id="live-bk">Download backup</button><button type="button" class="ghost" id="live-rs">Restore a backup</button></div>
<button type="button" class="ghost" id="copyall">Copy all my data</button>
<input type="file" id="live-rsf" accept=".json,application/json,text/plain" class="hid">
</section>
</div>`;

/* ---- targets ---- */

let set_custom=false; /* true once the person types their own numbers */
let set_dirty=false;  /* unsaved edits on the form: don't overwrite them on re-render */
let set_sugg=null;

function set_tv(){return {cal:+set_el('t-cal').value||0,p:+set_el('t-p').value||0,c:+set_el('t-c').value||0,f:+set_el('t-f').value||0}}
function set_tput(t){set_el('t-cal').value=t.cal;set_el('t-p').value=t.p;set_el('t-c').value=t.c;set_el('t-f').value=t.f}
function set_paint(){
  const t=set_tv();set_el('set-split').innerHTML=set_splitHTML(t);
  set_el('set-kp').textContent=r0(t.p*4)+' kcal';set_el('set-kc').textContent=r0(t.c*4)+' kcal';set_el('set-kf').textContent=r0(t.f*9)+' kcal';
  const s=set_sugg,n=set_el('tnote');
  if(!s)n.textContent=S.profile?.t?'These are your saved targets. Add your stats above and we can suggest new ones.':'Starter numbers for now. Add your age, height and weight above and we\'ll work out yours.';
  else{const g=s.goal>0?` plus ${s.goal} for slow, lean gains`:s.goal<0?` minus ${-s.goal} to lose fat gently`:', so your weight holds steady';
    n.textContent=`Your maintenance is about ${s.maint} kcal${g}. Protein is ${s.goal<0?'1.1':'1'} g per lb of body weight.`+(set_custom?' You\'ve typed your own numbers.':'');}
  set_el('set-reset').classList.toggle('hid',!(set_custom&&s));
  set_el('tsave').textContent=set_dirty||!S.profile?'Save targets':'Saved';
}
function set_live(){
  set_sugg=set_calc(set_read('s'));
  if(set_sugg&&!set_custom)set_tput(set_sugg);
  set_paint();
}
function renderSet(){
  const dn=set_el('datanote');
  if(dn)dn.textContent=mode==='db'?'Your log is saved privately to your Claude account and syncs between your phone and computer.':'Your log is saved on this phone, and works offline. Download a backup now and then, and use Restore to move it to a new phone.';
  if(set_dirty){set_paint();return}
  const p=S.profile||{},t=T();
  set_fill('s',p);set_tput(t);
  set_sugg=set_calc(set_read('s'));
  set_custom=!!(set_sugg&&S.profile?.t&&['cal','p','c','f'].some(k=>+t[k]!==+set_sugg[k]));
  set_paint();
}
function set_touch(){set_dirty=true}
['s-age','s-wt','s-ft','s-in','s-act'].forEach(id=>set_el(id).addEventListener('input',()=>{set_touch();set_live()}));
set_el('s-act').addEventListener('change',()=>{set_touch();set_live()});
set_bindRadio('s-sex',()=>{set_touch();set_live()});
set_bindRadio('s-goal',()=>{set_touch();set_live()});
['t-p','t-c','t-f'].forEach(id=>set_el(id).addEventListener('input',()=>{set_touch();set_custom=true;const t=set_tv();set_el('t-cal').value=r0(t.p*4+t.c*4+t.f*9);set_paint()}));
set_el('t-cal').addEventListener('input',()=>{set_touch();set_custom=true;const t=set_tv();if(t.cal>0)set_el('t-c').value=Math.max(0,r0((t.cal-t.p*4-t.f*9)/4));set_paint()});
set_el('set-reset').addEventListener('click',()=>{set_custom=false;set_touch();set_live()});
set_el('tsave').addEventListener('click',()=>{
  const s=set_read('s'),t=set_tv();
  S.profile={sex:s.sex,age:s.age,ft:s.ft,inch:s.inch,wt:s.wt,act:s.act,goal:s.goal,
    t:{cal:t.cal||DEFAULT_T.cal,p:t.p||DEFAULT_T.p,c:t.c||DEFAULT_T.c,f:t.f||DEFAULT_T.f}};
  set_dirty=false;saveProfile();toast('Targets saved');go('today');
});
set_el('copyall').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(JSON.stringify(S,null,1));toast('Copied all your data')}catch(e){toast('Copy was blocked here')}});

/* ---- first-run onboarding ---- */

const set_OBK='mlt-v1-onb';
let set_obOn=false,set_obData=null,set_obTried=false;
function set_obSeen(){try{return !!localStorage.getItem(set_OBK)}catch(e){return false}}
function set_obMark(v){try{localStorage.setItem(set_OBK,v)}catch(e){}}
/* called once we know whether a saved profile exists (db answered, or there is no db) */
function set_maybeOnboard(){
  if(set_obTried||S.profile||set_obSeen())return;
  /* headless test runs (screenshot helper) skip it unless the URL has #onb */
  if(navigator.webdriver&&!/onb/.test(location.hash))return;
  set_obTried=true;
  setTimeout(()=>{if(S.profile||set_obSeen()||set_el('sheet')?.classList.contains('on')){set_obTried=false;return}
    set_obData={sex:'m',age:null,ft:null,inch:null,wt:null,act:'1.55',goal:'250'};set_obOn=true;set_obStep(1)},500);
}
function set_dots(n){return `<div class="set-dots" aria-label="Step ${n} of 3">${[1,2,3].map(i=>`<i${i===n?' class="on"':i<n?' class="done"':''}></i>`).join('')}</div>`}
function set_obStep(n){
  const d=set_obData,skip='<button type="button" class="set-skip" id="ob-skip">Skip for now</button>';
  if(n===1){
    sheet('Welcome to Sprout',`<div class="set-ob">${set_dots(1)}
<div class="set-obhero">${set_SVG.sprout}</div>
<p class="set-oblead">A little garden journal for your gains. Two quick steps and we'll work out your daily calories and protein.</p>
<p class="set-obq">What are you growing toward?</p>
${set_goalHTML('ob')}
<div class="set-obnav">${skip}<button type="button" class="pri" id="ob-next">Next</button></div></div>`);
    set_pick('ob-goal',d.goal);set_bindRadio('ob-goal',()=>{d.goal=set_radio('ob-goal')});
    set_el('ob-next').addEventListener('click',()=>{d.goal=set_radio('ob-goal')||'250';set_obStep(2)});
  }else if(n===2){
    sheet('A bit about you',`<div class="set-ob">${set_dots(2)}
<p class="set-oblead">This is only used to estimate how much energy your body burns.</p>
${set_statsHTML('ob')}
<p class="set-err" id="ob-err" aria-live="polite"></p>
<div class="set-obnav"><button type="button" class="ghost" id="ob-back">Back</button><button type="button" class="pri" id="ob-next">Next</button></div>
${skip}</div>`);
    set_fill('ob',d);
    set_bindRadio('ob-sex');
    set_el('sh-b').querySelectorAll('input').forEach(i=>i.addEventListener('input',()=>{const e=set_el('ob-err');if(e)e.textContent=''}));
    const keep=()=>{const g=d.goal;Object.assign(d,set_read('ob'),{goal:g})};
    set_el('ob-back').addEventListener('click',()=>{keep();set_obStep(1)});
    set_el('ob-next').addEventListener('click',()=>{keep();
      if(!set_calc(d)){set_el('ob-err').textContent='Pop in your age, height and weight so we can do the maths.';
        const miss=['age','ft','wt'].find(k=>!set_el('ob-'+k).value);if(miss)set_el('ob-'+miss).focus();return}
      set_obStep(3)});
  }else{
    const r=set_calc(d),gl=set_GOALS.find(g=>g.v===String(d.goal))||set_GOALS[0];
    sheet('Your daily targets',`<div class="set-ob">${set_dots(3)}
<p class="set-oblead">For a <b>${esc(gl.name.toLowerCase())}</b>, here's your starting point. You can tweak any number later in Targets.</p>
<div class="set-obcal"><b>${r.cal.toLocaleString()}</b><span>kcal a day</span></div>
<div class="set-obm"><div class="set-mp"><i></i><b>${r.p} g</b><small>Protein</small></div><div class="set-mc"><i></i><b>${r.c} g</b><small>Carbs</small></div><div class="set-mf"><i></i><b>${r.f} g</b><small>Fat</small></div></div>
${set_splitHTML(r)}
<p class="set-obwhy"><span>${set_SVG.leaf}</span>Protein is set high on purpose: it's what your muscles are rebuilt from after lifting.</p>
<div class="set-obnav"><button type="button" class="ghost" id="ob-back">Back</button><button type="button" class="pri" id="ob-done">Start tracking</button></div></div>`);
    set_el('ob-back').addEventListener('click',()=>set_obStep(2));
    set_el('ob-done').addEventListener('click',()=>{
      S.profile={sex:d.sex,age:d.age,ft:d.ft,inch:d.inch,wt:d.wt,act:d.act,goal:String(d.goal),t:{cal:r.cal,p:r.p,c:r.c,f:r.f}};
      saveProfile();set_obMark('done');set_obOn=false;set_dirty=false;close();toast('All set. Happy growing!');render();
    });
  }
  set_el('ob-skip')?.addEventListener('click',()=>{set_obMark('skip');set_obOn=false;close();toast('No problem. Set your targets any time.')});
}
/* closing the sheet any other way (X, tap outside, Escape) also counts as "skip for now" */
new MutationObserver(()=>{if(set_obOn&&!set_el('sheet').classList.contains('on')){set_obOn=false;if(!S.profile)set_obMark('skip')}})
  .observe(set_el('sheet'),{attributes:true,attributeFilter:['class']});

/* ---- capabilities ---- */

function applyCaps(){
  set_el('a-label')?.classList.toggle('hid',!(sample&&canImg));set_el('a-desc')?.classList.remove('hid');
  const acts=document.querySelector('.actions');
  if(acts)acts.style.gridTemplateColumns=`repeat(${acts.querySelectorAll('button:not(.hid)').length||1},minmax(0,1fr))`;
  render();
}
render();
(async()=>{
  if(!window.claude?.use){applyCaps();set_maybeOnboard();return}
  claude.use('sample').then(async s=>{sample=s;try{canImg=!!(s&&(await s.limits()).images)}catch(e){canImg=false}applyCaps()}).catch(()=>{sample=null;applyCaps()});
  try{
    const [d,u]=await Promise.all([claude.use('db'),claude.use('user')]);
    const id=u?await u.id():null;
    if(!d||!id){mode='local';render();set_maybeOnboard();return}
    db=d;me=id;
    const pref=db.doc(base()+'/profile');
    let gotAll=false;const timer=setTimeout(()=>{if(!gotAll)toast('Still connecting to your saved log…')},10000);
    pref.onSnapshot(s=>{if(s.exists)S.profile=Object.assign({},s.data());else if(!s.metadata.fromCache&&S.profile&&!q[base()+'/profile'])put(base()+'/profile',S.profile);mirror();render();
      if(!s.metadata.fromCache&&!S.profile)set_maybeOnboard()},e=>{set_maybeOnboard()});
    pref.collection('days').orderBy('date','desc').limit(400).onSnapshot(s=>{
      const next={};s.docs.forEach(x=>{next[x.id]=JSON.parse(JSON.stringify(x.data()))});
      const local=k=>!next[k]&&(S.days[k]?.food?.length||S.days[k]?.workouts?.length||S.days[k]?.weight);
      if(!s.metadata.fromCache){gotAll=true;clearTimeout(timer);mode='db';
        /* move up any days only saved on this device before sync was on */
        Object.keys(S.days).forEach(k=>{if(local(k)){next[k]=S.days[k];put(base()+'/profile/days/'+k,S.days[k])}})}
      else Object.keys(S.days).forEach(k=>{if(local(k))next[k]=S.days[k]}); /* a cache-only snapshot must not drop local days before the server answers */
      S.days=next;mirror();render()},e=>{mode='local';render()});
    pref.collection('foods').onSnapshot(s=>{const next={};s.docs.forEach(x=>{next[x.id]=JSON.parse(JSON.stringify(x.data()))});
      Object.keys(S.foods).forEach(k=>{if(!next[k]){next[k]=S.foods[k];if(!s.metadata.fromCache)put(base()+'/profile/foods/'+k,S.foods[k])}});
      S.foods=next;mirror()},e=>{});
  }catch(e){mode='local';render();set_maybeOnboard()}
})();

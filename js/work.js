/* ---- Workouts (agent 4) ---- */

/* small inline icons, stroke = currentColor */
const work_ic=(d,cls='')=>`<svg class="w-ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const WORK_IC={
  Push:'<path d="M4 5h16M7 3v4M17 3v4"/><path d="M12 21V10M8 14l4-4 4 4"/>',
  Pull:'<path d="M4 4h16M7 2v4M17 2v4"/><path d="M12 9v11M8 16l4 4 4-4"/>',
  Legs:'<path d="M4 17h16v2.5H4z"/><path d="M4 17c0-3.5.8-9 3-9l2 2.2 3-1.2c1 3 4 4.6 8 5.5V17"/><path d="M12 13l1-1M14.5 14l1-1"/>',
  Upper:'<path d="M8.5 4 4 7l2 4 2-1v10h8V10l2 1 2-4-4.5-3c-.8 1.4-2 2-3.5 2S9.3 5.4 8.5 4z"/>',
  Lower:'<path d="M6 4h12l1.2 15.5h-5.4L12 11l-1.8 8.5H4.8z"/><path d="M6 7h12"/>',
  Blank:'<path d="M12 6v12M6 12h12"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  clock:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M10 2h4"/>',
  trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  minus:'<path d="M5 12h14"/>',
  leaf:'<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19 13 11"/>'
};
const WORK_COL={Push:'var(--pro,#ff8a6b)',Pull:'var(--leaf,#5e9c6c)',Legs:'var(--carb,#f2b441)',Upper:'var(--fat,#a68ad6)',Lower:'#5fb3a3',Blank:'var(--mute,#77837a)'};
/* cute header doodle: dumbbell with a sprout */
const WORK_DOODLE=`<svg class="w-doodle" viewBox="0 0 96 64" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
<path d="M48 30c0-9 3-15 10-18" stroke="var(--leaf,#5e9c6c)" stroke-width="3"/>
<path d="M58 12c6-3 13-2 16 1-4 5-11 6-16-1z" fill="var(--leaf-soft,#e3efe2)" stroke="var(--leaf,#5e9c6c)" stroke-width="2.5"/>
<path d="M48 24c-3-6-9-9-15-7 2 6 9 9 15 7z" fill="var(--leaf-soft,#e3efe2)" stroke="var(--leaf,#5e9c6c)" stroke-width="2.5"/>
<rect x="14" y="36" width="10" height="22" rx="4" fill="var(--card2,#efeadf)" stroke="currentColor" stroke-width="3"/>
<rect x="72" y="36" width="10" height="22" rx="4" fill="var(--card2,#efeadf)" stroke="currentColor" stroke-width="3"/>
<rect x="6" y="41" width="8" height="12" rx="3" stroke="currentColor" stroke-width="3"/>
<rect x="82" y="41" width="8" height="12" rx="3" stroke="currentColor" stroke-width="3"/>
<path d="M24 47h48" stroke="currentColor" stroke-width="3.5"/></svg>`;

/* ---- markup for this view (owned by this module) ---- */
document.querySelector('#v-work').innerHTML=`<div class="wrap wk">
<div id="wactive"></div>
<div id="wstart">
<div class="w-hero">${WORK_DOODLE}<div><h2>Time to lift</h2><p class="note">Pick a split. Weights come pre-filled from last time so you know what to beat.</p></div></div>
<div class="w-tpls" id="tpls"></div>
</div>
<div class="w-sec"><h2>Logged <span id="w-dl"></span></h2></div>
<div id="wdone"></div>
<div id="w-rest" class="w-rest hid" role="status" aria-live="polite"></div>
</div>`;

/* ---- state ---- */
let active=null;try{active=JSON.parse(localStorage.getItem(LS+'-active')||'null')}catch(e){}
if(active&&!active.started)active.started=Date.now();
const saveActive=()=>{try{localStorage.setItem(LS+'-active',JSON.stringify(active))}catch(e){}};
const work_REST=[60,90,120,180,0];

/* ---- history helpers ---- */
const work_num=v=>{const n=+v;return Number.isFinite(n)?n:0};
const work_fmtW=w=>{const n=work_num(w);return String(Math.round(n*10)/10)};
const work_date=k=>parseKey(k).toLocaleDateString(undefined,{month:'short',day:'numeric'});
function lastFor(name){
  const nm=String(name||'').trim().toLowerCase();if(!nm)return null;
  const ks=Object.keys(S.days).sort().reverse();
  for(const k of ks){const ws=(S.days[k].workouts||[]).slice().reverse();for(const w of ws){if(active&&w.id===active.id)continue;const ex=(w.ex||[]).find(e=>String(e.name||'').trim().toLowerCase()===nm);if(ex&&ex.sets.some(s=>+s.r>0))return {k,sets:ex.sets.filter(s=>+s.r>0)}}}
  return null;
}
/* best set = heaviest, then most reps */
const work_best=sets=>sets.reduce((a,s)=>!a||work_num(s.w)>work_num(a.w)||(work_num(s.w)===work_num(a.w)&&work_num(s.r)>work_num(a.r))?s:a,null);
const work_beats=(s,b)=>!!b&&work_num(s.r)>0&&(work_num(s.w)>work_num(b.w)||(work_num(s.w)===work_num(b.w)&&work_num(s.r)>work_num(b.r)));
function lastTxt(name){const l=lastFor(name);if(!l)return 'First time logging this';const b=work_best(l.sets);return `Last (${work_date(l.k)}): ${l.sets.map(s=>`${s.r}×${s.w||0}`).join(', ')} · beat ${b.w||0} lb × ${(+b.r||0)+1}`}
/* all-time record for an exercise, excluding one workout id */
function work_record(name,skip){
  const nm=String(name||'').trim().toLowerCase();let rec=null;
  for(const k in S.days)for(const w of (S.days[k].workouts||[])){if(w.id===skip)continue;for(const e of (w.ex||[])){if(String(e.name||'').trim().toLowerCase()!==nm)continue;
    for(const s of e.sets){if(!(+s.r>0))continue;const W=work_num(s.w),R=work_num(s.r);if(!rec||W>rec.w)rec={w:W,r:R};else if(W===rec.w&&R>rec.r)rec.r=R}}}
  return rec;
}
const work_vol=ex=>(ex||[]).reduce((a,e)=>a+(e.sets||[]).reduce((b,s)=>b+(+s.r>0?work_num(s.r)*work_num(s.w):0),0),0);
const work_nsets=ex=>(ex||[]).reduce((a,e)=>a+(e.sets||[]).filter(s=>+s.r>0).length,0);
const work_clock=sec=>{sec=Math.max(0,Math.floor(sec));const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s).padStart(2,'0')};
function work_lastDone(name){const ks=Object.keys(S.days).sort().reverse();for(const k of ks)if((S.days[k].workouts||[]).some(w=>w.name===name))return k;return null}
function work_ago(k){const d=Math.round((parseKey(keyOf(new Date()))-parseKey(k))/864e5);return d<=0?'today':d===1?'yesterday':d<7?d+' days ago':work_date(k)}
function work_newEx(n){const l=lastFor(n);return {name:n,sets:(l?l.sets:[{},{},{}]).map(s=>({r:'',w:s.w||''}))}}

/* ---- render ---- */
function renderWork(){
  const names=TPL.map(t=>t.name).concat('Blank');
  $('#tpls').innerHTML=names.map((n,i)=>{const t=TPL[i];const ld=t&&work_lastDone(t.name);
    return `<button class="w-tpl${t?'':' blank'}" data-tpl="${t?i:-1}" style="--c:${WORK_COL[n]}"><span class="w-tic">${work_ic(WORK_IC[n])}</span><span class="w-tn">${t?esc(t.name):'Blank'}</span><span class="w-ts">${t?`${t.ex.length} exercises<br><i>${ld?(work_ago(ld)==='today'?'done today':'last '+work_ago(ld)):'not tried yet'}</i>`:'Build your own'}</span></button>`}).join('');
  $('#wstart').classList.toggle('hid',!!active);
  const wa=$('#wactive');
  if(!active){wa.innerHTML='';wa.dataset.id='';}else if(!wa.querySelector('#wf')||wa.dataset.id!==active.id)drawActive();
  const today=keyOf(new Date());
  $('#w-dl').textContent=cur===today?'today':'on '+parseKey(cur).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
  const ws=day(cur).workouts||[];
  $('#wdone').innerHTML=ws.length?ws.map(w=>{const ex=w.ex||[];const col=WORK_COL[w.name]||'var(--leaf,#5e9c6c)';const ic=WORK_IC[w.name]||WORK_IC.Push;
    const tm=w.at?new Date(w.at).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}):'';
    return `<article class="w-log" style="--c:${col}"><header><span class="w-tic sm">${work_ic(ic)}</span><div class="w-lh"><h3>${esc(w.name)}</h3><small>${tm?esc(tm)+' · ':''}${ex.length} exercise${ex.length===1?'':'s'}</small></div>
<button class="w-iconbtn" data-wdel="${esc(w.id)}" aria-label="Delete workout">${work_ic(WORK_IC.trash)}</button></header>
<div class="w-chips"><span><b>${work_nsets(ex)}</b> sets</span><span><b>${r0(work_vol(ex)).toLocaleString()}</b> lb volume</span></div>
<ul class="w-lex">${ex.map(e=>`<li><span>${esc(e.name)}</span><span class="w-ss">${e.sets.filter(s=>+s.r>0).map(s=>`${esc(s.r)}×${esc(work_fmtW(s.w))}`).join('<i> · </i>')}</span></li>`).join('')}</ul></article>`}).join('')
    :`<div class="w-empty">${work_ic(WORK_IC.leaf)}<p>No lifts logged ${cur===today?'yet today':'on this day'}. Rest days grow muscle too!</p></div>`;
  work_tick();
}

function work_hint(e){
  const l=lastFor(e.name);
  if(!l)return `<div class="w-last first">${work_ic(WORK_IC.leaf)}<span>First time. Today sets the bar!</span></div>`;
  const b=work_best(l.sets);const tgt=work_num(b.w)>0?`${work_fmtW(b.w)} lb × ${work_num(b.r)+1}`:`${work_num(b.r)+1} reps`;
  return `<div class="w-last"><span class="w-lt">Last · ${esc(work_date(l.k))}: ${l.sets.map(s=>`${esc(s.r)}×${esc(work_fmtW(s.w))}`).join(', ')}</span><span class="w-beat">Beat ${esc(tgt)}</span></div>`;
}
function work_setRow(e,i,j,l,b){
  const s=e.sets[j];const ph=(l&&l.sets[j]&&l.sets[j].r)||(j&&e.sets[j-1].r)||'';
  const beat=work_beats(s,b);
  return `<div class="w-set${s.d?' done':''}${beat?' beat':''}" data-s="${j}"><span class="w-n">${j+1}</span>
<label class="w-f"><input type="number" inputmode="numeric" min="0" data-s="${j}" data-k="r" value="${esc(s.r)}" placeholder="${esc(ph)}" aria-label="Set ${j+1} reps"><small>reps</small></label>
<label class="w-f"><input type="number" inputmode="decimal" min="0" step="2.5" data-s="${j}" data-k="w" value="${esc(s.w)}" placeholder="0" aria-label="Set ${j+1} weight in lb"><small>lb</small></label>
<button class="w-chk" data-chk="${j}" aria-pressed="${s.d?'true':'false'}" aria-label="Mark set ${j+1} done">${work_ic(WORK_IC.check)}</button></div>`;
}
function work_exCard(e,i){
  const l=lastFor(e.name);const b=l&&work_best(l.sets);
  return `<section class="w-ex" data-i="${i}"><div class="w-eh"><span class="w-en">${i+1}</span><input value="${esc(e.name)}" data-k="name" aria-label="Exercise name" placeholder="Exercise name"><button class="w-iconbtn" data-rmx="${i}" aria-label="Remove exercise">${work_ic(WORK_IC.x)}</button></div>
${work_hint(e)}
<div class="w-sets">${e.sets.map((s,j)=>work_setRow(e,i,j,l,b)).join('')}</div>
<div class="w-ef"><button class="w-sm" data-rms="${i}" aria-label="Remove last set"${e.sets.length?'':' disabled'}>${work_ic(WORK_IC.minus)}</button><button class="w-add" data-adds="${i}">${work_ic(WORK_IC.plus)} Add set</button></div></section>`;
}
function drawActive(){
  const wa=$('#wactive');wa.dataset.id=active.id;
  const col=WORK_COL[active.name]||'var(--leaf,#5e9c6c)';
  const rd=active.restDur==null?90:active.restDur;
  const other=active.date&&active.date!==keyOf(new Date())?`<p class="note w-other">Logging for ${esc(parseKey(active.date).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'}))}</p>`:'';
  wa.innerHTML=`<div class="w-act" style="--c:${col}">
<div class="w-top"><input id="w-n" value="${esc(active.name)}" aria-label="Workout name">
<div class="w-meta"><span class="w-pill">${work_ic(WORK_IC.clock)}<b id="w-el">0:00</b></span><span class="w-pill"><b id="w-prog">0/0</b>&nbsp;sets</span>
<button class="w-pill w-restset" id="w-rd" aria-label="Rest timer length">Rest ${rd?work_clock(rd):'off'}</button></div>${other}</div>
<div id="wf">${active.ex.map(work_exCard).join('')||'<div class="w-empty">'+work_ic(WORK_IC.leaf)+'<p>Add your first exercise below.</p></div>'}</div>
<div class="w-addx"><input id="w-newx" placeholder="Add an exercise" aria-label="New exercise name" list="exlist" enterkeyhint="done"><button id="w-addx" class="pri" aria-label="Add exercise">${work_ic(WORK_IC.plus)}</button></div>
<datalist id="exlist">${[...new Set(TPL.flatMap(t=>t.ex).concat(Object.values(S.days).flatMap(d=>(d.workouts||[]).flatMap(w=>(w.ex||[]).map(e=>e.name)))))].map(n=>`<option value="${esc(n)}">`).join('')}</datalist>
<div class="w-end"><button id="w-cancel" class="ghost">Discard</button><button id="w-fin" class="pri">Finish workout</button></div></div>`;
  work_tick();
}

/* ---- timers (in-page only) ---- */
function work_tick(){
  const el=$('#w-el'),pr=$('#w-prog'),rest=$('#w-rest');
  if(!active){rest.classList.add('hid');return}
  if(el)el.textContent=work_clock((Date.now()-active.started)/1000);
  if(pr){const tot=active.ex.reduce((a,e)=>a+e.sets.length,0);const dn=active.ex.reduce((a,e)=>a+e.sets.filter(s=>s.d||+s.r>0).length,0);pr.textContent=dn+'/'+tot}
  const R=active.rest;
  if(!R){rest.classList.add('hid');return}
  const left=(R.end-Date.now())/1000;
  if(left<=-6){active.rest=null;saveActive();rest.classList.add('hid');return}
  const pct=Math.max(0,Math.min(1,left/R.dur));
  rest.classList.remove('hid');rest.classList.toggle('go',left<=0);
  const ring=`<svg class="w-ring" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" class="bg"/><circle cx="18" cy="18" r="15" class="fg" style="stroke-dashoffset:${(94.25*(1-pct)).toFixed(2)}"/></svg>`;
  const body=left>0?`${ring}<span class="w-rt"><small>Rest</small><b>${work_clock(Math.ceil(left))}</b></span><button data-rest="-15" aria-label="15 seconds less">−15</button><button data-rest="15" aria-label="15 seconds more">+15</button><button data-rest="x" class="w-iconbtn" aria-label="Skip rest">${work_ic(WORK_IC.x)}</button>`
    :`${work_ic(WORK_IC.leaf,'w-go')}<span class="w-rt"><small>Rest done</small><b>Next set!</b></span><button data-rest="x" class="w-iconbtn" aria-label="Dismiss">${work_ic(WORK_IC.x)}</button>`;
  if(rest.dataset.h!==body){rest.innerHTML=body;rest.dataset.h=body}
}
setInterval(()=>{if(active&&view==='work')work_tick()},1000);
$('#w-rest').addEventListener('click',e=>{const b=e.target.closest('[data-rest]');if(!b||!active||!active.rest)return;const v=b.dataset.rest;
  if(v==='x')active.rest=null;else{active.rest.end+=(+v)*1000;active.rest.dur=Math.max(active.rest.dur,(active.rest.end-Date.now())/1000)}
  saveActive();work_tick()});

/* ---- start a workout ---- */
$('#tpls').addEventListener('click',e=>{const b=e.target.closest('[data-tpl]');if(!b)return;const t=TPL[+b.dataset.tpl];
  active={id:uid(),name:t?t.name:'Workout',date:cur,started:Date.now(),restDur:90,ex:(t?t.ex:[]).map(work_newEx)};saveActive();renderWork();scrollTo(0,0)});

/* ---- logged list ---- */
$('#wdone').addEventListener('click',e=>{const b=e.target.closest('[data-wdel]');if(!b)return;
  if(b.dataset.c!=='1'){b.dataset.c='1';b.classList.add('confirm');b.innerHTML='Delete?';setTimeout(()=>{if(b.isConnected&&b.dataset.c==='1'){b.dataset.c='';b.classList.remove('confirm');b.innerHTML=work_ic(WORK_IC.trash)}},3000);return}
  const d=day(cur);d.workouts=(d.workouts||[]).filter(w=>w.id!==b.dataset.wdel);S.days[cur]=d;saveDay(cur);toast('Workout deleted');renderWork()});

/* ---- active logger: typing ---- */
function work_refreshRow(i,j){
  const row=$(`#wf .w-ex[data-i="${i}"] .w-set[data-s="${j}"]`);if(!row)return;
  const e=active.ex[i],s=e.sets[j];const l=lastFor(e.name);
  row.classList.toggle('beat',work_beats(s,l&&work_best(l.sets)));row.classList.toggle('done',!!s.d);
  const c=row.querySelector('.w-chk');if(c)c.setAttribute('aria-pressed',s.d?'true':'false');
}
$('#wactive').addEventListener('input',e=>{if(!active)return;const t=e.target;
  if(t.id==='w-n'){active.name=t.value;return saveActive()}
  const ex=t.closest('.w-ex');if(!ex)return;const i=+ex.dataset.i;
  if(t.dataset.k==='name'&&t.dataset.s==null){active.ex[i].name=t.value}
  else if(t.dataset.s!=null){const s=active.ex[i].sets[+t.dataset.s];s[t.dataset.k]=t.value;if(t.dataset.k==='r'&&!(+t.value>0))s.d=false;work_refreshRow(i,+t.dataset.s)}
  saveActive();work_tick();
});
/* renaming an exercise refreshes its last-time hint */
$('#wactive').addEventListener('change',e=>{if(!active)return;const t=e.target;if(t.dataset.k==='name'&&t.closest('.w-ex'))drawActive()});
$('#wactive').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='w-newx'){e.preventDefault();$('#w-addx').click()}});

/* ---- active logger: taps ---- */
$('#wactive').addEventListener('click',e=>{if(!active)return;const t=e.target.closest('button');if(!t)return;
  const ex=t.closest('.w-ex');const i=ex?+ex.dataset.i:-1;
  if(t.dataset.chk!=null){const j=+t.dataset.chk;const s=active.ex[i].sets[j];
    if(s.d){s.d=false;saveActive();work_refreshRow(i,j);return work_tick()}
    if(!(+s.r>0)){const inp=ex.querySelector(`.w-set[data-s="${j}"] input[data-k="r"]`);const ph=+(inp&&inp.placeholder);
      if(ph>0){s.r=String(ph);inp.value=s.r}else{toast('Type your reps first');inp&&inp.focus();return}}
    s.d=true;const rd=active.restDur==null?90:active.restDur;if(rd)active.rest={end:Date.now()+rd*1000,dur:rd};
    saveActive();work_refreshRow(i,j);return work_tick()}
  if(t.dataset.adds!=null){const ss=active.ex[i].sets;const p=ss[ss.length-1]||{};ss.push({r:'',w:p.w||''})}
  else if(t.dataset.rms!=null){active.ex[i].sets.pop()}
  else if(t.dataset.rmx!=null){if(t.dataset.c!=='1'){t.dataset.c='1';t.classList.add('confirm');t.innerHTML='Remove?';return}active.ex.splice(i,1)}
  else if(t.id==='w-rd'){const rd=active.restDur==null?90:active.restDur;active.restDur=work_REST[(work_REST.indexOf(rd)+1)%work_REST.length];if(!active.restDur)active.rest=null;t.textContent='Rest '+(active.restDur?work_clock(active.restDur):'off');saveActive();return work_tick()}
  else if(t.id==='w-addx'){const inp=$('#w-newx');const n=inp.value.trim();if(!n){inp.focus();return}active.ex.push(work_newEx(n))}
  else if(t.id==='w-cancel'){if(t.dataset.c!=='1'){t.dataset.c='1';t.textContent='Tap again to discard';return}active=null;saveActive();toast('Workout discarded');return renderWork()}
  else if(t.id==='w-fin'){return work_finish()}
  else return;
  saveActive();drawActive();
  if(t.dataset.adds!=null){const r=$(`#wf .w-ex[data-i="${i}"] .w-set:last-child input[data-k="r"]`);r&&r.focus({preventScroll:true})}
  if(t.id==='w-addx'){const s=$(`#wf .w-ex:last-child`);s&&s.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
});

/* ---- finish + summary ---- */
function work_finish(){
  const w={id:active.id,name:active.name||'Workout',at:Date.now(),ex:active.ex.map(e=>({name:e.name.trim()||'Exercise',sets:e.sets.filter(s=>s.r!==''&&+s.r>0).map(s=>({r:+s.r,w:+s.w||0}))})).filter(e=>e.sets.length)};
  if(!w.ex.length){toast('Log reps for at least one set first');return}
  /* personal bests vs everything logged before */
  const pbs=[];
  for(const e of w.ex){const rec=work_record(e.name,w.id);if(!rec)continue;const b=work_best(e.sets);
    if(b.w>rec.w)pbs.push({n:e.name,t:`${work_fmtW(b.w)} lb × ${b.r}`,was:`was ${work_fmtW(rec.w)} lb`});
    else if(b.w===rec.w&&b.r>rec.r)pbs.push({n:e.name,t:`${b.r} reps at ${work_fmtW(b.w)} lb`,was:`was ${rec.r}`})}
  const dur=(Date.now()-(active.started||Date.now()))/1000;
  const k=active.date||cur;const d=day(k);d.workouts=(d.workouts||[]).concat(w);S.days[k]=d;saveDay(k);
  active=null;saveActive();cur=k;render();
  const ns=work_nsets(w.ex),vol=r0(work_vol(w.ex));
  sheet('Workout saved',`<div class="w-sum">${WORK_DOODLE}
<p class="w-sumh">${pbs.length?'New personal best'+(pbs.length>1?'s':'')+'! You grew today.':'Nice work, '+esc(w.name)+' done!'}</p>
<div class="w-stats"><div><b>${work_clock(dur)}</b><small>time</small></div><div><b>${ns}</b><small>sets</small></div><div><b>${vol.toLocaleString()}</b><small>lb volume</small></div></div>
${pbs.length?`<ul class="w-pbs">${pbs.map(p=>`<li>${work_ic(WORK_IC.leaf)}<div><b>${esc(p.n)}</b><span>${esc(p.t)} <small>(${esc(p.was)})</small></span></div></li>`).join('')}</ul>`:'<p class="note">No new records this time. Showing up is how the records come.</p>'}
<button class="pri w-sumok" id="w-sumok">Done</button></div>`);
  const ok=$('#w-sumok');ok&&ok.addEventListener('click',close);
}

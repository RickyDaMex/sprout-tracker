/* ---- little inline doodles for this view (no emoji) ---- */
const food_ic={
  scan:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 8V5.5A1.5 1.5 0 015.5 4H8M16 4h2.5A1.5 1.5 0 0120 5.5V8M4 16v2.5A1.5 1.5 0 005.5 20H8M16 20h2.5a1.5 1.5 0 001.5-1.5V16M8 9v6M11 9v6M14 9v6M17 9v6"/></svg>',
  label:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6.5" width="18" height="13.5" rx="4"/><circle cx="12" cy="13.2" r="3.6"/><path d="M8.5 6.5l1.4-2.5h4.2l1.4 2.5"/></svg>',
  desc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5h14a2 2 0 012 2v8a2 2 0 01-2 2h-8l-4.5 3.5V17H5a2 2 0 01-2-2V7a2 2 0 012-2z"/><path d="M8 10h8M8 13h5"/></svg>',
  mine:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.4-7.5-10A4.3 4.3 0 0112 7.6a4.3 4.3 0 017.5 2.9c0 5.6-7.5 10-7.5 10z"/></svg>',
  type:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  star:'<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>',
  repeat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3l3 3-3 3"/><path d="M4 11V9a3 3 0 013-3h13M7 21l-3-3 3-3"/><path d="M20 13v2a3 3 0 01-3 3H4"/></svg>',
  search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  minus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  /* meal doodles */
  Breakfast:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 22h22"/><path d="M9 22a7 7 0 0114 0"/><path d="M16 8v3M8.5 11.5l2 2M23.5 11.5l-2 2"/></svg>',
  Lunch:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 15h22a11 11 0 01-22 0z"/><path d="M12 15c0-3 2-5 4-6M16 15c1-4 4-6 7-6-.5 3-3 5-6 6"/></svg>',
  Dinner:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="17" cy="17" r="9"/><circle cx="17" cy="17" r="4.5"/><path d="M5 6v6a2 2 0 002 2v12M5 6v5M7 6v5M9 6v6a2 2 0 01-2 2"/></svg>',
  Snacks:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 11c-2-1.5-7-2-8.5 2.5S9 26 13 27c1.5.4 2-.5 3-.5s1.5.9 3 .5c4-1 6.5-9 5-13.5S18 9.5 16 11z"/><path d="M16 11c0-2.5 1-4 3-5"/><path d="M16 9c-2-2.5-5-2.5-6-2 1 2 3.5 3 6 2z"/></svg>',
  protein:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M7 11v10M25 11v10M3.5 14v4M28.5 14v4M7 16h18"/><rect x="9.5" y="9" width="3.5" height="14" rx="1.5"/><rect x="19" y="9" width="3.5" height="14" rx="1.5"/></svg>',
  sprout:'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 28V15"/><path d="M16 17c0-5-4-8-10-8 0 6 4 8 10 8z"/><path d="M16 14c0-4 3-7 9-7 0 5-3 7-9 7z"/></svg>'
};
/* empty-plate doodle: a plate with a tiny sprout on it */
const food_plate='<svg class="fd-plate" viewBox="0 0 64 40" fill="none" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="32" cy="30" rx="26" ry="7" stroke="var(--line)" stroke-width="2.5" fill="var(--card2)"/><ellipse cx="32" cy="29" rx="15" ry="3.6" stroke="var(--line)" stroke-width="2"/><path d="M32 28v-9" stroke="var(--leaf)" stroke-width="2.4"/><path d="M32 21c0-4-3-6.5-8-6.5 0 4.5 3 6.5 8 6.5z" fill="var(--leaf-soft)" stroke="var(--leaf)" stroke-width="2.2"/><path d="M32 19c0-3.5 2.5-6 7-6 0 4-2.5 6-7 6z" fill="var(--leaf-soft)" stroke="var(--leaf)" stroke-width="2.2"/></svg>';

/* ---- markup for this view (owned by this module) ---- */
document.querySelector('#v-today').innerHTML=`
<div class="wrap fd-page">
<section class="fd-hero" aria-label="Today's totals">
<div class="fd-top">
<div class="fd-ring" id="fd-ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="trk" cx="50" cy="50" r="44"/><circle class="arc" id="rc" cx="50" cy="50" r="44" stroke-dasharray="276.5" stroke-dashoffset="276.5"/></svg>
<div class="in"><span class="big" id="kleft">0</span><small id="ksub">kcal left</small></div></div>
<div class="fd-side">
<div class="fd-eat" id="fd-eat"></div>
<div class="fd-bars" id="bars"></div>
</div>
</div>
<div class="fd-call" id="callout" role="status">Loading…</div>
</section>
<div id="dy"></div>
<div class="fd-actions">
<button id="a-scan"><span class="ib">${food_ic.scan}</span>Scan</button>
<button id="a-label"><span class="ib">${food_ic.label}</span>Label</button>
<button id="a-desc"><span class="ib"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg></span>Search</button>
<button id="a-mine"><span class="ib">${food_ic.mine}</span>My foods</button>
</div>
<div id="meals" class="fd-meals"></div>
<p class="fd-foot" id="storenote"></p>
</div>
`;

/* ---- helpers ---- */
const food_msg={Breakfast:"Nothing here yet — your plate's empty!",Lunch:'Lunch is still a blank plate.',Dinner:'No dinner logged yet.',Snacks:'No snacks yet. A shake counts!'};
const food_sum=list=>list.reduce((a,x)=>{const s=+x.sv||1;a.cal+=x.cal*s;a.p+=x.p*s;a.c+=x.c*s;a.f+=x.f*s;return a},{cal:0,p:0,c:0,f:0});
/* most recent earlier day (up to 14 back from the viewed day) that has foods in this meal */
function food_recent(meal){
  const d=parseKey(cur);
  for(let i=1;i<=14;i++){d.setDate(d.getDate()-1);const k=keyOf(d);const its=(S.days[k]?.food||[]).filter(x=>x.meal===meal);
    if(its.length){const y=new Date();y.setDate(y.getDate()-1);
      const lab=k===keyOf(y)?'yesterday':i===1?'the day before':parseKey(k).toLocaleDateString(undefined,{weekday:'long'});
      return {k,its,lab}}}
  return null;
}
function food_copy(meal){
  const r=food_recent(meal);if(!r)return;
  const d=day(cur);
  r.its.forEach(x=>{d.food.push(Object.assign({},x,{id:uid(),at:Date.now(),meal}));
    remember({name:x.name,serving:x.serving,cal:x.cal,p:x.p,c:x.c,f:x.f,bc:x.bc||null})});
  S.days[cur]=d;saveDay(cur);render();
  toast(`Added ${r.its.length} food${r.its.length>1?'s':''} to ${meal}`);
}

/* ---- today view ---- */
function renderToday(){
  const t=T(),a=totals(cur);
  const left=t.cal-a.cal;
  $('#kleft').textContent=r0(Math.abs(left)).toLocaleString();
  $('#ksub').textContent=left>=0?'kcal left':'kcal over';
  const pct=Math.min(1,a.cal/t.cal);$('#rc').setAttribute('stroke-dashoffset',276.5*(1-pct));
  $('#fd-ring').classList.toggle('over',left<-150);
  $('#fd-eat').innerHTML=`<span><b>${r0(a.cal).toLocaleString()}</b> eaten</span><span class="dot" aria-hidden="true"></span><span><b>${t.cal.toLocaleString()}</b> goal</span>`;
  const B=[['Protein','p','pro'],['Carbs','c','carb'],['Fat','f','fat']];
  $('#bars').innerHTML=B.map(([n,k,cl])=>{const v=a[k],w=v>0?Math.max(6,Math.min(100,v/t[k]*100)):0;const over=k!=='p'&&v>t[k]*1.1;
    return `<div class="fd-bar ${cl}${over?' over':''}"><div class="lab"><span><i></i>${n}</span><span><b>${r0(v)}</b> / ${t[k]} g</span></div><div class="tr" role="progressbar" aria-label="${n}" aria-valuemin="0" aria-valuemax="${t[k]}" aria-valuenow="${r0(v)}"><div class="fl" style="width:${w}%"></div></div></div>`}).join('');
  const pl=t.p-a.p,c=$('#callout');
  const meals=Math.max(1,Math.round(pl/35));
  if(!S.profile){c.className='fd-call set';c.innerHTML=`<span class="ci">${food_ic.sprout}</span><p>These are starter numbers. Set your own in <b>Targets</b> so the plan fits you.</p>`}
  else if(pl>0){c.className='fd-call pro';c.innerHTML=`<span class="ci">${food_ic.protein}</span><p><b>${r0(pl)} g protein</b> to go${a.p>0?'':' today'}. ${left>0?`That's about ${meals} protein-rich meal${meals>1?'s':''} in your ${r0(left).toLocaleString()} kcal.`:'Lean picks like chicken, egg whites or whey fit best now.'}</p>`}
  else{c.className='fd-call hit';c.innerHTML=`<span class="ci">${food_ic.check}</span><p><b>Protein goal reached.</b> Nice work! ${left>0?r0(left).toLocaleString()+' kcal left for carbs and fat.':'Calories are covered for the day.'}</p>`}
  const d=day(cur);
  $('#meals').innerHTML=MEALS.map(m=>{const its=d.food.filter(x=>x.meal===m);const s=food_sum(its);
    let body;
    if(its.length)body=`<ul class="fd-list">${its.map(x=>`<li class="fd-row"><button class="fd-it" data-edit="${esc(x.id)}" aria-label="Edit ${esc(x.name)}"><span class="nm"><span class="n">${esc(x.name)}</span><small>${esc(r1(x.sv))} × ${esc(x.serving||'serving')}</small></span><span class="mac"><span class="kc">${r0(x.cal*x.sv)}<small> kcal</small></span><span class="pcf"><em class="p">P ${r0(x.p*x.sv)}</em> <em>C ${r0(x.c*x.sv)}</em> <em>F ${r0(x.f*x.sv)}</em></span></span><span class="ed" aria-hidden="true">${food_ic.edit}</span></button></li>`).join('')}</ul>`;
    else{const r=food_recent(m);
      body=`<div class="fd-mempty"><div class="er">${food_plate}<p>${food_msg[m]}</p></div>${r?`<button class="fd-rep" data-rep="${m}">${food_ic.repeat}<span>Same as ${esc(r.lab)} <small>· ${r.its.length} item${r.its.length>1?'s':''}, ${r0(food_sum(r.its).cal)} kcal</small></span></button>`:''}</div>`}
    return `<article class="fd-meal m-${m.toLowerCase()}"><header class="mh"><span class="mi" aria-hidden="true">${food_ic[m]}</span><div class="mt"><h3>${m}</h3><span>${its.length?`${r0(s.cal).toLocaleString()} kcal · <b>${r0(s.p)} g</b> protein`:'0 kcal'}</span></div><button class="fd-add" data-add="${m}" aria-label="Add to ${m}">${food_ic.plus}</button></header>${body}</article>`}).join('');
  dy_render();
  $('#storenote').innerHTML=mode==='db'?`${food_ic.sprout}<span>Saved to your Claude account, so it's there on any device.</span>`:mode==='local'?`${food_ic.sprout}<span>Saved on this phone. Back it up from Targets now and then.</span>`:'';
}
$('#meals').addEventListener('click',e=>{const a=e.target.closest('[data-add]');if(a)return addMenu(a.dataset.add);
  const rp=e.target.closest('[data-rep]');if(rp)return food_copy(rp.dataset.rep);
  const ed=e.target.closest('[data-edit]');if(ed){const x=day(cur).food.find(f=>f.id===ed.dataset.edit);if(x)entrySheet(x,{edit:true})}});

/* ---- add menu ---- */

let pickMeal=defaultMeal();
function addMenu(meal){pickMeal=meal||defaultMeal();
  const O=[['scan','Scan a barcode','Live camera, millions of products',true],
    ['label','Snap a nutrition label','Claude reads the numbers for you',!!(sample&&canImg)],
    ['desc','Search all foods','Brands, restaurants and basics',true],
    ['mine','My foods and recents','One tap for the usual stuff',true],
    ['type','Type it in','Enter the numbers yourself',true]];
  sheet('Add to '+pickMeal,`<div class="fd-menu">${O.filter(o=>o[3]).map(([k,t,s])=>`<button data-go="${k==='type'?'manual':k}" class="fd-opt o-${k}"><span class="ib">${food_ic[k]}</span><span class="tx"><b>${t}</b><small>${esc(s)}</small></span></button>`).join('')}</div>`);}
$('#sh-b').addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(!g)return;({scan:startScan,label:()=>startLabel(),desc:descSheet,mine:mineSheet,manual:()=>entrySheet({})})[g.dataset.go]?.()});
$('#a-scan').addEventListener('click',()=>{pickMeal=defaultMeal();startScan()});
$('#a-label').addEventListener('click',()=>{pickMeal=defaultMeal();startLabel()});
$('#a-desc').addEventListener('click',()=>{pickMeal=defaultMeal();descSheet()});
$('#a-mine').addEventListener('click',()=>{pickMeal=defaultMeal();mineSheet()});

/* ---- entry form ---- */

function entrySheet(x,o={}){
  const f=Object.assign({name:'',serving:'1 serving',cal:'',p:'',c:'',f:'',sv:1,meal:pickMeal},x);
  const num=(id,lab,cl,v)=>`<div class="fd-num ${cl}"><label for="${id}"><i></i>${lab}</label><input id="${id}" type="number" inputmode="decimal" min="0" step="any" value="${esc(v)}" placeholder="0"></div>`;
  sheet(o.edit?'Edit food':'Log food',`<form id="ef" class="fd-form">
${o.pic?`<img class="pic fd-pic" src="${o.pic}" alt="">`:''}
${f.bc?`<p class="fd-bc">${food_ic.scan}<span>Barcode ${esc(f.bc)}</span></p>`:''}
<div><label for="e-n">Food</label><input id="e-n" required value="${esc(f.name)}" placeholder="e.g. Greek yogurt" autocomplete="off"></div>
<div class="fd-g2"><div><label for="e-s">Serving size</label><input id="e-s" value="${esc(f.serving)}" placeholder="1 cup, 100 g…"></div>
<div><label for="e-sv">Servings eaten</label><div class="fd-step"><button type="button" data-st="-1" aria-label="Fewer servings">${food_ic.minus}</button><input id="e-sv" type="number" inputmode="decimal" step="0.25" min="0" value="${esc(f.sv)}"><button type="button" data-st="1" aria-label="More servings">${food_ic.plus}</button></div></div></div>
<fieldset class="fd-per"><legend>Per serving</legend><div class="fd-g4">
${num('e-cal','kcal','kc',f.cal)}${num('e-p','Protein','pro',f.p)}${num('e-c','Carbs','carb',f.c)}${num('e-f','Fat','fat',f.f)}
</div></fieldset>
<fieldset class="fd-seg"><legend>Meal</legend><div class="opts">${MEALS.map(m=>`<label><input type="radio" name="e-m" value="${m}"${m===f.meal?' checked':''}><span>${m}</span></label>`).join('')}</div></fieldset>
<div class="fd-tot" id="e-tot" aria-live="polite"></div>
<button class="pri fd-go" type="submit">${o.edit?'Save changes':'Add to log'}</button>
${o.edit?'<button type="button" id="e-del" class="ghost fd-del">Remove from log</button>':''}
</form>`);
  if(!$('input[name="e-m"]:checked'))$('input[name="e-m"]').checked=true;
  const upd=()=>{const s=+$('#e-sv').value||0;$('#e-tot').innerHTML=`<span class="k"><b>${r0($('#e-cal').value*s).toLocaleString()}</b> kcal total</span><span class="t"><em class="p">P ${r0($('#e-p').value*s)}</em><em class="c">C ${r0($('#e-c').value*s)}</em><em class="f">F ${r0($('#e-f').value*s)}</em></span>`};
  $('#ef').addEventListener('input',upd);upd();
  $('#ef').addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(!b)return;const i=$('#e-sv');i.value=r1(Math.max(0.25,(+i.value||0)+b.dataset.st*0.5));upd()});
  if(!o.edit&&!f.name)setTimeout(()=>$('#e-n').focus(),50);
  if(o.edit)$('#e-del').addEventListener('click',()=>{const d=day(cur);d.food=d.food.filter(z=>z.id!==x.id);S.days[cur]=d;saveDay(cur);close();render();toast('Removed')});
  $('#ef').addEventListener('submit',e=>{e.preventDefault();
    const v={name:$('#e-n').value.trim(),serving:$('#e-s').value.trim()||'1 serving',cal:+$('#e-cal').value||0,p:+$('#e-p').value||0,c:+$('#e-c').value||0,f:+$('#e-f').value||0};
    if(!v.name)return;
    const sv=+$('#e-sv').value||1,meal=$('input[name="e-m"]:checked')?.value||pickMeal;
    const d=day(cur);
    if(o.edit){const i=d.food.findIndex(z=>z.id===x.id);if(i>=0)d.food[i]=Object.assign({},d.food[i],v,{sv,meal})}
    else d.food.push(Object.assign({id:uid(),at:Date.now(),sv,meal,bc:f.bc||null},v));
    S.days[cur]=d;saveDay(cur);
    remember(Object.assign({},v,{bc:f.bc||null,fid:x.fid}));
    close();if(view!=='today')go('today');else render();toast(o.edit?'Saved':`Added ${v.name}`)});
}
/* keep a personal food library: by barcode, else by name */
function remember(v){
  const id=v.fid||(v.bc?'bc-'+v.bc:'n-'+v.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,60));
  const old=S.foods[id]||{};
  saveFood({id,name:v.name,serving:v.serving,cal:v.cal,p:v.p,c:v.c,f:v.f,bc:v.bc||old.bc||null,uses:(old.uses||0)+1,last:Date.now(),fav:!!old.fav});
}

/* ---- my foods ---- */

function mineSheet(){
  const sort=()=>Object.values(S.foods).sort((a,b)=>(b.fav-a.fav)||(b.last-a.last));
  const list=sort();
  sheet('My foods',`<div class="fd-search">${food_ic.search}<input id="mq" type="search" placeholder="Search my foods" aria-label="Search my foods" autocomplete="off"></div><p class="fd-hint">Adding to <b>${esc(pickMeal)}</b> · tap the star to pin favourites</p><ul id="ml" class="fd-lib"></ul>`);
  const draw=()=>{const qv=$('#mq').value.toLowerCase().trim();const L=list.filter(f=>f.name.toLowerCase().includes(qv)).slice(0,80);
    $('#ml').innerHTML=L.length?L.map(f=>`<li class="fd-food"><button class="fav${f.fav?' on':''}" data-fav="${esc(f.id)}" aria-label="${f.fav?'Unpin':'Pin'} ${esc(f.name)}" aria-pressed="${!!f.fav}">${food_ic.star}</button><button class="pk" data-pick="${esc(f.id)}"><span class="nm"><span class="n">${esc(f.name)}</span><small>${esc(f.serving)} · <em class="p">P ${r0(f.p)}</em> C ${r0(f.c)} F ${r0(f.f)}</small></span><span class="kc">${r0(f.cal)}<small> kcal</small></span><span class="ad" aria-hidden="true">${food_ic.plus}</span></button></li>`).join('')
      :`<li class="fd-empty">${food_plate}<p>${list.length?'No match. Try a shorter word?':'Foods you log or scan land here, so next time is one tap.'}</p></li>`};
  $('#mq').addEventListener('input',draw);draw();
  $('#ml').addEventListener('click',e=>{const p=e.target.closest('[data-pick]');if(p){const f=S.foods[p.dataset.pick];entrySheet(Object.assign({},f,{fid:f.id,sv:1}));return}
    const fv=e.target.closest('[data-fav]');if(fv){const f=Object.assign({},S.foods[fv.dataset.fav]);f.fav=!f.fav;saveFood(f);list.splice(0,list.length,...sort());draw()}});
}

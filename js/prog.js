/* ---- Progress view (owned by this module) ---- */
document.querySelector('#v-prog').innerHTML=`<div class="wrap pg">
<div class="pg-card pg-hero" id="pg-streak"></div>

<div class="pg-card">
<div class="pg-h"><h2>Body weight</h2><span class="pg-chip" id="pg-wtrate"></span></div>
<form class="pg-wtin" id="pg-wtform" autocomplete="off">
<label for="wtin" id="pg-wtlab">Weigh-in for today</label>
<div class="pg-wtrow"><div class="pg-unit"><input id="wtin" type="number" inputmode="decimal" step="0.1" min="0" placeholder="0.0"><span>lb</span></div><button class="pri" id="wtsave" type="submit">Save</button></div>
</form>
<div class="pg-chart" id="pg-wtbox"><svg id="wtchart" role="img" aria-label="Body weight trend"></svg></div>
<p class="pg-read" id="pg-wtread" aria-live="polite"></p>
<div class="pg-leg" id="pg-wtleg"><span><i class="pg-sw pg-sw-dot"></i>Weigh-ins</span><span><i class="pg-sw pg-sw-line"></i>7-day average</span></div>
<p class="pg-tip" id="wtnote"></p>
</div>

<div class="pg-card" id="pg-plan" hidden></div>

<div class="pg-h pg-sec"><h2>Last 7 days</h2></div>
<div class="pg-tiles" id="wkstat"></div>

<div class="pg-card">
<div class="pg-h"><h2>Calories, 14 days</h2></div>
<div class="pg-leg"><span><i class="pg-sw pg-sw-pro"></i>Protein hit</span><span><i class="pg-sw pg-sw-bar"></i>Other days</span><span><i class="pg-sw pg-sw-goal"></i>Goal <b id="pg-calgoal"></b></span></div>
<div class="pg-chart" id="pg-calbox"><svg id="pg-cal" role="img" aria-label="Calories per day for the last 14 days"></svg></div>
<p class="pg-read" id="pg-calread" aria-live="polite"></p>
</div>

<div class="pg-card">
<div class="pg-h"><h2>Top lifts</h2><span class="pg-sub">best weight</span></div>
<div id="pg-drops"></div>
<div id="pg-lifts"></div>
</div>
</div>`;

/* ---- helpers ---- */
const prog_LIFTS=['Bench press','Squat','Deadlift','Overhead press','Barbell row','Romanian deadlift'];
const prog_md=k=>parseKey(k).toLocaleDateString(undefined,{month:'short',day:'numeric'});
const prog_wd=k=>parseKey(k).toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
const prog_back=n=>{const a=[];for(let i=n-1;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);a.push(keyOf(d))}return a};
const prog_logged=k=>{const d=S.days[k];return !!d&&((d.food||[]).length>0||(d.workouts||[]).length>0||!!d.weight||(d.water||[]).length>0||+d.steps>0)};
const prog_fmt=n=>r0(n).toLocaleString();
let prog_wsel=null,prog_csel=null;

/* smooth path through points (Catmull-Rom -> cubic bezier) */
function prog_smooth(p){if(p.length<2)return '';let d=`M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;
    const c1=[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6],c2=[c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6];
    d+=`C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${c[0].toFixed(1)},${c[1].toFixed(1)}`}return d}

/* sprout that grows with the streak: 0 seed, 1 sprout, 2 two leaves, 3 bushy, 4 bloom */
function prog_sprout(st){
  const pot=`<path d="M17 44h30l-3 15a3 3 0 0 1-3 2.4H23a3 3 0 0 1-3-2.4z" fill="#d9946a"/><rect x="14" y="40" width="36" height="7" rx="3.5" fill="#c47f57"/><ellipse cx="32" cy="41" rx="15" ry="2.4" fill="#6b4a36"/>`;
  const leaf=(x,y,r,s)=>`<path d="M0 0C${4*s} ${-5*s} ${11*s} ${-5*s} ${14*s} ${-1*s}C${10*s} ${4*s} ${4*s} ${4*s} 0 0z" transform="translate(${x} ${y}) rotate(${r})" fill="var(--leaf)"/>`;
  let g='';
  if(st===0)g=`<ellipse cx="32" cy="39.5" rx="4" ry="2.6" fill="#a8774f"/><path d="M32 37.5c0-2 1-3 2-3.5" stroke="var(--leaf)" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  else{const top=[0,31,24,17,12][st];g=`<path d="M32 41C32 ${top+8} 31 ${top+4} 32 ${top}" stroke="var(--leaf)" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    if(st===1)g+=leaf(32,top+1,-30,.6)+leaf(32,top+1,-150,.6);
    if(st>=2)g+=leaf(32,top+3,-25,.85)+leaf(32,top+3,-155,.85);
    if(st>=3)g+=leaf(32,top+13,-10,.75)+leaf(32,top+11,-170,.75);
    if(st===4)g+=`<g transform="translate(32 ${top})">${[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-4.6" rx="3" ry="4.4" fill="var(--pro)" transform="rotate(${a})"/>`).join('')}<circle r="3" fill="var(--carb)"/></g>`}
  return `<svg class="pg-sprout" viewBox="0 0 64 64" aria-hidden="true"><g class="pg-sway">${g}</g>${pot}</svg>`;
}

/* ---- streak hero ---- */
function prog_renderStreak(){
  const today=keyOf(new Date());let d=new Date();if(!prog_logged(today))d.setDate(d.getDate()-1);
  let n=0;while(prog_logged(keyOf(d))&&n<999){n++;d.setDate(d.getDate()-1)}
  const in30=prog_back(30).filter(prog_logged).length;
  const st=n===0?0:n<3?1:n<7?2:n<14?3:4,next=[1,3,7,14][st];
  const head=n===0?'Plant a seed today':n===1?'1 day logged':`${n} days in a row`;
  const msg=n===0?'Log a meal, a lift or your weight and your sprout starts growing.':st===4?'In full bloom. Consistency is doing the heavy lifting.':`${next-n} more ${next-n===1?'day':'days'} and your sprout grows a little more.`;
  const todayNote=n>0&&!prog_logged(today)?'<p class="pg-nudge">Log something today to keep it going.</p>':'';
  $('#pg-streak').innerHTML=`${prog_sprout(st)}<div class="pg-hero-t"><p class="pg-kick">Streak</p><p class="pg-big">${head}</p><p class="pg-msg">${msg}</p><p class="pg-small">${in30} of the last 30 days logged</p>${todayNote}</div>`;
}

/* ---- weight ---- */
function prog_renderWeight(){
  const today=keyOf(new Date());
  $('#pg-wtlab').textContent=cur===today?'Weigh-in for today':'Weigh-in for '+prog_wd(cur);
  if(document.activeElement!==$('#wtin'))$('#wtin').value=day(cur).weight||'';
  const all=Object.keys(S.days).sort().filter(k=>+S.days[k].weight>0).map(k=>({k,w:+S.days[k].weight,t:parseKey(k).getTime()}));
  const lastT=all.length?all[all.length-1].t:0;
  const wts=all.filter(x=>x.t>=lastT-89*864e5);
  wts.forEach(x=>{const win=all.filter(y=>y.t<=x.t&&y.t>x.t-7*864e5);x.a=win.reduce((s,y)=>s+y.w,0)/win.length});
  const svg=$('#wtchart'),W=Math.max(200,$('#pg-wtbox').clientWidth||320),H=180;
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('width',W);svg.setAttribute('height',H);
  const rateEl=$('#pg-wtrate'),note=$('#wtnote'),read=$('#pg-wtread');
  if(wts.length<2){
    svg.setAttribute('viewBox',`0 0 ${W} 150`);svg.setAttribute('height',150);svg.innerHTML=`<g transform="translate(${W/2-32} 6)">${prog_sprout(wts.length?1:0).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g><text x="${W/2}" y="100" text-anchor="middle" class="pg-empty-t">${wts.length?'One weigh-in down!':'No weigh-ins yet'}</text><text x="${W/2}" y="122" text-anchor="middle" class="pg-empty-s">Weigh in a few mornings a week to see your trend.</text>`;
    rateEl.hidden=true;note.hidden=true;read.textContent=wts.length?`${prog_md(wts[0].k)} · ${r1(wts[0].w)} lb`:'';$('#pg-wtleg').hidden=true;return}
  $('#pg-wtleg').hidden=false;
  const vals=wts.flatMap(x=>[x.w,x.a]);let mn=Math.min(...vals),mx=Math.max(...vals);
  const span=Math.max(2,mx-mn),mid=(mn+mx)/2;mn=mid-span*.62;mx=mid+span*.62;
  const step=span>12?5:span>5?2:1,g0=Math.ceil(mn/step)*step,grid=[];for(let v=g0;v<=mx;v+=step)grid.push(v);
  while(grid.length>4){grid.splice(1,1);if(grid.length>4)grid.splice(grid.length-2,1)}
  const L=38,R=12,Tp=12,B=26,t0=wts[0].t,t1=wts[wts.length-1].t||t0+1;
  const X=t=>L+(t-t0)/((t1-t0)||1)*(W-L-R),Y=w=>Tp+(mx-w)/(mx-mn)*(H-Tp-B);
  const pts=wts.map(x=>[X(x.t),Y(x.a)]);
  const area=prog_smooth(pts)+`L${pts[pts.length-1][0].toFixed(1)},${H-B}L${pts[0][0].toFixed(1)},${H-B}Z`;
  if(!prog_wsel||!wts.some(x=>x.k===prog_wsel))prog_wsel=wts[wts.length-1].k;
  const sel=wts.find(x=>x.k===prog_wsel);
  svg.innerHTML=`<defs><linearGradient id="pg-wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--leaf)" stop-opacity=".22"/><stop offset="1" stop-color="var(--leaf)" stop-opacity="0"/></linearGradient></defs>
${grid.map(v=>`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" class="pg-grid"/><text x="${L-8}" y="${Y(v)+4}" text-anchor="end" class="pg-ax">${v}</text>`).join('')}
<path d="${area}" fill="url(#pg-wg)"/>
${wts.map(x=>`<circle cx="${X(x.t).toFixed(1)}" cy="${Y(x.w).toFixed(1)}" r="3" class="pg-raw"/>`).join('')}
<path d="${prog_smooth(pts)}" class="pg-avg"/>
<line x1="${X(sel.t)}" x2="${X(sel.t)}" y1="${Tp}" y2="${H-B}" class="pg-cross"/>
<circle cx="${X(sel.t)}" cy="${Y(sel.a)}" r="5.5" class="pg-dot"/>
<text x="${L}" y="${H-6}" class="pg-ax">${prog_md(wts[0].k)}</text><text x="${W-R}" y="${H-6}" text-anchor="end" class="pg-ax">${prog_md(wts[wts.length-1].k)}</text>
<rect x="0" y="0" width="${W}" height="${H}" fill="transparent" class="pg-hit"/>`;
  read.innerHTML=`<b>${prog_wd(sel.k)}</b> · ${r1(sel.w)} lb <span>(7-day avg ${r1(sel.a)})</span>`;
  svg.onpointerdown=svg.onpointermove=e=>{if(e.type==='pointermove'&&e.pointerType==='touch'&&!e.buttons)return;
    const bx=svg.getBoundingClientRect(),px=(e.clientX-bx.left)*W/bx.width;let best=wts[0];
    for(const x of wts)if(Math.abs(X(x.t)-px)<Math.abs(X(best.t)-px))best=x;
    if(best.k!==prog_wsel){prog_wsel=best.k;prog_renderWeight()}};
  /* on a cut, go by the change between weekly averages */
  if(+S.profile?.goal<0){const c=dy_check(),r=c?c.wk:null;note.hidden=false;
    if(r===null){rateEl.hidden=true;note.className='pg-tip';note.innerHTML='<b>Keep weighing in.</b> With 3 or more weigh-ins this week and last, you will see how fast you are losing.';return}
    const on=r>=1&&r<=1.5;rateEl.hidden=false;rateEl.className='pg-chip pg-'+(on?'ok':r>2||r<.5?'hi':'mid');rateEl.textContent=`${r>0?'−':'+'}${Math.abs(r).toFixed(1)} lb/wk`;
    note.className='pg-tip pg-'+(on?'ok':'mid');
    note.innerHTML=(on?'<b>Right on pace.</b>':r<0?'<b>Up this week.</b>':r<1?'<b>A bit slower than planned.</b>':'<b>A bit faster than planned.</b>')+' Your weekly average is what counts, and your target is 1 to 1.5 lb a week. Calories only change at the 2-week check.';return}
  /* weekly rate: least squares over the last 28 days of weigh-ins */
  const rec=all.filter(x=>x.t>=lastT-27*864e5);
  const days=rec.length?(rec[rec.length-1].t-rec[0].t)/864e5:0;
  if(rec.length<3||days<6){rateEl.hidden=true;note.hidden=false;note.className='pg-tip';note.innerHTML=`<b>Keep weighing in.</b> After about a week of weigh-ins you will see your weekly rate here.`;return}
  const mt=rec.reduce((s,x)=>s+x.t,0)/rec.length,mw=rec.reduce((s,x)=>s+x.w,0)/rec.length;
  const slope=rec.reduce((s,x)=>s+(x.t-mt)*(x.w-mw),0)/(rec.reduce((s,x)=>s+(x.t-mt)**2,0)||1)*7*864e5;
  const r=Math.round(slope*100)/100,txt=`${r>0?'+':r<0?'−':''}${Math.abs(r).toFixed(2)} lb/wk`;
  let cls,tip;
  if(r<-0.1){cls='lo';tip='<b>Trending down.</b> To build muscle, add about 150 to 250 kcal a day and check again in two weeks.'}
  else if(r<0.2){cls='mid';tip='<b>Holding steady.</b> Fine for a recomp. For a lean bulk, add about 100 to 150 kcal a day.'}
  else if(r<=0.55){cls='ok';tip='<b>Right in the lean bulk sweet spot.</b> About +0.25 to +0.5 lb a week keeps gains mostly muscle.'}
  else{cls='hi';tip='<b>Gaining a bit fast.</b> Trim about 100 to 200 kcal a day to keep the gain lean (aim for +0.25 to +0.5 lb a week).'}
  rateEl.hidden=false;rateEl.className='pg-chip pg-'+cls;rateEl.textContent=txt;
  note.hidden=false;note.className='pg-tip pg-'+cls;note.innerHTML=tip;
}

/* ---- 7-day tiles ---- */
function prog_renderWeek(){
  const t=T(),l7=prog_back(7),fed=l7.filter(k=>(day(k).food||[]).length);
  const avg=f=>fed.length?fed.reduce((a,k)=>a+totals(k)[f],0)/fed.length:0;
  const wk=l7.reduce((a,k)=>a+(day(k).workouts||[]).length,0);
  const p=avg('p'),c=avg('cal'),end=keyOf(new Date()),wa=dy_waterAvg(end)||0,sa=dy_stepsAvg(end)||0,wv=dy_avg(end);
  const bar=(v,goal,col)=>`<div class="pg-meter" role="presentation"><i style="width:${Math.min(100,goal?v/goal*100:0)}%;background:${col}"></i></div>`;
  const dots=l7.map(k=>`<i class="${(day(k).workouts||[]).length?'on':''}" title="${prog_wd(k)}"></i>`).join('');
  $('#wkstat').innerHTML=`<div class="pg-tile"><p class="pg-tl">Protein</p><p class="pg-tv">${prog_fmt(p)}<small>g</small></p><p class="pg-ts">daily avg<br>goal ${t.p} g</p>${bar(p,t.p,'var(--pro)')}</div>
<div class="pg-tile"><p class="pg-tl">Calories</p><p class="pg-tv">${prog_fmt(c)}</p><p class="pg-ts">daily avg<br>goal ${prog_fmt(t.cal)}</p>${bar(c,t.cal,'var(--carb)')}</div>
<div class="pg-tile"><p class="pg-tl">Workouts</p><p class="pg-tv">${wk}</p><p class="pg-ts">sessions<br>this week</p><div class="pg-wdots" aria-hidden="true">${dots}</div></div>
<div class="pg-tile"><p class="pg-tl">Water</p><p class="pg-tv">${prog_fmt(wa)}<small>oz</small></p><p class="pg-ts">daily avg<br>goal ${t.water} oz</p>${bar(wa,t.water,'var(--water)')}</div>
<div class="pg-tile"><p class="pg-tl">Steps</p><p class="pg-tv">${prog_fmt(sa)}</p><p class="pg-ts">daily avg<br>goal ${dy_k(t.stepLo)}–${dy_k(t.stepHi)}</p>${bar(sa,t.stepLo,'var(--leaf)')}</div>
<div class="pg-tile"><p class="pg-tl">Weight</p><p class="pg-tv">${wv?r1(wv.a)+'<small>lb</small>':'–'}</p><p class="pg-ts">7-day avg<br>${wv?`${wv.n} weigh-in${wv.n>1?'s':''}`:'no weigh-ins'}</p></div>
${fed.length?'':'<p class="pg-tnote">Averages use days with food logged. None yet this week.</p>'}`;
}

/* ---- 14-day calories ---- */
function prog_renderCal(){
  const t=T(),l14=prog_back(14),today=keyOf(new Date());
  const tot=l14.map(k=>({k,...totals(k)}));
  const W=Math.max(200,$('#pg-calbox').clientWidth||320),H=170,L=6,R=6,Tp=10,B=24;
  const svg=$('#pg-cal');svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('width',W);svg.setAttribute('height',H);
  $('#pg-calgoal').textContent=prog_fmt(t.cal);
  const mx=Math.max(t.cal*1.25,...tot.map(x=>x.cal))||1;
  const slot=(W-L-R)/14,bw=Math.max(6,Math.min(26,slot-6)),Y=v=>Tp+(1-v/mx)*(H-Tp-B),base=H-B;
  if(!prog_csel)prog_csel=today;
  const bars=tot.map((x,i)=>{const cx=L+slot*i+slot/2,x0=cx-bw/2,hit=x.p>=t.p*.95&&x.cal>0,sel=x.k===prog_csel;
    const lab=`<text x="${cx}" y="${H-7}" text-anchor="middle" class="pg-ax${sel?' pg-today':''}">${parseKey(x.k).getDate()}</text>`;
    const hitbox=`<rect x="${L+slot*i}" y="0" width="${slot}" height="${H}" fill="transparent" data-k="${x.k}"/>`;
    if(!x.cal)return `<rect x="${x0}" y="${base-3}" width="${bw}" height="3" rx="1.5" class="pg-none"/>${sel?`<circle cx="${cx}" cy="${base-12}" r="3" class="pg-mark"/>`:''}${lab}${hitbox}`;
    const y=Math.min(Y(x.cal),base-4),r=Math.min(4,bw/2);
    return `<path d="M${x0},${base}V${y+r}Q${x0},${y} ${x0+r},${y}H${x0+bw-r}Q${x0+bw},${y} ${x0+bw},${y+r}V${base}Z" class="pg-bar${hit?' pg-hit-p':''}${sel?' pg-sel':''}"/>${sel?`<circle cx="${cx}" cy="${Math.max(4,y-7)}" r="3" class="pg-mark"/>`:''}${lab}${hitbox}`}).join('');
  svg.innerHTML=`<line x1="${L}" x2="${W-R}" y1="${base}" y2="${base}" class="pg-base"/>${bars}<line x1="${L}" x2="${W-R}" y1="${Y(t.cal)}" y2="${Y(t.cal)}" class="pg-goal"/>${tot.some(x=>x.cal)?'':`<text x="${W/2}" y="${(Y(t.cal)+base)/2}" text-anchor="middle" class="pg-empty-s">Log a meal and your first bar sprouts here.</text>`}`;
  const s=tot.find(x=>x.k===prog_csel)||tot[13];
  $('#pg-calread').innerHTML=s.cal?`<b>${prog_wd(s.k)}</b> · ${prog_fmt(s.cal)} kcal · ${prog_fmt(s.p)} g protein${s.p>=t.p*.95?' <span class="pg-yay">protein hit</span>':''}`:`<b>${prog_wd(s.k)}</b> · nothing logged`;
  svg.onclick=e=>{const k=e.target.dataset?.k;if(k){prog_csel=k;prog_renderCal()}};
  const hits=tot.filter(x=>x.cal&&x.p>=t.p*.95).length;
  svg.setAttribute('aria-label',`Calories per day for the last 14 days. Protein target hit on ${hits} days.`);
}

/* ---- top lifts ---- */
function prog_renderLifts(){
  $('#pg-drops').innerHTML=work_drops().map(f=>`<div class="w-flag">${work_ic(WORK_IC.flag)}<span><b>${esc(f.name)}</b> is down two weeks in a row: ${esc(work_dropTxt(f))}</span></div>`).join('');
  const best={};
  for(const k of Object.keys(S.days).sort())for(const w of (S.days[k].workouts||[]))for(const e of (w.ex||[])){
    const n=(e.name||'').trim(),key=work_key(n);if(!n)continue;
    for(const s of (e.sets||[])){const wt=+s.w||0,r=+s.r||0;if(!r)continue;const b=best[key];
      if(!b||wt>b.w||(wt===b.w&&r>b.r))best[key]={name:n,w:wt,r,k}}}
  const main=prog_LIFTS.map(n=>best[n.toLowerCase()]).filter(Boolean);
  const rest=Object.values(best).filter(b=>!prog_LIFTS.some(n=>n.toLowerCase()===b.name.toLowerCase())).sort((a,b)=>b.w-a.w);
  const list=main.concat(rest).slice(0,6);
  if(!list.length){$('#pg-lifts').innerHTML=`<div class="pg-empty"><svg viewBox="0 0 48 24" aria-hidden="true"><rect x="4" y="5" width="6" height="14" rx="2.5" fill="var(--leaf)"/><rect x="38" y="5" width="6" height="14" rx="2.5" fill="var(--leaf)"/><rect x="10" y="10.5" width="28" height="3" rx="1.5" fill="var(--mute)"/><rect x="0" y="8" width="4" height="8" rx="2" fill="var(--leaf)"/><rect x="44" y="8" width="4" height="8" rx="2" fill="var(--leaf)"/></svg><p>Your best lifts will show up here after your first workout.</p></div>`;return}
  const recent=Date.now()-14*864e5;
  $('#pg-lifts').innerHTML=`<ul class="pg-lifts">${list.map(b=>`<li><span class="pg-ln">${esc(b.name)}<small>${prog_md(b.k)}${parseKey(b.k).getTime()>=recent?' <em>new</em>':''}</small></span><span class="pg-lw">${b.w?r1(b.w)+'<small>lb × '+b.r+'</small>':'<small>body weight × </small>'+b.r}</span></li>`).join('')}</ul>`;
}

function renderProg(){prog_renderStreak();prog_renderWeight();dy_renderPlan();prog_renderWeek();prog_renderCal();prog_renderLifts()}

$('#pg-wtform').addEventListener('submit',e=>{e.preventDefault();const v=+$('#wtin').value;
  if(!(v>0)){toast('Type your weight first');return}
  const d=day(cur);d.weight=r1(v);S.days[cur]=d;saveDay(cur);prog_wsel=cur;$('#wtin').blur();renderProg();toast('Weight saved')});
const prog_ro=new ResizeObserver(()=>{if(view==='prog'){prog_renderWeight();prog_renderCal()}});
prog_ro.observe($('#pg-wtbox'));prog_ro.observe($('#pg-calbox'));

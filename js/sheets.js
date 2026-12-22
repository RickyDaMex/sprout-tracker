/* ---- Illustrated workout sheets: one poster per training day (Workout tab) ----
   Pictures: img/ex/<slug>.webp, from RepDB (repdb.co), recolored with the worked muscles in red.
   Strong red = main muscles, light red = helpers. */
const SHEET_MUS={
  'bench press':'Chest + front delts + triceps',
  'barbell row':'Lats + mid back + rear delts',
  'chest-supported row':'Lats + mid back + rear delts',
  'overhead press':'Shoulders + triceps',
  'lat pulldown':'Lats + rear delts + biceps',
  'lateral raise':'Side delts',
  'dumbbell curl':'Biceps',
  'squat':'Quads + glutes + hamstrings',
  'romanian deadlift':'Hamstrings + glutes + lower back',
  'leg press':'Quads + glutes + hamstrings',
  'leg curl':'Hamstrings',
  'calf raise':'Calves',
  'hanging leg raise':'Abs + hip flexors',
  'incline dumbbell press':'Upper chest + front delts + triceps',
  'pull-ups':'Lats + biceps',
  'wide-grip pulldown':'Lats + rear delts + biceps',
  'machine shoulder press':'Shoulders + triceps',
  'dumbbell shoulder press':'Shoulders + triceps',
  'cable row':'Lats + mid back + biceps',
  'incline curl':'Biceps',
  'triceps pushdown':'Triceps',
  'deadlift':'Glutes + hamstrings + back',
  'trap bar deadlift':'Quads + glutes + back',
  'bulgarian split squat':'Quads + glutes',
  'leg extension':'Quads',
  'cable crunch':'Abs'
};
const SHEET_SUB={'Upper A':'Strength','Lower A':'Leg day','Upper B':'Volume','Lower B':'Leg day'};
const SHEET_BULB='<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M24 11a11 11 0 00-6.5 19.9c1.5 1.2 2 2.6 2 4.1h9c0-1.5.5-2.9 2-4.1A11 11 0 0024 11z"/><path d="M20 39h8M21.5 43h5M24 3v3M8 9l2.2 2.2M40 9l-2.2 2.2M3.5 23h3.5M41 23h3.5"/></svg>';
/* picture for a lift, or null when it isn't in the plan */
function sheet_img(name){const k=work_key(name);if(!SHEET_MUS[k])return null;return `img/ex/${k==='wide-grip pulldown'?'lat-pulldown':k.replace(/ /g,'-')}.webp`}
const sheet_day=(t,style='long')=>parseKey(dy_shift('2026-12-20',t.dow)).toLocaleDateString(undefined,{weekday:style});

let sheet_sel=null; /* the sheet the person picked; otherwise the viewed day's workout, or the next one */
function sheet_current(){return TPL.find(t=>t.name===sheet_sel)||work_planFor(cur)||TPL.find(t=>t.dow>parseKey(cur).getDay())||TPL[0]}
function sheet_poster(t){
  const ld=work_lastDone(t.name);
  return `<article class="ws" aria-label="${t.name} workout sheet">
<h2>${t.name}</h2><p class="ws-sub">${sheet_day(t)} · ${SHEET_SUB[t.name]}</p>
<ol>${t.ex.map((x,i)=>{const n=work_pick(x),alt=x.or?(n===x.n?x.or:x.n):'';
    return `<li><img src="${sheet_img(n)}" alt="${esc(n)}, worked muscles in red" width="400" height="400"><b class="ws-n" aria-hidden="true">${String(i+1).padStart(2,'0')}</b><div><h3>${esc(n)}</h3><p class="ws-r">${x.s} × ${work_range(x)}${x.per?` <small>${x.per}</small>`:''}</p><p class="ws-m">${SHEET_MUS[work_key(n)]}</p>${alt?`<p class="ws-or">or ${esc(alt.toLowerCase())}</p>`:''}</div></li>`}).join('')}</ol>
<div class="ws-tip">${SHEET_BULB}<div><h3>Tip</h3><p>Stop each set 1–2 reps short of failure. When every set hits the top of the range, add 5 lb (2.5 lb per dumbbell) and start back at the bottom.</p></div></div>
<button class="ws-go" data-tpl="${TPL.indexOf(t)}">Start ${t.name}</button>
<p class="ws-last">${ld?`Last done ${work_ago(ld)}`:'Not done yet'} · <a href="https://repdb.co" target="_blank" rel="noopener">Exercise data by RepDB (repdb.co)</a></p>
</article>`;
}
function sheet_render(){
  const s=sheet_current(),plan=work_planFor(cur);
  $('#tpls').innerHTML=`<div class="ws-tabs" role="group" aria-label="Workout sheets">${TPL.map(t=>`<button data-sheet="${t.name}" aria-pressed="${t===s}"${t===plan?' class="now"':''}><b>${t.name}</b><small>${sheet_day(t,'short')}</small></button>`).join('')}</div>
${sheet_poster(s)}
<button class="ghost ws-blank" data-tpl="-1">Start a blank workout</button>`;
}
$('#tpls').addEventListener('click',e=>{const b=e.target.closest('[data-sheet]');if(!b)return;sheet_sel=b.dataset.sheet;sheet_render();$(`[data-sheet="${sheet_sel}"]`).focus({preventScroll:true})});

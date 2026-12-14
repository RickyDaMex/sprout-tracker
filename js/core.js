const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const r0=n=>Math.round(+n||0);
const r1=n=>Math.round((+n||0)*10)/10;
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const keyOf=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const parseKey=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const MEALS=['Breakfast','Lunch','Dinner','Snacks'];
const DEFAULT_T={cal:2600,p:180,c:280,f:75};
const TPL=[
 {name:'Push',ex:['Bench press','Overhead press','Incline dumbbell press','Lateral raise','Triceps pushdown']},
 {name:'Pull',ex:['Deadlift','Pull-up','Barbell row','Face pull','Biceps curl']},
 {name:'Legs',ex:['Back squat','Romanian deadlift','Leg press','Leg curl','Calf raise']},
 {name:'Upper',ex:['Bench press','Barbell row','Overhead press','Lat pulldown','Biceps curl','Triceps pushdown']},
 {name:'Lower',ex:['Back squat','Romanian deadlift','Bulgarian split squat','Leg curl','Calf raise']},
];

/* ---- state ---- */

let S={profile:null,days:{},foods:{}};
let cur=keyOf(new Date());
let db=null,me=null,sample=null,canImg=false,mode='local';
const LS='mlt-v1';
try{const c=JSON.parse(localStorage.getItem(LS)||'null');if(c)S=Object.assign(S,c)}catch(e){}
const mirror=()=>{try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}};
const T=()=>Object.assign({},DEFAULT_T,S.profile?.t||{});
const day=k=>S.days[k]||{date:k,food:[],workouts:[]};

/* write queue: one write at a time per path, latest wins */
const q={};
function put(path,data){
  mirror();
  if(!db||!me)return;
  const e=q[path]||(q[path]={busy:false,next:null});
  e.next=data;
  if(e.busy)return;
  const run=async()=>{
    e.busy=true;
    while(e.next){const d=e.next;e.next=null;
      try{await db.doc(path).set(d)}catch(err){
        if(err?.code==='unavailable'){await new Promise(r=>setTimeout(r,800+Math.random()*800));try{await db.doc(path).set(d)}catch(x){toast('Could not save, check connection')}}
        else if(err?.code==='quota_exceeded')toast('Storage full: '+(err.message||''));
        else toast('Could not save ('+(err?.code||'error')+')');
      }}
    e.busy=false;
  };run();
}
const base=()=>'data/users/'+me;
function saveDay(k){const d=day(k);S.days[k]=d;put(base()+'/profile/days/'+k,d)}
function saveFood(f){S.foods[f.id]=f;put(base()+'/profile/foods/'+f.id,f)}
function saveProfile(){put(base()+'/profile',S.profile)}

/* ---- helpers ---- */

let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.remove('on');void t.offsetWidth;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}
function totals(k){const d=day(k);return d.food.reduce((a,x)=>{const s=+x.sv||1;a.cal+=x.cal*s;a.p+=x.p*s;a.c+=x.c*s;a.f+=x.f*s;return a},{cal:0,p:0,c:0,f:0})}
function defaultMeal(){const h=new Date().getHours();return h<11?'Breakfast':h<15?'Lunch':h<21?'Dinner':'Snacks'}

/* ---- views ---- */

let view='today';
document.querySelectorAll('nav.tabs button').forEach(b=>b.addEventListener('click',()=>go(b.dataset.v)));
function go(v){view=v;
  document.querySelectorAll('nav.tabs button').forEach(b=>{if(b.dataset.v===v)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  ['today','work','prog','set'].forEach(x=>$('#v-'+x).classList.toggle('hid',x!==v));render();scrollTo(0,0)}
function core_shift(n){const d=parseKey(cur);d.setDate(d.getDate()+n);cur=keyOf(d);render()}
$('#prev').addEventListener('click',()=>core_shift(-1));
$('#next').addEventListener('click',()=>core_shift(1));
/* header: tap the date to jump back to today; hairline once scrolled */
$('#dlabel').addEventListener('click',e=>{if(e.target.closest('button')&&cur!==keyOf(new Date())){cur=keyOf(new Date());render()}});
addEventListener('scroll',()=>$('header.top').classList.toggle('scrolled',scrollY>4),{passive:true});

function render(){
  const today=keyOf(new Date());const y=new Date();y.setDate(y.getDate()-1);const d=parseKey(cur);
  const sub=d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
  const main=cur===today?'Today':'Yesterday';
  $('#dlabel').innerHTML=cur===today?`<span><i class="today-dot"></i>${esc(main)}</span><small>${esc(sub)}</small>`
    :`<button type="button" aria-label="${esc(sub)}. Go back to today"><span>${esc(cur===keyOf(y)?main:sub)}</span><small>back to today</small></button>`;
  $('#next').disabled=cur>=today;
  if(view==='today')renderToday();if(view==='work')renderWork();if(view==='prog')renderProg();if(view==='set')renderSet();
}

/* ---- sheet ---- */

let core_last=null;
function sheet(title,html){const was=$('#sheet').classList.contains('on');if(!was)core_last=document.activeElement;
  $('#sh-t').textContent=title;$('#sh-b').innerHTML=html;const sh=$('#sheet');sh.classList.add('on');sh.removeAttribute('aria-hidden');
  sh.querySelector('.pn').scrollTop=0;sh.querySelector('.pn').style.transform='';document.body.style.overflow='hidden';
  if(!was)setTimeout(()=>{if(sh.classList.contains('on')&&!sh.contains(document.activeElement))$('#sh-x').focus({preventScroll:true})},60)}
function close(){const sh=$('#sheet');if(!sh.classList.contains('on'))return;sh.classList.remove('on');sh.setAttribute('aria-hidden','true');
  sh.querySelector('.pn').style.transform='';document.body.style.overflow='';
  if(core_last&&document.contains(core_last))try{core_last.focus({preventScroll:true})}catch(e){}core_last=null}
$('#sh-x').addEventListener('click',close);$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet')close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
/* drag the grab handle down to dismiss */
(()=>{const g=$('#sh-g'),pn=$('#sheet .pn');let y0=null,dy=0;
  g.addEventListener('pointerdown',e=>{y0=e.clientY;dy=0;g.setPointerCapture(e.pointerId);pn.style.transition='none'});
  g.addEventListener('pointermove',e=>{if(y0===null)return;dy=Math.max(0,e.clientY-y0);pn.style.transform=`translateY(${dy}px)`});
  const up=()=>{if(y0===null)return;y0=null;pn.style.transition='';if(dy>90)close();else pn.style.transform=''};
  g.addEventListener('pointerup',up);g.addEventListener('pointercancel',up);})();

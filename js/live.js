/* ---- live.js: standalone app features ----
   Live camera barcode scanning, Open Food Facts + USDA food database lookup and search,
   on-device backup/restore, offline install. Loaded after scan.js so it can replace
   startScan / found / descSheet / loadZX. */

const LIVE_OFF='https://world.openfoodfacts.org';
const LIVE_FDC='https://api.nal.usda.gov/fdc/v1';
const LIVE_KEYK='mlt-v1-fdckey';
const live_key=()=>{try{return (localStorage.getItem(LIVE_KEYK)||'').trim()||'DEMO_KEY'}catch(e){return 'DEMO_KEY'}};
let live_stream=null,live_timer=0,live_zxr=null,live_hit=false;

/* ZXing ships with the app, so scanning works offline */
loadZX=function(){if(zx)return zx;zx=new Promise((res,rej)=>{if(window.ZXing)return res(window.ZXing);const s=document.createElement('script');s.src='vendor/zxing.min.js';s.onload=()=>window.ZXing?res(window.ZXing):(zx=null,rej(new Error('zxing load')));s.onerror=()=>{zx=null;s.remove();rej(new Error('zxing load'))};document.head.appendChild(s)});return zx};

function live_stop(){
  clearTimeout(live_timer);live_timer=0;
  try{live_zxr&&live_zxr.reset()}catch(e){}live_zxr=null;
  if(live_stream){live_stream.getTracks().forEach(t=>t.stop());live_stream=null}
}
/* stop the camera whenever the sheet closes, however it closes */
new MutationObserver(()=>{if(!$('#sheet').classList.contains('on'))live_stop()}).observe($('#sheet'),{attributes:true,attributeFilter:['class']});
document.addEventListener('visibilitychange',()=>{if(document.hidden)live_stop()});

const live_photoScan=startScan;
startScan=function(){
  live_stop();live_hit=false;
  sheet('Scan a barcode',`<div class="lv">
<div class="lv-cam" id="lv-cam"><video id="lv-v" playsinline muted autoplay></video>
<div class="lv-frame" aria-hidden="true"><span></span><i></i></div>
<p class="lv-msg" id="lv-msg" role="status">Starting the camera…</p>
<button type="button" id="lv-torch" class="lv-torch hid" aria-pressed="false" aria-label="Flashlight"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h10l-2 6H9z"/><path d="M9 9v11h6V9"/><path d="M12 13v2"/></svg></button></div>
<p class="note lv-tip">Hold the barcode inside the frame. It logs as soon as it's read.</p>
<form id="lv-f" class="sc-type"><input id="lv-num" inputmode="numeric" autocomplete="off" enterkeyhint="search" placeholder="Or type the numbers" aria-label="Barcode number"><button type="submit">Find</button></form>
<button type="button" class="ghost lv-alt" id="lv-photo">Use a photo instead</button></div>`);
  $('#lv-photo').addEventListener('click',()=>{live_stop();live_photoScan()});
  $('#lv-f').addEventListener('submit',e=>{e.preventDefault();const v=normBC($('#lv-num').value);if(v.length<6){$('#lv-num').focus();return}live_stop();found(v)});
  live_start();
};

async function live_start(){
  const msg=t=>{const m=$('#lv-msg');if(m)m.textContent=t};
  const v=$('#lv-v');if(!v)return;
  if(!navigator.mediaDevices?.getUserMedia){msg("This browser can't open the camera. Use a photo or type the numbers.");return}
  try{
    live_stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}});
  }catch(e){
    msg(e&&e.name==='NotAllowedError'?'Camera access is off. Allow it for this site in your phone settings, or use a photo.':"Couldn't open the camera. Use a photo or type the numbers.");return}
  if(!$('#sheet').classList.contains('on')||!$('#lv-v')){live_stop();return}
  v.srcObject=live_stream;try{await v.play()}catch(e){}
  msg('Looking for a barcode…');
  /* flashlight where the phone supports it */
  try{const tr=live_stream.getVideoTracks()[0];const caps=tr.getCapabilities?tr.getCapabilities():{};
    if(caps.torch){const b=$('#lv-torch');b.classList.remove('hid');b.addEventListener('click',async()=>{const on=b.getAttribute('aria-pressed')!=='true';try{await tr.applyConstraints({advanced:[{torch:on}]});b.setAttribute('aria-pressed',on)}catch(e){}})}}catch(e){}
  let native=null;
  if('BarcodeDetector' in window){try{const sup=await BarcodeDetector.getSupportedFormats();const want=['ean_13','ean_8','upc_a','upc_e'].filter(f=>sup.includes(f));if(want.length)native=new BarcodeDetector({formats:want})}catch(e){}}
  if(native){
    const loop=async()=>{if(!live_stream||live_hit)return;
      try{if(v.readyState>=2){const r=await native.detect(v);const c=r.find(x=>scan_checkOK(normBC(x.rawValue)));if(c)return live_got(c.rawValue)}}catch(e){}
      live_timer=setTimeout(loop,120)};
    loop();return}
  try{
    const Z=await loadZX();if(!live_stream)return;
    const hints=new Map();hints.set(Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.EAN_13,Z.BarcodeFormat.EAN_8,Z.BarcodeFormat.UPC_A,Z.BarcodeFormat.UPC_E]);hints.set(Z.DecodeHintType.TRY_HARDER,true);
    const rd=new Z.MultiFormatReader();rd.setHints(hints);
    const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});let n=0;
    const loop=()=>{if(!live_stream||live_hit)return;
      if(v.readyState>=2&&v.videoWidth){
        /* alternate the middle band (where the frame is) with the whole picture */
        const W=v.videoWidth,H=v.videoHeight,full=n++%3===2;
        const sx=full?0:W*.06,sy=full?0:H*.18,sw=full?W:W*.88,sh=full?H:H*.64,sc=Math.min(1,960/sw);
        cv.width=Math.round(sw*sc);cv.height=Math.round(sh*sc);cx.drawImage(v,sx,sy,sw,sh,0,0,cv.width,cv.height);
        try{const r=rd.decodeWithState(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv))));const t=r&&r.getText();if(t&&scan_checkOK(normBC(t)))return live_got(t)}catch(e){}
      }
      live_timer=setTimeout(loop,140)};
    loop();
  }catch(e){msg("The scanner couldn't start. Use a photo or type the numbers.")}
}
function live_got(code){
  if(live_hit)return;live_hit=true;
  try{navigator.vibrate&&navigator.vibrate(60)}catch(e){}
  $('#lv-cam')?.classList.add('got');
  setTimeout(()=>{live_stop();found(normBC(code))},250);
}

/* ---- food database ---- */
const live_num=v=>{const n=parseFloat(v);return isFinite(n)?n:null};
const live_r=n=>Math.max(0,Math.round((+n||0)*10)/10);
function live_fromOFF(p,bc){
  if(!p)return null;const n=p.nutriments||{};
  const brand=String(p.brands||'').split(',')[0].trim();
  let name=String(p.product_name_en||p.product_name||'').trim()||brand||'';
  if(brand&&name&&!name.toLowerCase().includes(brand.toLowerCase()))name=`${name} (${brand})`;
  const kS=live_num(n['energy-kcal_serving'])??(live_num(n.energy_serving)!=null?n.energy_serving/4.184:null);
  const k1=live_num(n['energy-kcal_100g'])??(live_num(n['energy_100g'])!=null?n['energy_100g']/4.184:null);
  let f;
  if(kS!=null&&live_num(n.proteins_serving)!=null)f={serving:String(p.serving_size||'1 serving').slice(0,40),cal:kS,p:n.proteins_serving,c:n.carbohydrates_serving,f:n.fat_serving};
  else if(k1!=null){const sq=live_num(p.serving_quantity);
    f=sq&&sq>0&&sq<2000?{serving:String(p.serving_size||sq+' g').slice(0,40),cal:k1*sq/100,p:(n.proteins_100g||0)*sq/100,c:(n.carbohydrates_100g||0)*sq/100,f:(n.fat_100g||0)*sq/100}
      :{serving:'100 g',cal:k1,p:n.proteins_100g,c:n.carbohydrates_100g,f:n.fat_100g}}
  if(!f)return {name:name.slice(0,80),nofacts:true};
  return {id:bc?'bc-'+bc:'off-'+(p.code||uid()),name:name.slice(0,80)||'Food',serving:f.serving,cal:live_r(f.cal),p:live_r(f.p),c:live_r(f.c),f:live_r(f.f),bc:bc||null,src:'Open Food Facts'};
}
async function live_get(url,ms=12000){
  const ac=new AbortController();const t=setTimeout(()=>ac.abort(),ms);
  try{const r=await fetch(url,{signal:ac.signal});if(r.status===429){const e=new Error('busy');e.busy=true;throw e}if(!r.ok&&r.status!==404)throw new Error('http '+r.status);return r.status===404?null:await r.json()}
  finally{clearTimeout(t)}
}
async function live_off(bc){
  const ids=[bc];if(bc.length===13&&bc[0]==='0')ids.push(bc.slice(1));
  for(const id of ids){
    const j=await live_get(`${LIVE_OFF}/api/v2/product/${encodeURIComponent(id)}.json?fields=code,product_name,product_name_en,brands,serving_size,serving_quantity,nutriments`);
    if(j&&j.status===1&&j.product)return live_fromOFF(j.product,bc);
  }
  return null;
}

const live_scanFound=found;
found=async function(bc){
  bc=normBC(bc);
  const mine=scan_lookup(bc);if(mine)return scan_quick(mine);
  sheet('Looking it up',`<div class="sc">${scan_wait('Checking the food database')}<p class="sc-code">${esc(bc)}</p></div>`);
  let f=null,off=false;
  try{f=await live_off(bc)}catch(e){off=true}
  if(!$('#sheet').classList.contains('on'))return;
  if(f&&!f.nofacts){scan_quick(f);const b=document.querySelector('.sc-badge');if(b&&b.lastChild)b.lastChild.textContent='From the food database';return}
  if(f&&f.nofacts){toast('Found it, but it has no nutrition facts yet');return entrySheet({bc,name:f.name})}
  if(off)toast("Couldn't reach the food database. Type the label in for now.");
  live_scanFound(bc);
};

/* ---- search (replaces describe-a-meal) ---- */
function live_fdcFood(x){
  const N=x.foodNutrients||[];
  const g=(ids,nums)=>{const h=N.find(n=>ids.includes(n.nutrientId)||nums.includes(String(n.nutrientNumber)));return h?+h.value||0:null};
  let cal=g([1008],['208']);if(cal==null)cal=g([2047,2048],['957','958']);
  const p=g([1003],['203']),c=g([1005],['205']),f=g([1004],['204']);
  if(cal==null||p==null)return null;
  let k=1,serving='100 g';
  if(x.dataType==='Branded'&&+x.servingSize>0&&/^(g|ml|grm|mlt)$/i.test(x.servingSizeUnit||'')){k=x.servingSize/100;serving=(x.householdServingFullText?x.householdServingFullText+' · ':'')+r0(x.servingSize)+(/ml|mlt/i.test(x.servingSizeUnit)?' ml':' g')}
  else{const m=(x.foodMeasures||[]).find(m=>m.gramWeight>0&&m.disseminationText&&!/not specified/i.test(m.disseminationText));if(m){k=m.gramWeight/100;serving=`${m.disseminationText} (${r0(m.gramWeight)} g)`}}
  let name=String(x.description||'Food');name=name.charAt(0)+name.slice(1).toLowerCase();
  if(x.brandName||x.brandOwner)name+=` (${String(x.brandName||x.brandOwner).split(',')[0].trim()})`;
  return {id:'fdc-'+x.fdcId,name:name.slice(0,80),serving:serving.slice(0,48),cal:live_r(cal*k),p:live_r(p*k),c:live_r((c||0)*k),f:live_r((f||0)*k),src:x.dataType==='Branded'?'USDA brand':'USDA'};
}
async function live_search(q){
  const off=live_get(`${LIVE_OFF}/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=20&fields=code,product_name,product_name_en,brands,serving_size,serving_quantity,nutriments`).then(j=>(j?.products||[]).map(p=>live_fromOFF(p,null)).filter(f=>f&&!f.nofacts&&f.name));
  const fdc=live_get(`${LIVE_FDC}/foods/search?api_key=${encodeURIComponent(live_key())}&query=${encodeURIComponent(q)}&pageSize=25&dataType=${encodeURIComponent('Foundation,SR Legacy,Survey (FNDDS),Branded')}`).then(j=>(j?.foods||[]).map(live_fdcFood).filter(Boolean));
  const [a,b]=await Promise.allSettled([fdc,off]);
  const seen=new Set(),out=[];
  /* basics first (USDA generic), then brands, interleaved so both show up */
  const A=a.status==='fulfilled'?a.value:[],B=b.status==='fulfilled'?b.value:[];
  for(let i=0;i<Math.max(A.length,B.length);i++)for(const f of [A[i],B[i]])if(f){const k=f.name.toLowerCase()+f.cal;if(!seen.has(k)){seen.add(k);out.push(f)}}
  return {list:out,usdaBusy:a.status==='rejected'&&a.reason?.busy,offFail:b.status==='rejected',usdaFail:a.status==='rejected'};
}
descSheet=function(){
  sheet('Search foods',`<div class="sc lv-s"><form id="ls-f" class="lv-sf" role="search"><input id="ls-q" type="search" enterkeyhint="search" autocomplete="off" placeholder="e.g. chicken breast, Quest bar, Big Mac" aria-label="Search foods"><button class="pri" type="submit">Search</button></form>
<div class="chips lv-chips">${['Chicken breast','Greek yogurt','White rice','Eggs','Oats','Banana','Salmon','Whey protein'].map(c=>`<button type="button" data-q="${c}">${c}</button>`).join('')}</div>
<div id="ls-o"></div></div>`);
  let res=[];
  const run=async q=>{q=q.trim();if(q.length<2)return;$('#ls-q').value=q;
    const mine=Object.values(S.foods).filter(f=>f&&f.name&&f.name.toLowerCase().includes(q.toLowerCase())).slice(0,5).map(f=>Object.assign({},f,{src:'My foods',fid:f.id}));
    $('#ls-o').innerHTML=scan_wait('Searching millions of foods');
    let r;try{r=await live_search(q)}catch(e){r={list:[],offFail:true,usdaFail:true}}
    if($('#ls-q')?.value.trim()!==q)return;
    res=mine.concat(r.list);
    const warn=r.usdaBusy?'<p class="note">The USDA search is busy. Add your own free key in Targets for more searches.</p>':(r.offFail&&r.usdaFail?'<p class="err">Couldn\'t reach the food database. Check your connection.</p>':'');
    $('#ls-o').innerHTML=warn+(res.length?`<p class="note">Tap a food to set the amount and add it.</p><div class="lv-list">${res.map((f,i)=>`<button type="button" class="lv-row" data-i="${i}"><span class="nm"><b>${esc(f.name)}</b><small>${esc(f.serving)} · P ${r0(f.p)} C ${r0(f.c)} F ${r0(f.f)}</small></span><span class="kc">${r0(f.cal)}<small>kcal</small></span><span class="lv-src">${esc(f.src||'')}</span></button>`).join('')}</div>`:(warn?'':'<p class="empty">No matches. Try fewer words, or type it in yourself.</p>'))+'<button type="button" class="ghost lv-alt" id="ls-man">Type it in myself</button>';
    $('#ls-man').addEventListener('click',()=>entrySheet({name:q}));
  };
  $('#ls-f').addEventListener('submit',e=>{e.preventDefault();run($('#ls-q').value)});
  document.querySelector('.lv-chips').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b)run(b.dataset.q)});
  $('#ls-o').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;const f=res[+b.dataset.i];if(!f)return;
    entrySheet({name:f.name,serving:f.serving,cal:f.cal,p:f.p,c:f.c,f:f.f,sv:1,bc:f.bc||null,fid:f.fid})});
  setTimeout(()=>$('#ls-q')?.focus(),80);
};

/* ---- backup / restore + USDA key ---- */
function live_bindData(){
  const bk=$('#live-bk'),rs=$('#live-rs'),rf=$('#live-rsf');
  if(bk&&!bk.dataset.b){bk.dataset.b=1;bk.addEventListener('click',()=>{
    const blob=new Blob([JSON.stringify({app:'sprout',v:1,saved:new Date().toISOString(),data:S})],{type:'application/json'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`sprout-backup-${keyOf(new Date())}.json`;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);toast('Backup downloaded')})}
  if(rs&&!rs.dataset.b){rs.dataset.b=1;rs.addEventListener('click',()=>{rf.value='';rf.click()});
    rf.addEventListener('change',async()=>{const file=rf.files[0];if(!file)return;
      try{const j=JSON.parse(await file.text());const d=j&&j.data?j.data:j;
        if(!d||typeof d!=='object'||(!d.days&&!d.foods&&!d.profile))throw 0;
        let nd=0;Object.entries(d.days||{}).forEach(([k,v])=>{if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&v){const cur0=S.days[k];
            if(!cur0){S.days[k]=v;nd++}else{const ids=new Set((cur0.food||[]).map(x=>x.id));const wid=new Set((cur0.workouts||[]).map(x=>x.id));
              cur0.food=(cur0.food||[]).concat((v.food||[]).filter(x=>!ids.has(x.id)));cur0.workouts=(cur0.workouts||[]).concat((v.workouts||[]).filter(x=>!wid.has(x.id)));const wt=new Set((cur0.water||[]).map(x=>x.id));cur0.water=(cur0.water||[]).concat((v.water||[]).filter(x=>!wt.has(x.id)));['weight','steps'].forEach(f=>{if(v[f]&&!cur0[f])cur0[f]=v[f]});nd++}}});
        Object.entries(d.foods||{}).forEach(([k,v])=>{if(v&&!S.foods[k])S.foods[k]=v});
        if(d.profile&&(!S.profile||S.profile.auto)){S.profile=d.profile;set_applyPlan()}
        mirror();render();toast(`Restored ${nd} day${nd===1?'':'s'}`);
      }catch(e){toast("That file isn't a Sprout backup")}})}
  /* paste from the old in-Claude version ("Copy all my data") also works via a text file; offer paste too */
  const card=$('#datanote')?.parentElement;
  if(card&&!$('#live-key')){card.insertAdjacentHTML('beforeend',`<details class="lv-key"><summary>Food search key (optional)</summary>
<p class="note">Food search uses the free USDA database with a shared key that allows only a few dozen searches an hour. Get your own free key at api.data.gov/signup (takes a minute), then paste it here.</p>
<p class="note"><a href="https://api.data.gov/signup/" target="_blank" rel="noopener">Get a free key</a></p>
<div class="row"><input id="live-key" autocomplete="off" placeholder="Paste your key" aria-label="USDA key" style="flex:1"><button type="button" id="live-keys">Save</button></div></details>`);
    $('#live-key').value=live_key()==='DEMO_KEY'?'':live_key();
    $('#live-keys').addEventListener('click',()=>{try{localStorage.setItem(LIVE_KEYK,$('#live-key').value.trim())}catch(e){}toast('Key saved')})}
}
live_bindData();

/* keep data from being cleared by the browser, and work offline once installed */
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
if('serviceWorker' in navigator&&location.protocol==='https:')window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

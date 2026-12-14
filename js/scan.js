/* ==== Scan + smart logging: barcode photo, typed barcode, snap a label, describe a meal ==== */

/* ---- camera via file input ---- */

let camCb=null;
function snap(cb){camCb=cb;const c=$('#cam');c.value='';c.click()}
$('#cam').addEventListener('change',e=>{const f=e.target.files[0];if(f&&camCb)camCb(f)});
function loadImg(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file);const i=new Image();i.onload=()=>res({img:i,url:u});i.onerror=rej;i.src=u})}
async function shrink(img,max=1280){const s=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));const c=document.createElement('canvas');c.width=r0(img.naturalWidth*s);c.height=r0(img.naturalHeight*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);return new Promise(r=>c.toBlob(b=>r({blob:b,url:c.toDataURL('image/jpeg',.7)}),'image/jpeg',.82))}

/* ---- little illustrations (inline SVG, colours come from CSS tokens) ---- */

const scan_ART={
  barcode:`<svg class="sc-art" viewBox="0 0 220 130" aria-hidden="true">
<rect x="34" y="14" width="152" height="102" rx="18" class="a-paper"/>
<g class="a-ink">${[0,6,9,15,21,24,30,36,39,45,51,57,60,66,72,75,81,87,90,96,102,105,111].map((x,i)=>`<rect x="${56+x}" y="34" width="${i%3===1?4:2.4}" height="${i%5===0?50:44}" rx="1"/>`).join('')}</g>
<g class="a-mute"><rect x="58" y="90" width="30" height="5" rx="2.5"/><rect x="94" y="90" width="30" height="5" rx="2.5"/><rect x="130" y="90" width="30" height="5" rx="2.5"/></g>
<g class="a-frame" fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 34V22a10 10 0 0110-10h14"/><path d="M174 12h14a10 10 0 0110 10v12"/><path d="M198 96v12a10 10 0 01-10 10h-14"/><path d="M46 118H32a10 10 0 01-10-10V96"/></g>
<rect class="a-beam" x="40" y="62" width="140" height="4" rx="2"/>
<g class="a-spark"><path d="M206 52l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><circle cx="12" cy="70" r="3"/></g>
</svg>`,
  label:`<svg class="sc-art" viewBox="0 0 220 130" aria-hidden="true">
<g transform="rotate(-4 110 65)"><rect x="62" y="8" width="96" height="116" rx="12" class="a-paper"/>
<rect x="74" y="20" width="56" height="8" rx="4" class="a-ink"/>
<rect x="74" y="34" width="72" height="3" rx="1.5" class="a-ink"/>
<g class="a-mute"><rect x="74" y="44" width="34" height="5" rx="2.5"/><rect x="74" y="56" width="44" height="5" rx="2.5"/><rect x="74" y="68" width="38" height="5" rx="2.5"/><rect x="74" y="80" width="48" height="5" rx="2.5"/><rect x="74" y="92" width="30" height="5" rx="2.5"/></g>
<rect x="128" y="44" width="18" height="5" rx="2.5" class="a-ink"/><rect class="a-pro" x="128" y="56" width="18" height="5" rx="2.5"/><rect class="a-carb" x="132" y="68" width="14" height="5" rx="2.5"/><rect class="a-fat" x="134" y="80" width="12" height="5" rx="2.5"/>
<rect x="74" y="106" width="72" height="3" rx="1.5" class="a-ink"/></g>
<g class="a-frame" fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M44 30V18a10 10 0 0110-10h12"/><path d="M154 8h12a10 10 0 0110 10v12"/><path d="M176 100v12a10 10 0 01-10 10h-12"/><path d="M66 122H54a10 10 0 01-10-10v-12"/></g>
<g class="a-spark"><path d="M196 40l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><circle cx="24" cy="86" r="3"/></g>
</svg>`,
  bowl:`<svg class="sc-art" viewBox="0 0 220 130" aria-hidden="true">
<g class="a-steam" fill="none" stroke-width="4" stroke-linecap="round"><path d="M92 34c-6-8 6-12 0-20"/><path d="M112 30c-6-8 6-12 0-20"/><path d="M132 34c-6-8 6-12 0-20"/></g>
<circle cx="86" cy="62" r="13" class="a-pro"/><circle cx="110" cy="58" r="14" class="a-carb"/><circle cx="134" cy="62" r="12" class="a-fat"/>
<path class="a-leaf" d="M118 52c10-14 26-12 30-10-4 12-18 18-30 10z"/>
<path class="a-paper" d="M50 66h120a6 6 0 016 6c0 26-28 44-66 44S44 98 44 72a6 6 0 016-6z"/>
<path class="a-ink" d="M80 120h60a4 4 0 010 8H80a4 4 0 010-8z"/>
<g class="a-face"><circle cx="96" cy="88" r="3.4"/><circle cx="124" cy="88" r="3.4"/><path d="M104 96q6 6 12 0" fill="none" stroke-width="3" stroke-linecap="round"/></g>
<g class="a-blush"><ellipse cx="88" cy="96" rx="6" ry="3.4"/><ellipse cx="132" cy="96" rx="6" ry="3.4"/></g>
</svg>`,
  sprout:`<svg class="sc-sprout" viewBox="0 0 64 64" aria-hidden="true"><path class="sp-pot" d="M18 44h28l-3 14a4 4 0 01-4 3H25a4 4 0 01-4-3z"/><rect class="sp-rim" x="15" y="40" width="34" height="7" rx="3.5"/>
<g class="sp-grow"><path class="sp-stem" d="M32 41V24" fill="none" stroke-width="3.5" stroke-linecap="round"/><path class="sp-l sp-l1" d="M32 30c-2-9-11-12-17-10 1 8 8 13 17 10z"/><path class="sp-l sp-l2" d="M32 26c2-9 11-13 18-11-1 9-9 14-18 11z"/></g></svg>`,
  cam:`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z"/><circle cx="12" cy="13" r="3.5"/></svg>`,
  leaf:`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15l-1-1zm2-1c3-4 6-7 10-9-4 1-8 4-10 9z"/></svg>`,
};

/* gentle loading block: growing sprout + dots */
function scan_wait(msg,sub){return `<div class="sc-wait" role="status" aria-live="polite">${scan_ART.sprout}<p class="sc-wait-t">${esc(msg)}<span class="sc-dots" aria-hidden="true"><i></i><i></i><i></i></span></p>${sub?`<p class="note">${esc(sub)}</p>`:''}</div>`}
/* friendly error card; buttons = [{id,label,pri}] */
function scan_oops(title,msg,btns=[]){return `<div class="sc-oops" role="alert"><svg class="sc-oops-i" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18"/><circle cx="14" cy="17" r="2.2" class="o-eye"/><circle cx="26" cy="17" r="2.2" class="o-eye"/><path d="M14 28q6-5 12 0" class="o-mouth"/></svg><div><b>${esc(title)}</b><p>${esc(msg)}</p></div></div>${btns.length?`<div class="sc-btns">${btns.map(b=>`<button type="button" id="${b.id}"${b.pri?' class="pri"':''}>${b.icon||''}${esc(b.label)}</button>`).join('')}</div>`:''}`}
const scan_errMsg=e=>e?.code==='rate_limited'?'Lots of requests just now. Give it a minute, then try again.':e?.code==='not_granted'?'Claude access is switched off for this app, so type it in instead.':'Something went wrong reading that. Try again, or type it in.';
function scan_claudeErr(e){if(e?.code==='not_granted'){sample=null;try{applyCaps()}catch(x){}}}
const scan_tick=()=>new Promise(r=>setTimeout(r,0));

/* ---- barcode decoding ---- */

let zx=null;
function loadZX(){if(zx)return zx;zx=new Promise((res,rej)=>{if(window.ZXing)return res(window.ZXing);const s=document.createElement('script');s.src='https://unpkg.com/@zxing/library@0.21.3/umd/index.min.js';s.onload=()=>window.ZXing?res(window.ZXing):(zx=null,rej(new Error('zxing missing')));s.onerror=()=>{zx=null;s.remove();rej(new Error('zxing load'))};document.head.appendChild(s)});return zx}
/* draw (a crop of) the image to a canvas, scaled so the long side is <= max, optionally turned 90deg */
function scan_canvas(img,max,crop,rot){
  const W=img.naturalWidth||img.width,H=img.naturalHeight||img.height;
  const sx=W*crop[0],sy=H*crop[1],sw=W*crop[2],sh=H*crop[3];
  const s=Math.min(1,max/Math.max(sw,sh)),w=Math.max(1,r0(sw*s)),h=Math.max(1,r0(sh*s));
  const c=document.createElement('canvas');c.width=rot?h:w;c.height=rot?w:h;
  const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);
  if(rot){g.translate(h,0);g.rotate(Math.PI/2)}
  g.drawImage(img,sx,sy,sw,sh,0,0,w,h);return c;
}
async function decode(img){
  /* 1. native detector (Android Chrome, Safari 17+ on some devices) */
  if('BarcodeDetector' in window){try{
    const want=['ean_13','ean_8','upc_a','upc_e','code_128'];let fm=want;
    try{const sup=await BarcodeDetector.getSupportedFormats();fm=want.filter(f=>sup.includes(f))}catch(e){}
    if(fm.length){const d=new BarcodeDetector({formats:fm});
      for(const src of [img,scan_canvas(img,1600,[0,0,1,1],false)]){try{const r=await d.detect(src);if(r&&r[0]&&r[0].rawValue)return r[0].rawValue}catch(e){}}}
  }catch(e){}}
  /* 2. ZXing: several sizes, a centre crop, two binarizers and a turned pass */
  const Z=await loadZX();
  const hints=new Map();hints.set(Z.DecodeHintType.TRY_HARDER,true);
  hints.set(Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.EAN_13,Z.BarcodeFormat.EAN_8,Z.BarcodeFormat.UPC_A,Z.BarcodeFormat.UPC_E,Z.BarcodeFormat.CODE_128]);
  const rd=new Z.MultiFormatReader();rd.setHints(hints);
  const FULL=[0,0,1,1],MID=[.15,.2,.7,.6];
  const tries=[[1200,FULL,0],[800,FULL,0],[1600,MID,0],[1600,FULL,0],[500,FULL,0],[1000,FULL,1],[1200,MID,1]];
  for(const [max,crop,rot] of tries){
    await scan_tick();
    let src;try{src=new Z.HTMLCanvasElementLuminanceSource(scan_canvas(img,max,crop,rot))}catch(e){continue}
    for(const B of [Z.HybridBinarizer,Z.GlobalHistogramBinarizer]){
      try{const r=rd.decodeWithState(new Z.BinaryBitmap(new B(src)));if(r&&r.getText())return r.getText()}catch(e){}
    }
  }
  return null;
}
/* digits only; UPC-A (12) -> EAN-13 with a leading 0; GTIN-14 with a leading 0 -> EAN-13.
   Same result as before for 12/13 digit codes, so saved 'bc-<code>' ids still match. */
const normBC=b=>{b=String(b??'').replace(/\D/g,'');if(b.length===14&&b[0]==='0')b=b.slice(1);return b.length===12?'0'+b:b};
/* GS1 check digit for EAN-8 / UPC-A / EAN-13 / GTIN-14 */
function scan_checkOK(b){if(![8,12,13,14].includes(b.length))return true;const d=b.split('').map(Number),last=d.pop();let s=0;d.reverse().forEach((n,i)=>s+=n*(i%2?1:3));return (10-s%10)%10===last}
function scan_lookup(bc){const ids=[bc];if(bc.length===13&&bc[0]==='0')ids.push(bc.slice(1));
  for(const i of ids)if(S.foods['bc-'+i])return S.foods['bc-'+i];
  return Object.values(S.foods).find(x=>x&&x.bc&&ids.includes(normBC(x.bc)))||null}

function startScan(){
  sheet('Scan a barcode',`<div class="sc">
<div class="sc-hero">${scan_ART.barcode}</div>
<ol class="sc-tips"><li><b>Get close</b>so the stripes fill the frame</li><li><b>Good light</b>and no glare</li><li><b>Hold still</b>so it's sharp</li></ol>
<button class="pri sc-big" id="sc-go" type="button">${scan_ART.cam}Take a photo of the barcode</button>
<div id="sc-out" class="sc-out"></div>
<div class="sc-or"><span>or type the numbers under the stripes</span></div>
<form id="sc-f" class="sc-type"><input id="sc-num" inputmode="numeric" autocomplete="off" enterkeyhint="search" placeholder="e.g. 0 12345 67890 5" aria-label="Barcode number"><button type="submit" id="sc-find">Find</button></form>
<p class="note sc-hint" id="sc-hint"></p></div>`);
  loadZX().catch(()=>{});
  const out=$('#sc-out');
  const shoot=()=>snap(async file=>{
    let url='';
    try{const L=await loadImg(file);url=L.url;
      out.innerHTML=`<div class="sc-reading"><img class="sc-thumb" src="${url}" alt="Your photo">${scan_wait('Reading the stripes')}</div>`;
      $('#sc-go').disabled=true;
      const code=await decode(L.img);
      {const g=$('#sc-go');if(g)g.disabled=false}
      if(!code){out.innerHTML=`<div class="sc-reading"><img class="sc-thumb dim" src="${url}" alt="Your photo">${scan_oops("Couldn't spot a barcode","Try again a little closer, in brighter light, or type the numbers below.",[{id:'sc-re',label:'Try another photo',pri:true,icon:scan_ART.cam}])}</div>`;$('#sc-re').addEventListener('click',shoot);return}
      found(normBC(code));
    }catch(e){{const g=$('#sc-go');if(g)g.disabled=false}
      out.innerHTML=scan_oops("That photo didn't open",e&&e.message==='zxing load'?"The barcode reader couldn't load. Check your connection, or type the numbers below.":"Try another photo, or type the numbers below.",[{id:'sc-re',label:'Try again',pri:true,icon:scan_ART.cam}]);$('#sc-re').addEventListener('click',shoot)}
  });
  $('#sc-go').addEventListener('click',shoot);
  $('#sc-num').addEventListener('input',()=>{$('#sc-hint').textContent=''});
  $('#sc-f').addEventListener('submit',e=>{e.preventDefault();const v=normBC($('#sc-num').value);
    if(v.length<6){$('#sc-hint').textContent='Type all the digits under the barcode (usually 12 or 13).';$('#sc-num').focus();return}
    if(!scan_checkOK(v)&&!$('#sc-f').dataset.warned){$('#sc-f').dataset.warned=1;$('#sc-hint').textContent="Hmm, that number doesn't add up. Double-check it, or tap Find again to use it anyway.";return}
    found(v)});
}

/* barcode decoded or typed: known -> one-tap add, unknown -> snap the label once */
function found(bc){
  bc=normBC(bc);
  const f=scan_lookup(bc);
  if(f)return scan_quick(f);
  const canSnap=!!(sample&&canImg);
  sheet('New barcode',`<div class="sc">
<div class="sc-hero">${scan_ART.label}</div>
<p class="sc-lead">This one's new to your pantry!</p>
<p class="sc-code">${esc(bc)}</p>
<ol class="sc-steps"><li><span>1</span>${canSnap?'Snap its nutrition label':'Type in its nutrition label'}</li><li><span>2</span>It's saved to My foods</li><li><span>3</span>Every scan after this logs it in one tap</li></ol>
${canSnap?`<button class="pri sc-big" id="nb-l" type="button">${scan_ART.cam}Snap the nutrition label</button>`:''}
<button id="nb-m" class="${canSnap?'ghost ':'pri '}sc-big" type="button">Type the label in</button>
${canSnap?'':'<p class="note">Photo reading needs Claude access; typing it in works just as well.</p>'}</div>`);
  if(canSnap)$('#nb-l').addEventListener('click',()=>startLabel(bc));
  $('#nb-m').addEventListener('click',()=>entrySheet({bc}));
}

/* one-tap add for a food already in the personal library */
function scan_quick(f){
  let sv=1,meal=MEALS.includes(pickMeal)?pickMeal:MEALS[0];
  sheet('Found it!',`<div class="sc">
<div class="sc-found"><span class="sc-badge">${scan_ART.leaf}In your pantry</span>
<h3 class="sc-fname">${esc(f.name)}</h3><p class="note">${esc(f.serving||'1 serving')} per serving</p>
<div class="sc-macros" id="q-mac"></div></div>
<div class="sc-sv"><span>Servings</span><div class="sc-step"><button type="button" id="q-m" aria-label="Fewer servings">&minus;</button><output id="q-n" aria-live="polite">1</output><button type="button" id="q-p" aria-label="More servings">+</button></div></div>
<div class="sc-meals" role="radiogroup" aria-label="Meal">${MEALS.map(m=>`<button type="button" role="radio" data-meal="${m}" aria-checked="${m===meal}">${m}</button>`).join('')}</div>
<button class="pri sc-big" id="q-add" type="button"></button>
<button class="ghost sc-big" id="q-ed" type="button">Change the details first</button></div>`);
  const draw=()=>{$('#q-n').textContent=r1(sv);$('#q-add').textContent=`Add to ${meal}`;
    $('#q-mac').innerHTML=`<span class="m-cal"><b>${r0(f.cal*sv)}</b>kcal</span><span class="m-p"><b>${r0(f.p*sv)}</b>protein</span><span class="m-c"><b>${r0(f.c*sv)}</b>carbs</span><span class="m-f"><b>${r0(f.f*sv)}</b>fat</span>`};
  draw();
  $('#q-m').addEventListener('click',()=>{sv=Math.max(.25,sv-(sv>1?.5:.25));draw()});
  $('#q-p').addEventListener('click',()=>{sv=sv+(sv>=1?.5:.25);draw()});
  document.querySelectorAll('.sc-meals [data-meal]').forEach(b=>b.addEventListener('click',()=>{meal=b.dataset.meal;document.querySelectorAll('.sc-meals [data-meal]').forEach(x=>x.setAttribute('aria-checked',x===b));draw()}));
  $('#q-ed').addEventListener('click',()=>{pickMeal=meal;entrySheet(Object.assign({},f,{fid:f.id,sv,meal}))});
  $('#q-add').addEventListener('click',()=>{
    const v={name:f.name,serving:f.serving||'1 serving',cal:+f.cal||0,p:+f.p||0,c:+f.c||0,f:+f.f||0};
    const d=day(cur);d.food.push(Object.assign({id:uid(),at:Date.now(),sv,meal,bc:f.bc||null},v));S.days[cur]=d;saveDay(cur);
    remember(Object.assign({},v,{bc:f.bc||null,fid:f.id}));pickMeal=meal;
    close();if(view!=='today')go('today');else render();toast(`Added ${f.name}`)});
}

/* ---- Claude: label + describe ---- */

function parseJSON(t){const m=String(t).match(/[\[{][\s\S]*[\]}]/);if(!m)throw new Error('no json');return JSON.parse(m[0])}
const numOr=v=>Math.max(0,r1(v));
function startLabel(bc){
  if(!sample||!canImg){toast('Photo reading is off here, so type it in');return entrySheet({bc:bc||null})}
  if(bc)return scan_labelShoot(bc);
  sheet('Snap a nutrition label',`<div class="sc">
<div class="sc-hero">${scan_ART.label}</div>
<ol class="sc-tips"><li><b>Flat and straight</b>with the whole panel in view</li><li><b>Show the name</b>if it's close by</li><li><b>No glare</b>on shiny wrappers</li></ol>
<button class="pri sc-big" id="lb-go" type="button">${scan_ART.cam}Take a photo of the label</button>
<p class="note sc-center">Claude reads the numbers, then you check them before adding.</p></div>`);
  $('#lb-go').addEventListener('click',()=>scan_labelShoot(null));
}
function scan_labelShoot(bc){
  snap(async file=>{
    let pic;
    try{const {img}=await loadImg(file);pic=await shrink(img)}catch(e){
      sheet('Snap a nutrition label',`<div class="sc">${scan_oops("That photo didn't open",'Try taking it again.',[{id:'lb-re',label:'Try again',pri:true,icon:scan_ART.cam},{id:'lb-m',label:'Type it in'}])}</div>`);
      $('#lb-re').addEventListener('click',()=>scan_labelShoot(bc));$('#lb-m').addEventListener('click',()=>entrySheet({bc:bc||null}));return}
    sheet('Reading your label',`<div class="sc"><img class="pic sc-pic" src="${pic.url}" alt="Your label photo"><div id="lb-o">${scan_wait('Claude is reading the numbers','This usually takes a few seconds.')}</div></div>`);
    const fail=(t,m)=>{const o=$('#lb-o');if(!o)return;o.innerHTML=scan_oops(t,m,[{id:'lb-re',label:'Try another photo',pri:true,icon:scan_ART.cam},{id:'lb-m',label:'Type it in'}]);
      $('#lb-re').addEventListener('click',()=>scan_labelShoot(bc));$('#lb-m').addEventListener('click',()=>entrySheet({bc:bc||null}))};
    try{
      const r=await sample(`This is a photo of a food package's nutrition facts label (it may also show the product name). Read it and reply with ONLY JSON:
{"name":"product name if visible, else a short description","serving":"serving size as printed, e.g. 1 bar (60g)","cal":number,"p":protein grams,"c":total carbohydrate grams,"f":total fat grams,"ok":true}
Use the per-serving column, not per container. If it is not a readable nutrition label, reply {"ok":false}.`,{images:[pic.blob],modelTier:'default'});
      if(!$('#lb-o'))return; /* sheet was closed or replaced meanwhile */
      const j=parseJSON(r.text);
      if(!j.ok)return fail("Couldn't find a label",'Make sure the Nutrition Facts panel is flat, sharp and fills the photo.');
      entrySheet({name:j.name||'',serving:j.serving||'1 serving',cal:numOr(j.cal),p:numOr(j.p),c:numOr(j.c),f:numOr(j.f),bc:bc||null},{pic:pic.url});
      toast(bc?'Check the numbers, then add. Next scan is one tap.':'Check the numbers, then add');
    }catch(e){scan_claudeErr(e);if(e?.code==='not_granted'){const o=$('#lb-o');if(o){o.innerHTML=scan_oops('Claude is switched off',scan_errMsg(e),[{id:'lb-m',label:'Type it in',pri:true}]);$('#lb-m').addEventListener('click',()=>entrySheet({bc:bc||null}))}return}
      fail("Couldn't read the label",scan_errMsg(e))}
  });
}

const scan_EX=['2 eggs, toast with butter, black coffee','Chicken burrito bowl, rice, beans, salsa','Protein shake with a banana and peanut butter'];
function descSheet(){
  if(!sample)return entrySheet({});
  sheet('Describe what you ate',`<form id="df" class="sc" novalidate>
<div class="sc-hero sc-hero-sm">${scan_ART.bowl}</div>
<label for="d-t" class="sc-lead">What was on your plate?</label>
<textarea id="d-t" rows="3" placeholder="e.g. chipotle bowl with double chicken, white rice, black beans, salsa, no cheese"></textarea>
<div class="sc-ex" aria-label="Examples">${scan_EX.map(x=>`<button type="button" class="sc-chip" data-ex="${esc(x)}">${esc(x)}</button>`).join('')}</div>
<p class="note">Amounts help: "6 oz chicken", "a big bowl", "2 slices".</p>
<button class="pri sc-big" type="submit" id="d-go">Estimate my macros</button>
<div id="d-o" aria-live="polite"></div></form>`);
  setTimeout(()=>{const t=$('#d-t');if(t)t.focus()},50);
  let items=[];
  document.querySelectorAll('#df [data-ex]').forEach(b=>b.addEventListener('click',()=>{$('#d-t').value=b.dataset.ex;$('#d-t').focus()}));
  const o=$('#d-o');
  const tot=()=>items.filter(i=>i.on).reduce((a,x)=>(a.cal+=x.cal,a.p+=x.p,a.c+=x.c,a.f+=x.f,a),{cal:0,p:0,c:0,f:0});
  const drawTot=()=>{const t=tot(),n=items.filter(i=>i.on).length;const e=$('#d-tot');if(e)e.innerHTML=`<span class="m-cal"><b>${r0(t.cal)}</b>kcal</span><span class="m-p"><b>${r0(t.p)}</b>protein</span><span class="m-c"><b>${r0(t.c)}</b>carbs</span><span class="m-f"><b>${r0(t.f)}</b>fat</span>`;
    const a=$('#d-add');if(a){a.disabled=!n;a.textContent=n?`Add ${n} item${n>1?'s':''} to ${$('#d-m').value}`:'Tick something to add'}};
  const row=x=>`<div class="sc-it${x.on?'':' off'}" data-id="${x.id}">
<label class="sc-chk"><input type="checkbox" ${x.on?'checked':''} data-on aria-label="Include ${esc(x.name)}"><span aria-hidden="true"></span></label>
<button type="button" class="sc-itb" data-tg aria-expanded="false"><span class="sc-itn">${esc(x.name)}</span><small>${esc(x.serving)} · P ${r0(x.p)} · C ${r0(x.c)} · F ${r0(x.f)}</small></button>
<span class="sc-kc">${r0(x.cal)}<small>kcal</small></span>
<div class="sc-ed hid"><div><label>Name<input data-k="name" value="${esc(x.name)}"></label></div><div><label>Portion<input data-k="serving" value="${esc(x.serving)}"></label></div>
<div class="sc-ed4">${[['cal','kcal'],['p','Protein'],['c','Carbs'],['f','Fat']].map(([k,l])=>`<label>${l}<input data-k="${k}" type="number" inputmode="decimal" min="0" step="any" value="${x[k]}"></label>`).join('')}</div></div></div>`;
  async function run(){
    const t=$('#d-t').value.trim();if(!t){$('#d-t').focus();return}
    if(!sample){o.innerHTML=scan_oops('Claude is switched off','You can still type the food in yourself.',[{id:'d-man',label:'Type it in',pri:true}]);$('#d-man').addEventListener('click',()=>entrySheet({}));return}
    $('#d-go').disabled=true;$('#df').classList.remove('has-res');o.innerHTML=scan_wait('Estimating your plate','Breaking it into items with typical portions.');
    try{const r=await sample(`Estimate the nutrition of this meal someone ate: """${t}"""
Split it into separate food items with realistic US portion sizes (use the portions they state). Reply with ONLY JSON:
{"items":[{"name":"short name","serving":"portion, e.g. 6 oz","cal":number,"p":protein g,"c":carbs g,"f":fat g}]}`,{modelTier:'default'});
      if(!$('#d-o'))return;
      items=(parseJSON(r.text).items||[]).map(i=>({id:uid(),name:String(i.name||'Item').slice(0,80),serving:String(i.serving||'1 serving').slice(0,40),cal:numOr(i.cal),p:numOr(i.p),c:numOr(i.c),f:numOr(i.f),on:true}));
      if(!items.length)throw new Error('empty');
      o.innerHTML=`<div class="sc-res"><p class="sc-res-h">${scan_ART.leaf}Here's my best guess</p><p class="note">Untick anything you didn't eat. Tap an item to fix its numbers.</p>
<div class="sc-list">${items.map(row).join('')}</div>
<div class="sc-macros sc-tot" id="d-tot"></div>
<div class="sc-meals" role="radiogroup" aria-label="Meal">${MEALS.map(m=>`<button type="button" role="radio" data-meal="${m}" aria-checked="${m===pickMeal}">${m}</button>`).join('')}</div>
<input type="hidden" id="d-m" value="${esc(MEALS.includes(pickMeal)?pickMeal:MEALS[0])}">
<button type="button" class="pri sc-big" id="d-add"></button>
<button type="button" class="ghost sc-big" id="d-again">Try a different description</button></div>`;
      drawTot();$('#df').classList.add('has-res');requestAnimationFrame(()=>{const h=o.querySelector('.sc-res');if(h)h.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
      $('#d-again').addEventListener('click',()=>{o.innerHTML='';$('#df').classList.remove('has-res');$('#d-t').focus();$('#d-t').select()});
      o.querySelectorAll('[data-meal]').forEach(b=>b.addEventListener('click',()=>{$('#d-m').value=b.dataset.meal;o.querySelectorAll('[data-meal]').forEach(x=>x.setAttribute('aria-checked',x===b));drawTot()}));
      $('#d-add').addEventListener('click',()=>{const meal=$('#d-m').value;const d=day(cur);const on=items.filter(i=>i.on&&i.name.trim());if(!on.length)return;
        on.forEach(i=>{const v={id:uid(),at:Date.now(),sv:1,meal,name:i.name.trim(),serving:i.serving.trim()||'1 serving',cal:i.cal,p:i.p,c:i.c,f:i.f};d.food.push(v);remember(v)});
        S.days[cur]=d;saveDay(cur);pickMeal=meal;close();go('today');toast(on.length>1?`Added ${on.length} items`:`Added ${on[0].name.trim()}`)});
    }catch(err){scan_claudeErr(err);if(!$('#d-o'))return;
      o.innerHTML=scan_oops(err?.message==='empty'||err?.message==='no json'?"Couldn't work that one out":'Hmm, that didn\'t work',err?.message==='empty'||err?.message==='no json'?'Try naming the foods and rough amounts.':scan_errMsg(err),[{id:'d-re',label:'Try again',pri:true},{id:'d-man',label:'Type it in'}]);
      $('#d-re').addEventListener('click',run);$('#d-man').addEventListener('click',()=>entrySheet({}))}
    finally{const g=$('#d-go');if(g)g.disabled=false}
  }
  $('#df').addEventListener('submit',e=>{e.preventDefault();run()});
  /* result list: tick, expand, edit (one set of listeners on the stable #d-o) */
  const itOf=el=>{const w=el.closest('[data-id]');return w&&items.find(i=>i.id===w.dataset.id)};
  o.addEventListener('change',e=>{if(!e.target.matches('[data-on]'))return;const it=itOf(e.target);if(!it)return;it.on=e.target.checked;e.target.closest('.sc-it').classList.toggle('off',!it.on);drawTot()});
  o.addEventListener('click',e=>{const b=e.target.closest('[data-tg]');if(!b)return;const w=b.closest('.sc-it'),ed=w.querySelector('.sc-ed');const open=ed.classList.toggle('hid');b.setAttribute('aria-expanded',String(!open));if(!open){const i=ed.querySelector('input');if(i)i.focus()}});
  o.addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;const it=itOf(e.target);if(!it)return;
    it[k]=k==='name'||k==='serving'?e.target.value.slice(0,k==='name'?80:40):numOr(e.target.value);
    const w=e.target.closest('.sc-it');w.querySelector('.sc-itn').textContent=it.name||'Item';w.querySelector('.sc-itb small').textContent=`${it.serving} · P ${r0(it.p)} · C ${r0(it.c)} · F ${r0(it.f)}`;w.querySelector('.sc-kc').firstChild.textContent=r0(it.cal);drawTot()});
}

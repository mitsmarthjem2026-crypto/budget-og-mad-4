// Budget og Mad – Blomster (version 225): plejeguide til mange slags planter + »Mine planter« med vandings-påmindelse.
// Data (planter, råd, fejlfinding) ligger i blomster-data.js. Alt gemmes kun på telefonen (D.blomster).

function BL(){if(!D.blomster||typeof D.blomster!=='object'||Array.isArray(D.blomster))D.blomster={};const b=D.blomster;
  if(!Array.isArray(b.mine))b.mine=[];b.mine=b.mine.filter(m=>m&&typeof m==='object'&&blPlante(m.pid));return b}
let blFane='alle',blGruppe='alle',blQ='';
function blPlante(pid){return BL_PLANTER.find(p=>p.id===pid)}
function blFoto(pid){return 'fotos/blomster/'+pid+'.jpg'}
// Billeder Søren selv har sendt (hel plante på lys baggrund) vises hele, ikke beskåret
function blHel(pid){const k=typeof BL_FOTO_KILDE==='object'&&BL_FOTO_KILDE[pid];return k&&!k[2]?' blhel':''}
function blSommer(){const m=new Date().getMonth();return m>=3&&m<=8}
// Antal dage mellem vanding lige nu (0 = hviler, vandes ikke om vinteren)
function blInterval(p){return blSommer()?p.vand[0]:p.vand[1]}
function blDageSiden(d){if(!d)return 999;const a=new Date(d+'T12:00:00'),b=new Date();b.setHours(12,0,0,0);return Math.round((b-a)/864e5)}
function blStatus(m){const p=blPlante(m.pid),iv=blInterval(p);
  if(!iv)return{n:99,tekst:'😴 Hviler udenfor – skal ikke vandes om vinteren',kl:'ok'};
  const s=blDageSiden(m.vandet),n=iv-s;
  if(!m.vandet)return{n:-1,tekst:'💧 Skriv, hvornår du sidst har vandet',kl:'nu'};
  if(n<0)return{n,tekst:'💧 Skal vandes! ('+(-n)+' '+(-n===1?'dag':'dage')+' over tiden)',kl:'nu'};
  if(n===0)return{n,tekst:'💧 Skal vandes i dag – mærk på jorden først',kl:'nu'};
  return{n,tekst:'✅ Næste vanding om ca. '+n+' '+(n===1?'dag':'dage'),kl:'ok'}}
function blomsterInfo(){const b=BL(),k=b.mine.filter(m=>blStatus(m).kl==='nu').length;
  return k?'💧 '+k+' '+(k===1?'plante skal':'planter skal')+' vandes':b.mine.length?'Alle dine planter har det godt':'Pas dine planter – '+BL_PLANTER.length+' slags'}

// ---------- Siden ----------
function blomsterSide(){const b=BL(),k=b.mine.filter(m=>blStatus(m).kl==='nu').length;
  setTimeout(blKobl,0);
  return `<div class="blhero"><div class="blh1">🌸 Blomster</div><div class="blh2">Sådan passer du dine planter, så de ikke dør</div>
  <div class="blh3">${b.mine.length?(k?`💧 ${k} af dine planter skal vandes`:`✅ Dine ${b.mine.length} planter har fået vand`):`${BL_PLANTER.length} slags planter · lys, vand, placering og gode råd`}</div></div>
  <div class="blfaner">${[['alle','🌿 Planter'],['mine','🪴 Mine'+(b.mine.length?' ('+b.mine.length+')':'')],['galt','🩺 Hvad er galt?'],['raad','📘 Gode råd']].map(([f,t])=>`<button class="${blFane===f?'on':''}" onclick="blFane='${f}';vis()">${t}</button>`).join('')}</div>
  ${blFane==='mine'?blMineFane():blFane==='galt'?blGaltFane():blFane==='raad'?blRaadFane():blAlleFane()}`}

function blAlleFane(){
  return `<input id="blsoeg" type="search" placeholder="🔍 Søg efter en plante, fx orkidé" value="${esc(blQ)}" autocomplete="off">
  <div class="blchips">${BL_GRUPPER.map(([g,t])=>`<button class="chip${blGruppe===g?' on':''}" onclick="blGruppe='${g}';vis()">${t}</button>`).join('')}</div>
  <div id="blliste">${blListe()}</div>`}
function blNorm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}
function blListe(){const q=blNorm(blQ.trim());
  const l=BL_PLANTER.filter(p=>(blGruppe==='alle'||(blGruppe==='ugiftig'?/^Ikke giftig/.test(p.giftig):p.gruppe.includes(blGruppe)))&&(!q||blNorm(p.navn+' '+p.latin+' '+p.kort).includes(q)));
  if(!l.length)return '<p class="muted" style="text-align:center;padding:20px">Ingen planter passer. Prøv et andet ord.</p>';
  return `<div class="blgrid">${l.map(p=>`<button class="blkort" onclick="blVis('${p.id}')"><div class="blfoto${blHel(p.id)}" style="background-image:url(${blFoto(p.id)})"></div>
    <div class="blinfo"><b>${esc(p.navn)}</b><small>${blSvaer(p.svaer)}</small><small>☀️ ${esc(p.lys)}</small></div></button>`).join('')}</div>`}
function blSvaer(n){return ['','🟢 Let','🟡 Middel','🔴 Svær'][n]||''}
function blKobl(){const s=document.getElementById('blsoeg');if(!s)return;s.oninput=()=>{blQ=s.value;const l=document.getElementById('blliste');if(l)l.innerHTML=blListe()}}

// ---------- En plante ----------
function blVis(pid){const p=blPlante(pid);if(!p)return;const har=BL().mine.some(m=>m.pid===pid),kd=typeof BL_FOTO_KILDE==='object'&&BL_FOTO_KILDE[pid];
  const afs=(ik,t,x)=>x?`<div class="blafs"><h3>${ik} ${t}</h3><p>${esc(x)}</p></div>`:'';
  dlgin.innerHTML=`<div class="dfoto blstor${blHel(pid)}" style="background-image:url(${blFoto(pid)})"></div>
  ${kd?`<p class="muted" style="font-size:14px;margin:4px 0 0">Foto: ${kd[2]?`<a href="${esc(kd[2])}" target="_blank" rel="noopener">${esc(kd[0])}</a> · ${esc(kd[1])} (gjort mindre)`:esc(kd[0])}</p>`:''}
  ${(p.ekstra||[]).length?`<div class="blekstra">${p.ekstra.map(e=>`<div style="background-image:url(${blFoto(e)})" onclick="this.closest('dialog').querySelector('.dfoto').style.backgroundImage='url(${blFoto(e)})'"></div>`).join('')}<div style="background-image:url(${blFoto(pid)})" onclick="this.closest('dialog').querySelector('.dfoto').style.backgroundImage='url(${blFoto(pid)})'"></div></div>`:''}
  <h2 style="margin:10px 0 0">${esc(p.navn)}</h2><p class="muted" style="margin:2px 0 10px;font-style:italic">${esc(p.latin)}</p>
  <div class="blfakta"><span>${blSvaer(p.svaer)}<small>at passe</small></span><span>☀️<small>${esc(p.lys)}</small></span><span>💧<small>${p.vand[1]?`Sommer: hver ${p.vand[0]}. dag<br>Vinter: hver ${p.vand[1]}. dag`:`Sommer: ca. hver ${p.vand[0]}. dag<br>Vinter: hviler`}</small></span></div>
  ${p.giftig?(/^Ikke giftig/.test(p.giftig)?`<div class="blgift ok">🐾 ${esc(p.giftig)}</div>`:`<div class="blgift">⚠️ ${esc(p.giftig)}</div>`):''}
  <p style="font-size:18px">${esc(p.kort)}</p>
  ${afs('📍','Hvor skal den stå?',p.placering)}${afs('💧','Sådan vander du',p.vanding)}${afs('🪴','Jord og potte',p.jord)}${afs('🧪','Gødning',p.goedning)}${afs('❄️','Om vinteren',p.vinter)}
  ${p.problemer&&p.problemer.length?`<div class="blafs"><h3>🩺 Hvis den ser syg ud</h3>${p.problemer.map(([t,r])=>`<div class="blprob"><b>${esc(t)}</b><span>${esc(r)}</span></div>`).join('')}</div>`:''}
  ${p.tip?`<div class="bltip">💡 <b>Godt tip:</b> ${esc(p.tip)}</div>`:''}
  <div class="row" style="margin-top:16px">${har?`<button class="b" onclick="dlg.close();blFane='mine';gaaTil('blomster')">🪴 Se den under Mine planter</button>`:`<button class="b" onclick="blTilfoej('${p.id}')">🪴 Jeg har den – føj til Mine planter</button>`}<button class="l" onclick="dlg.close()">Luk</button></div>`;
  if(!dlg.open)dlg.showModal();dlgin.scrollTop=0}

// ---------- Mine planter ----------
function blTilfoej(pid){const b=BL();b.mine.push({id:'b'+Date.now().toString(36),pid,vandet:iso(new Date())});save();dlg.close();
  blFane='mine';if(side==='blomster')vis();toast('🪴 '+blPlante(pid).navn.split(' (')[0]+' er føjet til Mine planter – vi regner med, at du har vandet i dag')}
function blVandet(id){const m=BL().mine.find(x=>x.id===id);if(!m)return;const foer=m.vandet;m.vandet=iso(new Date());save();vis();
  toast('💧 Vandet i dag',()=>{m.vandet=foer;save();vis()})}
function blVandetDag(id,v){const m=BL().mine.find(x=>x.id===id);if(!m||!/^\d{4}-\d\d-\d\d$/.test(v))return;if(v>iso(new Date()))v=iso(new Date());m.vandet=v;save();vis()}
function blFjern(id){const b=BL(),i=b.mine.findIndex(x=>x.id===id);if(i<0)return;const m=b.mine[i];b.mine.splice(i,1);save();vis();
  toast(blPlante(m.pid).navn.split(' (')[0]+' er fjernet',()=>{BL().mine.splice(i,0,m);save();vis()})}
function blVandAlle(){const b=BL(),l=b.mine.filter(m=>blStatus(m).kl==='nu');if(!l.length)return;const foer=l.map(m=>m.vandet);l.forEach(m=>m.vandet=iso(new Date()));save();vis();
  toast('💧 '+l.length+(l.length===1?' plante':' planter')+' er vandet',()=>{l.forEach((m,i)=>m.vandet=foer[i]);save();vis()})}
function blMineFane(){const b=BL();
  if(!b.mine.length)return `<div class="card" style="text-align:center"><div style="font-size:48px">🪴</div><p><b>Du har ikke tilføjet nogen planter endnu.</b></p><p class="muted">Find dine planter under »Planter«, og tryk »Jeg har den«. Så holder appen styr på, hvornår de skal have vand.</p><button class="b" onclick="blFane='alle';vis()">🌿 Find mine planter</button></div>`;
  const l=b.mine.map(m=>({m,p:blPlante(m.pid),s:blStatus(m)})).sort((a,c)=>a.s.n-c.s.n),nu=l.filter(x=>x.s.kl==='nu').length;
  return `${nu>1?`<button class="b" style="width:100%;margin-bottom:12px;min-height:48px" onclick="blVandAlle()">💧 Jeg har vandet alle ${nu}, der trængte</button>`:''}
  <p class="muted" style="margin:0 0 10px;font-size:15px">${blSommer()?'☀️ Det er sommer-halvåret: planterne vokser og drikker mere.':'❄️ Det er vinter-halvåret: planterne hviler og skal have mindre vand. Mærk altid på jorden først.'}</p>
  ${l.map(({m,p,s})=>`<div class="blmin ${s.kl}"><div class="blmfoto${blHel(p.id)}" style="background-image:url(${blFoto(p.id)})" onclick="blVis('${p.id}')"></div>
    <div class="blmtxt"><b>${esc(p.navn)}</b><span class="blst">${s.tekst}</span>
    <small>Sidst vandet: <input type="date" value="${esc(m.vandet||'')}" max="${iso(new Date())}" onchange="blVandetDag('${m.id}',this.value)"></small>
    <div class="row" style="gap:6px;margin-top:6px"><button class="b" onclick="blVandet('${m.id}')">💧 Vandet i dag</button><button class="l" onclick="blVis('${p.id}')">📖 Guide</button><button class="l" onclick="blFjern('${m.id}')" title="Fjern">🗑️</button></div></div></div>`).join('')}`}

// ---------- Hvad er galt? + Gode råd ----------
function blGaltFane(){return `<p class="muted" style="margin:0 0 10px">Tryk på det, din plante viser:</p>
  ${BL_GALT.map(([e,t,r])=>`<details class="blgalt"><summary><span>${e}</span> ${esc(t)}</summary><p>${esc(r)}</p></details>`).join('')}`}
function blRaadFane(){return `<div class="card blregel"><b>Den vigtigste regel:</b> Flere planter dør af FOR MEGET vand end af for lidt. Mærk altid på jorden, før du vander.</div>
  <div class="blraad">${BL_RAAD.map(([e,t,r])=>`<div><span>${e}</span><b>${esc(t)}</b><p>${esc(r)}</p></div>`).join('')}</div>`}

// ---------- Udseende ----------
(function(){const s=document.createElement('style');s.id='blomster-look';s.textContent=`
.blhero{background:linear-gradient(135deg,#16a34a 0%,#65a30d 50%,#db2777 100%);color:#fff;border-radius:18px;padding:18px;margin-bottom:12px}
.blh1{font-size:26px;font-weight:800}.blh2{font-size:17px;font-weight:600;margin-top:2px}.blh3{font-size:15px;opacity:.92;margin-top:8px}
.blfaner{display:flex;gap:6px;margin-bottom:12px;flex-wrap:wrap}.blfaner button{flex:1 1 40%;font:inherit;font-weight:600;border:1px solid var(--line);background:var(--card,#fff);color:var(--txt);border-radius:12px;padding:10px 4px;cursor:pointer;min-height:48px}
.blfaner button.on{background:#166534;color:#fff;border-color:#166534}
#blsoeg{width:100%;background:var(--card);color:var(--txt);box-sizing:border-box;font:inherit;padding:12px 14px;border-radius:14px;border:1px solid var(--line);margin-bottom:10px}
.blchips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}.blchips .chip.on{background:#166534;color:#fff}
.blgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}
.blkort{font:inherit;text-align:left;border:0;padding:0;background:var(--card,#fff);color:var(--txt);border-radius:16px;overflow:hidden;cursor:pointer;box-shadow:var(--skygge,0 2px 8px rgba(0,0,0,.08));display:flex;flex-direction:column;transition:transform .15s}
.blkort:active{transform:scale(.97)}.blkort:hover{transform:translateY(-2px)}
.blfoto{height:130px;background:linear-gradient(135deg,#bbf7d0,#fbcfe8);background-size:cover;background-position:center}
.blinfo{padding:10px;display:flex;flex-direction:column;gap:2px}.blinfo b{font-size:16px;line-height:1.2}.blinfo small{font-size:14px;color:var(--muted)}
.blstor{background-color:#dcfce7}
.blekstra{display:flex;gap:8px;margin-top:8px}.blekstra div{width:72px;height:72px;border-radius:12px;background:#fff center/cover;cursor:pointer;box-shadow:var(--skygge,0 2px 8px rgba(0,0,0,.08))}
.blhel{background-color:#fff!important;background-size:contain!important;background-repeat:no-repeat}.dfoto.blhel{height:280px}
.blfakta{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;margin-bottom:10px}
.blfakta span{background:#f0fdf4;border-radius:12px;padding:8px 4px;font-size:18px;display:flex;flex-direction:column;gap:2px}.blfakta small{font-size:14px;color:#374151;line-height:1.25}
.blgift{background:#fef3c7;color:#78350f;border-radius:12px;padding:10px 12px;margin:6px 0;font-size:16px}.blgift.ok{background:#dcfce7;color:#14532d}
.blafs h3{margin:14px 0 4px;font-size:19px}.blafs p{margin:0;line-height:1.5}
.blprob{display:flex;flex-direction:column;background:#fff7ed;border-radius:12px;padding:8px 12px;margin-top:6px}.blprob span{line-height:1.45}
.bltip{background:#ecfdf5;border-left:4px solid #16a34a;border-radius:10px;padding:10px 12px;margin-top:14px;line-height:1.45}
.blmin{display:flex;gap:12px;background:var(--card,#fff);border-radius:16px;padding:10px;margin-bottom:10px;box-shadow:var(--skygge,0 2px 8px rgba(0,0,0,.08));border-left:6px solid #16a34a}
.blmin.nu{border-left-color:#0284c7;background:#f0f9ff}
.blmfoto{flex:0 0 84px;height:84px;border-radius:12px;background:#dcfce7 center/cover;cursor:pointer}
.blmtxt{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0}.blst{font-weight:700;font-size:16px}.blmin.nu .blst{color:#0369a1}
.blmtxt small{color:var(--muted);font-size:14px}.blmtxt input[type=date]{font:inherit;font-size:14px;border:1px solid var(--line);border-radius:8px;padding:2px 6px}
.blgalt{background:var(--card,#fff);border-radius:14px;margin-bottom:8px;box-shadow:var(--skygge,0 2px 8px rgba(0,0,0,.08))}
.blgalt summary{padding:14px;font-weight:700;cursor:pointer;font-size:17px}.blgalt summary span{font-size:22px;margin-right:6px}
.blgalt p{margin:0;padding:0 14px 14px;line-height:1.5}
.blregel{background:#fef3c7!important;color:#78350f}
.blraad{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}
.blraad>div{background:var(--card,#fff);border-radius:14px;padding:12px;box-shadow:var(--skygge,0 2px 8px rgba(0,0,0,.08))}
.blraad span{font-size:28px;display:block}.blraad b{font-size:17px}.blraad p{margin:4px 0 0;line-height:1.45}
.t-blomster{background-position:center 40%}
@media (max-width:760px){.t-blomster{grid-column:1/-1}}
@media (prefers-color-scheme:dark){.blfakta span{background:#14321f}.blfakta small{color:#d1d5db}.blgift{background:#3b2f0b;color:#fde68a}.blgift.ok{background:#14321f;color:#bbf7d0}.blprob{background:#3a2411}.bltip{background:#0f2a1d}.blmin.nu{background:#0c2533}.blregel{background:#3b2f0b!important;color:#fde68a}}
`;document.head.appendChild(s)})();

// Budget og Mad – delene snakker sammen (den lille app)
// Madplan og Indkøb viser, hvad der er tilbage til mad i Budget. Kun tal, der allerede er i appen.
function koblingTilbage() {
  if (typeof styringMaa === 'function' && !styringMaa('budget')) return '';
  var i = madPeriodeInfo();
  if (!i || !i.aktiv) return '<button class="l" style="width:100%" onclick="gaaTil(\'budget\')">💰 Skriv dit madbudget i Budget</button>';
  var t = i.total - i.brugtFoer - i.brugtIdag;
  return '<div class="row"><span style="flex:1">💰 Tilbage til mad: <b style="color:' + (t < 0 ? 'var(--warn)' : 'inherit') + '">' + kr(t) + '</b></span><button class="l" onclick="gaaTil(\'budget\')">Se budget</button></div>';
}
function koblingKort(h) { return h ? '<div class="card" style="margin-top:14px">' + h + '</div>' : '' }
function koblingMadplan() {
  var sum = 0, n = 0, med = 0;
  for (var i = 0; i < 7; i++) {
    var d = new Date(ugeStart); d.setDate(d.getDate() + i);
    var v = D.madplan[iso(d)], o = v && v.opskrift && D.opskrifter.find(function (x) { return x.id === v.opskrift });
    if (!o) continue;
    n++; var p = caPris(o, 2); if (p) { sum += p; med++ }
  }
  return koblingKort((med ? '<p style="margin:0 0 8px">🍽️ Ugens mad: <b>ca. ' + kr(sum) + '</b> for 2 personer <span class="muted">(' + med + ' af ' + n + (n === 1 ? ' ret' : ' retter') + ' har en ca. pris)</span></p>' : '') + koblingTilbage());
}
// ---------- Enkelt budget til mobilen (version 3) ----------
function enkeltBudget() {
  var md = budgetMd, navn = new Date(md + '-01').toLocaleDateString('da-DK', { month: 'long', year: 'numeric' });
  var iMd = function (x) { return x.dato.slice(0, 7) === md }, sum = function (l) { return l.reduce(function (s, x) { return s + x.belob }, 0) };
  var ind = D.budget.ind.filter(iMd), faste = D.budget.faste, kob = D.budget.udgifter.filter(iMd).sort(function (a, b) { return b.dato.localeCompare(a.dato) });
  var si = sum(ind), sf = sum(faste), sk = sum(kob), rest = si - sf - sk, mb = D.budget.maaned || 0;
  var dag = function (x) { return new Date(x.dato).toLocaleDateString('da-DK', { day: 'numeric', month: 'short' }) };
  var li = function (x, type, slet, under) { return `<li><span class="n">${esc(x.tekst)}${under ? `<br><small class="muted">${under(x)}</small>` : ''}</span><b>${kr(x.belob)}</b><button class="x" title="Ret" onclick="retPost('${type}','${x.id}')">✏️</button><button class="x" title="Slet" onclick="${slet}('${x.id}')">🗑️</button></li>` };
  var boks = function (titel, tal, felter, knap, liste, under) { return `<div class="card eb"><div class="ebt"><b>${titel}</b><b>${tal}</b></div>${under || ''}<div class="ebf">${felter}</div><button class="b" onclick="${knap}">+ Tilføj</button>${liste ? `<ul class="list">${liste}</ul>` : ''}</div>` };
  var belob = function (id) { return `<input type="text" inputmode="decimal" id="${id}" aria-label="Beløb" placeholder="kr">` };
  return `<div class="ebw"><div class="row" style="flex-wrap:nowrap;margin-bottom:10px"><button class="l" aria-label="Forrige måned" onclick="skiftMd(-1)">‹</button><h2 style="flex:1;text-align:center;margin:0;font-size:20px">${navn}</h2><button class="l" aria-label="Næste måned" onclick="skiftMd(1)">›</button></div>
  <div class="card ebrest"><div>Tilbage</div><div class="ebstor" style="color:${rest < 0 ? 'var(--warn)' : 'inherit'}">${kr(rest)}</div><div class="muted">${kr(si)} ind − ${kr(sf)} faste − ${kr(sk)} mad og køb</div></div>
  ${boks('💵 Penge ind', kr(si), '<input id="itekst" aria-label="Tekst" placeholder="Fx løn">' + belob('ibelob'), 'tilfojInd()', ind.map(function (x) { return li(x, 'ind', 'sletInd') }).join(''))}
  ${boks('🏠 Faste udgifter', kr(sf), '<input id="ftekst" aria-label="Tekst" placeholder="Fx husleje">' + belob('fbelob') + '<input type="hidden" id="fdag" value="">', 'tilfojFast()', faste.map(function (x) { return li(x, 'fast', 'sletFast') }).join(''), '<p class="muted ebp">Går fra hver måned.</p>')}
  <div class="card eb"><div class="ebt"><b>🍽️ Budget til mad</b><b>${mb ? kr(mb) : ''}</b></div><p class="muted ebp">${mb ? `Brugt ${kr(sk)} · Tilbage <b style="color:${mb - sk < 0 ? 'var(--warn)' : 'inherit'}">${kr(mb - sk)}</b>` : 'Hvor meget må du bruge på mad om måneden?'}</p>
  ${mb ? `<div class="bar"><i class="${sk > mb ? 'over' : ''}" style="width:${Math.min(100, sk / mb * 100)}%"></i></div>` : ''}<div class="ebf"><input type="text" inputmode="decimal" id="mbudget" aria-label="Budget til mad" value="${mb ? String(mb).replace('.', ',') : ''}" placeholder="kr pr. måned"><button class="l" onclick="setBudget()">Gem</button></div></div>
  ${boks('🛒 Mad og køb', kr(sk), `<input type="hidden" id="udato" value="${datoIMd()}"><input id="utekst" aria-label="Tekst" placeholder="Fx Netto">` + belob('ubelob'), 'tilfojUdgift()', kob.map(function (x) { return li(x, 'kob', 'sletUdgift', dag) }).join(''), '<p class="muted ebp">Det, du har købt fra Indkøb, kommer selv herind.</p>')}</div>`;
}
// ---------- Kun på mobil (version 3) – gælder ikke ejeren ----------
function kunMobil() {
  var pc = /^(Windows-PC|Mac|Linux-PC)/.test(enhedSlags()) && !!styrLoggetInd() && !erEjer() && styrStatus().ejer === false;
  var d = document.getElementById('kunmobil');
  if (pc && !d) { d = document.createElement('dialog'); d.id = 'kunmobil'; d.addEventListener('cancel', function (e) { e.preventDefault() }); d.innerHTML = '<div class="in" style="text-align:center"><div style="font-size:54px">📱</div><h2>Åbn appen på din mobil</h2><p>Budget og Mad virker kun på mobilen. Åbn det samme link på din telefon.</p></div>'; document.body.appendChild(d) }
  if (pc && !d.open) d.showModal();
  if (!pc && d) d.remove();
}
(function () {
  var st = document.createElement('style');
  st.textContent = '.ebw{max-width:640px;margin:0 auto}.ebrest{text-align:center}.ebstor{font-size:46px;font-weight:900;line-height:1.15}.ebt{display:flex;justify-content:space-between;gap:10px;font-size:19px}.ebp{margin:4px 0 0}.ebf{display:flex;gap:8px;margin:10px 0 8px}.ebf input{flex:2;min-width:0;min-height:48px;font-size:17px}.ebf input[inputmode]{flex:1}.ebf .l{min-height:48px}.eb>.b{width:100%;min-height:48px;font-size:17px}.eb .list{margin-top:8px}';
  document.head.appendChild(st);
  kunMobil(); setInterval(kunMobil, 2000);
})();
(function () {
  var m = SIDER.madplan, k = SIDER.indkob;
  SIDER.madplan = function () { return m.apply(SIDER, arguments) + koblingMadplan() };
  SIDER.budget = enkeltBudget; SIDER.budget._fold = true;
  SIDER.indkob = function () { return k.apply(SIDER, arguments) + koblingKort(koblingTilbage()) };
  if (side !== 'forside') vis();
})();

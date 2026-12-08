// Mad 4 · 📖 Mine opskrifter (version 206, 5. dec. 2026)
// Under ⚙️ Indstillinger vælger brugeren: »Alle«, »Kun de mest kendte« eller »Kun dem jeg vælger« (grupper). Standard: Alle.
// Egne og gemte (rettede/favorit) opskrifter vises ALTID. Søger man på en skjult ret: »Den findes – vil du have den med?« + »➕ Tilføj«.
// Valget meldes kun til Søren som et tal (v:opskr:…), og kun hvis brugeren har sagt ja til brugsstatistik.
// Søren kan tilbyde flere opskrifter med beskeden »📖 FLERE OPSKRIFTER« + »Grupper: …« – brugeren trykker selv »➕ Tilføj« eller »Nej tak«.
(function () {
  if (typeof STD_OPSKRIFTER !== 'object' || typeof opListe !== 'function') return;
  const VK = 'madapp-v1-opskrvalg', TILBUD = 'madapp-v1-opskrtilbud', EJ = typeof EJER === 'string' ? EJER : 'Søren';
  const e = s => (typeof esc === 'function' ? esc(s) : String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])));
  const LANDE = ['Afrika', 'Argentina', 'Brasilien', 'Caribien', 'England', 'Frankrig', 'Grækenland', 'Indien', 'Indonesien', 'Italien', 'Japan', 'Kinesisk', 'Korea', 'Marokko', 'Mellemøsten', 'Mexicansk & street food', 'Norge', 'Peru', 'Polen', 'Portugal', 'Spanien', 'Sverige', 'Thailand', 'Tyrkiet', 'Tyskland', 'USA', 'Ungarn', 'Vietnam', 'Østeuropa'];
  const har = (o, t) => (o.tags || []).indexOf(t) >= 0;
  const GRUPPER = [
    ['Danske', (typeof flagSVG === 'function' ? flagSVG('dk', 18) : '🇩🇰'), o => o.kat === 'Danske klassikere' || har(o, 'dansk')],
    ['Hurtige', '⏱️', o => o.kat === 'Æg & hurtigt' || har(o, 'hurtig') || (o.tid && o.tid <= 20)],
    ['Billige', '💰', o => o.kat === 'Billigt & sundt' || har(o, 'billig')],
    ['Sunde', '🥗', o => ['Slankemad', 'Salater', 'Billigt & sundt', 'Grønt & vegetar', 'Smoothies'].indexOf(o.kat) >= 0 || har(o, 'sund') || har(o, 'let')],
    ['Lande', '🌍', o => LANDE.indexOf(o.kat) >= 0],
    ['Jul', '🎄', o => /^Jul/.test(o.kat || '') || har(o, 'jul')],
    ['Kager og desserter', '🍰', o => ['Bagning & kager', 'Kage & dessert', 'Julebag'].indexOf(o.kat) >= 0 || har(o, 'dessert') || har(o, 'bagning')],
    ['Grill og airfryer', '🔥', o => /grill|airfryer|spyd|bbq|barbecue/i.test(o.navn)],
    ['Morgenmad', '🥣', o => har(o, 'morgenmad') || o.kat === 'Smoothies' || /morgenmad|grød|smoothie|pandekage|omelet|røræg|müsli|granola|havregryn/i.test(o.navn)]
  ];
  const GNAVNE = GRUPPER.map(g => g[0]);
  // »De mest kendte« = de håndskrevne klassikere (ikke de automatisk lavede varianter) + landenes nationalretter
  const NR = typeof NATIONALRET === 'object' ? NATIONALRET : {};
  const erKendt = o => (!/^(v|n24)-/.test(o.id)) || !!NR[o.id];
  const valg = () => { try { const v = JSON.parse(localStorage.getItem(VK) || 'null'); if (v && /^(alle|kendte|valgte)$/.test(v.mode)) return {mode: v.mode, grupper: (v.grupper || []).filter(g => GNAVNE.indexOf(g) >= 0), ekstra: v.ekstra || [], kendteMed: !!v.kendteMed} } catch (x) {} return {mode: 'alle', grupper: [], ekstra: []} };
  const gem = v => { localStorage.setItem(VK, JSON.stringify(v)); meld(v); synligCache = null };
  let synligCache = null;
  function synlig(o) {
    if (!erStd(o.id) || o.rettet) return true; // egne og rettede vises altid
    const fav = (D.indstil && D.indstil.fav) || []; if (fav.indexOf(o.id) >= 0) return true; // gemte (favoritter) vises altid
    const v = synligCache || (synligCache = valg());
    if (v.mode === 'alle' || v.ekstra.indexOf(o.id) >= 0) return true;
    if (v.mode === 'kendte') return erKendt(o);
    return GRUPPER.some(g => v.grupper.indexOf(g[0]) >= 0 && g[2](o));
  }
  window.opskriftSynlig = synlig;
  // Tæl (gemmes, så det ikke skal regnes hver gang)
  // v208: kun retter med ægte foto er med i listerne (resten kommer, når de får et foto) – så tællingen følger det
  const MED = typeof harEgteFoto === 'function' ? STD_OPSKRIFTER.filter(harEgteFoto) : STD_OPSKRIFTER; // tal for hovedlisten (mappen tælles for sig)
  const TAL = {alle: MED.length, kendte: MED.filter(erKendt).length};
  GRUPPER.forEach(g => TAL[g[0]] = MED.filter(g[2]).length);
  const ca = n => n < 100 ? String(n) : n >= 1000 ? 'ca. ' + (Math.round(n / 1000)).toLocaleString('da-DK') + '.000' : n >= 100 ? 'ca. ' + Math.round(n / 50) * 50 : String(n);

  // ---- Listen: skjul det, brugeren ikke har valgt ----
  const olFoer = opListe;
  // v209: mappen »📁 Flere opskrifter – billede kommer« (opVis.kat = '#billede'). Hovedlisten viser kun retter med ægte foto;
  // retterne uden foto ligger i mappen og kan bruges helt som normalt. Favoritter, »Mine« og søgning viser alt.
  const MAPPE = '#billede', iMappe = o => typeof iBilledMappe === 'function' && iBilledMappe(o);
  opListe = function () {
    let l = olFoer.apply(this, arguments); synligCache = null;
    const k = opVis.kat || '';
    if (k === MAPPE) l = l.filter(iMappe);
    else if (k !== '#fav' && k !== '#mine' && !(opVis.q || '').trim()) l = l.filter(o => !iMappe(o)); // søgning finder også retterne i mappen
    return valg().mode === 'alle' ? l : l.filter(window.opskriftSynlig);
  };
  window.opMappe = function (ind) { opVis.kat = ind ? MAPPE : ''; opVis.q = ''; opVis.n = 30; vis(); setTimeout(() => scrollTo(0, 0), 0) };
  if (typeof SIDER === 'object' && typeof SIDER.opskrifter === 'function') {
    const soFoer = SIDER.opskrifter;
    SIDER.opskrifter = function () {
      let h = soFoer.apply(this, arguments), i = typeof h === 'string' ? h.indexOf('<div id="opres">') : -1; if (i < 0) return h;
      // v225: første gang man åbner Opskrifter, vælger man selv, hvor mange opskrifter man vil have
      try { if (localStorage.getItem(VK) === null) setTimeout(() => { if (!dlg.open && localStorage.getItem(VK) === null) visOpskrValgFoerste() }, 400) } catch (x) {}
      // v225: man kan altid få flere – knappen står øverst, når man ikke ser alle
      if (valg().mode !== 'alle' && opVis.kat !== MAPPE) { // lige under søgefeltet, så den er nem at finde
        const sf = h.indexOf('id="opsoeg"'), sl = sf >= 0 ? h.indexOf('</div>', sf) + 6 : i;
        h = h.slice(0, sl) + `<button class="b" style="width:100%;margin:8px 0;min-height:48px" onclick="opskrFlere()">➕ Få flere opskrifter</button>` + h.slice(sl); i = h.indexOf('<div id="opres">') }
      const n = D.opskrifter.filter(iMappe).length; if (!n && opVis.kat !== MAPPE) return h;
      const knap = opVis.kat === MAPPE
        ? `<div class="card" style="margin:8px 0 12px;background:var(--felt)"><b style="font-size:18px">📁 Flere opskrifter – billede kommer</b><div class="muted" style="font-size:14px;margin:2px 0 8px">Gode retter, der bare ikke har fået et billede endnu. Du kan bruge dem helt som normalt.</div><button class="b ikmp" style="margin:0" onclick="opMappe(false)">‹ Tilbage til opskrifterne</button></div>`
        : `<button class="l ikmp" style="margin:8px 0 12px;text-align:left" onclick="opMappe(true)">📁 Flere opskrifter – billede kommer <span class="muted">(${n.toLocaleString('da-DK')})</span></button>`;
      return h.slice(0, i) + knap + h.slice(i);
    };
    for (const p in soFoer) SIDER.opskrifter[p] = soFoer[p];
  }
  // ---- Søgning: »Den findes – vil du have den med?« ----
  if (typeof opKort === 'function') {
    const okFoer = opKort;
    opKort = function () {
      let h = okFoer.apply(this, arguments);
      const q = (opVis.q || '').trim().toLowerCase(); if (!q || valg().mode === 'alle') return h;
      synligCache = null; const skjulte = D.opskrifter.filter(o => !window.opskriftSynlig(o) && !iMappe(o) && o.navn.toLowerCase().indexOf(q) >= 0).slice(0, 5);
      if (!skjulte.length) return h;
      return h + `<div class="card" style="margin-top:12px;background:var(--felt)"><b>🔎 Den findes – vil du have den med?</b><ul class="list" style="margin-top:6px">${skjulte.map(o => `<li><span class="n">${e(o.navn)}</span><button class="b" onclick="opskrTilfoej('${e(o.id)}')">➕ Tilføj</button></li>`).join('')}</ul></div>`;
    };
  }
  window.opskrTilfoej = function (id) { const v = valg(); if (v.ekstra.indexOf(id) < 0) v.ekstra.push(id); gem(v); if (typeof opTegn === 'function') opTegn(); (typeof toast === 'function' ? toast : alert)('Retten er nu med i dine opskrifter ✔') };

  // ---- Melding til Søren (kun tal, kun med samtykke) ----
  function meld(v) {
    try {
      if (!(typeof juraStatistikOK === 'function' && juraStatistikOK() && loginGemt() && loginGemt().kode && !(typeof erEjer === 'function' && erEjer()))) return;
      const K = 'madapp4-v1-steder', d = new Date(), dag = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const b = JSON.parse(localStorage.getItem(K) || '{}'); b[dag] = b[dag] || {};
      Object.keys(b[dag]).forEach(k => { if (/^v:opskr:/.test(k)) delete b[dag][k] });
      const nk = v.mode === 'valgte' ? 'v:opskr:' + (v.grupper.join('|') || 'ingen') : 'v:opskr:' + v.mode;
      b[dag][nk.slice(0, 120)] = 1; localStorage.setItem(K, JSON.stringify(b));
    } catch (x) {}
  }

  // ---- Indstillinger → »📖 Mine opskrifter« ----
  window.visMineOpskrifter = function () {
    const v = valg(), r = (m, t, u) => `<button class="${v.mode === m ? 'b' : 'l'}" style="width:100%;text-align:left;margin:4px 0;min-height:52px" onclick="opskrMode('${m}')">${v.mode === m ? '◉' : '○'} <b>${t}</b>${u ? `<br><span style="font-size:13px;opacity:.8">${u}</span>` : ''}</button>`;
    dlgin.innerHTML = `<h2>📖 Mine opskrifter</h2><p class="muted" style="margin-top:-6px">Vælg, hvor mange opskrifter du vil se. Dine egne og gemte opskrifter er der altid.</p>
      ${r('alle', 'Alle (' + ca(TAL.alle) + ')', 'Alt, hvad appen har')}
      ${r('kendte', 'Kun de mest kendte (' + ca(TAL.kendte) + ')', 'Klassikerne – mindre at bladre i')}
      ${r('valgte', 'Kun dem jeg vælger', 'Vælg de grupper, du kan lide')}
      ${v.mode === 'valgte' ? `<div class="chips" style="margin:8px 0">${GRUPPER.map(g => `<button class="chip ${v.grupper.indexOf(g[0]) >= 0 ? 'on' : ''}" onclick="opskrGruppe('${g[0]}')">${g[1]} ${e(g[0])}</button>`).join('')}</div>${v.grupper.length ? '' : '<p class="muted">Tryk på de grupper, du vil have med.</p>'}` : ''}
      ${v.mode !== 'alle' ? `<button class="l" style="width:100%;margin-top:8px;min-height:48px" onclick="opskrFlere()">➕ Få flere opskrifter</button>` : ''}
      ${v.ekstra.length ? `<p class="muted" style="font-size:13px">Du har selv tilføjet ${v.ekstra.length} ${v.ekstra.length === 1 ? 'ret' : 'retter'}.</p>` : ''}
      <div class="row" style="margin-top:12px"><button class="b" style="flex:1" onclick="dlg.close();if(typeof vis==='function')vis()">Færdig</button></div>`;
    if (!dlg.open) dlg.showModal();
  };
  // v225: valget første gang (Sørens ønske 8.12.2026: »mulighed for at vælge hvor mange opskrifter man vil have, og altid kunne få flere«)
  window.visOpskrValgFoerste = function () {
    const k = (m, ikon, t, u, anb) => `<button class="${anb ? 'b' : 'l'}" style="width:100%;text-align:left;margin:6px 0;min-height:64px;font-size:18px" onclick="opskrFoerste('${m}')">${ikon} <b>${t}</b>${anb ? ' <span style="font-size:13px;background:rgba(255,255,255,.25);border-radius:8px;padding:2px 6px">Anbefalet</span>' : ''}<br><span style="font-size:14px;opacity:.85">${u}</span></button>`;
    dlgin.innerHTML = `<h2>📖 Hvor mange opskrifter vil du have?</h2><p class="muted" style="margin-top:-6px">Du kan altid få flere senere.</p>
      ${k('kendte', '⭐', 'De mest kendte (' + ca(TAL.kendte) + ')', 'Klassikerne med billeder – nemt at finde rundt i', true)}
      ${k('valgte', '🎯', 'Vælg selv', 'Fx danske, hurtige, billige, jul eller kager')}
      ${k('alle', '📚', 'Alle (' + ca(TAL.alle) + ')', 'Alt, hvad appen har')}
      <p class="muted" style="font-size:14px;margin:10px 0 0">Du kan altid ændre det under ⚙️ Indstillinger → Mine opskrifter, eller trykke »➕ Få flere opskrifter« øverst i Opskrifter.</p>`;
    if (!dlg.open) dlg.showModal();
  };
  window.opskrFoerste = function (m) {
    const v = valg(); v.mode = m; if (m !== 'valgte') v.kendteMed = false; gem(v);
    if (m === 'valgte') { visMineOpskrifter(); return }
    dlg.close(); if (typeof vis === 'function') vis();
    (typeof toast === 'function' ? toast : alert)(m === 'alle' ? 'Du ser nu alle opskrifter ✔' : 'Du ser nu de mest kendte opskrifter ✔ Tryk »➕ Få flere opskrifter« for at få flere.');
  };
  window.opskrMode = m => { const v = valg(); v.mode = m; if (m !== 'valgte') v.kendteMed = false; gem(v); visMineOpskrifter() };
  window.opskrGruppe = g => { const v = valg(); const i = v.grupper.indexOf(g); if (i >= 0) v.grupper.splice(i, 1); else v.grupper.push(g); gem(v); visMineOpskrifter() };
  window.opskrFlere = function () {
    const v = valg(), mangler = GRUPPER.filter(g => v.mode !== 'valgte' || v.grupper.indexOf(g[0]) < 0);
    dlgin.innerHTML = `<h2>➕ Få flere opskrifter</h2><p class="muted" style="margin-top:-6px">Tryk på en gruppe for at få den med.</p>
      <ul class="list">${mangler.map(g => `<li><span class="n">${g[1]} <b>${e(g[0])}</b><br><span class="muted" style="font-size:13px">${ca(TAL[g[0]])} retter</span></span><button class="b" onclick="opskrFaa(['${g[0]}'])">➕ Tilføj</button></li>`).join('')}</ul>
      <div class="row" style="margin-top:10px"><button class="l" onclick="opskrMode('alle')">Vis alle (${ca(TAL.alle)})</button><button class="b" style="flex:1" onclick="visMineOpskrifter()">Tilbage</button></div>`;
    if (!dlg.open) dlg.showModal();
  };
  // Tilføj grupper (fra »Få flere« eller fra Sørens tilbud). Er man på »Kun de mest kendte«, beholdes klassikerne som ekstra gruppe-fri visning.
  window.opskrFaa = function (gl, stille) {
    const v = valg(); if (v.mode === 'alle') { if (!stille) visMineOpskrifter(); return }
    if (v.mode === 'kendte') { v.mode = 'valgte'; v.kendteMed = true }
    gl.forEach(g => { if (GNAVNE.indexOf(g) >= 0 && v.grupper.indexOf(g) < 0) v.grupper.push(g) }); gem(v);
    if (!stille) visMineOpskrifter();
  };
  // »Kun de mest kendte« + tilføjede grupper: klassikerne bliver ved med at være med
  window.opskriftSynlig = o => synlig(o) || !!((synligCache || (synligCache = valg())).kendteMed && erKendt(o));

  if (typeof visIndstillinger === 'function') {
    const viFoer = visIndstillinger;
    visIndstillinger = function () {
      viFoer.apply(this, arguments); if (dlgin.querySelector('#mineopskrknap')) return;
      const ref = dlgin.querySelector('#stilleboks') || dlgin.querySelector('h2'); if (!ref) return;
      const v = valg(), b = document.createElement('button'); b.className = 'l'; b.id = 'mineopskrknap'; b.style.cssText = 'width:100%;margin:8px 0;min-height:48px';
      b.textContent = '📖 Mine opskrifter · ' + (v.mode === 'alle' ? 'Alle' : v.mode === 'kendte' ? 'Kun de mest kendte' : 'Kun dem jeg vælger'); b.onclick = () => visMineOpskrifter(); ref.after(b);
    };
  }

  // ---- Sørens tilbud: »📖 FLERE OPSKRIFTER« / »Grupper: Jul, Kager og desserter« ----
  const tilbud = () => { try { return JSON.parse(localStorage.getItem(TILBUD) || '{}') } catch (x) { return {} } };
  const tilbudSaet = (id, s) => { const t = tilbud(); t[id] = s; localStorage.setItem(TILBUD, JSON.stringify(t)) };
  const hash = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return 'o' + (h >>> 0).toString(36) };
  function laesTilbud(tekst) {
    const l = String(tekst || '').split('\n'); if (!/^\s*📖\s*FLERE OPSKRIFTER/i.test(l[0] || '')) return null;
    const gl = l.map(x => x.match(/^\s*Grupper\s*:\s*(.+)$/i)).find(Boolean); if (!gl) return null;
    const grupper = gl[1].split(/[,|]/).map(s => s.trim()).map(s => GNAVNE.find(g => g.toLowerCase() === s.toLowerCase())).filter(Boolean);
    return grupper.length ? {id: hash(tekst), grupper} : null;
  }
  window.opskrTilbud = function (id, ja, gl) { if (ja) { const v = valg(); if (v.mode === 'alle') { tilbudSaet(id, 'har') } else { opskrFaa(gl, true); tilbudSaet(id, 'ja') } } else tilbudSaet(id, 'nej'); if (typeof hentMineBeskeder === 'function') hentMineBeskeder() };
  if (typeof beskedHtml === 'function') {
    const bhFoer = beskedHtml;
    beskedHtml = function (b) {
      const h = bhFoer.apply(this, arguments);
      if (!b || !b.fra_ejer || /spaerret/.test(h)) return h; // spærret af sikkerhedstjekket → aldrig knapper
      const t = laesTilbud(b.tekst); if (!t) return h;
      const st = tilbud()[t.id], navne = t.grupper.map(g => (GRUPPER.find(x => x[0] === g) || [])[1] + ' ' + g).join(', ');
      const top = `<div class="bsk" style="max-width:100%;background:var(--card);border:2px solid var(--line)"><b style="font-size:17px">📖 Flere opskrifter</b><div style="margin:4px 0 8px">${e(EJ)} tilbyder: ${e(navne)}</div>`;
      if (st === 'ja') return top + '<div style="font-weight:700;color:#1e8e4e">✔ Tilføjet til dine opskrifter</div></div>';
      if (st === 'har' || valg().mode === 'alle') return top + '<div class="muted">Du ser allerede alle opskrifter ✔</div></div>';
      if (st === 'nej') return top + '<div class="muted">Du sagde nej tak. Det er helt i orden.</div></div>';
      return top + `<div class="row"><button class="b" style="flex:1" onclick='opskrTilbud("${t.id}",true,${JSON.stringify(t.grupper).replace(/'/g, '')})'>➕ Tilføj</button><button class="l" onclick='opskrTilbud("${t.id}",false)'>Nej tak</button></div></div>`;
    };
  }

  // Tallet »48153 opskrifter« på forsiden og i toppen skal passe til det, brugeren har valgt
  if (typeof vis === 'function') {
    const visFoer = vis;
    vis = function () {
      const r = visFoer.apply(this, arguments);
      try {
        if (valg().mode !== 'alle') {
          const alle = D.opskrifter.length + ' opskrifter'; synligCache = null; const n = D.opskrifter.filter(window.opskriftSynlig).length;
          const w = document.createTreeWalker(document.getElementById('app') || document.body, NodeFilter.SHOW_TEXT); let t;
          while ((t = w.nextNode())) if (t.nodeValue.indexOf(alle) >= 0) t.nodeValue = t.nodeValue.replace(alle, n + (n === 1 ? ' opskrift' : ' opskrifter'));
        }
      } catch (x) {}
      return r;
    };
  }

})();

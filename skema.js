// Mad 4 · 📋 Spørgeskema fra Søren (version 206, 5. dec. 2026)
// Kontrolcentret sender et spørgeskema som en almindelig besked. Den skal først igennem de 5 sikkerhedstjek.
// Brugeren vælger selv, om de vil svare: »📤 Send svar« eller »Nej tak«. Svaret går igennem de 2 udgående tjek.
// Ingen pop-up og ingen lyd – skemaet ligger stille i beskederne (og natteroen gælder).
(function () {
  if (typeof beskedHtml !== 'function') return;
  const KEYS = 'madapp-v1-skemaer', EJ = typeof EJER === 'string' ? EJER : 'Søren';
  const e = s => (typeof esc === 'function' ? esc(s) : String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])));
  const status = () => { try { return JSON.parse(localStorage.getItem(KEYS) || '{}') } catch (x) { return {} } };
  const saet = (id, v) => { const s = status(); s[id] = {status: v, tid: Date.now()}; localStorage.setItem(KEYS, JSON.stringify(s)) };
  window._skemaSvar = window._skemaSvar || {};
  function laes(tekst) {
    const l = String(tekst || '').split('\n'), m = (l[0] || '').match(/^\s*📋\s*SPØRGESKEMA\s*#([a-z0-9]+)/i); if (!m) return null;
    const sp = []; let titel = '';
    for (let i = 1; i < l.length; i++) { const x = l[i].trim(); if (/^—/.test(x)) break; const q = x.match(/^(\d+)\)\s*(.+?)\s*\[(1-5|ja\/nej|tekst)\]\s*$/i); if (q) sp.push({n: +q[1], t: q[2], type: q[3].toLowerCase()}); else if (!titel && x) titel = x }
    return sp.length ? {id: m[1].toLowerCase(), titel, sp} : null;
  }
  function tegn(sk) {
    const st = status()[sk.id], svar = window._skemaSvar[sk.id] || {};
    if (st && st.status === 'svaret') return `<div class="bsk skema" style="max-width:100%"><b>📋 ${e(sk.titel || 'Spørgeskema')}</b><div style="margin-top:6px;font-weight:700;color:#1e8e4e">✔ Tak for dit svar</div></div>`;
    if (st && st.status === 'nej') return `<div class="bsk skema" style="max-width:100%"><b>📋 ${e(sk.titel || 'Spørgeskema')}</b><div class="muted" style="margin-top:6px">Du sagde nej tak. Det er helt i orden.</div></div>`;
    const felt = q => {
      const v = svar[q.n];
      if (q.type === '1-5') return `<div style="font-size:30px;letter-spacing:4px">${[1, 2, 3, 4, 5].map(k => `<button type="button" aria-label="${k} af 5" onclick="skemaSaet('${sk.id}',${q.n},${k})" style="border:0;background:none;font-size:30px;cursor:pointer;padding:0 2px">${v >= k ? '⭐' : '☆'}</button>`).join('')}</div>`;
      if (q.type === 'ja/nej') return `<div class="row">${['Ja', 'Nej'].map(k => `<button type="button" class="${v === k ? 'b' : 'l'}" onclick="skemaSaet('${sk.id}',${q.n},'${k}')">${k}</button>`).join('')}</div>`;
      return `<textarea rows="3" style="width:100%" placeholder="Skriv her (valgfrit)" oninput="skemaTekst('${sk.id}',${q.n},this.value)">${e(v || '')}</textarea>`;
    };
    return `<div class="bsk skema" style="max-width:100%;background:var(--card);border:2px solid var(--line)"><b style="font-size:17px">📋 ${e(sk.titel || 'Spørgeskema')}</b><div class="muted" style="font-size:13px;margin:2px 0 8px">Fra ${e(EJ)}. Du bestemmer selv, om du vil svare. Du kan springe spørgsmål over.</div>
      ${sk.sp.map(q => `<div style="margin:10px 0"><div style="font-weight:700">${q.n}) ${e(q.t)}</div>${felt(q)}</div>`).join('')}
      <div class="row" style="margin-top:10px"><button class="b" style="flex:1" onclick="skemaSend('${sk.id}')">📤 Send svar</button><button class="l" onclick="skemaNej('${sk.id}')">Nej tak</button></div></div>`;
  }
  const skemaer = {};
  const opdater = () => { if (typeof hentMineBeskeder === 'function') hentMineBeskeder() };
  window.skemaSaet = (id, n, v) => { (window._skemaSvar[id] = window._skemaSvar[id] || {})[n] = v; opdater() };
  window.skemaTekst = (id, n, v) => { (window._skemaSvar[id] = window._skemaSvar[id] || {})[n] = v };
  window.skemaNej = id => { saet(id, 'nej'); opdater() };
  window.skemaSend = async function (id) {
    const sk = skemaer[id], svar = window._skemaSvar[id] || {}; if (!sk) return;
    const linjer = sk.sp.filter(q => svar[q.n] !== undefined && String(svar[q.n]).trim() !== '').map(q => q.n + ') ' + String(svar[q.n]).trim());
    if (!linjer.length) { alert('Du har ikke svaret på noget endnu. Tryk »Nej tak«, hvis du ikke vil svare.'); return }
    const tekst = '📋 SVAR PÅ SPØRGESKEMA #' + id + '\n' + linjer.join('\n');
    if (typeof tjekUd === 'function' && tjekUd(tekst, []).fund.length) { alert('Dit svar indeholder noget, der ikke må sendes – fx en mail, et telefonnummer eller et link. Ret det venligst, og prøv igen. 🙂'); return }
    const g = typeof loginGemt === 'function' && loginGemt(); if (!g || !g.kode) { alert('Du skal være logget ind for at svare.'); return }
    try { const ok = await rpc('besked_send', {k: g.kode, tekst, billeder: []}); if (ok === true) { saet(id, 'svaret'); opdater() } else alert('Svaret blev ikke sendt. Prøv igen senere.') }
    catch (x) { alert('Svaret blev ikke sendt. Er du på internettet?') }
  };
  const bhFoer = beskedHtml;
  beskedHtml = function (b, mig) {
    const h = bhFoer.apply(this, arguments);
    if (!b || !b.fra_ejer || /spaerret/.test(h)) return h; // spærret af sikkerhedstjekket → vis aldrig formularen
    const sk = laes(b.tekst); if (!sk) return h;
    skemaer[sk.id] = sk; return tegn(sk);
  };
})();

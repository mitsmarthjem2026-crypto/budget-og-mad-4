// Mad 4 · 🧰 Fejlkoder (version 203, 5. dec. 2026) – PRÆCIS samme koder som Kontrolcentret (»Fejl og rettelser«).
// Hver fejl viser sin kode, fx »(fejlkode S-04)«, og en knap »🐞 Send fejlkoden til Søren«.
// Sikkerhedsfejl viser KUN koden – aldrig indhold. Ukendte fejl får X-00. »Mine fejlkoder« ligger under Indstillinger.
(function () {
  const NAVN = {'L-01': 'Forkert kode', 'L-02': 'Koden er brugt på en anden telefon', 'L-03': 'For mange forkerte forsøg', 'L-04': 'Koden er slukket', 'L-05': 'Glemt kode til kodelåsen på telefonen', 'L-06': 'Forkert app (fik Mit Køkken)',
    'S-01': 'Tjek 1 – form og dato', 'S-02': 'Tjek 2 – indhold', 'S-03': 'Tjek 3 – skjult kodning', 'S-04': 'Tjek 4 – billeder', 'S-05': 'Tjek 5 – afsender',
    'U-01': 'Opdateringen kunne ikke åbnes', 'U-02': 'Appen opdaterer ikke', 'N-01': 'Uden net', 'N-02': 'Serveren svarer ikke', 'D-01': 'Mine ting er væk', 'D-02': 'Telefonen er fuld / kan ikke gemme',
    'B-01': 'CSV-filen fra banken kan ikke læses', 'K-01': 'Kameraet virker ikke', 'K-02': 'Stregkoden kan ikke læses', 'A-01': 'AI / Claude virker ikke', 'X-00': 'Ukendt fejl'};
  window.FEJLKODER = NAVN;
  const LOG = 'madapp-v1-fejllog', EJ = typeof EJER === 'string' ? EJER : 'Søren';
  const e = s => (typeof esc === 'function' ? esc(s) : String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])));
  const hent = () => { try { return JSON.parse(localStorage.getItem(LOG) || '[]') } catch (x) { return [] } };
  window.fejlLog = function (kode, hvad) {
    if (!NAVN[kode]) kode = 'X-00'; const l = hent(), nu = Date.now();
    if (l.some(x => x.kode === kode && nu - x.tid < 10 * 60000)) return kode; // samme fejl inden for 10 min tælles én gang
    l.unshift({kode, hvad: String(hvad || NAVN[kode]).slice(0, 120), tid: nu}); try { localStorage.setItem(LOG, JSON.stringify(l.slice(0, 30))) } catch (x) {}
    return kode;
  };
  window.fejlSend = (kode, hvad) => typeof sendFejlrapport === 'function' && sendFejlrapport(hvad || NAVN[kode] || 'Ukendt fejl', NAVN[kode] || '', kode);
  window.visFejl = function (kode, tekst) {
    kode = fejlLog(kode, tekst);
    let b = document.getElementById('fejlboks'); if (!b) { b = document.createElement('div'); b.id = 'fejlboks'; b.style.cssText = 'position:fixed;left:12px;right:12px;bottom:90px;z-index:99999;background:#fff7ed;border:2px solid #f59e0b;border-radius:16px;padding:14px;box-shadow:0 8px 24px rgba(0,0,0,.2);font-size:16px;color:#222'; document.body.appendChild(b) }
    b.innerHTML = `<b>⚠️ ${e(tekst || 'Der er noget galt')} (fejlkode ${e(kode)}).</b> Kontakt ${e(EJ)}.<div class="row" style="margin-top:8px"><button class="l" onclick="fejlSend('${e(kode)}')">🐞 Send fejlkoden til ${e(EJ)}</button><button class="l" onclick="this.closest('#fejlboks').remove()">Luk</button></div>`;
  };
  // Tekster appen selv viser → kode
  const MOENSTRE = [[/Koden virker ikke/i, 'L-01'], [/brugt på en anden telefon/i, 'L-02'], [/for mange forkerte/i, 'L-03'], [/Din kode er lukket/i, 'L-04'], [/ikke internet|uden net/i, 'N-01'], [/Kan ikke tjekke koden|ikke sendes\. Er du på|svarer ikke/i, 'N-02'],
    [/ikke mere plads|ikke plads nok|kunne ikke gemmes/i, 'D-02'], [/CSV|kontoudtog|fil fra banken|Filen kunne ikke læses/i, 'B-01'], [/Kameraet kunne ikke|lov til kameraet/i, 'K-01'], [/findes ikke i Open Food Facts|Kunne ikke slå varen op|stregkode/i, 'K-02']];
  const kodeFor = t => { for (const [m, k] of MOENSTRE) if (m.test(t)) return k; return '' };
  // alert() → vis koden og log den
  const alertFoer = window.alert;
  window.alert = function (t) { t = String(t ?? ''); if (/fejlkode|🛡️|Fejlrapporten|fejlrapporter/i.test(t)) return alertFoer.call(window, t); const k = kodeFor(t); if (k) { fejlLog(k, NAVN[k]); t += '\n\n(fejlkode ' + k + ')' } return alertFoer.call(window, t) };
  // Login- og kamera-tekster, der skrives direkte på siden
  new MutationObserver(() => {
    ['logbesked', 'sstat', 'scanstat'].forEach(id => { const el = document.getElementById(id); if (!el || !el.textContent || /fejlkode/.test(el.textContent)) return; const k = kodeFor(el.textContent); if (k && !/Klar|Leder|Slår varen op|Starter/.test(el.textContent)) { fejlLog(k, NAVN[k]); el.textContent += ' (fejlkode ' + k + ')' } });
  }).observe(document.body, {subtree: true, childList: true, characterData: true});
  // Ukendte fejl i appen → X-00 (kun i loggen – intet indhold gemmes)
  window.addEventListener('error', ev => { try { fejlLog('X-00', 'Ukendt fejl i appen') } catch (x) {} });
  // »Mine fejlkoder« under Indstillinger
  window.visMineFejl = function () {
    const l = hent();
    dlgin.innerHTML = `<h2>🧰 Mine fejlkoder</h2><p class="muted" style="margin-top:-6px">Her står de seneste fejl. Send koden til ${e(EJ)}, så kan ${e(EJ)} hjælpe.</p>
     ${l.length ? `<ul class="list">${l.map((x, i) => `<li><span class="n"><b>${e(x.kode)}</b> · ${e(NAVN[x.kode] || x.hvad)}<br><span class="muted" style="font-size:13px">${e(new Date(x.tid).toLocaleString('da-DK', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}))}</span></span><button class="l" onclick="fejlSend('${e(x.kode)}')">🐞 Send</button></li>`).join('')}</ul>` : '<p class="muted">Ingen fejl endnu 👍</p>'}
     <div class="row" style="margin-top:10px">${l.length ? `<button class="l" onclick="localStorage.removeItem('${LOG}');visMineFejl()">Ryd listen</button>` : ''}<button class="b" style="flex:1" onclick="dlg.close()">Luk</button></div>`;
    if (!dlg.open) dlg.showModal();
  };
  if (typeof visIndstillinger === 'function') {
    const viFoer = visIndstillinger;
    visIndstillinger = function () { viFoer.apply(this, arguments); if (dlgin.querySelector('#minefejlknap')) return; const ref = dlgin.querySelector('#meldfejlknap') || dlgin.querySelector('h2'); if (!ref) return; const b = document.createElement('button'); b.className = 'l'; b.id = 'minefejlknap'; b.style.cssText = 'width:100%;margin:8px 0;min-height:48px'; const n = hent().length; b.textContent = '🧰 Mine fejlkoder' + (n ? ' (' + n + ')' : ''); b.onclick = () => visMineFejl(); ref.after(b) };
  }
})();

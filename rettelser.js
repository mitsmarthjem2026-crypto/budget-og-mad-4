// Mad 4 · ✏️ Rettelser eller fejl (version 210, 5. dec. 2026) – KUN i brugernes app (Mit Køkken sender aldrig noget).
// Brugeren vælger én af tre store knapper og skriver kort. Beskeden går som en almindelig besked til ejeren, og
// Kontrolcentret sorterer efter starten: »💡 FORSLAG: …«, »✏️ RETTELSE: …« eller »🐞 FEJLRAPPORT« (samme format som før).
// Kun tekst – ingen filer eller links. Beskeden skal igennem de udgående sikkerhedstjek. Højst 5 beskeder i timen.
// Ingen pop-op eller lyd hos nogen – det er brugeren selv, der sender. Brugerne ser aldrig hinandens beskeder.
(function () {
  if (typeof BRUGER_APP !== 'undefined' && !BRUGER_APP) return;
  if (typeof rpc !== 'function' || typeof visIndstillinger !== 'function') return;
  const EJ = typeof EJERNAVN === 'string' ? EJERNAVN : (typeof EJER === 'string' ? EJER : 'Søren');
  const e = s => (typeof esc === 'function' ? esc(s) : String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c])));
  const TYPER = {
    forslag: ['💡', 'Forslag', 'En idé til noget, der kan blive bedre', '💡 FORSLAG: ', 'Fx: Det ville være rart at kunne sortere efter pris'],
    rettelse: ['✏️', 'Rettelse', 'Noget står forkert og skal rettes', '✏️ RETTELSE: ', 'Fx: I opskriften på boller i karry står der 10 dl mælk'],
    fejl: ['🐞', 'Fejl', 'Noget virker ikke', '', 'Fx: Kalenderen viser ikke mine aftaler']
  };
  const KEY_R = 'madapp-v1-rettelser';
  let valgt = 'forslag';
  window.visRettelser = function (t) {
    if (t && TYPER[t]) valgt = t;
    const tt = TYPER[valgt];
    dlgin.innerHTML = `<h2>✏️ Rettelser eller fejl</h2><p class="muted" style="margin-top:-6px">Vælg, hvad det handler om, og skriv kort. ${e(EJ)} får beskeden. Skriv ikke mails, telefonnumre, links eller koder – så bliver den stoppet.</p>
      <div style="display:grid;gap:8px;margin:10px 0">${Object.keys(TYPER).map(k => { const x = TYPER[k]; return `<button class="${k === valgt ? 'b' : 'l'}" style="min-height:60px;text-align:left;font-size:18px" onclick="visRettelser('${k}')">${x[0]} <b>${x[1]}</b><br><span style="font-size:14px;opacity:.85">${x[2]}</span></button>` }).join('')}</div>
      <textarea id="rethvad" rows="4" maxlength="500" style="width:100%" placeholder="${e(tt[4])}"></textarea>
      <div class="row" style="margin-top:10px"><button class="b" style="flex:1;min-height:52px" onclick="sendRettelse()">📤 Send ${e(tt[1].toLowerCase())}</button><button class="l" onclick="dlg.close()">Annullér</button></div>`;
    if (!dlg.open) dlg.showModal();
    setTimeout(() => { const t = document.getElementById('rethvad'); if (t) t.focus() }, 50);
  };
  window.sendRettelse = async function () {
    const felt = document.getElementById('rethvad'), hvad = String(felt && felt.value || '').trim().slice(0, 500);
    if (!hvad) { alert('Skriv først et par ord om, hvad det handler om.'); return }
    if (valgt === 'fejl') { if (typeof sendFejlrapport === 'function') { await sendFejlrapport(hvad, '', ''); dlg.close() } return } // samme format som før: »🐞 FEJLRAPPORT …«
    const nu = Date.now(); let l = []; try { l = JSON.parse(localStorage.getItem(KEY_R) || '[]').filter(x => nu - x < 3600000) } catch (x) {}
    if (l.length >= 5) { alert('Du har sendt 5 beskeder den sidste time. Prøv igen lidt senere. 🙂'); return }
    const tekst = TYPER[valgt][3] + hvad + '\n(Mad 4, version ' + (typeof APP_VERSION !== 'undefined' ? APP_VERSION : '?') + ')';
    if (typeof tjekUd === 'function' && tjekUd(tekst, []).fund.length) { alert('Din besked indeholder noget, der ikke må sendes – fx en mail, et telefonnummer eller et link. Ret det venligst, og prøv igen.'); return }
    const g = typeof loginGemt === 'function' && loginGemt(); if (!g || !g.kode) { alert('Du skal være logget ind for at sende en besked.'); return }
    try {
      const ok = await rpc('besked_send', {k: g.kode, tekst, billeder: []});
      if (ok === true) { l.push(nu); localStorage.setItem(KEY_R, JSON.stringify(l)); dlg.close(); (typeof toast === 'function' ? toast : alert)(TYPER[valgt][0] + ' Tak! Din besked er sendt ✔') }
      else if (ok === false) {} // stoppet af sikkerhedstjekket – brugeren har allerede fået besked
      else alert('Beskeden kunne ikke sendes. Prøv igen senere.');
    } catch (x) { alert('Beskeden kunne ikke sendes. Er du på internettet?') }
  };
  // Knappen under ⚙️ Indstillinger: »🐞 Meld en fejl« bliver til »✏️ Rettelser eller fejl« (samme plads)
  const viFoer = visIndstillinger;
  visIndstillinger = function () {
    viFoer.apply(this, arguments);
    const k = dlgin.querySelector('#meldfejlknap');
    if (k) { k.textContent = '✏️ Rettelser eller fejl'; k.onclick = () => visRettelser('forslag') }
  };
})();

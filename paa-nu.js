// Mad 4 · 🟢 »På nu« (version 207, 5. dec. 2026) – så Søren i Kontrolcentret kan se, hvem der bruger appen lige nu (tid i sekunder).
// Sendes KUN når: appen er synlig, man er logget ind, ikke ejer, online og har sagt ja til brugsstatistik (juraStatistikOK).
// Der sendes KUN koden, navnet på stedet i appen (fx »opskrifter«) og app-versionen (så Søren kan se, hvem der har en gammel version) – aldrig indhold, navne eller noget man har skrevet.
// Ingen skærm, ingen lyd, ingen besked – derfor også i orden om natten. Fejl er stille og prøves ikke igen i en løkke.
(function () {
  if (typeof rpc !== 'function') return;
  const STEDER = /^[a-zæøå0-9_-]{1,40}$/;
  function maa() {
    try {
      return document.visibilityState === 'visible' && navigator.onLine !== false &&
        typeof loginGemt === 'function' && loginGemt() && loginGemt().kode &&
        !(typeof erEjer === 'function' && erEjer()) &&
        typeof juraStatistikOK === 'function' && juraStatistikOK() === true;
    } catch (x) { return false }
  }
  function sted() { try { const s = String(typeof side === 'string' ? side : 'forside').toLowerCase(); return STEDER.test(s) ? s : 'forside' } catch (x) { return 'forside' } }
  let igang = false, timer = null;
  async function ping() {
    if (igang || !maa()) return; igang = true;
    try { await rpc('jeg_er_paa', {k: loginGemt().kode, sted: sted(), ver: typeof APP_VERSION === 'number' ? APP_VERSION : null}) } catch (x) {} // stille – næste forsøg er først om 30 sek.
    igang = false;
  }
  function start() { if (timer) return; ping(); timer = setInterval(ping, 30000) }
  function stop() { if (timer) { clearInterval(timer); timer = null } }
  document.addEventListener('visibilitychange', () => { document.visibilityState === 'visible' ? start() : stop() });
  window.addEventListener('pagehide', stop);
  if (document.visibilityState === 'visible') start();
  window.paaNuTest = {maa, sted}; // kun til test
})();

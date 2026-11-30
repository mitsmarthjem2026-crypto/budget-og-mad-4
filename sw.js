// Budget og Mad – gemmer appen på telefonen, så den virker uden internet.
// Sikre opdateringer: en ny version bliver først brugt, når brugeren selv trykker »Opdater«.
// Har den nye version fejl, bliver den ikke taget i brug, og appen kører videre på den gamle.
const VERSION = 6;
const CACHE = 'bom4-v' + VERSION;
const META = 'bom4-meta';
const FILER = ['./', './index.html', './opskrifter.js', './motion.js', './spil.js', './budget2.js', './jura.js', './styring.js', './manifest.json', './version.json',
  './ikoner/ikon-180.png', './ikoner/ikon-192.png', './ikoner/ikon-512.png', './fotos/galleri/madlavning.jpg', './fotos/galleri/koekken.jpg', './fotos/galleri/picnic.jpg', './fotos/galleri/udenfor.jpg', './fotos/galleri/bord.jpg', './fotos/galleri/salat.jpg', './fotos/galleri/frugt.jpg',
  './fotos/budget.jpg', './fotos/motion.jpg', './fotos/spil.jpg', './fotos/opskrifter.jpg', './fotos/madplan.jpg', './fotos/indkob.jpg', './fotos/kalender.jpg', './kalender-sjov.js', './kobling.js', './fotos/retter/v4/w-sursoed.jpg', './fotos/retter/v4/w-kungpao.jpg', './fotos/retter/v4/w-cashew.jpg', './fotos/retter/v4/w-broccolibeef.jpg', './fotos/retter/v4/w-tofu.jpg', './fotos/retter/v4/w-nasigoreng.jpg', './fotos/retter/v4/w-krapao.jpg', './fotos/retter/v4/w-mapo.jpg', './fotos/retter/v4/w-kaal.jpg', './fotos/retter/v4/w-ingefaer.jpg', './fotos/retter/v4/w-rejer.jpg', './fotos/retter/v4/w-aegnudler.jpg', './fotos/retter/v4/w-teriyaki.jpg', './fotos/retter/v4/s-minestrone.jpg', './fotos/retter/v4/s-gulerodssuppe.jpg', './fotos/retter/v4/s-blomkaalssuppe.jpg', './fotos/retter/v4/s-chana.jpg', './fotos/retter/v4/s-tabbouleh.jpg', './fotos/retter/v4/s-hummus.jpg', './fotos/retter/v4/s-ratatouille.jpg', './fotos/retter/v4/s-overnight.jpg', './fotos/retter/v4/s-torsk.jpg', './fotos/retter/v4/s-linsesalat.jpg', './fotos/retter/v4/s-byggotto.jpg', './fotos/retter/v4/s-hvidkaalssalat.jpg', './fotos/retter/v4/sm-jordbaer.jpg', './fotos/retter/v4/sm-blaabaer.jpg', './fotos/retter/v4/sm-groen.jpg', './fotos/retter/v4/sm-mangolassi.jpg', './fotos/retter/v4/sm-hindbaer.jpg', './fotos/retter/v4/sm-peanut.jpg', './fotos/retter/v4/sm-kakao.jpg', './fotos/retter/v4/sm-tropisk.jpg', './fotos/retter/v4/sm-kiwi.jpg', './fotos/retter/v4/sm-skovbaer.jpg', './fotos/retter/v4/sm-gulerod.jpg', './fotos/retter/v4/b-amerikanske.jpg', './fotos/retter/v4/b-banan.jpg', './fotos/retter/v4/b-vafler.jpg', './fotos/retter/v4/b-boller.jpg', './fotos/retter/v4/b-bananbroed.jpg', './fotos/retter/v4/b-kanelsnegle.jpg', './fotos/retter/v4/b-muffins.jpg', './fotos/retter/v4/b-brownies.jpg', './fotos/retter/v4/b-havregrynskugler.jpg', './fotos/retter/v4/b-gulerodskage.jpg', './fotos/retter/v4/b-pizzasnegle.jpg', './fotos/retter/v4/b-scones.jpg', './fotos/retter/v4/b-cookies.jpg', './fotos/retter/v4/b-klatkager.jpg', './fotos/retter/v4/u-butterchicken.jpg', './fotos/retter/v4/u-smash.jpg', './fotos/retter/v4/u-nuggets.jpg', './fotos/retter/v4/u-nachos.jpg', './fotos/retter/v4/u-burrito.jpg', './fotos/retter/v4/u-poke.jpg', './fotos/retter/v4/u-hotdog.jpg', './fotos/retter/v4/u-kebab.jpg', './fotos/retter/v4/u-pariser.jpg', './fotos/retter/v4/u-fajitas.jpg', './fotos/retter/v4/u-sodkartofler.jpg', './fotos/retter/v4/f-roraeg.jpg', './fotos/retter/v4/f-bananpandekager.jpg', './fotos/retter/v4/f-smoerpasta.jpg', './fotos/retter/v4/f-tomatpasta.jpg', './fotos/retter/v4/f-kartoffelmos.jpg', './fotos/retter/v4/f-ovnkartofler.jpg', './fotos/retter/v4/f-aegris.jpg', './fotos/retter/v4/f-ostetoast.jpg', './fotos/retter/v4/f-osteomelet.jpg', './fotos/retter/v4/f-tomatsuppe.jpg', './fotos/retter/v4/f-bagtaeble.jpg', './fotos/retter/v4/f-aegrugbroed.jpg', './fotos/retter/v4/so-brun.jpg', './fotos/retter/v4/so-hvid.jpg', './fotos/retter/v4/so-persille.jpg', './fotos/retter/v4/so-bearnaise.jpg', './fotos/retter/v4/so-champignon.jpg', './fotos/retter/v4/so-peber.jpg', './fotos/retter/v4/so-karry.jpg', './fotos/retter/v4/so-tomat.jpg', './fotos/retter/v4/d-farsbroed.jpg', './fotos/retter/v4/d-medister.jpg', './fotos/retter/v4/d-labskovs.jpg', './fotos/retter/v4/d-aebleflaesk.jpg', './fotos/retter/v4/d-groenlangkaal.jpg', './fotos/retter/v4/d-hvidkaal.jpg', './fotos/retter/v4/d-frikasse.jpg', './fotos/retter/v4/d-fiskefilet.jpg', './fotos/retter/v4/d-stjerneskud.jpg', './fotos/retter/v4/d-koldskaal.jpg', './fotos/retter/v4/d-roedgroed.jpg', './fotos/retter/v4/d-aeblekage.jpg', './fotos/retter/v4/d-gullasch.jpg', './fotos/retter/v4/d-kartoffelsuppe.jpg', './fotos/retter/v4/d-hoensesalat.jpg', './fotos/retter/v4/d-aeggesalat.jpg', './fotos/retter/v4/d-makrelmad.jpg', './fotos/retter/v4/d-kartoffelmad.jpg', './fotos/retter/v4/d-fyldtpeber.jpg', './fotos/retter/v4/d-koteletmos.jpg', './fotos/retter/v4/d-toastaeg.jpg', './fotos/retter/v4/w-ingefaersvin.jpg', './fotos/retter/v4/w-groentris.jpg', './fotos/retter/v4/w-peanutkylling.jpg', './fotos/retter/v4/w-rejeris.jpg', './fotos/retter/v4/w-mongolsk.jpg', './fotos/retter/v4/w-sesam.jpg', './fotos/retter/v4/w-loegokse.jpg', './fotos/retter/v4/w-padseew.jpg', './fotos/retter/v4/w-yakisoba.jpg', './fotos/retter/v4/w-orange.jpg', './fotos/retter/v4/w-boenner.jpg', './fotos/retter/v4/w-ananas.jpg', './fotos/retter/v3/std-aeggekage.jpg', './fotos/retter/v3/std-hakkeboef.jpg', './fotos/retter/v3/std-oellebroed.jpg', './fotos/retter/v3/std-fiskefrikadeller.jpg', './fotos/retter/v3/std-stegt-flaesk.jpg', './fotos/retter/v3/std-kyllingesuppe.jpg', './fotos/retter/v3/std-tortillapizza.jpg', './fotos/retter/v3/p-lakselasagne.jpg', './fotos/retter/v3/p-onepot-chorizo.jpg', './fotos/retter/v3/p-tagliatelle-laks.jpg', './fotos/retter/v3/p-cannelloni.jpg', './fotos/retter/v3/p-udon-teriyaki.jpg', './fotos/retter/v3/p-puttanesca.jpg', './fotos/retter/v3/p-avocadocreme.jpg', './fotos/retter/v3/p-pastasalat-karry.jpg', './fotos/retter/v3/p-pasta-blaeksprutte.jpg', './fotos/retter/v3/p-lasagnette-kylling.jpg', './fotos/retter/v3/p-blomkaal-bacon.jpg', './fotos/retter/v3/p-groenkaal-valnoed.jpg', './fotos/retter/v3/p-spaetzle.jpg', './fotos/retter/v3/p-lomein-okse.jpg', './fotos/retter/v3/p-singapore.jpg', './fotos/retter/v3/p-artiskok-citron.jpg', './fotos/retter/v3/p-asparges-parma.jpg', './fotos/retter/v3/p-alla-norma.jpg', './fotos/retter/v3/p-linsebolognese.jpg', './fotos/retter/v3/p-valnoeddesovs.jpg', './fotos/retter/v3/p-ansjos-rasp.jpg', './fotos/retter/v3/p-orzo-kylling.jpg',
  './fotos/retter/frikadeller.jpg', './fotos/retter/boller.jpg', './fotos/retter/biksemad.jpg', './fotos/retter/braendende.jpg', './fotos/retter/braendende-egen.jpg',
  './fotos/retter/millionbof.jpg', './fotos/retter/porresuppe.jpg', './fotos/retter/gulearter.jpg', './fotos/retter/risengrod.jpg',
  './fotos/retter/pandekager.jpg', './fotos/retter/kyllingkarry.jpg', './fotos/retter/spaghetti.jpg', './fotos/retter/chili.jpg',
  './fotos/retter/havregrod.jpg', './fotos/retter/lasagne.jpg', './fotos/retter/tomatsuppe.jpg', './fotos/retter/linsesuppe.jpg', './fotos/retter/stegtris.jpg', './fotos/retter/carbonara.jpg', './fotos/retter/shakshuka.jpg', './fotos/retter/tacos.jpg', './fotos/retter/pizza.jpg', './fotos/retter/wraps.jpg', './fotos/retter/pesto.jpg', './fotos/retter/aeblecrumble.jpg', './fotos/retter/kyllingpasta.jpg', './fotos/retter/wok.jpg', './fotos/retter/spejlaeg.jpg', './fotos/retter/tunsalat.jpg', './fotos/retter/omelet.jpg', './fotos/retter/burger.jpg', './fotos/retter/chilicon.jpg', './fotos/retter/dhal.jpg', './fotos/retter/taerte.jpg', './fotos/retter/quesadilla.jpg', './fotos/retter/falafel.jpg', './fotos/retter/pasta/aglio.jpg', './fotos/retter/pasta/alfredo.jpg', './fotos/retter/pasta/arrabbiata.jpg', './fotos/retter/pasta/baconaerter.jpg', './fotos/retter/pasta/broccolipasta.jpg', './fotos/retter/pasta/citronpasta.jpg', './fotos/retter/pasta/fetapasta.jpg', './fotos/retter/pasta/glasnudel.jpg', './fotos/retter/pasta/gnocchisalvie.jpg', './fotos/retter/pasta/gnocchitomat.jpg', './fotos/retter/pasta/graeskar.jpg', './fotos/retter/pasta/kodboller.jpg', './fotos/retter/pasta/kyllingfad.jpg', './fotos/retter/pasta/macncheese.jpg', './fotos/retter/pasta/nudelsuppe.jpg', './fotos/retter/pasta/oksenudler.jpg', './fotos/retter/pasta/padthai.jpg', './fotos/retter/pasta/peanut.jpg', './fotos/retter/pasta/pestokylling.jpg', './fotos/retter/pasta/ramen.jpg', './fotos/retter/pasta/ravioli.jpg', './fotos/retter/pasta/rejepasta.jpg', './fotos/retter/pasta/skinkefad.jpg', './fotos/retter/pasta/squash.jpg', './fotos/retter/pasta/svampepasta.jpg', './fotos/retter/pasta/tortellini.jpg', './fotos/retter/pasta/tunfad.jpg', './fotos/retter/pasta/tunpasta.jpg', './fotos/retter/pasta/vegelasagne.jpg', './fotos/retter/pasta/aertemynte.jpg', './fotos/retter/pasta/boennepasta.jpg', './fotos/retter/pasta/chorizoflode.jpg', './fotos/retter/pasta/chowmein.jpg', './fotos/retter/pasta/chowmeingroent.jpg', './fotos/retter/pasta/dandan.jpg', './fotos/retter/pasta/fetapastasalat.jpg', './fotos/retter/pasta/japchae.jpg', './fotos/retter/pasta/khaosoi.jpg', './fotos/retter/pasta/laksa.jpg', './fotos/retter/pasta/lasagnette.jpg', './fotos/retter/pasta/linsepesto.jpg', './fotos/retter/pasta/mozzpastasalat.jpg', './fotos/retter/pasta/muslinger.jpg', './fotos/retter/pasta/orzofeta.jpg', './fotos/retter/pasta/ostesovs.jpg', './fotos/retter/pasta/phoboi.jpg', './fotos/retter/pasta/ragu.jpg', './fotos/retter/pasta/roedbede.jpg', './fotos/retter/pasta/soba.jpg', './fotos/retter/pasta/soltorret.jpg', './fotos/retter/pasta/tortellinisuppe.jpg', './fotos/retter/pasta/tunpastasalat.jpg', './fotos/retter/pasta/yakisoba.jpg', './fotos/retter/ny/kaalfars.jpg', './fotos/retter/ny/hvidebonner.jpg', './fotos/retter/ny/kyllingbaade.jpg', './fotos/retter/ny/bagtekartofler.jpg', './fotos/retter/ny/kaalsuppe.jpg', './fotos/retter/ny/karbonader.jpg', './fotos/retter/ny/rodfrugter.jpg', './fotos/retter/ny/rugbrodaeg.jpg', './fotos/retter/ny/aeggekagebroccoli.jpg', './fotos/retter/ny/kikaertspinat.jpg', './fotos/retter/ny/spinatpasta.jpg', './fotos/galleri/budget1.jpg', './fotos/galleri/budget2.jpg', './fotos/galleri/budget3.jpg', './fotos/galleri/budget4.jpg', './fotos/galleri/forside1.jpg', './fotos/galleri/forside2.jpg', './fotos/galleri/forside3.jpg', './fotos/galleri/forside5.jpg', './fotos/galleri/forside6.jpg', './fotos/galleri/indkob1.jpg', './fotos/galleri/indkob2.jpg', './fotos/galleri/indkob3.jpg', './fotos/galleri/indkob4.jpg', './fotos/galleri/madplan2.jpg', './fotos/galleri/madplan3.jpg', './fotos/galleri/opskrifter1.jpg', './fotos/galleri/opskrifter2.jpg', './fotos/galleri/opskrifter3.jpg', './fotos/galleri/opskrifter4.jpg', './fotos/galleri/budget-10.jpg', './fotos/galleri/budget-11.jpg', './fotos/galleri/budget-12.jpg', './fotos/galleri/budget-13.jpg', './fotos/galleri/budget-14.jpg', './fotos/galleri/budget-15.jpg', './fotos/galleri/budget-16.jpg', './fotos/galleri/budget-17.jpg', './fotos/galleri/budget-18.jpg', './fotos/galleri/budget-19.jpg', './fotos/galleri/budget-20.jpg', './fotos/galleri/budget-21.jpg', './fotos/galleri/budget-22.jpg', './fotos/galleri/budget-23.jpg', './fotos/galleri/budget-24.jpg', './fotos/galleri/forside-10.jpg', './fotos/galleri/forside-11.jpg', './fotos/galleri/forside-12.jpg', './fotos/galleri/forside-13.jpg', './fotos/galleri/forside-14.jpg', './fotos/galleri/forside-15.jpg', './fotos/galleri/forside-16.jpg', './fotos/galleri/forside-17.jpg', './fotos/galleri/indkob-10.jpg', './fotos/galleri/indkob-11.jpg', './fotos/galleri/indkob-12.jpg', './fotos/galleri/indkob-13.jpg', './fotos/galleri/indkob-14.jpg', './fotos/galleri/indkob-15.jpg', './fotos/galleri/indkob-16.jpg', './fotos/galleri/indkob-17.jpg', './fotos/galleri/indkob-18.jpg', './fotos/galleri/indkob-19.jpg', './fotos/galleri/indkob-20.jpg', './fotos/galleri/indkob-21.jpg', './fotos/galleri/indkob-22.jpg', './fotos/galleri/indkob-23.jpg', './fotos/galleri/indkob-24.jpg', './fotos/galleri/madplan-10.jpg', './fotos/galleri/madplan-11.jpg', './fotos/galleri/madplan-12.jpg', './fotos/galleri/madplan-13.jpg', './fotos/galleri/madplan-14.jpg', './fotos/galleri/madplan-15.jpg', './fotos/galleri/madplan-16.jpg', './fotos/galleri/madplan-17.jpg', './fotos/galleri/madplan-18.jpg', './fotos/galleri/madplan-19.jpg', './fotos/galleri/madplan-20.jpg', './fotos/galleri/madplan-21.jpg', './fotos/galleri/madplan-22.jpg', './fotos/galleri/madplan-23.jpg', './fotos/galleri/madplan-24.jpg', './fotos/galleri/madplan-25.jpg', './fotos/galleri/madplan-26.jpg', './fotos/galleri/opskrifter-10.jpg', './fotos/galleri/opskrifter-11.jpg', './fotos/galleri/opskrifter-12.jpg', './fotos/galleri/opskrifter-13.jpg', './fotos/galleri/opskrifter-14.jpg', './fotos/galleri/opskrifter-15.jpg', './fotos/galleri/opskrifter-16.jpg', './fotos/galleri/opskrifter-17.jpg', './fotos/galleri/opskrifter-18.jpg', './fotos/galleri/opskrifter-19.jpg', './fotos/galleri/opskrifter-20.jpg', './fotos/galleri/opskrifter-21.jpg', './fotos/galleri/opskrifter-22.jpg', './fotos/galleri/opskrifter-23.jpg', './fotos/galleri/opskrifter-24.jpg'];

async function hentAktiv() {
  const m = await caches.open(META);
  const r = await m.match('aktiv');
  return r ? r.text() : CACHE;
}
async function saetAktiv(navn) {
  const m = await caches.open(META);
  await m.put('aktiv', new Response(navn));
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    try {
      await c.addAll(FILER.map(u => new Request(u, { cache: 'reload' })));
      // Tjek at den nye version er hel, før den må bruges
      const side = await (await c.match('./index.html')).text();
      if (!side.includes('BOM-APP-OK') || !side.includes('</html>')) throw new Error('index.html er ikke hel');
      JSON.parse(await (await c.match('./manifest.json')).text());
      const ops = await (await c.match('./opskrifter.js')).text();
      if (!ops.includes('STD_OPSKRIFTER') || !ops.trim().endsWith(';')) throw new Error('opskrifter.js er ikke hel');
      new Function(ops); // stopper, hvis der er stavefejl i koden
      new Function(await (await c.match('./budget2.js')).text()); // version 57: også budget2.js
      const scripts = [...side.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x => x[1]);
      scripts.forEach(s => new Function(s));
      const v = JSON.parse(await (await c.match('./version.json')).text());
      if (!(v.version >= VERSION)) throw new Error('version.json passer ikke');
    } catch (fejl) {
      await caches.delete(CACHE);
      throw fejl; // installationen stoppes – den gamle version bliver
    }
    // Første gang (ingen gammel version) må den gerne starte med det samme
    if (!self.registration.active) self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const navne = (await caches.keys()).filter(n => /^bom4-v\d+$/.test(n)).sort((a, b) => +b.slice(6) - +a.slice(6));
    // Behold den nye og den forrige version (til at gå tilbage), slet ældre
    const forrige = navne.find(n => n !== CACHE);
    for (const n of navne) if (n !== CACHE && n !== forrige) await caches.delete(n);
    await saetAktiv(CACHE);
    await self.clients.claim();
  })());
});

self.addEventListener('message', e => {
  if (e.data === 'OPDATER') self.skipWaiting();
  if (e.data === 'TILBAGE') e.waitUntil((async () => {
    const forrige = (await caches.keys()).filter(n => /^bom4-v\d+$/.test(n) && n !== CACHE).sort((a, b) => +b.slice(6) - +a.slice(6))[0];
    if (forrige) await saetAktiv(forrige);
  })());
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) {
    if (u.pathname.endsWith('/version.json') || u.pathname.endsWith('/sw.js')) return; // altid frisk
    e.respondWith((async () => {
      const c = await caches.open(await hentAktiv());
      return (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request);
    })());
  } else if (u.hostname === 'cdn.jsdelivr.net' || u.hostname.endsWith('tessdata.projectnaptha.com') || u.hostname === 'storage.googleapis.com' || u.hostname === 'tfhub.dev' || u.hostname === 'www.kaggle.com') {
    e.respondWith(caches.match(e.request).then(h => h || fetch(e.request).then(r => {
      const k = r.clone(); caches.open(CACHE).then(c => c.put(e.request, k)); return r;
    })));
  }
});

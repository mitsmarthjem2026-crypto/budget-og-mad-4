// Rejser – version 1
// Al data om dine rejser gemmes kun på denne enhed (localStorage).
// Steder, hoteller og oplevelser hentes gratis fra OpenStreetMap (Nominatim + Overpass). Rute fra OSRM.
'use strict';
(function () {
  const VERSION = 1;
  const NOEGLE = 'rejser-v1';
  const $ = id => document.getElementById(id);
  const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];

  // ---------- hjælpere ----------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function sikkerUrl(u) {
    if (!u) return '';
    u = String(u).trim();
    if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
    try { const x = new URL(u); return (x.protocol === 'https:' || x.protocol === 'http:') ? x.href : ''; } catch (e) { return ''; }
  }
  const vent = ms => new Promise(r => setTimeout(r, ms));
  function km(a, b) {
    const R = 6371, r = Math.PI / 180;
    const dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  const fmtKm = k => k < 10 ? k.toFixed(1).replace('.', ',') : Math.round(k).toLocaleString('da-DK');
  function fmtTid(sek) {
    const m = Math.round(sek / 60), t = Math.floor(m / 60), mm = m % 60;
    return t ? `${t} t ${mm} min` : `${mm} min`;
  }
  function iDag() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function datoObj(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
  function fmtDato(d) { return d.toLocaleDateString('da-DK', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
  function hjemDato(start, dage) { const d = datoObj(start); d.setDate(d.getDate() + Math.max(1, dage) - 1); return d; }

  async function hentJson(url, valg, sek) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), (sek || 25) * 1000);
    try {
      const r = await fetch(url, Object.assign({ signal: ctl.signal }, valg || {}));
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  }

  // ---------- gem på enheden ----------
  function hentRejser() {
    try { const a = JSON.parse(localStorage.getItem(NOEGLE) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function gemRejser(a) {
    try { localStorage.setItem(NOEGLE, JSON.stringify(a)); return true; } catch (e) { return false; }
  }

  // ---------- tilstand ----------
  let nu = null;            // den viste rejse
  let valgte = { hoteller: {}, oplevelser: {} };
  let kort = null, lag = null;
  let sidsteNominatim = 0;

  // ---------- søgning ----------
  async function findSted(tekst) {
    // Nominatim tillader højst 1 kald pr. sekund
    const vente = 1100 - (Date.now() - sidsteNominatim);
    if (vente > 0) await vent(vente);
    sidsteNominatim = Date.now();
    const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=da&q=' + encodeURIComponent(tekst);
    const svar = await hentJson(url);
    return (svar || []).map(s => ({ navn: s.name || s.display_name.split(',')[0], fuld: s.display_name, lat: +s.lat, lon: +s.lon }));
  }

  async function findRute(a, b) {
    const url = `https://router.project-osrm.org/route/v1/driving/${a.lon},${a.lat};${b.lon},${b.lat}?overview=simplified&geometries=geojson&steps=true`;
    const s = await hentJson(url, null, 20);
    if (s.code !== 'Ok' || !s.routes || !s.routes.length) return null;
    const r = s.routes[0];
    const faerger = [];
    (r.legs || []).forEach(l => (l.steps || []).forEach(st => { if (st.mode === 'ferry') faerger.push({ navn: st.name || '', km: st.distance / 1000 }); }));
    return { km: r.distance / 1000, sek: r.duration, linje: r.geometry.coordinates.map(c => [c[1], c[0]]), faerger };
  }

  async function overpass(q) {
    let fejl;
    for (const url of OVERPASS) {
      try {
        return await hentJson(url, { method: 'POST', body: 'data=' + encodeURIComponent(q), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }, 40);
      } catch (e) { fejl = e; }
    }
    throw fejl;
  }

  const HOTEL_TYPER = { hotel: ['🏨', 'Hotel'], hostel: ['🛏️', 'Vandrerhjem'], guest_house: ['🏡', 'Gæstehus / B&B'], motel: ['🚗', 'Motel'], apartment: ['🏢', 'Ferielejlighed'], chalet: ['🛖', 'Hytte'], camp_site: ['⛺', 'Camping'] };
  const OPLEV_TYPER = { attraction: ['⭐', 'Seværdighed'], museum: ['🏛️', 'Museum'], viewpoint: ['🌄', 'Udsigt'], zoo: ['🦁', 'Zoo'], theme_park: ['🎢', 'Forlystelsespark'], gallery: ['🖼️', 'Galleri'], aquarium: ['🐠', 'Akvarium'], castle: ['🏰', 'Slot / borg'], beach: ['🏖️', 'Strand'] };

  function tilPunkt(e, midte, typer, typeNoegle) {
    const t = e.tags || {};
    const lat = e.lat != null ? e.lat : (e.center && e.center.lat);
    const lon = e.lon != null ? e.lon : (e.center && e.center.lon);
    if (lat == null || !t.name) return null;
    const type = typeNoegle(t);
    const [ikon, typeNavn] = typer[type] || ['📍', 'Sted'];
    const adr = [t['addr:street'] && (t['addr:street'] + (t['addr:housenumber'] ? ' ' + t['addr:housenumber'] : '')), t['addr:city']].filter(Boolean).join(', ');
    let wiki = '';
    if (t.wikipedia && /^[a-z-]+:.+/.test(t.wikipedia)) {
      const i = t.wikipedia.indexOf(':');
      wiki = `https://${t.wikipedia.slice(0, i)}.wikipedia.org/wiki/${encodeURIComponent(t.wikipedia.slice(i + 1).replace(/ /g, '_'))}`;
    }
    return {
      id: e.type + '/' + e.id, navn: t['name:da'] || t.name, lat, lon, ikon, typeNavn,
      stjerner: /^[1-5]S?$/.test(t.stars || '') ? parseInt(t.stars, 10) : 0,
      adresse: adr, web: sikkerUrl(t.website || t['contact:website'] || ''), tlf: t.phone || t['contact:phone'] || '',
      wiki, afstand: km(midte, { lat, lon })
    };
  }

  async function findOmkring(midte, slags) {
    const radier = slags === 'hotel' ? [3000, 10000, 25000] : [5000, 15000, 30000];
    let liste = [];
    for (const r of radier) {
      const om = `(around:${r},${midte.lat},${midte.lon})`;
      const q = slags === 'hotel'
        ? `[out:json][timeout:30];nwr["tourism"~"^(hotel|hostel|guest_house|motel|apartment|chalet|camp_site)$"]["name"]${om};out center 150;`
        : `[out:json][timeout:30];(nwr["tourism"~"^(attraction|museum|viewpoint|zoo|theme_park|gallery|aquarium)$"]["name"]${om};nwr["historic"~"^(castle|manor)$"]["name"]${om};nwr["natural"="beach"]["name"]${om};);out center 200;`;
      const s = await overpass(q);
      const typer = slags === 'hotel' ? HOTEL_TYPER : OPLEV_TYPER;
      const nogle = slags === 'hotel' ? (t => t.tourism) : (t => t.historic ? 'castle' : (t.natural === 'beach' ? 'beach' : t.tourism));
      const set = new Set();
      liste = (s.elements || []).map(e => tilPunkt(e, midte, typer, nogle)).filter(p => p && !set.has(p.navn.toLowerCase()) && set.add(p.navn.toLowerCase()));
      if (liste.length >= 8) break;
    }
    if (slags === 'hotel') liste.sort((a, b) => (b.stjerner > 0) - (a.stjerner > 0) || a.afstand - b.afstand);
    else liste.sort((a, b) => (b.wiki ? 1 : 0) - (a.wiki ? 1 : 0) || a.afstand - b.afstand);
    return liste.slice(0, 40);
  }

  // ---------- visning ----------
  function status(html, fejl) { $('status').innerHTML = html ? `<div class="besked${fejl ? ' fejl' : ''}">${html}</div>` : ''; }
  function vent_html(t) { return `<span class="spinner"></span>${esc(t)}`; }

  function opdaterHjem() {
    const d = $('dato').value, n = parseInt($('dage').value, 10);
    if (!d || !(n >= 1)) { $('hjemInfo').textContent = ''; return; }
    const nat = n - 1;
    $('hjemInfo').textContent = `Af sted ${fmtDato(datoObj(d))} · ${n} ${n === 1 ? 'dag' : 'dage'} (${nat} ${nat === 1 ? 'nat' : 'nætter'}) · Hjem ${fmtDato(hjemDato(d, n))}`;
  }

  function visTal() {
    const n = nu.dage, nat = n - 1;
    let h = `<div><b>${fmtKm(nu.luftKm)} km</b><span>Luftlinje</span></div>`;
    h += nu.bilKm != null
      ? `<div><b>${fmtKm(nu.bilKm)} km</b><span>I bil · ca. ${esc(fmtTid(nu.bilSek))}</span></div>`
      : `<div><b>–</b><span>Ingen bilrute fundet (fx over hav)</span></div>`;
    h += `<div><b>${n} ${n === 1 ? 'dag' : 'dage'}</b><span>${nat} ${nat === 1 ? 'nat' : 'nætter'}</span></div>`;
    h += `<div><b>${esc(datoObj(nu.dato).toLocaleDateString('da-DK', { day: 'numeric', month: 'short' }))} – ${esc(hjemDato(nu.dato, n).toLocaleDateString('da-DK', { day: 'numeric', month: 'short' }))}</b><span>Af sted – hjem</span></div>`;
    $('tal').innerHTML = h;
  }

  function visSteder() {
    const vaelger = (hvem, s) => {
      if (!s.muligheder || s.muligheder.length < 2) return `<div class="info">${hvem === 'fra' ? 'Fra' : 'Til'}: ${esc(s.fuld)}</div>`;
      const opt = s.muligheder.map((m, i) => `<option value="${i}"${i === s.valgt ? ' selected' : ''}>${esc(m.fuld)}</option>`).join('');
      return `<div class="info"><label for="v_${hvem}" style="display:inline;font-weight:600">${hvem === 'fra' ? 'Fra' : 'Til'}:</label> <select id="v_${hvem}" style="width:auto;max-width:100%;padding:4px 8px">${opt}</select></div>`;
    };
    $('steder').innerHTML = vaelger('fra', nu.fra) + vaelger('til', nu.til) + '<div style="height:10px"></div>';
    ['fra', 'til'].forEach(h => {
      const el = $('v_' + h);
      if (el) el.onchange = () => skiftSted(h, +el.value);
    });
  }

  function visKort() {
    if (!window.L) return;
    if (!kort) {
      kort = L.map('kort', { scrollWheelZoom: false });
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(kort);
      L.Icon.Default.imagePath = 'leaflet/images/';
    }
    if (lag) lag.remove();
    lag = L.layerGroup().addTo(kort);
    const a = [nu.fra.lat, nu.fra.lon], b = [nu.til.lat, nu.til.lon];
    L.marker(a).bindPopup('Fra: ' + esc(nu.fra.navn)).addTo(lag);
    L.marker(b).bindPopup('Til: ' + esc(nu.til.navn)).addTo(lag);
    const linje = nu.linje && nu.linje.length ? nu.linje : [a, b];
    const pl = L.polyline(linje, { color: '#0f6b7a', weight: 5, opacity: .8, dashArray: nu.linje ? null : '8 8' }).addTo(lag);
    setTimeout(() => { kort.invalidateSize(); kort.fitBounds(pl.getBounds().pad(0.15)); }, 50);
  }

  function punktHtml(p, slags) {
    const valgt = !!valgte[slags][p.id];
    const kortLink = `https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=17/${p.lat}/${p.lon}`;
    const soeg = 'https://www.google.com/search?q=' + encodeURIComponent(p.navn + ' ' + (nu ? nu.til.navn : ''));
    let lille = `${esc(p.typeNavn)}${p.stjerner ? ' · ' + '★'.repeat(p.stjerner) : ''} · ${fmtKm(p.afstand)} km fra centrum`;
    if (p.adresse) lille += '<br>' + esc(p.adresse);
    let links = `<a href="${esc(kortLink)}" target="_blank" rel="noopener noreferrer">Kort</a>`;
    if (p.web) links += `<a href="${esc(p.web)}" target="_blank" rel="noopener noreferrer">Hjemmeside</a>`;
    if (p.wiki) links += `<a href="${esc(p.wiki)}" target="_blank" rel="noopener noreferrer">Læs mere</a>`;
    if (slags === 'hoteller') links += `<a href="${esc(soeg)}" target="_blank" rel="noopener noreferrer">Søg pris</a>`;
    if (p.tlf) links += `<a href="tel:${esc(p.tlf.replace(/[^\d+]/g, ''))}">Ring</a>`;
    return `<li><span class="ikon">${p.ikon}</span><div><div class="navn">${esc(p.navn)}</div><div class="lille">${lille}</div><div>${links}</div></div>` +
      `<button class="vaelg${valgt ? ' valgt' : ''}" type="button" data-slags="${slags}" data-id="${esc(p.id)}">${valgt ? '✓ Valgt' : '+ Vælg'}</button></li>`;
  }

  function visListe(slags) {
    const el = $(slags);
    const liste = nu[slags];
    if (liste === 'henter') { el.innerHTML = vent_html('Henter …'); return; }
    if (liste === 'fejl') { el.innerHTML = `<div class="besked fejl">Kunne ikke hente lige nu. <button class="knap lys" type="button" data-igen="${slags}">Prøv igen</button></div>`; return; }
    if (!liste || !liste.length) { el.innerHTML = `<div class="tom">Ingen fundet i nærheden af ${esc(nu.til.navn)}.</div>`; return; }
    const vis = el.dataset.alle === '1' ? liste : liste.slice(0, 10);
    el.innerHTML = `<ul class="liste">${vis.map(p => punktHtml(p, slags)).join('')}</ul>` +
      (liste.length > vis.length ? `<button class="knap lys mere" type="button" data-alle="${slags}">Vis alle ${liste.length}</button>` : '');
  }

  function visValgtInfo() {
    const h = Object.keys(valgte.hoteller).length, o = Object.keys(valgte.oplevelser).length;
    $('valgtInfo').textContent = `Valgt: ${h} ${h === 1 ? 'hotel' : 'hoteller'} og ${o} ${o === 1 ? 'oplevelse' : 'oplevelser'}. Tryk "+ Vælg" for at tage dem med.`;
  }

  async function hentLister() {
    const mitte = { lat: nu.til.lat, lon: nu.til.lon };
    const denne = nu;
    for (const slags of ['hoteller', 'oplevelser']) {
      denne[slags] = 'henter'; visListe(slags);
    }
    for (const slags of ['hoteller', 'oplevelser']) {
      try { denne[slags] = await findOmkring(mitte, slags === 'hoteller' ? 'hotel' : 'oplev'); }
      catch (e) { denne[slags] = 'fejl'; }
      if (nu === denne) visListe(slags);
    }
  }

  async function opdaterRute() {
    nu.luftKm = km(nu.fra, nu.til);
    nu.bilKm = null; nu.bilSek = null; nu.linje = null; nu.faerger = null; nu.lade = {};
    try {
      const r = await findRute(nu.fra, nu.til);
      if (r) { nu.bilKm = r.km; nu.bilSek = r.sek; nu.linje = r.linje; nu.faerger = r.faerger; }
    } catch (e) { /* ingen bilrute – vi viser luftlinje */ }
  }

  async function skiftSted(hvem, i) {
    const s = nu[hvem], m = s.muligheder[i];
    Object.assign(s, { navn: m.navn, fuld: m.fuld, lat: m.lat, lon: m.lon, valgt: i });
    visRuteTitel();
    await opdaterRute(); visTal(); visKort(); visBilletter(); visLade();
    if (hvem === 'til') { valgte = { hoteller: {}, oplevelser: {} }; visValgtInfo(); $('navn').value = standardNavn(); await hentLister(); }
  }

  function standardNavn() { return `${nu.fra.navn} → ${nu.til.navn}`; }
  function visRuteTitel() { $('rute').textContent = `${nu.fra.navn} → ${nu.til.navn}`; }

  async function find() {
    const fra = $('fra').value.trim(), til = $('til').value.trim();
    const dato = $('dato').value, dage = parseInt($('dage').value, 10);
    if (!fra || !til) { status('Skriv både hvor du rejser <b>fra</b> og <b>til</b>.', true); return; }
    if (!dato) { status('Vælg en dato.', true); return; }
    if (!(dage >= 1 && dage <= 90)) { status('Antal dage skal være mellem 1 og 90.', true); return; }
    $('find').disabled = true;
    try {
      status(vent_html('Finder steder …'));
      const [a, b] = [await findSted(fra), await findSted(til)];
      if (!a.length) { status(`Kunne ikke finde "${esc(fra)}". Prøv at skrive det på en anden måde.`, true); return; }
      if (!b.length) { status(`Kunne ikke finde "${esc(til)}". Prøv at skrive det på en anden måde.`, true); return; }
      nu = {
        fra: Object.assign({}, a[0], { muligheder: a, valgt: 0 }),
        til: Object.assign({}, b[0], { muligheder: b, valgt: 0 }),
        dato, dage, plan: Array.from({ length: dage }, () => [])
      };
      ladeSted = 'til'; ladeFilter = ''; document.querySelectorAll('[data-ladested]').forEach(x => x.classList.toggle('aktiv', x.dataset.ladested === 'til'));
      valgte = { hoteller: {}, oplevelser: {} };
      $('hoteller').dataset.alle = ''; $('oplevelser').dataset.alle = '';
      status(vent_html('Regner afstand ud …'));
      await opdaterRute();
      status('');
      $('resultat').classList.remove('skjult');
      visRuteTitel(); visSteder(); visTal(); visKort(); visValgtInfo(); visBilletter(); visDagsplan(); visLade();
      $('navn').value = standardNavn(); $('note').value = '';
      await hentLister();
    } catch (e) {
      status('Der er ingen forbindelse til kortet lige nu. Tjek internettet og prøv igen.', true);
    } finally { $('find').disabled = false; }
  }


  // ---------- billetter, tog, færger ----------
  const FAERGESELSKABER = [
    ['Molslinjen', 'https://www.molslinjen.dk/', 'Aarhus/Ebeltoft – Sjællands Odde, Als, Samsø'],
    ['Bornholmslinjen', 'https://www.bornholmslinjen.dk/', 'Køge/Ystad – Rønne'],
    ['Scandlines', 'https://www.scandlines.dk/', 'Rødby – Puttgarden, Gedser – Rostock'],
    ['Færgen', 'https://www.faergen.dk/', 'Danske øer, fx Fanø og Samsø'],
    ['DFDS', 'https://www.dfds.com/da-dk', 'Oslo, Klaipėda, England m.fl.'],
    ['Color Line', 'https://www.colorline.dk/', 'Hirtshals – Norge'],
    ['Fjord Line', 'https://www.fjordline.com/da', 'Hirtshals – Norge'],
    ['Stena Line', 'https://www.stenaline.dk/', 'Frederikshavn – Göteborg/Oslo m.fl.']
  ];
  function linkKort(navn, url, tekst) {
    return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer"><b>${esc(navn)}</b><span>${esc(tekst)}</span></a>`;
  }
  function visBilletter() {
    const f = nu.fra, t = nu.til;
    const o = encodeURIComponent(f.fuld), dd = encodeURIComponent(t.fuld);
    let h = '<h4>🚆 Tog og bus</h4>';
    h += linkKort('Google Maps', `https://www.google.com/maps/dir/?api=1&origin=${o}&destination=${dd}&travelmode=transit`, 'Tog og bus fra ' + f.navn + ' til ' + t.navn);
    h += linkKort('Rejseplanen', 'https://www.rejseplanen.dk/', 'Tog, bus og metro i Danmark');
    h += linkKort('DSB', 'https://www.dsb.dk/', 'Køb togbillet i Danmark');
    h += linkKort('Deutsche Bahn', 'https://www.bahn.de/', 'Tog i Tyskland og Europa');
    h += linkKort('FlixBus', 'https://www.flixbus.dk/', 'Fjernbus i Europa');
    h += '<h4>✈️ Fly</h4>';
    h += linkKort('Google Flights', `https://www.google.com/travel/flights?hl=da&q=${encodeURIComponent('Flights from ' + f.navn + ' to ' + t.navn + ' on ' + nu.dato)}`, 'Sammenlign flypriser');
    h += linkKort('Skyscanner', 'https://www.skyscanner.dk/', 'Sammenlign flypriser');
    h += '<h4>⛴️ Færger</h4>';
    FAERGESELSKABER.forEach(x => { h += linkKort(x[0], x[1], x[2]); });
    h += '<h4>🚗 Bil</h4>';
    h += linkKort('Google Maps', `https://www.google.com/maps/dir/?api=1&origin=${o}&destination=${dd}&travelmode=driving`, 'Vejvisning i bil');
    $('billetter').innerHTML = h;
    const fa = nu.faerger;
    if (fa && fa.length) {
      const navne = fa.map(x => (x.navn ? esc(x.navn) : 'Færge') + ` (${fmtKm(x.km)} km)`).join(', ');
      $('faerge').innerHTML = `<div class="faergebesked">⛴️ <b>Bilruten tager en færge:</b> ${navne}. Husk at købe færgebillet.</div>`;
    } else $('faerge').innerHTML = '';
  }

  // ---------- plan for hver dag ----------
  function visDagsplan() {
    const valgteTing = [...Object.values(valgte.oplevelser), ...Object.values(valgte.hoteller)];
    const opt = valgteTing.length
      ? `<option value="">+ Vælg blandt dine valgte (${valgteTing.length})</option>` + valgteTing.map(p => `<option value="${esc(p.ikon + ' ' + p.navn)}">${esc(p.ikon + ' ' + p.navn)}</option>`).join('')
      : '';
    $('dagsplan').innerHTML = nu.plan.map((ting, i) => {
      const d = datoObj(nu.dato); d.setDate(d.getDate() + i);
      const titel = `Dag ${i + 1} · ${d.toLocaleDateString('da-DK', { weekday: 'long', day: 'numeric', month: 'short' })}`;
      const li = ting.map((x, j) => `<li><span>${esc(x)}</span><button type="button" title="Fjern" aria-label="Fjern" data-planfjern="${i}:${j}">✕</button></li>`).join('');
      return `<div class="dag"><h3>${esc(titel)}</h3><ul>${li}</ul>` +
        `<div class="tilfoej"><input id="plan_${i}" maxlength="120" placeholder="Fx strand, museum, middag"><button class="knap" type="button" data-plantil="${i}">Tilføj</button></div>` +
        (opt ? `<select data-planvaelg="${i}" aria-label="Vælg oplevelse">${opt}</select>` : '') + '</div>';
    }).join('');
    $('dagsplan').querySelectorAll('input').forEach(inp => inp.addEventListener('keydown', e => { if (e.key === 'Enter') tilfoejPlan(+inp.id.slice(5)); }));
    $('dagsplan').querySelectorAll('select').forEach(sel => sel.addEventListener('change', () => {
      if (sel.value) { nu.plan[+sel.dataset.planvaelg].push(sel.value.slice(0, 120)); visDagsplan(); }
    }));
  }
  function tilfoejPlan(i) {
    const inp = $('plan_' + i); const v = inp.value.trim();
    if (!v) { inp.focus(); return; }
    nu.plan[i].push(v.slice(0, 120)); visDagsplan();
    const ny = $('plan_' + i); if (ny) ny.focus();
  }

  // ---------- ladestationer ----------
  let ladeSted = 'til', ladeFilter = '';
  function ladeOperatoer(t) { return (t.operator || t.network || t.brand || '').trim() || 'Ukendt firma'; }
  async function hentLade(hvor) {
    let q;
    if (hvor === 'til') {
      for (const r of [5000, 15000, 30000]) {
        q = `[out:json][timeout:30];nwr["amenity"="charging_station"](around:${r},${nu.til.lat},${nu.til.lon});out center 200;`;
        const s = await overpass(q);
        const l = lavLade(s, nu.til);
        if (l.length >= 5 || r === 30000) return l;
      }
    }
    const linje = nu.linje;
    if (!linje || linje.length < 2) return [];
    const trin = Math.max(1, Math.ceil(linje.length / 70));
    const pkt = linje.filter((_, i) => i % trin === 0).concat([linje[linje.length - 1]]);
    q = `[out:json][timeout:60];nwr["amenity"="charging_station"](around:1500,${pkt.map(p => p[0].toFixed(5) + ',' + p[1].toFixed(5)).join(',')});out center 300;`;
    return lavLade(await overpass(q), nu.fra);
  }
  function lavLade(s, fraPunkt) {
    return (s.elements || []).map(e => {
      const t = e.tags || {};
      const lat = e.lat != null ? e.lat : (e.center && e.center.lat), lon = e.lon != null ? e.lon : (e.center && e.center.lon);
      if (lat == null) return null;
      const stik = [];
      const tael = k => { const v = parseInt(t[k], 10); return v > 0 ? v : (t[k] && t[k] !== 'no' ? 1 : 0); };
      if (tael('socket:type2_combo')) stik.push('CCS ×' + tael('socket:type2_combo'));
      if (tael('socket:chademo')) stik.push('CHAdeMO ×' + tael('socket:chademo'));
      if (tael('socket:type2')) stik.push('Type 2 ×' + tael('socket:type2'));
      if (tael('socket:tesla_supercharger')) stik.push('Tesla ×' + tael('socket:tesla_supercharger'));
      return {
        id: e.type + '/' + e.id, lat, lon, firma: ladeOperatoer(t), navn: t.name || '', stik,
        pladser: parseInt(t.capacity, 10) || 0, aaben: t.opening_hours === '24/7' ? 'Døgnåben' : (t.opening_hours || ''),
        adresse: [t['addr:street'] && (t['addr:street'] + (t['addr:housenumber'] ? ' ' + t['addr:housenumber'] : '')), t['addr:city']].filter(Boolean).join(', '),
        afstand: km(fraPunkt, { lat, lon })
      };
    }).filter(Boolean).sort((a, b) => a.afstand - b.afstand);
  }
  async function visLade() {
    const el = $('lade'), denne = nu, hvor = ladeSted;
    if (!nu.lade) nu.lade = {};
    if (hvor === 'rute' && !(nu.linje && nu.linje.length)) { $('ladeFilter').innerHTML = ''; el.innerHTML = '<div class="tom">Der er ingen bilrute, så der kan ikke vises ladestationer langs ruten.</div>'; return; }
    if (!nu.lade[hvor]) {
      nu.lade[hvor] = 'henter';
      $('ladeFilter').innerHTML = ''; el.innerHTML = vent_html('Henter ladestationer …');
      try { denne.lade[hvor] = await hentLade(hvor); } catch (e) { denne.lade[hvor] = 'fejl'; }
      if (nu !== denne || ladeSted !== hvor) return;
    }
    const l = nu.lade[hvor];
    if (l === 'henter') return;
    if (l === 'fejl') { $('ladeFilter').innerHTML = ''; el.innerHTML = `<div class="besked fejl">Kunne ikke hente lige nu. <button class="knap lys" type="button" data-ladeigen="1">Prøv igen</button></div>`; return; }
    if (!l.length) { $('ladeFilter').innerHTML = ''; el.innerHTML = '<div class="tom">Ingen ladestationer fundet.</div>'; return; }
    const tal = {};
    l.forEach(x => { tal[x.firma] = (tal[x.firma] || 0) + 1; });
    const firmaer = Object.keys(tal).sort((a, b) => (/clever/i.test(b) - /clever/i.test(a)) || tal[b] - tal[a]).slice(0, 8);
    $('ladeFilter').innerHTML = `<div class="faner"><button type="button" class="lille-fane${ladeFilter ? '' : ' aktiv'}" data-ladefilter="">Alle (${l.length})</button>` +
      firmaer.map(f => `<button type="button" class="lille-fane${ladeFilter === f ? ' aktiv' : ''}" data-ladefilter="${esc(f)}">${esc(f)} (${tal[f]})</button>`).join('') + '</div>';
    const vis = l.filter(x => !ladeFilter || x.firma === ladeFilter);
    const del = el.dataset.alle === hvor + ladeFilter ? vis : vis.slice(0, 12);
    el.innerHTML = '<ul class="liste">' + del.map(x => {
      const kortLink = `https://www.openstreetmap.org/?mlat=${x.lat}&mlon=${x.lon}#map=17/${x.lat}/${x.lon}`;
      const vej = `https://www.google.com/maps/dir/?api=1&destination=${x.lat},${x.lon}&travelmode=driving`;
      const linje2 = [x.stik.map(s => `<span class="badge">${esc(s)}</span>`).join(''), x.pladser ? x.pladser + ' pladser' : '', esc(x.aaben)].filter(Boolean).join(' ');
      return `<li><span class="ikon">⚡</span><div><div class="navn">${esc(x.firma)}${x.navn && x.navn !== x.firma ? ' · ' + esc(x.navn) : ''}</div>` +
        `<div class="lille">${fmtKm(x.afstand)} km fra ${hvor === 'til' ? esc(nu.til.navn) : esc(nu.fra.navn) + ' (luftlinje)'}${x.adresse ? ' · ' + esc(x.adresse) : ''}</div>` +
        (linje2 ? `<div class="lille">${linje2}</div>` : '') +
        `<div><a href="${esc(kortLink)}" target="_blank" rel="noopener noreferrer">Kort</a><a href="${esc(vej)}" target="_blank" rel="noopener noreferrer">Kør derhen</a></div></div></li>`;
    }).join('') + '</ul>' +
      (vis.length > del.length ? `<button class="knap lys mere" type="button" id="ladeAlle">Vis alle ${vis.length}</button>` : '') +
      '<div class="info">Pris og om stikket er ledigt ses i firmaets egen app, fx <a href="https://clever.dk/" target="_blank" rel="noopener noreferrer">Clever</a>.</div>';
    const k = $('ladeAlle'); if (k) k.onclick = () => { el.dataset.alle = hvor + ladeFilter; visLade(); };
  }

  // ---------- gem og slet ----------
  let rettesId = null;
  function gem() {
    if (!nu) return;
    const liste = hentRejser();
    const tilListe = slags => Array.isArray(nu[slags]) ? nu[slags].filter(p => valgte[slags][p.id]) : Object.values(valgte[slags]);
    const r = {
      id: rettesId || ('r' + Date.now()),
      navn: ($('navn').value.trim() || standardNavn()).slice(0, 80),
      note: $('note').value.trim().slice(0, 1000),
      fra: { navn: nu.fra.navn, fuld: nu.fra.fuld, lat: nu.fra.lat, lon: nu.fra.lon },
      til: { navn: nu.til.navn, fuld: nu.til.fuld, lat: nu.til.lat, lon: nu.til.lon },
      dato: nu.dato, dage: nu.dage, luftKm: nu.luftKm, bilKm: nu.bilKm, bilSek: nu.bilSek,
      hoteller: tilListe('hoteller'), oplevelser: tilListe('oplevelser'),
      plan: nu.plan.map(d => d.slice()), faerger: nu.faerger || null,
      gemt: new Date().toISOString()
    };
    const i = liste.findIndex(x => x.id === r.id);
    if (i >= 0) liste[i] = r; else liste.unshift(r);
    if (!gemRejser(liste)) { toast('Kunne ikke gemme (enheden har ikke plads).'); return; }
    rettesId = r.id;
    toast('Rejsen er gemt ✓');
    opdaterFaner();
  }

  let fortrydData = null;
  function slet(id) {
    const liste = hentRejser();
    const i = liste.findIndex(x => x.id === id);
    if (i < 0) return;
    fortrydData = { r: liste[i], i };
    liste.splice(i, 1);
    gemRejser(liste);
    if (rettesId === id) rettesId = null;
    visMine(); opdaterFaner();
    toast('Rejsen er slettet', true);
  }
  function fortryd() {
    if (!fortrydData) return;
    const liste = hentRejser();
    liste.splice(Math.min(fortrydData.i, liste.length), 0, fortrydData.r);
    gemRejser(liste); fortrydData = null;
    visMine(); opdaterFaner(); toast('Rejsen er hentet tilbage ✓');
  }

  function aabn(id) {
    const r = hentRejser().find(x => x.id === id);
    if (!r) return;
    rettesId = r.id;
    $('fra').value = r.fra.navn; $('til').value = r.til.navn; $('dato').value = r.dato; $('dage').value = r.dage;
    opdaterHjem();
    nu = {
      fra: Object.assign({}, r.fra), til: Object.assign({}, r.til), dato: r.dato, dage: r.dage,
      luftKm: r.luftKm, bilKm: r.bilKm, bilSek: r.bilSek, linje: null,
      hoteller: r.hoteller.slice(), oplevelser: r.oplevelser.slice(), faerger: r.faerger || null, lade: {},
      plan: Array.from({ length: r.dage }, (_, i) => (r.plan && r.plan[i] ? r.plan[i].slice() : []))
    };
    ladeSted = 'til'; ladeFilter = ''; document.querySelectorAll('[data-ladested]').forEach(x => x.classList.toggle('aktiv', x.dataset.ladested === 'til'));
    valgte = { hoteller: {}, oplevelser: {} };
    r.hoteller.forEach(p => valgte.hoteller[p.id] = p);
    r.oplevelser.forEach(p => valgte.oplevelser[p.id] = p);
    $('hoteller').dataset.alle = '1'; $('oplevelser').dataset.alle = '1';
    visSide('ny');
    $('resultat').classList.remove('skjult');
    status('Din gemte rejse er åbnet. Tryk "🔎 Find rejse" for at se flere hoteller og oplevelser.');
    visRuteTitel(); $('steder').innerHTML = `<div class="info">Fra: ${esc(r.fra.fuld)}</div><div class="info">Til: ${esc(r.til.fuld)}</div><div style="height:10px"></div>`;
    visTal(); visKort(); visListe('hoteller'); visListe('oplevelser'); visValgtInfo(); visBilletter(); visDagsplan(); visLade();
    $('navn').value = r.navn; $('note').value = r.note || '';
    // hent vejen igen til kortet (kun tegning)
    findRute(nu.fra, nu.til).then(x => { if (x && nu && nu.fra.lat === r.fra.lat && nu.til.lat === r.til.lat) { nu.linje = x.linje; nu.faerger = x.faerger; visKort(); visBilletter(); } }).catch(() => {});
    window.scrollTo(0, 0);
  }

  function visMine() {
    const liste = hentRejser();
    const el = $('mineListe');
    if (!liste.length) { el.innerHTML = '<div class="tom">Du har ingen gemte rejser endnu.<br>Find en rejse og tryk "💾 Gem rejse".</div>'; return; }
    el.innerHTML = liste.map(r => {
      const hjem = hjemDato(r.dato, r.dage);
      const afst = r.bilKm != null ? `${fmtKm(r.bilKm)} km i bil` : `${fmtKm(r.luftKm)} km luftlinje`;
      const navne = arr => arr.map(p => esc(p.navn)).join(', ');
      return `<div class="rejse" data-id="${esc(r.id)}"><h3>${esc(r.navn)}</h3>` +
        `<div class="lille info">📅 ${esc(fmtDato(datoObj(r.dato)))} – ${esc(fmtDato(hjem))} (${r.dage} ${r.dage === 1 ? 'dag' : 'dage'})</div>` +
        `<div class="lille info">📏 ${afst}</div>` +
        (r.hoteller.length ? `<div class="lille info">🏨 ${navne(r.hoteller)}</div>` : '') +
        (r.oplevelser.length ? `<div class="lille info">🎡 ${navne(r.oplevelser)}</div>` : '') +
        (r.plan && r.plan.some(d => d.length) ? `<div class="lille info">📅 Plan: ${r.plan.reduce((n, d) => n + d.length, 0)} ting fordelt på ${r.dage} dage</div>` : '') +
        (r.note ? `<div class="lille info">📝 ${esc(r.note)}</div>` : '') +
        `<div class="knapper"><button class="knap" type="button" data-aabn="${esc(r.id)}">Åbn</button>` +
        `<button class="knap rod" type="button" data-slet="${esc(r.id)}">🗑️ Slet</button></div>` +
        `<div class="knapper skjult" data-sikker="${esc(r.id)}"><span style="align-self:center;font-weight:600">Slet rejsen?</span>` +
        `<button class="knap rod" type="button" data-sletja="${esc(r.id)}">Ja, slet</button><button class="knap lys" type="button" data-sletnej="${esc(r.id)}">Nej</button></div></div>`;
    }).join('');
  }

  // ---------- faner og besked ----------
  function opdaterFaner() { const n = hentRejser().length; $('faneMine').textContent = `💾 Mine rejser${n ? ' (' + n + ')' : ''}`; }
  function visSide(s) {
    $('sideNy').classList.toggle('skjult', s !== 'ny');
    $('sideMine').classList.toggle('skjult', s !== 'mine');
    $('faneNy').classList.toggle('aktiv', s === 'ny');
    $('faneMine').classList.toggle('aktiv', s === 'mine');
    if (s === 'mine') visMine();
    if (s === 'ny' && kort) setTimeout(() => kort.invalidateSize(), 50);
  }
  let toastTid;
  function toast(t, kanFortrydes) {
    $('toastTekst').textContent = t;
    $('toastFortryd').classList.toggle('skjult', !kanFortrydes);
    $('toast').classList.remove('skjult');
    clearTimeout(toastTid);
    toastTid = setTimeout(() => { $('toast').classList.add('skjult'); if (kanFortrydes) fortrydData = null; }, kanFortrydes ? 7000 : 2500);
  }

  // ---------- start ----------
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.slags && nu) {
      const liste = nu[d.slags];
      const p = Array.isArray(liste) && liste.find(x => x.id === d.id);
      if (valgte[d.slags][d.id]) delete valgte[d.slags][d.id];
      else if (p) valgte[d.slags][d.id] = p;
      b.classList.toggle('valgt', !!valgte[d.slags][d.id]);
      b.textContent = valgte[d.slags][d.id] ? '✓ Valgt' : '+ Vælg';
      visValgtInfo(); visDagsplan();
    }
    else if (d.planfjern) { const [dag, i] = d.planfjern.split(':').map(Number); nu.plan[dag].splice(i, 1); visDagsplan(); }
    else if (d.plantil != null && d.plantil !== '') { tilfoejPlan(+d.plantil); }
    else if (d.ladested) { ladeSted = d.ladested; ladeFilter = ''; document.querySelectorAll('[data-ladested]').forEach(x => x.classList.toggle('aktiv', x === b)); visLade(); }
    else if (d.ladefilter != null) { ladeFilter = d.ladefilter; visLade(); }
    else if (d.ladeigen) { delete nu.lade[ladeSted]; visLade(); }
    else if (d.alle) { $(d.alle).dataset.alle = '1'; visListe(d.alle); }
    else if (d.igen) { hentLister(); }
    else if (d.aabn) aabn(d.aabn);
    else if (d.slet) { document.querySelector(`[data-sikker="${CSS.escape(d.slet)}"]`).classList.remove('skjult'); b.parentElement.classList.add('skjult'); }
    else if (d.sletja) slet(d.sletja);
    else if (d.sletnej) visMine();
  });
  $('faneNy').onclick = () => visSide('ny');
  $('faneMine').onclick = () => visSide('mine');
  $('find').onclick = () => { rettesId = null; find(); };
  $('byt').onclick = () => { const f = $('fra').value; $('fra').value = $('til').value; $('til').value = f; };
  $('ryd').onclick = () => { $('fra').value = ''; $('til').value = ''; $('dage').value = 3; $('dato').value = iDag(); opdaterHjem(); status(''); $('resultat').classList.add('skjult'); nu = null; rettesId = null; };
  $('gem').onclick = gem;
  $('toastFortryd').onclick = fortryd;
  ['fra', 'til', 'dage'].forEach(id => $(id).addEventListener('keydown', e => { if (e.key === 'Enter') { rettesId = null; find(); } }));
  $('dato').addEventListener('change', opdaterHjem);
  $('dage').addEventListener('input', opdaterHjem);
  $('dato').value = iDag(); $('dato').min = iDag();
  opdaterHjem(); opdaterFaner();
  $('version').textContent = 'Version ' + VERSION;
})();

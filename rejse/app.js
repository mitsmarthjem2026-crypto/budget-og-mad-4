// Rejser – version 1
// Al data om dine rejser gemmes kun på denne enhed (localStorage).
// Steder, hoteller og oplevelser hentes gratis fra OpenStreetMap (Nominatim + Overpass). Rute fra OSRM.
'use strict';
(function () {
  const VERSION = 1;
  const NOEGLE = 'rejser-v1';
  const $ = id => document.getElementById(id);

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

  // ---------- søgning (OpenStreetMap / Nominatim) ----------
  // Nominatim tillader højst 1 kald pr. sekund, så alle kald står i kø.
  let koe = Promise.resolve(), sidste = 0;
  function nominatim(sti) {
    const job = koe.then(async () => {
      const v = 1100 - (Date.now() - sidste);
      if (v > 0) await vent(v);
      sidste = Date.now();
      return hentJson('https://nominatim.openstreetmap.org/' + sti, null, 20);
    });
    koe = job.catch(() => {});
    return job;
  }
  async function findSted(tekst) {
    const svar = await nominatim('search?format=jsonv2&limit=5&accept-language=da&q=' + encodeURIComponent(tekst));
    return (svar || []).map(s => ({ navn: s.name || s.display_name.split(',')[0], fuld: s.display_name, lat: +s.lat, lon: +s.lon }));
  }
  // Finder steder af én slags (fx "hotel") inden for en firkant omkring et punkt.
  // Svaret laves om til samme form som OpenStreetMap-data: { type, id, lat, lon, tags }.
  async function stederAfSlags(frase, midte, halvKm) {
    const dLat = halvKm / 111, dLon = halvKm / (111 * Math.max(0.2, Math.cos(midte.lat * Math.PI / 180)));
    const boks = [midte.lon - dLon, midte.lat + dLat, midte.lon + dLon, midte.lat - dLat].map(x => x.toFixed(5)).join(',');
    const svar = await nominatim(`search?format=jsonv2&limit=40&accept-language=da&addressdetails=1&extratags=1&bounded=1&viewbox=${boks}&q=${encodeURIComponent(frase)}`);
    return (svar || []).map(r => {
      const a = r.address || {};
      const tags = Object.assign({}, r.extratags || {});
      if (r.name) tags.name = r.name;
      tags[r.category] = r.type;
      if (a.road) tags['addr:street'] = a.road;
      if (a.house_number) tags['addr:housenumber'] = a.house_number;
      const by = a.town || a.city || a.village || a.suburb || '';
      if (by) tags['addr:city'] = by;
      return { type: r.osm_type, id: r.osm_id, lat: +r.lat, lon: +r.lon, tags };
    });
  }
  async function hentSteder(fraser, ok, midte, halvKm, hverGang) {
    const alle = [], set = new Set();
    let fejl = 0;
    for (const f of fraser) {
      try {
        (await stederAfSlags(f, midte, halvKm)).forEach(e => {
          const k = e.type + '/' + e.id;
          if (!set.has(k) && ok(e.tags)) { set.add(k); alle.push(e); }
        });
      } catch (e) { fejl++; }
      if (hverGang) hverGang(alle);
    }
    if (fejl === fraser.length) throw new Error('ingen forbindelse');
    return alle;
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

  async function wikiOmkring(midte) {
    const ud = [];
    for (const sprog of ['da', 'en']) {
      const url = `https://${sprog}.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${midte.lat}|${midte.lon}&gsradius=10000&gslimit=40&format=json&origin=*`;
      const s = await hentJson(url, null, 15);
      ((s.query && s.query.geosearch) || []).forEach(g => {
        if (ud.some(x => x.navn === g.title)) return;
        ud.push({ id: 'wiki/' + sprog + '/' + g.pageid, navn: g.title, lat: g.lat, lon: g.lon, ikon: '📖', typeNavn: 'Sted med Wikipedia-artikel', stjerner: 0, adresse: '', web: '', tlf: '',
          wiki: `https://${sprog}.wikipedia.org/wiki/${encodeURIComponent(g.title.replace(/ /g, '_'))}`, afstand: g.dist / 1000 });
      });
      if (ud.length >= 10) break;
    }
    return ud;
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

  const HOTEL_FRASER = ['hotel', 'hostel', 'guest house', 'motel', 'camp site'];
  const OPLEV_FRASER = ['attraction', 'museum', 'viewpoint', 'castle', 'zoo', 'theme park', 'aquarium', 'beach'];
  async function findOmkring(midte, slags, hverGang) {
    const hotel = slags === 'hotel';
    const typer = hotel ? HOTEL_TYPER : OPLEV_TYPER;
    const nogle = hotel ? (t => t.tourism) : (t => t.historic ? 'castle' : (t.natural === 'beach' ? 'beach' : t.tourism));
    const ok = t => !!t.name && !!typer[nogle(t)];
    const lav = elementer => {
      const set = new Set();
      const l = elementer.map(e => tilPunkt(e, midte, typer, nogle)).filter(p => p && !set.has(p.navn.toLowerCase()) && set.add(p.navn.toLowerCase()));
      if (hotel) l.sort((a, b) => (b.stjerner > 0) - (a.stjerner > 0) || a.afstand - b.afstand);
      else l.sort((a, b) => (b.wiki ? 1 : 0) - (a.wiki ? 1 : 0) || a.afstand - b.afstand);
      return l.slice(0, 60);
    };
    let el = await hentSteder(hotel ? HOTEL_FRASER : OPLEV_FRASER, ok, midte, hotel ? 6 : 12, hverGang && (a => hverGang(lav(a))));
    if (el.length < 4) el = await hentSteder(hotel ? HOTEL_FRASER : OPLEV_FRASER, ok, midte, hotel ? 20 : 30, hverGang && (a => hverGang(lav(a))));
    return lav(el);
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
    return `<li><span class="ikon">${p.ikon}</span><div style="flex:1;min-width:0"><div class="navn">${esc(p.navn)}</div><div class="lille">${lille}</div><div>${links}</div>${dagVaelger(p.ikon + ' ' + p.navn)}</div>` +
      `<button class="vaelg${valgt ? ' valgt' : ''}" type="button" data-slags="${slags}" data-id="${esc(p.id)}">${valgt ? '✓ Valgt' : '+ Vælg'}</button></li>`;
  }

  function visListe(slags, mere) {
    const el = $(slags);
    const liste = nu[slags];
    if (liste === 'henter') { el.innerHTML = vent_html('Henter …'); return; }
    if (liste === 'fejl') { el.innerHTML = `<div class="besked fejl">Kunne ikke hente lige nu. <button class="knap lys" type="button" data-igen="${slags}">Prøv igen</button></div>`; return; }
    if (!liste || !liste.length) { el.innerHTML = `<div class="tom">Ingen fundet i nærheden af ${esc(nu.til.navn)}.</div>`; return; }
    const vis = el.dataset.alle === '1' ? liste : liste.slice(0, 10);
    el.innerHTML = `<ul class="liste">${vis.map(p => punktHtml(p, slags)).join('')}</ul>` +
      (liste.length > vis.length ? `<button class="knap lys mere" type="button" data-alle="${slags}">Vis alle ${liste.length}</button>` : '') +
      (mere ? `<div class="info">${vent_html('Henter flere …')}</div>` : '');
  }

  function visValgtInfo() {
    const h = Object.keys(valgte.hoteller).length, o = Object.keys(valgte.oplevelser).length;
    $('valgtInfo').textContent = `Valgt: ${h} ${h === 1 ? 'hotel' : 'hoteller'} og ${o} ${o === 1 ? 'oplevelse' : 'oplevelser'}. Tryk "+ Vælg" for at tage dem med.`;
  }

  async function hentLister() {
    const mitte = { lat: nu.til.lat, lon: nu.til.lon };
    const denne = nu;
    $('resultat').dataset.klar = '';
    for (const slags of ['hoteller', 'oplevelser']) {
      denne[slags] = 'henter'; visListe(slags);
    }
    for (const slags of ['hoteller', 'oplevelser']) {
      try {
        denne[slags] = await findOmkring(mitte, slags === 'hoteller' ? 'hotel' : 'oplev', l => { if (l.length && nu === denne) { denne[slags] = l; visListe(slags, true); } });
      }
      catch (e) {
        denne[slags] = 'fejl';
        if (slags === 'oplevelser') { try { const w = await wikiOmkring(mitte); if (w.length) denne[slags] = w; } catch (e2) { /* begge kilder nede */ } }
      }
      if (nu === denne) visListe(slags);
    }
    if (nu === denne) $('resultat').dataset.klar = '1';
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
    if (hvem === 'til') { nu.kat = {}; visKategorier(); valgte = { hoteller: {}, oplevelser: {} }; visValgtInfo(); $('navn').value = standardNavn(); await hentLister(); }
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
      visRuteTitel(); visSteder(); visTal(); visKort(); visValgtInfo(); visBilletter(); visDagsplan(); visLade(); nu.kat = {}; visKategorier();
      $('navn').value = standardNavn(); $('note').value = '';
      $('find').disabled = false;
      hentLister();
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
    const ok = t => t.amenity === 'charging_station';
    if (hvor === 'til') {
      let el = await hentSteder(['charging station'], ok, nu.til, 6);
      if (el.length < 5) el = await hentSteder(['charging station'], ok, nu.til, 20);
      return lavLade({ elements: el }, nu.til);
    }
    const linje = nu.linje;
    if (!linje || linje.length < 2) return [];
    // Stikprøver langs ruten: 8 steder med lige stor afstand
    const n = 8, pkt = [];
    for (let i = 1; i <= n; i++) pkt.push(linje[Math.min(linje.length - 1, Math.round(i * (linje.length - 1) / (n + 1)))]);
    const alle = [], set = new Set();
    let fejl = 0;
    for (const p of pkt) {
      try { (await hentSteder(['charging station'], ok, { lat: p[0], lon: p[1] }, 4)).forEach(e => { const k = e.type + e.id; if (!set.has(k)) { set.add(k); alle.push(e); } }); }
      catch (e) { fejl++; }
    }
    if (fejl === pkt.length) throw new Error('ingen forbindelse');
    return lavLade({ elements: alle }, nu.fra);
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


  // ---------- find på stedet (kategorier) ----------
  const ER = (noegle, re) => t => !!t[noegle] && re.test(t[noegle]);
  const ELLER = (...f) => t => f.some(x => x(t));
  const KATEGORIER = [
    { id: 'p', navn: 'P-pladser', ikon: '🅿️', fraser: ['parking'], ok: t => t.amenity === 'parking' && !/^(private|no|customers)$/.test(t.access || ''), km: [1.5, 4] },
    { id: 'mad', navn: 'Spisesteder', ikon: '🍽️', fraser: ['restaurant', 'fast food', 'pub'], ok: t => !!t.name && ER('amenity', /^(restaurant|fast_food|food_court|pub)$/)(t), km: [1.5, 5] },
    { id: 'cafe', navn: 'Caféer og bagere', ikon: '☕', fraser: ['cafe', 'bakery', 'ice cream'], ok: t => !!t.name && ELLER(ER('amenity', /^(cafe|ice_cream)$/), ER('shop', /^(bakery|pastry)$/))(t), km: [1.5, 5] },
    { id: 'museum', navn: 'Museer', ikon: '🏛️', fraser: ['museum', 'gallery'], ok: t => !!t.name && ER('tourism', /^(museum|gallery)$/)(t), km: [6, 20] },
    { id: 'sev', navn: 'Seværdigheder', ikon: '⭐', fraser: ['attraction', 'viewpoint', 'castle', 'monument', 'ruins'], ok: t => !!t.name && ELLER(ER('tourism', /^(attraction|viewpoint)$/), ER('historic', /^(castle|manor|monument|ruins|memorial|archaeological_site)$/))(t), km: [6, 15] },
    { id: 'billet', navn: 'Billetter og forlystelser', ikon: '🎟️', fraser: ['zoo', 'theme park', 'aquarium', 'water park', 'cinema', 'theatre', 'miniature golf'], ok: t => !!t.name && ELLER(ER('tourism', /^(zoo|theme_park|aquarium)$/), ER('leisure', /^(water_park|amusement_arcade|miniature_golf)$/), ER('amenity', /^(cinema|theatre|planetarium)$/))(t), km: [8, 25] },
    { id: 'gratis', navn: 'Gratis', ikon: '🆓', fraser: ['museum', 'attraction', 'viewpoint', 'park', 'playground', 'nature reserve', 'beach'], ok: t => !!t.name && t.fee === 'no', km: [8, 20], note: 'Kun steder, som på kortet er markeret som gratis.' },
    { id: 'natur', navn: 'Natur og strand', ikon: '🌳', fraser: ['nature reserve', 'park', 'beach', 'wood', 'peak'], ok: t => !!t.name && ELLER(ER('leisure', /^(nature_reserve|park)$/), ER('natural', /^(beach|wood|peak|cliff|dune|heath)$/))(t), km: [6, 15] },
    { id: 'boern', navn: 'Børn og familie', ikon: '🧸', fraser: ['playground', 'water park', 'zoo', 'theme park'], ok: t => !!t.name && ELLER(ER('leisure', /^(playground|water_park)$/), ER('tourism', /^(zoo|theme_park|aquarium)$/))(t), km: [4, 15] },
    { id: 'shop', navn: 'Supermarkeder', ikon: '🛒', fraser: ['supermarket', 'convenience store'], ok: t => !!t.name && ER('shop', /^(supermarket|convenience)$/)(t), km: [2, 6] },
    { id: 'tank', navn: 'Tankstationer', ikon: '⛽', fraser: ['fuel'], ok: t => t.amenity === 'fuel', km: [3, 10] },
    { id: 'wc', navn: 'Toiletter', ikon: '🚻', fraser: ['toilets'], ok: t => t.amenity === 'toilets' && !/^(private|no|customers)$/.test(t.access || ''), km: [1.5, 5] },
    { id: 'sund', navn: 'Apotek og læge', ikon: '💊', fraser: ['pharmacy', 'doctors', 'hospital'], ok: t => !!t.name && ER('amenity', /^(pharmacy|doctors|hospital|clinic)$/)(t), km: [3, 10] }
  ];
  const AABEN_KAT = {};
  const TYPE_NAVNE = { parking: 'P-plads', restaurant: 'Restaurant', fast_food: 'Fastfood', food_court: 'Madmarked', pub: 'Pub', cafe: 'Café', ice_cream: 'Is', bakery: 'Bager', pastry: 'Konditori', museum: 'Museum', gallery: 'Galleri', attraction: 'Seværdighed', viewpoint: 'Udsigt', castle: 'Slot / borg', manor: 'Herregård', monument: 'Monument', ruins: 'Ruin', memorial: 'Mindesmærke', archaeological_site: 'Oldtidsminde', zoo: 'Zoo', theme_park: 'Forlystelsespark', aquarium: 'Akvarium', water_park: 'Badeland', amusement_arcade: 'Spillehal', miniature_golf: 'Minigolf', cinema: 'Biograf', theatre: 'Teater', planetarium: 'Planetarium', nature_reserve: 'Naturområde', park: 'Park', beach: 'Strand', wood: 'Skov', peak: 'Bakke / top', cliff: 'Klint', dune: 'Klit', heath: 'Hede', playground: 'Legeplads', supermarket: 'Supermarked', convenience: 'Kiosk / nærbutik', fuel: 'Tankstation', toilets: 'Toilet', pharmacy: 'Apotek', doctors: 'Læge', hospital: 'Hospital', clinic: 'Klinik' };
  function oversaetTider(s) {
    if (!s) return '';
    if (s === '24/7') return 'Døgnåben';
    return s.replace(/\bMo\b/g, 'man').replace(/\bTu\b/g, 'tir').replace(/\bWe\b/g, 'ons').replace(/\bTh\b/g, 'tor').replace(/\bFr\b/g, 'fre').replace(/\bSa\b/g, 'lør').replace(/\bSu\b/g, 'søn').replace(/\bPH\b/g, 'helligdag').replace(/\boff\b/g, 'lukket');
  }
  function katPunkt(e, kat, midte) {
    const t = e.tags || {};
    const lat = e.lat != null ? e.lat : (e.center && e.center.lat), lon = e.lon != null ? e.lon : (e.center && e.center.lon);
    if (lat == null) return null;
    const typeKey = t.tourism || t.historic || t.leisure || t.natural || t.amenity || t.shop || '';
    const typeNavn = TYPE_NAVNE[typeKey] || kat.navn;
    const navn = t['name:da'] || t.name || (typeNavn + (t['addr:street'] ? ' ved ' + t['addr:street'] : '') + (t.operator ? ' · ' + t.operator : ''));
    const info = [];
    if (t.fee === 'no') info.push('<span class="badge gratis">Gratis</span>');
    else if (t.fee === 'yes') info.push('<span class="badge">Koster penge</span>');
    if (kat.id === 'p') {
      if (t.capacity) info.push(esc(t.capacity) + ' pladser');
      if (t.parking === 'multi-storey') info.push('P-hus'); else if (t.parking === 'underground') info.push('Kælder');
      if (t.maxstay) info.push('Maks ' + esc(t.maxstay));
      if (t['capacity:disabled'] && t['capacity:disabled'] !== 'no') info.push('♿');
    }
    if (t.cuisine) info.push(esc(t.cuisine.replace(/_/g, ' ').replace(/;/g, ', ')));
    if (t.opening_hours) info.push('🕒 ' + esc(oversaetTider(t.opening_hours)));
    if (t.wheelchair === 'yes') info.push('♿ Adgang');
    let wiki = '';
    if (t.wikipedia && /^[a-z-]+:.+/.test(t.wikipedia)) { const i = t.wikipedia.indexOf(':'); wiki = `https://${t.wikipedia.slice(0, i)}.wikipedia.org/wiki/${encodeURIComponent(t.wikipedia.slice(i + 1).replace(/ /g, '_'))}`; }
    return {
      id: e.type + '/' + e.id, navn, lat, lon, ikon: kat.ikon, typeNavn, info: info.join(' · '),
      adresse: [t['addr:street'] && (t['addr:street'] + (t['addr:housenumber'] ? ' ' + t['addr:housenumber'] : '')), t['addr:city']].filter(Boolean).join(', '),
      web: sikkerUrl(t.website || t['contact:website'] || ''), tlf: t.phone || t['contact:phone'] || '', wiki,
      afstand: km(midte, { lat, lon })
    };
  }
  async function hentKategori(kat) {
    const m = nu.til;
    let el = await hentSteder(kat.fraser, kat.ok, m, kat.km[0]);
    if (el.length < 5 && kat.km[1]) el = await hentSteder(kat.fraser, kat.ok, m, kat.km[1]);
    return el.map(e => katPunkt(e, kat, m)).filter(Boolean).sort((a, b) => a.afstand - b.afstand).slice(0, 60);
  }
  function dagVaelger(navnMedIkon) {
    if (!nu || !nu.plan) return '';
    const opt = nu.plan.map((_, i) => { const d = datoObj(nu.dato); d.setDate(d.getDate() + i); return `<option value="${i}">Dag ${i + 1} · ${esc(d.toLocaleDateString('da-DK', { weekday: 'short', day: 'numeric', month: 'short' }))}</option>`; }).join('');
    return `<select class="dagvaelg" data-ting="${esc(navnMedIkon)}" aria-label="Læg på en dag"><option value="">📅 Læg på dag …</option>${opt}</select>`;
  }
  function visKategorier() {
    $('katKnapper').innerHTML = KATEGORIER.map(k => `<button type="button" class="kat${AABEN_KAT[k.id] ? ' aaben' : ''}" data-kat="${k.id}"><span>${k.ikon}</span>${esc(k.navn)}</button>`).join('');
    $('katSted').textContent = nu.til.navn;
    $('katIndhold').innerHTML = KATEGORIER.filter(k => AABEN_KAT[k.id]).map(k => `<div class="katpanel" id="kat_${k.id}"></div>`).join('');
    KATEGORIER.filter(k => AABEN_KAT[k.id]).forEach(visKatPanel);
  }
  async function visKatPanel(kat) {
    const el = $('kat_' + kat.id); if (!el) return;
    const top = `<div class="kathoved"><h3>${kat.ikon} ${esc(kat.navn)}</h3><button type="button" class="luk" data-kat="${kat.id}" aria-label="Luk">✕</button></div>`;
    if (!nu.kat) nu.kat = {};
    const denne = nu;
    if (!nu.kat[kat.id]) {
      nu.kat[kat.id] = 'henter';
      el.innerHTML = top + vent_html('Henter …');
      try { denne.kat[kat.id] = await hentKategori(kat); } catch (e) { denne.kat[kat.id] = 'fejl'; }
      if (nu !== denne) return;
    }
    const l = nu.kat[kat.id], el2 = $('kat_' + kat.id); if (!el2 || l === 'henter') return;
    if (l === 'fejl') { el2.innerHTML = top + `<div class="besked fejl">Kortet svarer ikke lige nu. <button class="knap lys" type="button" data-katigen="${kat.id}">Prøv igen</button></div>`; return; }
    if (!l.length) { el2.innerHTML = top + `<div class="tom">Ingen fundet i nærheden af ${esc(nu.til.navn)}.</div>`; return; }
    const vis = el2.dataset.alle ? l : l.slice(0, 10);
    el2.innerHTML = top + (kat.note ? `<div class="info">${esc(kat.note)}</div>` : '') + '<ul class="liste">' + vis.map(p => {
      const kortLink = `https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lon}#map=18/${p.lat}/${p.lon}`;
      const vej = `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}`;
      let links = `<a href="${esc(kortLink)}" target="_blank" rel="noopener noreferrer">Kort</a><a href="${esc(vej)}" target="_blank" rel="noopener noreferrer">Vej derhen</a>`;
      if (p.web) links += `<a href="${esc(p.web)}" target="_blank" rel="noopener noreferrer">${kat.id === 'billet' || kat.id === 'museum' ? 'Billetter / hjemmeside' : 'Hjemmeside'}</a>`;
      if (p.wiki) links += `<a href="${esc(p.wiki)}" target="_blank" rel="noopener noreferrer">Læs mere</a>`;
      if (p.tlf) links += `<a href="tel:${esc(p.tlf.replace(/[^\d+]/g, ''))}">Ring</a>`;
      return `<li><span class="ikon">${p.ikon}</span><div style="flex:1;min-width:0"><div class="navn">${esc(p.navn)}</div>` +
        `<div class="lille">${esc(p.typeNavn)} · ${fmtKm(p.afstand)} km væk${p.adresse ? ' · ' + esc(p.adresse) : ''}</div>` +
        (p.info ? `<div class="lille">${p.info}</div>` : '') + `<div>${links}</div>${dagVaelger(p.ikon + ' ' + p.navn)}</div></li>`;
    }).join('') + '</ul>' + (l.length > vis.length ? `<button class="knap lys mere" type="button" data-katalle="${kat.id}">Vis alle ${l.length}</button>` : '');
  }
  function laegPaaDag(sel) {
    const i = parseInt(sel.value, 10);
    if (!(i >= 0) || !nu.plan[i]) return;
    nu.plan[i].push(sel.dataset.ting.slice(0, 120));
    sel.value = '';
    visDagsplan();
    toast(`Lagt på dag ${i + 1} ✓`);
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
    visTal(); visKort(); visListe('hoteller'); visListe('oplevelser'); visValgtInfo(); visBilletter(); visDagsplan(); visLade(); nu.kat = {}; visKategorier();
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
    else if (d.kat && nu) { AABEN_KAT[d.kat] = !AABEN_KAT[d.kat]; visKategorier(); if (AABEN_KAT[d.kat]) { const el = $('kat_' + d.kat); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } }
    else if (d.katigen && nu) { delete nu.kat[d.katigen]; visKatPanel(KATEGORIER.find(k => k.id === d.katigen)); }
    else if (d.katalle) { $('kat_' + d.katalle).dataset.alle = '1'; visKatPanel(KATEGORIER.find(k => k.id === d.katalle)); }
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
  document.addEventListener('change', e => { if (e.target.classList && e.target.classList.contains('dagvaelg')) laegPaaDag(e.target); });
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

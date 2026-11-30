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
(function () {
  var m = SIDER.madplan, k = SIDER.indkob;
  SIDER.madplan = function () { return m.apply(SIDER, arguments) + koblingMadplan() };
  SIDER.indkob = function () { return k.apply(SIDER, arguments) + koblingKort(koblingTilbage()) };
  if (side === 'madplan' || side === 'indkob') vis();
})();

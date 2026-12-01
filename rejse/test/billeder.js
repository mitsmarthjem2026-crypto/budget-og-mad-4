// Tager billeder af rejse-appen med rigtige data (kører på GitHub).
const { chromium, webkit, devices } = require('playwright');
const fs = require('fs');
fs.mkdirSync('billeder', { recursive: true });
const log = [];
const URL = 'http://localhost:8080/';

async function koer(navn, browserType, ctxValg, fra, til, dage, fuld) {
  const b = await browserType.launch();
  try { await koerInde(b, navn, ctxValg, fra, til, dage, fuld); } finally { await b.close(); }
}
async function koerInde(b, navn, ctxValg, fra, til, dage, fuld) {
  const ctx = await b.newContext(ctxValg);
  const p = await ctx.newPage();
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') log.push(`[${navn}] ${m.type()}: ${m.text()}`); });
  p.on('pageerror', e => log.push(`[${navn}] FEJL: ${e.message}`));
  p.on('requestfailed', r => log.push(`[${navn}] net fejl: ${r.url().slice(0, 120)} ${r.failure() && r.failure().errorText}`));
  await p.goto(URL);
  await p.screenshot({ path: `billeder/${navn}-0-start.png` });
  await p.fill('#fra', fra); await p.fill('#til', til);
  const d = new Date(); d.setDate(d.getDate() + 14);
  await p.fill('#dato', d.toISOString().slice(0, 10));
  await p.fill('#dage', String(dage));
  await p.click('#find');
  const t0 = Date.now();
  await p.waitForSelector('#resultat[data-klar="1"]', { timeout: 120000 });
  await p.waitForSelector('#hoteller li, #hoteller .tom, #hoteller .fejl', { timeout: 120000 });
  await p.waitForSelector('#oplevelser li, #oplevelser .tom, #oplevelser .fejl', { timeout: 120000 });
  await p.waitForSelector('#lade li, #lade .tom, #lade .fejl', { timeout: 120000 });
  log.push(`[${navn}] data hentet på ${Math.round((Date.now() - t0) / 1000)} s`);
  await p.waitForTimeout(2500); // kortfliser
  const h = await p.$$('#hoteller .vaelg'); if (h[0]) await h[0].click();
  const o = await p.$$('#oplevelser .vaelg'); for (const x of o.slice(0, 3)) await x.click();
  await p.fill('#plan_0', 'Kør hjemmefra kl. 9'); await p.click('[data-plantil="0"]');
  const sel = await p.$('[data-planvaelg="0"]');
  if (sel) { const v = await sel.$$eval('option', os => os[1] && os[1].value); if (v) await sel.selectOption(v); }
  if (dage > 1) { await p.fill('#plan_1', 'Gåtur på stranden'); await p.click('[data-plantil="1"]'); }
  await p.evaluate(() => window.scrollTo(0, 0));
  await p.screenshot({ path: `billeder/${navn}-1-top.png` });
  for (const k of ['p', 'mad', 'museum']) {
    await p.click(`[data-kat="${k}"]`);
    await p.waitForSelector(`#kat_${k} li, #kat_${k} .tom, #kat_${k} .fejl`, { timeout: 120000 });
  }
  const dv = await p.$('#kat_mad .dagvaelg'); if (dv) await dv.selectOption('1');
  const tekstKat = await p.$eval('#katIndhold', el => el.innerText.slice(0, 3000));
  fs.writeFileSync(`billeder/${navn}-kategorier.txt`, tekstKat);
  await p.$eval('#katKnapper', el => el.closest('.boks').scrollIntoView({ block: 'start' }));
  await p.waitForTimeout(300);
  await p.screenshot({ path: `billeder/${navn}-2b-kategorier.png` });
  await p.$eval('#kat_p', el => el.scrollIntoView({ block: 'start' }));
  await p.screenshot({ path: `billeder/${navn}-2c-parkering.png` });
  for (const [s2, n] of [['#billetter', '2-billetter'], ['#hoteller', '3-hoteller'], ['#dagsplan', '4-dagsplan'], ['#lade', '5-lade']]) {
    await p.$eval(s2, el => el.closest('.boks').scrollIntoView({ block: 'start' }));
    await p.waitForTimeout(300);
    await p.screenshot({ path: `billeder/${navn}-${n}.png` });
  }
  if (fuld) await p.screenshot({ path: `billeder/${navn}-fuld.png`, fullPage: true });
  await p.click('#gem'); await p.waitForTimeout(500);
  await p.click('#faneMine'); await p.waitForTimeout(500);
  await p.screenshot({ path: `billeder/${navn}-6-mine.png` });
  await p.click('[data-slet]'); await p.click('[data-sletja]'); await p.waitForTimeout(300);
  await p.screenshot({ path: `billeder/${navn}-7-slettet.png` });
  await p.click('#toastFortryd'); await p.waitForTimeout(300);
  log.push(`[${navn}] rejser efter fortryd: ${await p.$$eval('.rejse', x => x.length)}`);
  await p.click('[data-aabn]'); await p.waitForTimeout(3000);
  await p.screenshot({ path: `billeder/${navn}-8-aabnet.png` });
  fs.writeFileSync(`billeder/${navn}-tekst.txt`, await p.$eval('#resultat', el => el.innerText.slice(0, 4000)));
}

(async () => {
  for (const [navn, bt, cv, fra, til, dage, fuld] of [
    ['pc', chromium, { viewport: { width: 1920, height: 1080 } }, 'Aarhus', 'Skagen', 3, true],
    ['iphone13', webkit, devices['iPhone 13'], 'Aarhus', 'Skagen', 3, false],
    ['pc-faerge', chromium, { viewport: { width: 1920, height: 1080 } }, 'København', 'Rønne', 2, false]
  ]) {
    try { await koer(navn, bt, cv, fra, til, dage, fuld); } catch (e) { log.push(`[${navn}] STOP: ${e.stack}`); }
  }
  fs.writeFileSync('billeder/log.txt', log.join('\n'));
  console.log(log.join('\n'));
})();

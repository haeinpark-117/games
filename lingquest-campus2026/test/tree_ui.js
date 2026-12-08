const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: false });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => localStorage.setItem('lq_lang', 'ko'));
  await p.goto('http://localhost:8787/'); await p.waitForSelector('#authf');
  await p.fill('#u', 'tree_ui'); await p.fill('#p', 'pw1234'); await p.click('#authf button[type=submit]'); await p.waitForSelector('.hero');
  await p.click('[data-go=campus]'); await p.click('[data-bld=hotel]'); await p.click('[data-act=start]'); await p.waitForSelector('.qq');
  let shots = 0;
  const rows = require('./questions.json'); const treesByQ = {};
  rows.forEach(r => { if (r[4] === 'TREE') { const t = r[11].replace(/\[/g, ' [ ').replace(/\]/g, ' ] ').split(/\s+/).filter(Boolean); treesByQ[r[6]] = t.filter((x, j) => t[j - 1] === '['); } });
  for (let i = 0; i < 20; i++) {
    if (await p.$('.tree')) {
      if (shots === 0) await p.screenshot({ path: 'shots/tree_empty.png' });
      // fill by dragging the first chip to each slot in order using the correct label
      const qtext = await p.$eval('.qq', e => e.textContent);
      const expected = treesByQ[qtext];
      const slots = await p.$$eval('.slot', els => els.length);
      for (let k = 0; k < slots; k++) {
        // pick a chip whose label matches what this slot needs: read answer from server-provided round isn't exposed; just use first unused chip
        const need = expected[k];
        const chip = await p.$(`.chip:not(.used) >> text="${need}"`) || await p.$('.chip:not(.used)'); const sl = await p.$(`.slot[data-slot="${k}"]`);
        const cb = await chip.boundingBox(), sb = await sl.boundingBox();
        if (k % 2 === 0) { await p.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 2); await p.mouse.down(); await p.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2, { steps: 6 }); await p.mouse.up(); }
        else { await chip.click(); await p.click(`.slot[data-slot="${k}"]`); }
      }
      if (shots === 0) await p.screenshot({ path: 'shots/tree_filled.png' });
      await p.click('[data-act=tree]'); await p.waitForSelector('.fb');
      if (shots === 0) await p.screenshot({ path: 'shots/tree_result.png', fullPage: true });
      shots++;
    } else if (await p.$('.opt')) await p.click('.opt >> nth=0');
    else { await p.fill('#sa', 'x'); await p.click('[data-act=sa]'); }
    await p.click('[data-act=next]');
    if (i < 19) await p.waitForSelector('.qq');
  }
  await p.waitForSelector('.mini');
  console.log('trees seen', shots, 'errors', errs); await b.close();
})();

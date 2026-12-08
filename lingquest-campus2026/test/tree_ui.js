const { chromium } = require('playwright');
const spans = require('./spans.js');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => localStorage.setItem('lq_lang', 'ko'));
  const rows = require('./questions.json'); const byQ = {}; rows.forEach(r => { if (r[4] === 'TREE') byQ[r[6]] = r[11]; });
  await p.goto('http://localhost:8787/'); await p.waitForSelector('#authf');
  await p.fill('#u', 'tree_ui' + Date.now() % 1000); await p.fill('#p', 'pw1234'); await p.click('#authf button[type=submit]'); await p.waitForSelector('.hero');
  await p.click('[data-go=campus]'); await p.click('[data-bld=' + (process.argv[2] || 'hotel') + ']'); await p.click('[data-act=start]'); await p.waitForSelector('.qq');
  let n = 0;
  for (let i = 0; i < 20; i++) {
    if (await p.$('.tree')) {
      const q = await p.$eval('.qq', e => e.textContent); const sp = spans(byQ[q]);
      if (n === 0) await p.screenshot({ path: 'shots/t0_empty.png' });
      const use = n === 0 ? sp : sp.slice(1);     // first tree right, second tree missing one node
      for (let k = 0; k < use.length; k++) {
        const [, lab, s, e] = /^(.+):(\d+)-(\d+)$/.exec(use[k]);
        await p.click(`[data-word="${s}"]`); if (s !== e) await p.click(`[data-word="${e}"]`);
        await p.click(`.chip[data-lab="${lab}"]`);
        if (n === 0 && k === Math.floor(use.length / 2)) await p.screenshot({ path: 'shots/t1_half.png' });
      }
      if (n === 0) await p.screenshot({ path: 'shots/t2_built.png' });
      await p.click('[data-act=tree]'); await p.waitForSelector('.fb');
      await p.screenshot({ path: `shots/t3_result${n}.png`, fullPage: true });
      n++;
    } else if (await p.$('.opt')) await p.click('.opt >> nth=0');
    else { await p.fill('#sa', 'x'); await p.click('[data-act=sa]'); }
    await p.click('[data-act=next]'); if (i < 19) await p.waitForSelector('.qq');
  }
  await p.waitForSelector('.mini'); console.log('trees', n, 'errors', errs); await b.close();
})();

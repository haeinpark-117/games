const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => localStorage.setItem('lq_lang', 'ko'));
  await p.goto('http://localhost:8787/'); await p.waitForSelector('#authf');
  await p.fill('#u', 'quit_ui'); await p.fill('#p', 'pw1234'); await p.click('#authf button[type=submit]'); await p.waitForSelector('.hero');
  await p.click('[data-go=campus]'); await p.click('[data-bld=orbis]'); await p.click('[data-act=start]'); await p.waitForSelector('.qq');
  for (let i = 0; i < 3; i++) { if (await p.$('.opt')) await p.click('.opt >> nth=0'); else { await p.fill('#sa', 'cooing'); await p.click('[data-act=sa]'); } await p.click('[data-act=next]'); await p.waitForSelector('.qq'); }
  await p.click('[data-act=quit]'); await p.waitForSelector('.modal'); await p.screenshot({ path: 'shots/quit_modal.png' });
  await p.click('.modal [data-y]'); await p.waitForSelector('.mini'); await p.waitForTimeout(500); await p.screenshot({ path: 'shots/quit_result.png' });
  await p.click('.rb[data-go=ranking]'); await p.waitForSelector('.rk'); console.log(await p.$eval('.rk', e => e.innerText.replace(/\n/g, ' | ')));
  console.log('errors', errs); await b.close();
})();

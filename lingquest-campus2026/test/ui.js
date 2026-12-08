const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  const shot = n => p.screenshot({ path: `shots/${n}.png`, fullPage: true });
  await p.goto('http://localhost:8787/'); await p.waitForSelector('#authf'); await shot('01_signup');
  await p.click('[data-char=zap]'); await p.fill('#u', 'lauren_ling'); await p.fill('#p', 'pw1234'); await p.click('[data-sec="01"]');
  await p.fill('#u', 'lauren_ling'); await p.fill('#p', 'pw1234');
  await p.click('#authf button[type=submit]'); await p.waitForSelector('.hero'); await shot('02_home');
  await p.click('[data-go=campus]'); await p.waitForSelector('.list'); await shot('03_campus');
  await p.click('[data-bld=main]'); await shot('04_building');
  await p.click('[data-act=start]'); await p.waitForSelector('.qq');
  for (let i = 0; i < 20; i++) {
    const isMC = await p.$('.opt');
    if (isMC) { await p.click('.opt >> nth=' + (i % 2 ? 0 : 1)); }
    else { await p.fill('#sa', 'morpheme'); await p.click('[data-act=sa]'); }
    if (i === 1 || (i === 3)) await shot('05_q' + i);
    if (!isMC && !(await p.$('.shotSA'))) { await shot('06_sa_' + i); }
    await p.click('[data-act=next]');
    if (i < 19) await p.waitForSelector('.qq');
  }
  await p.waitForSelector('.mini'); await shot('07_result');
  await p.click('.rb[data-go=ranking]'); await p.waitForSelector('.rk'); await shot('08_ranking');
  await p.click('[data-go=home]'); await p.click('[data-act=lang]'); await shot('09_home_ko');
  await p.click('[data-go=campus]'); await shot('10_campus_ko');
  console.log('errors:', errs);
  await b.close();
})();

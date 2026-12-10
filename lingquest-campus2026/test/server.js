// Local test harness: serves web/ and runs apps-script/Code.gs in a VM with minimal Apps Script shims.
const http = require('http'), fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');  // lingquest-campus2026/
const sheets = {};
function makeSheet(name, rows) {
  const s = { name, rows: rows || [],
    getDataRange() { return { getValues: () => s.rows.map(r => r.slice()) }; },
    appendRow(r) { s.rows.push(r.map(v => typeof v === 'string' && v[0] === "'" ? v.slice(1) : v)); },  // Sheets drops a leading apostrophe
    getLastRow() { return s.rows.length; },
    setFrozenRows() {},
    getRange(r, c, nr, nc) {
      return {
        setValue(v) { while (s.rows.length < r) s.rows.push([]); s.rows[r - 1][c - 1] = v; },
        setValues(vs) { vs.forEach((row, i) => { while (s.rows.length < r + i) s.rows.push([]); s.rows[r - 1 + i] = row.slice(); }); },
        clearContent() { for (let i = r - 1; i < r - 1 + nr; i++) s.rows[i] = []; s.rows = s.rows.filter((x, i) => i === 0 || x.length); }
      };
    } };
  sheets[name] = s; return s;
}
makeSheet('Questions', JSON.parse(fs.readFileSync(path.join(__dirname, 'questions.json'))));
const cache = {};
const ctx = {
  Logger: { log: console.log },
  SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: n => sheets[n] || null, insertSheet: n => makeSheet(n, []) }) },
  CacheService: { getScriptCache: () => ({ get: k => (cache[k] && cache[k].exp > Date.now()) ? cache[k].v : null, put: (k, v, sec) => { cache[k] = { v, exp: Date.now() + sec * 1000 }; }, remove: k => { delete cache[k]; },
    getAll(ks) { const o = {}; ks.forEach(k => { const v = this.get(k); if (v != null) o[k] = v; }); return o; },
    putAll(m, sec) { Object.keys(m).forEach(k => this.put(k, m[k], sec)); }, removeAll(ks) { ks.forEach(k => delete cache[k]); } }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  Utilities: { getUuid: () => crypto.randomUUID(), DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
    computeDigest: (a, s) => [...crypto.createHash('sha256').update(s, 'utf8').digest()], base64Encode: b => Buffer.from(b).toString('base64') },
  ContentService: { MimeType: { JSON: 'json' }, createTextOutput: s => ({ setMimeType: () => ({ body: s }) }) },
  console, Date, JSON, Math
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'apps-script/Code.gs'), 'utf8'), ctx);
vm.runInContext('setup()', ctx);
ctx.__sheets = sheets;
module.exports = { ctx, sheets };

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png' };
if (require.main === module) {
  http.createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/api') {
      let b = ''; req.on('data', c => b += c); req.on('end', () => {
        const out = ctx.doPost({ postData: { contents: b } });
        setTimeout(() => { res.writeHead(200, { 'content-type': 'application/json' }); res.end(out.body); }, 150);
      });
      return;
    }
    let p = req.url.split('?')[0]; if (p === '/') p = '/index.html';
    if (p === '/config.js') { res.writeHead(200, { 'content-type': 'text/javascript' }); return res.end("window.LQ_CONFIG={API_URL:'/api',SECTIONS:['00','01']};"); }
    const f = path.join(ROOT, p);
    fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
  }).listen(8787, () => console.log('http://localhost:8787'));
}

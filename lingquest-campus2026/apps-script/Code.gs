/**
 * LingQuest Campus · backend (Google Apps Script, bound to the game's Google Sheet)
 *
 * Sheets used:
 *   Questions  – imported from LingQuest_Campus_QuestionBank.xlsx (header row required)
 *   Users      – created by setup()
 *   Scores     – created by setup(); one row per finished round
 *
 * Deploy: Deploy > New deployment > Web app
 *   Execute as: Me   ·   Who has access: Anyone
 * Paste the /exec URL into web/config.js (API_URL).
 */

var CONFIG = {
  SECTIONS: ['00', '01'],
  CHARACTERS: ['bloom', 'kiwi', 'boba', 'zap', 'mango'],
  ROUND: { MC: 16, SA: 4 },       // 20 questions per round (SA slots include trees in main/hotel)
  TREES_PER_ROUND: 2,             // in buildings that have TREE items, this many of the SA slots become tree questions (Peace Palace: 1)
  POINTS: { MC: 70, SA: 140, STREAK: 10, STREAK_FROM: 3, SKIP: -20 },   // max 1,860 (16×70 + 4×140 + 18×10)
  MIN_CORRECT: 14,                // a round must have at least this many correct answers to count (clear)
  PALACE_UNLOCK_CLEARED: 4,       // clear this many different regular buildings (once each, any time) to open Peace Palace
  PALACE_UNLOCK_TOTAL: 10000,     // ...AND reach this total (sum of your best score in each regular building; max 7 x 1,860 = 13,020)
  PALACE: { PREFIX: 'PP', MC: 6, SA: 0 },   // per Peace Palace round: integrated items; the rest is spread evenly over the 7 topics
  ROUND_TTL_SEC: 3600,            // a started round must be submitted within 1 hour
  STATE_CACHE_SEC: 300,           // every write (register/submit/reset) clears it, so this can be long
  QUESTION_CACHE_SEC: 600,        // question bank is cached 10 min; run setup() to apply sheet edits immediately
  DUEL: { N: 3 }                  // tie-break challenge: tie the holder's score in a cleared round, then answer N hard items (SA/tree first) all correctly
};

// Building id -> question-ID prefix in the Questions sheet
var BUILDINGS = [
  { id: 'cheong',  prefix: 'WF' },
  { id: 'main',    prefix: 'MO' },
  { id: 'lib',     prefix: 'HI' },
  { id: 'libarts', prefix: 'PD' },
  { id: 'hotel',   prefix: 'SY' },
  { id: 'poli',    prefix: 'BR' },
  { id: 'orbis',   prefix: 'LA' },
  { id: 'peace',   prefix: '*'  }   // Grand Peace Palace: all topics
];
var REGULAR = BUILDINGS.filter(function (b) { return b.id !== 'peace'; }).map(function (b) { return b.id; });

var USER_HEADERS = ['username', 'display', 'section', 'char', 'lang', 'salt', 'hash', 'token', 'created'];
var SCORE_HEADERS = ['timestamp', 'username', 'building', 'score', 'correct', 'total', 'roundId', 'status'];
var RESPONSE_HEADERS = ['timestamp', 'username', 'building', 'roundId', 'questionId', 'type', 'result', 'mode'];

/* ---------------- setup & admin ---------------- */

function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureSheet_(ss, 'Users', USER_HEADERS);
  ensureSheet_(ss, 'Scores', SCORE_HEADERS);
  ensureSheet_(ss, 'Responses', RESPONSE_HEADERS);
  var qs = ss.getSheetByName('Questions');
  if (!qs) throw new Error('Import the "Questions" tab from the question-bank xlsx first.');
  clearQuestionCache_();
  var n = loadQuestions_().length;
  Logger.log('Setup complete. Active questions: ' + n);
}

/** Clears every score (keeps accounts). Run manually to start a new season. */
function resetScores() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Scores');
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, SCORE_HEADERS.length).clearContent();
  CacheService.getScriptCache().remove('state');
}

/** Resets one student's password to a temporary one. Example: resetPassword('lauren_ling', 'temp1234') */
function resetPassword(username, newPassword) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
  var rows = sh.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(username).toLowerCase()) {
      var salt = Utilities.getUuid();
      sh.getRange(i + 1, 6).setValue(salt);
      sh.getRange(i + 1, 7).setValue(hash_(salt, newPassword));
      return 'Password reset for ' + username;
    }
  }
  throw new Error('No such user: ' + username);
}

/** Sheets turns "00" into the number 0; always read sections back as two-digit text. */
function sec_(v) {
  var s = String(v == null ? '' : v).trim().replace(/^'/, '');
  return /^\d$/.test(s) ? '0' + s : s;
}

function ensureSheet_(ss, name, headers) {
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(headers);
    sh.setFrozenRows(1);
  }
  return sh;
}

/* ---------------- HTTP entry ---------------- */

function doGet() {
  return json_({ ok: true, app: 'LingQuest Campus API' });
}

function doPost(e) {
  var req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'BAD_REQUEST' }); }
  try {
    var fn = { register: register_, login: login_, state: state_, start: start_, submit: submit_ }[req.action];
    if (!fn) return json_({ ok: false, error: 'UNKNOWN_ACTION' });
    var out = fn(req);
    out.ok = true;
    return json_(out);
  } catch (err) {
    var code = String(err && err.message || err);
    return json_({ ok: false, error: /^[A-Z_]+$/.test(code) ? code : 'SERVER_ERROR', detail: code });
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------------- accounts ---------------- */

function register_(req) {
  var username = String(req.username || '').trim().toLowerCase();
  var pw = String(req.password || '');
  if (!/^[a-z0-9_.]{3,16}$/.test(username)) throw new Error('BAD_USERNAME');
  if (pw.length < 4) throw new Error('BAD_PASSWORD');
  if (CONFIG.SECTIONS.indexOf(String(req.section)) < 0) throw new Error('BAD_SECTION');
  var ch = CONFIG.CHARACTERS.indexOf(req.char) >= 0 ? req.char : CONFIG.CHARACTERS[0];
  var lang = req.lang === 'ko' ? 'ko' : 'en';

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users');
    var rows = sh.getDataRange().getValues();
    for (var i = 1; i < rows.length; i++) if (String(rows[i][0]) === username) throw new Error('USERNAME_TAKEN');
    var salt = Utilities.getUuid(), token = Utilities.getUuid();
    sh.appendRow([username, username, "'" + String(req.section), ch, lang, salt, hash_(salt, pw), token, new Date()]);
    CacheService.getScriptCache().remove('state');
    var me = { username: username, section: String(req.section), char: ch, lang: lang };
    return { token: token, me: me, state: publicState_(computeState_(), me) };
  } finally { lock.releaseLock(); }
}

function login_(req) {
  var username = String(req.username || '').trim().toLowerCase();
  var rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users').getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    if (String(r[0]) === username) {
      if (hash_(r[5], String(req.password || '')) !== r[6]) throw new Error('WRONG_PASSWORD');
      // The token is kept (not rotated), so logging in on a phone does not log out the laptop.
      var me = { username: r[0], section: sec_(r[2]), char: r[3], lang: r[4] };
      return { token: r[7], me: me, state: publicState_(computeState_(), me) };
    }
  }
  throw new Error('NO_SUCH_USER');
}

function userByToken_(token) {
  if (!token) throw new Error('AUTH');
  var cache = CacheService.getScriptCache(), key = 'tok_' + token, hit = cache.get(key);
  if (hit) return JSON.parse(hit);
  var rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Users').getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (rows[i][7] === token) {
      var me = { username: rows[i][0], section: sec_(rows[i][2]), char: rows[i][3], lang: rows[i][4] };
      cache.put(key, JSON.stringify(me), 21600);
      return me;
    }
  }
  throw new Error('AUTH');
}

function hash_(salt, pw) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + '|' + pw, Utilities.Charset.UTF_8);
  return Utilities.base64Encode(bytes);
}

/* ---------------- game state ---------------- */

function state_(req) {
  var me = userByToken_(req.token);
  var st = computeState_();
  return publicState_(st, me);
}

function computeState_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('state');
  if (hit) return JSON.parse(hit);

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var users = {};
  ss.getSheetByName('Users').getDataRange().getValues().slice(1).forEach(function (r) {
    if (r[0]) users[r[0]] = { username: r[0], section: sec_(r[2]), char: r[3] };
  });
  // best[user][building]  = best score from ANY round (finished, quit, or uncleared): used for the ranking total
  // claim[user][building] = best score from CLEARED rounds only: decides who holds a building
  // each = { score, t }  (t = first time that score was reached; claim entries may also carry w = time of a won tie-break duel)
  // lastClear[user][building] = latest cleared round { score, t };  lastDuel[user][building] = time of the latest duel attempt
  var best = {}, claim = {}, lastClear = {}, lastDuel = {};
  function keep(map, u, b, sc, t) {
    map[u] = map[u] || {};
    var cur = map[u][b];
    if (!cur || sc > cur.score) map[u][b] = { score: sc, t: t };
  }
  function put(map, u, b, v) { (map[u] = map[u] || {})[b] = v; }
  ss.getSheetByName('Scores').getDataRange().getValues().slice(1).forEach(function (r) {
    var u = r[1], b = r[2], sc = Number(r[3]), t = new Date(r[0]).getTime();
    if (!u || !users[u]) return;
    var status = String(r[7]);
    if (/^duel/.test(status)) {            // tie-break duel rows never change scores; a win marks the claim
      put(lastDuel, u, b, t);
      if (status === 'duel won' && claim[u] && claim[u][b] && claim[u][b].score === sc) claim[u][b].w = t;
      return;
    }
    keep(best, u, b, sc, t);
    if (Number(r[4]) >= CONFIG.MIN_CORRECT && !/^quit/.test(status)) {   // quit rounds never clear
      keep(claim, u, b, sc, t);
      put(lastClear, u, b, { score: sc, t: t });
    }
  });
  // holder per building: highest cleared score. On a tie, the latest duel winner holds it;
  // with no duel won, whoever reached the score first keeps it.
  var holders = {};
  BUILDINGS.forEach(function (b) {
    var h = null;
    Object.keys(claim).forEach(function (u) {
      var x = claim[u][b.id];
      if (!x || x.score <= 0) return;
      if (!h || x.score > h.score || (x.score === h.score && ((x.w || 0) > (h.w || 0) || ((x.w || 0) === (h.w || 0) && x.t < h.t)))) h = { username: u, score: x.score, t: x.t, w: x.w || 0 };
    });
    holders[b.id] = h;
  });
  var cleared = {};
  Object.keys(claim).forEach(function (u) { cleared[u] = Object.keys(claim[u]); });
  var st = { users: users, best: best, holders: holders, cleared: cleared, lastClear: lastClear, lastDuel: lastDuel };
  try { cache.put('state', JSON.stringify(st), CONFIG.STATE_CACHE_SEC); } catch (e) { /* too big to cache: fine */ }
  return st;
}

/** May this user start a tie-break duel for building b? Their latest cleared round there tied the holder's score,
 *  and they have not used that tie for a duel yet. */
function duelOpen_(st, username, b) {
  var h = st.holders[b];
  if (!h || h.username === username) return false;
  var lc = ((st.lastClear || {})[username] || {})[b];
  if (!lc || lc.score !== h.score) return false;
  var ld = ((st.lastDuel || {})[username] || {})[b];
  return !ld || ld < lc.t;
}

function heldBy_(st, username, regularOnly) {
  return BUILDINGS.filter(function (b) {
    if (regularOnly && b.id === 'peace') return false;
    var h = st.holders[b.id];
    return h && h.username === username;
  }).length;
}

function ranking_(st) {
  var list = Object.keys(st.users).map(function (u) {
    var bs = st.best[u] || {};
    var total = 0;
    Object.keys(bs).forEach(function (b) { total += bs[b].score; });
    var info = st.users[u];
    return { username: u, section: info.section, char: info.char, held: heldBy_(st, u, false), total: total };
  });
  list.sort(function (a, b) { return b.held - a.held || b.total - a.total || (a.username < b.username ? -1 : 1); });
  var rank = 0, prev = null;
  list.forEach(function (r, i) {
    if (!prev || r.held !== prev.held || r.total !== prev.total) rank = i + 1;
    r.rank = rank; prev = r;
  });
  return list;
}

function publicState_(st, me) {
  var myBest = st.best[me.username] || {};
  var buildings = BUILDINGS.map(function (b) {
    var h = st.holders[b.id];
    return {
      id: b.id,
      holder: h ? { username: h.username, char: (st.users[h.username] || {}).char, section: (st.users[h.username] || {}).section, score: h.score } : null,
      myBest: myBest[b.id] ? myBest[b.id].score : null,
      duel: duelOpen_(st, me.username, b.id)
    };
  });
  var clearedRegular = ((st.cleared || {})[me.username] || []).filter(function (id) { return id !== 'peace'; });
  var myTotal = BUILDINGS.reduce(function (sum, b) { return sum + (b.id !== 'peace' && myBest[b.id] ? myBest[b.id].score : 0); }, 0);
  return {
    me: me,
    buildings: buildings,
    ranking: ranking_(st),
    held: heldBy_(st, me.username, false),
    cleared: clearedRegular,
    palaceUnlocked: (clearedRegular.length >= CONFIG.PALACE_UNLOCK_CLEARED && myTotal >= CONFIG.PALACE_UNLOCK_TOTAL) || !!(st.holders.peace && st.holders.peace.username === me.username),
    palaceNeed: CONFIG.PALACE_UNLOCK_CLEARED,
    palaceTotal: CONFIG.PALACE_UNLOCK_TOTAL,
    myTotal: myTotal,
    rules: { round: CONFIG.ROUND, points: CONFIG.POINTS, minCorrect: CONFIG.MIN_CORRECT, duelN: CONFIG.DUEL.N }
  };
}

/* ---------------- questions & rounds ---------------- */

/** Spans of a bracketed tree, sorted: "[S [NP [Pro She]] ...]" -> ["NP:0-0","Pro:0-0","S:0-3",...]
 *  Students build the tree themselves, so grading compares these label+span sets. */
function treeSpans_(str) {
  var toks = String(str).replace(/\[/g, ' [ ').replace(/\]/g, ' ] ').split(/\s+/).filter(String), i = 0, w = 0, out = [];
  function node() {
    i++; var label = toks[i++], s = w;
    while (toks[i] !== ']') { if (toks[i] === '[') node(); else { w++; i++; } }
    i++; out.push(label + ':' + s + '-' + (w - 1));
  }
  node();
  return out.sort();
}

/** The question bank (~200 KB) is cached in 30k-character chunks (CacheService allows 100 KB per key). */
function loadQuestions_() {
  var cache = CacheService.getScriptCache(), n = Number(cache.get('qs_n') || 0);
  if (n) {
    var keys = []; for (var k = 0; k < n; k++) keys.push('qs_' + k);
    var got = cache.getAll(keys), parts = keys.map(function (x) { return got[x]; });
    if (parts.every(function (x) { return x != null; })) { try { return JSON.parse(parts.join('')); } catch (e) { /* rebuild */ } }
  }
  var out = readQuestions_();
  try {
    var str = JSON.stringify(out), map = {}, cnt = 0;
    for (var i = 0; i < str.length; i += 30000) map['qs_' + (cnt++)] = str.slice(i, i + 30000);
    map.qs_n = String(cnt);
    cache.putAll(map, CONFIG.QUESTION_CACHE_SEC);
  } catch (e) { /* caching is best-effort */ }
  return out;
}
function clearQuestionCache_() {
  var cache = CacheService.getScriptCache(), keys = ['qs_n'];
  for (var k = 0; k < 20; k++) keys.push('qs_' + k);
  cache.removeAll(keys);
}
function readQuestions_() {
  var rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Questions').getDataRange().getValues();
  var h = rows[0].map(function (x) { return String(x).trim(); });
  function col(name) { var i = h.indexOf(name); if (i < 0) throw new Error('Questions sheet is missing column: ' + name); return i; }
  var c = {
    id: col('ID'), type: col('Type'), q: col('Question'), a: col('A'), b: col('B'), c: col('C'), d: col('D'),
    ans: col('Answer'), acc: col('Accepted answers (SA)'), ex: col('Explanation (shown after answering)'), review: h.indexOf('Review')
  };
  var out = [];
  rows.slice(1).forEach(function (r) {
    var id = String(r[c.id]).trim();
    if (!id) return;
    if (c.review >= 0 && /delete/i.test(String(r[c.review]))) return;
    var type = String(r[c.type]).trim().toUpperCase();
    var q = { id: id, prefix: id.split('-')[0], type: type, q: String(r[c.q]), answer: String(r[c.ans]).trim(), explanation: String(r[c.ex] || '') };
    if (type === 'MC') q.options = [r[c.a], r[c.b], r[c.c], r[c.d]].map(String);
    else if (type === 'TREE') q.spans = treeSpans_(q.answer);
    else q.accepted = String(r[c.acc] || q.answer).split('|').map(function (s) { return s.trim(); }).filter(String);
    out.push(q);
  });
  return out;
}

// Take n items of one type, spread as evenly as possible over the topics (random topics get the extras).
function spread_(topics, type, n, of) {
  var out = [], buckets = {}, order = shuffle_(topics.slice());
  order.forEach(function (t) { buckets[t] = of(t, type); });
  while (out.length < n) {
    var added = false;
    for (var i = 0; i < order.length && out.length < n; i++) {
      var q = buckets[order[i]].shift();
      if (q) { out.push(q); added = true; }
    }
    if (!added) break;
  }
  return out;
}

function shuffle_(a) {
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}

function start_(req) {
  var me = userByToken_(req.token);
  var b = BUILDINGS.filter(function (x) { return x.id === req.building; })[0];
  if (!b) throw new Error('BAD_BUILDING');
  if (b.id === 'peace') {
    var pub = publicState_(computeState_(), me);
    if (!pub.palaceUnlocked) throw new Error('PALACE_LOCKED');
  }
  var all = loadQuestions_(), mc, sa, trees;
  if (req.duel) return startDuel_(me, b, all);
  if (b.id === 'peace') {
    // Grand Peace Palace: integrated (PP-) items + an even spread over the 7 topics
    var P = CONFIG.PALACE, topics = BUILDINGS.filter(function (x) { return x.id !== 'peace'; }).map(function (x) { return x.prefix; });
    var of = function (pre, type) { return shuffle_(all.filter(function (q) { return q.prefix === pre && q.type === type; })); };
    trees = shuffle_(all.filter(function (q) { return q.type === 'TREE' && q.prefix !== P.PREFIX; })).slice(0, 1);
    mc = of(P.PREFIX, 'MC').slice(0, P.MC);
    sa = of(P.PREFIX, 'SA').slice(0, P.SA);
    mc = mc.concat(spread_(topics, 'MC', CONFIG.ROUND.MC - mc.length, of));
    sa = sa.concat(spread_(topics, 'SA', CONFIG.ROUND.SA - trees.length - sa.length, of));
  } else {
    var pool = all.filter(function (q) { return q.prefix === b.prefix; });
    mc = shuffle_(pool.filter(function (q) { return q.type === 'MC'; })).slice(0, CONFIG.ROUND.MC);
    trees = shuffle_(pool.filter(function (q) { return q.type === 'TREE'; })).slice(0, CONFIG.TREES_PER_ROUND);
    sa = shuffle_(pool.filter(function (q) { return q.type === 'SA'; })).slice(0, CONFIG.ROUND.SA - trees.length);
  }
  var qs = shuffle_(mc.concat(sa, trees));
  var roundId = Utilities.getUuid();
  CacheService.getScriptCache().put('round_' + roundId,
    JSON.stringify({ u: me.username, b: b.id, ids: qs.map(function (q) { return q.id; }) }), CONFIG.ROUND_TTL_SEC);
  return {
    roundId: roundId,
    building: b.id,
    points: CONFIG.POINTS,
    minCorrect: CONFIG.MIN_CORRECT,
    questions: qs.map(function (q) {
      var o = { id: q.id, type: q.type, q: q.q, answer: q.answer, explanation: q.explanation };
      if (q.type === 'MC') o.options = q.options; else if (q.type === 'TREE') o.tree = q.answer; else o.accepted = q.accepted;
      return o;
    })
  };
}

/** Tie-break duel: N hard items from the building's topic (short answer and trees first; MC only to fill). */
function startDuel_(me, b, all) {
  var st = computeState_();
  if (!duelOpen_(st, me.username, b.id)) throw new Error('NO_DUEL');
  var h = st.holders[b.id], N = CONFIG.DUEL.N;
  var pool = all.filter(function (q) { return b.id === 'peace' ? q.prefix !== CONFIG.PALACE.PREFIX : q.prefix === b.prefix; });
  var hard = shuffle_(pool.filter(function (q) { return q.type !== 'MC'; }));
  var qs = hard.slice(0, N);
  if (qs.length < N) qs = qs.concat(shuffle_(pool.filter(function (q) { return q.type === 'MC'; })).slice(0, N - qs.length));
  qs = shuffle_(qs);
  var roundId = Utilities.getUuid();
  CacheService.getScriptCache().put('round_' + roundId,
    JSON.stringify({ u: me.username, b: b.id, ids: qs.map(function (q) { return q.id; }), duel: true, hu: h.username, hs: h.score }), CONFIG.ROUND_TTL_SEC);
  return {
    roundId: roundId, building: b.id, duel: true, holder: { username: h.username, score: h.score },
    points: CONFIG.POINTS, minCorrect: qs.length,
    questions: qs.map(function (q) {
      var o = { id: q.id, type: q.type, q: q.q, answer: q.answer, explanation: q.explanation };
      if (q.type === 'MC') o.options = q.options; else if (q.type === 'TREE') o.tree = q.answer; else o.accepted = q.accepted;
      return o;
    })
  };
}

/** One row per answered item, for item difficulty (proportion correct) later. Best-effort: never blocks a submission. */
function logResponses_(me, round, qs, g, roundId, mode) {
  try {
    var now = new Date(), rows = [];
    qs.forEach(function (q, i) { var d = g.detail[i]; if (d && d !== 'none') rows.push([now, me.username, round.b, roundId, q.id, q.type, d, mode]); });
    if (!rows.length) return;
    var sh = ensureSheet_(SpreadsheetApp.getActiveSpreadsheet(), 'Responses', RESPONSE_HEADERS);
    sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
  } catch (e) { /* logging must not break the game */ }
}

function norm_(s) {
  return String(s == null ? '' : s).toLowerCase()
    .replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ').trim().replace(/[.!?]+$/, '').trim();
}

/** Grades responses in order. Shared logic with the client (app.js liveScore).
 *  null/'' = skipped (−20). undefined = not reached: in a quit round it scores nothing; in a full round it counts as a skip. */
function grade_(qs, responses, partial) {
  var P = CONFIG.POINTS, streak = 0, score = 0, correct = 0, detail = [];
  qs.forEach(function (q, i) {
    var r = responses[i];
    if (r === undefined && partial) { detail.push('none'); return; }
    if (r === null || r === undefined || r === '') { score += P.SKIP; streak = 0; detail.push('skip'); return; }
    var ok = q.type === 'TREE'
      ? JSON.stringify((Array.isArray(r) ? r : []).map(String).sort()) === JSON.stringify(q.spans)
      : q.type === 'MC'
      ? String(r).trim().toUpperCase() === q.answer.toUpperCase()
      : q.accepted.map(norm_).indexOf(norm_(r)) >= 0;
    if (ok) {
      streak++; correct++;
      score += (q.type === 'MC' ? P.MC : P.SA) + (streak >= P.STREAK_FROM ? P.STREAK : 0);
      detail.push('ok');
    } else { streak = 0; detail.push('wrong'); }
  });
  return { score: Math.max(0, score), correct: correct, total: qs.length, detail: detail };
}

function submit_(req) {
  var me = userByToken_(req.token);
  var cache = CacheService.getScriptCache();
  var raw = cache.get('round_' + req.roundId);
  if (!raw) throw new Error('ROUND_EXPIRED');
  var round = JSON.parse(raw);
  if (round.u !== me.username) throw new Error('AUTH');

  var byId = {};
  loadQuestions_().forEach(function (q) { byId[q.id] = q; });
  var qs = round.ids.map(function (id) { return byId[id]; }).filter(Boolean);
  var responses = round.ids.map(function (id) {
    var r = (req.responses || []).filter(function (x) { return x && x.id === id; })[0];
    return r ? (r.answer == null ? null : r.answer) : undefined;
  });
  var partial = !!req.partial;
  var g = grade_(qs, responses, partial);
  var answered = g.detail.filter(function (d) { return d !== 'none'; }).length;
  if (partial && answered === 0) { cache.remove('round_' + req.roundId); return { result: null, state: publicState_(computeState_(), me) }; }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    cache.remove('round_' + req.roundId);   // one submission per round
    if (round.duel) return submitDuel_(me, round, qs, g, req.roundId);
    logResponses_(me, round, qs, g, req.roundId, 'round');
    var before = computeState_();
    var prevHolder = before.holders[round.b];
    var prevBest = (before.best[me.username] || {})[round.b];
    SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Scores')
      .appendRow([new Date(), me.username, round.b, g.score, g.correct, g.total, req.roundId, partial ? 'quit at ' + answered : 'finished']);
    cache.remove('state');
    var after = computeState_();
    var nowHolder = after.holders[round.b];
    var pub = publicState_(after, me);
    var wasLocked = !publicState_(before, me).palaceUnlocked;
    return {
      result: {
        building: round.b,
        score: g.score, correct: g.correct, total: g.total, detail: g.detail, partial: partial, answered: answered,
        cleared: g.correct >= CONFIG.MIN_CORRECT, minCorrect: CONFIG.MIN_CORRECT,
        newBest: !prevBest || g.score > prevBest.score,
        claimed: !!nowHolder && nowHolder.username === me.username && (!prevHolder || prevHolder.username !== me.username),
        defended: !!prevHolder && prevHolder.username === me.username,
        prevHolder: prevHolder ? { username: prevHolder.username, score: prevHolder.score } : null,
        toBeat: nowHolder && nowHolder.username !== me.username ? nowHolder.score : null,
        palaceJustUnlocked: wasLocked && pub.palaceUnlocked,
        duelOpen: duelOpen_(after, me.username, round.b),
        duelN: CONFIG.DUEL.N
      },
      state: pub
    };
  } finally { lock.releaseLock(); }
}

/** Tie-break duel result: win = every item correct (a skip or a quit counts as a miss).
 *  If the building changed hands or score while the duel was running, the duel is void and the chance is kept. */
function submitDuel_(me, round, qs, g, roundId) {
  logResponses_(me, round, qs, g, roundId, 'duel');
  var before = computeState_(), h = before.holders[round.b];
  var still = !!h && h.username === round.hu && h.score === round.hs;
  var won = still && g.correct === qs.length;
  if (still) {
    SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Scores')
      .appendRow([new Date(), me.username, round.b, round.hs, g.correct, g.total, roundId, won ? 'duel won' : 'duel lost']);
    CacheService.getScriptCache().remove('state');
  }
  var after = computeState_();
  return {
    result: {
      duel: true, won: won, void: !still, building: round.b,
      correct: g.correct, total: g.total, detail: g.detail, score: round.hs,
      prevHolder: { username: round.hu, score: round.hs }
    },
    state: publicState_(after, me)
  };
}

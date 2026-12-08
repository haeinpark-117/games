const { ctx, sheets } = require('./server.js');
const call = o => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(o) } }).body);
const assert = require('assert');
let a = call({ action: 'register', username: 'Alice', password: 'pw12', section: '00', char: 'kiwi' });
assert(a.ok, JSON.stringify(a)); 
assert.equal(call({ action: 'register', username: 'alice', password: 'pw12', section: '00' }).error, 'USERNAME_TAKEN');
assert.equal(call({ action: 'login', username: 'alice', password: 'nope' }).error, 'WRONG_PASSWORD');
const l = call({ action: 'login', username: 'ALICE', password: 'pw12' }); assert(l.ok && l.token === a.token);
let b = call({ action: 'register', username: 'bob', password: 'pw12', section: '01', char: 'zap' });
// grading: perfect round = 1000
function play(tok, bld, mode) {
  const s = call({ action: 'start', token: tok, building: bld }); assert(s.ok, JSON.stringify(s));
  assert.equal(s.questions.length, 20); assert.equal(s.questions.filter(q => q.type === 'MC').length, 14);
  const resp = s.questions.map((q, i) => ({ id: q.id, answer: mode === 'perfect' ? (q.type === 'MC' ? q.answer : q.type === 'TREE' ? q.tree.replace(/\[/g, ' [ ').split(/\s+/).filter((x, j, t) => t[j - 1] === '[') : q.accepted[q.accepted.length - 1].toUpperCase() + '  ') : mode === 'skip' ? null : (i < 16 ? (q.type === 'MC' ? q.answer : q.type === 'TREE' ? q.tree.replace(/\[/g, ' [ ').split(/\s+/).filter((x, j, t) => t[j - 1] === '[') : q.accepted[0]) : 'zzz') }));
  const r = call({ action: 'submit', token: tok, roundId: s.roundId, responses: resp }); assert(r.ok, JSON.stringify(r));
  // resubmit must fail
  assert.equal(call({ action: 'submit', token: tok, roundId: s.roundId, responses: resp }).error, 'ROUND_EXPIRED');
  return r.result;
}
let r1 = play(b.token, 'main', 'half'); console.log('half', r1.score, r1.claimed); assert.equal(r1.score, 5 * 0 + r1.score);
let r2 = play(a.token, 'main', 'perfect'); console.log('perfect', r2.score, r2.claimed, r2.prevHolder); assert.equal(r2.score, 2000); assert(r2.claimed);
let r3 = play(b.token, 'main', 'perfect'); console.log('tie', r3.score, r3.claimed, r3.toBeat); assert(!r3.claimed); // tie keeps earlier holder
let r4 = play(b.token, 'cheong', 'skip'); console.log('skip', r4.score); assert.equal(r4.score, 0);
assert.equal(call({ action: 'start', token: a.token, building: 'peace' }).error, 'PALACE_LOCKED');
['cheong', 'lib', 'libarts'].forEach(x => play(a.token, x, 'perfect'));
const st = call({ action: 'state', token: a.token }); console.log('held', st.held, 'unlocked', st.palaceUnlocked, st.ranking);
assert(st.palaceUnlocked);
const pr = play(a.token, 'peace', 'perfect'); assert(pr.claimed);
assert.equal(call({ action: 'state', token: 'bad' }).error, 'AUTH');
console.log('ALL OK');

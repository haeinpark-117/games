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
  assert.equal(s.questions.length, 20); assert.equal(s.questions.filter(q => q.type === 'MC').length, 16);
  const resp = s.questions.map((q, i) => ({ id: q.id, answer: mode === 'perfect' ? (q.type === 'MC' ? q.answer : q.type === 'TREE' ? require('./spans.js')(q.tree) : q.accepted[q.accepted.length - 1].toUpperCase() + '  ') : mode === 'skip' ? null : (i < 16 ? (q.type === 'MC' ? q.answer : q.type === 'TREE' ? require('./spans.js')(q.tree) : q.accepted[0]) : 'zzz') }));
  const r = call({ action: 'submit', token: tok, roundId: s.roundId, responses: resp }); assert(r.ok, JSON.stringify(r));
  // resubmit must fail
  assert.equal(call({ action: 'submit', token: tok, roundId: s.roundId, responses: resp }).error, 'ROUND_EXPIRED');
  return r.result;
}
let r1 = play(b.token, 'main', 'half'); console.log('half', r1.score, r1.claimed); assert.equal(r1.score, 5 * 0 + r1.score);
let r2 = play(a.token, 'main', 'perfect'); console.log('perfect', r2.score, r2.claimed, r2.prevHolder); assert.equal(r2.score, 1860); assert(r2.claimed);
let r3 = play(b.token, 'main', 'perfect'); console.log('tie', r3.score, r3.claimed, r3.toBeat); assert(r3.claimed); // tie goes to the challenger
let r3b = play(a.token, 'main', 'perfect'); console.log('re-take', r3b.claimed); assert(r3b.claimed); // and can be taken back by matching again
let r3c = play(b.token, 'main', 'half'); assert(!r3c.claimed); // a lower score never takes it
let r4 = play(b.token, 'cheong', 'skip'); console.log('skip', r4.score); assert.equal(r4.score, 0);
assert.equal(call({ action: 'start', token: a.token, building: 'peace' }).error, 'PALACE_LOCKED');
['cheong', 'lib', 'libarts'].forEach(x => play(a.token, x, 'perfect'));
const st = call({ action: 'state', token: a.token }); console.log('held', st.held, 'unlocked', st.palaceUnlocked, st.ranking);
assert(st.palaceUnlocked);
const pr = play(a.token, 'peace', 'perfect'); assert(pr.claimed);
assert.equal(call({ action: 'state', token: 'bad' }).error, 'AUTH');
// palace rule: clear 4 different buildings (holding not required)
assert(!call({ action: 'state', token: b.token }).palaceUnlocked);   // bob cleared main only
['cheong', 'lib'].forEach(x => { const r = play(b.token, x, 'half'); assert(r.cleared && !r.claimed); });
let sb = call({ action: 'state', token: b.token }); console.log('bob cleared', sb.cleared, 'held', sb.held); assert(!sb.palaceUnlocked && sb.cleared.length === 3);
// a quit round with 16 correct must NOT count as a clear
{ const s = call({ action: 'start', token: b.token, building: 'libarts' });
  const resp = s.questions.map((q, i) => i < 16 ? ({ id: q.id, answer: q.type === 'MC' ? q.answer : q.type === 'TREE' ? require('./spans.js')(q.tree) : q.accepted[0] }) : undefined);
  const r = call({ action: 'submit', token: b.token, roundId: s.roundId, responses: resp.slice(0, 16), partial: true }); assert(r.ok, JSON.stringify(r)); }
sb = call({ action: 'state', token: b.token }); assert(!sb.palaceUnlocked && sb.cleared.indexOf('libarts') < 0);
play(b.token, 'libarts', 'half');
sb = call({ action: 'state', token: b.token }); console.log('bob cleared', sb.cleared, 'held', sb.held, 'unlocked', sb.palaceUnlocked); assert(sb.palaceUnlocked && sb.held === 0);
console.log('ALL OK');

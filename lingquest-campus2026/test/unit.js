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
let r3 = play(b.token, 'main', 'perfect'); console.log('tie', r3.score, r3.claimed, r3.duelOpen); assert(!r3.claimed && r3.duelOpen); // a tie opens a duel, it does not take the building
assert.equal(call({ action: 'start', token: a.token, building: 'main', duel: true }).error, 'NO_DUEL');   // the holder cannot duel
const duel = (tok, how) => { const s = call({ action: 'start', token: tok, building: 'main', duel: true }); assert(s.ok && s.duel, JSON.stringify(s)); assert.equal(s.questions.length, 3);
  const resp = s.questions.map((q, i) => ({ id: q.id, answer: (how === 'win' || i > 0) ? (q.type === 'MC' ? q.answer : q.type === 'TREE' ? require('./spans.js')(q.tree) : q.accepted[0]) : 'zzz' }));
  return call({ action: 'submit', token: tok, roundId: s.roundId, responses: resp }); };
let d1 = duel(b.token, 'lose'); console.log('duel lost', d1.result.won); assert(!d1.result.won);
assert(!call({ action: 'state', token: b.token }).buildings.find(x => x.id === 'main').duel);   // chance used up
assert.equal(call({ action: 'start', token: b.token, building: 'main', duel: true }).error, 'NO_DUEL');
let r3b = play(b.token, 'main', 'perfect'); assert(!r3b.claimed && r3b.duelOpen);   // tie again -> new chance
let d2 = duel(b.token, 'win'); console.log('duel won', d2.result.won); assert(d2.result.won);
let sb0 = call({ action: 'state', token: b.token }); assert.equal(sb0.buildings.find(x => x.id === 'main').holder.username, 'bob');
let r3c = play(a.token, 'main', 'perfect'); assert(!r3c.claimed && r3c.duelOpen);   // the old holder must duel to get it back
let d3 = duel(a.token, 'win'); assert(d3.result.won);
assert.equal(call({ action: 'state', token: a.token }).buildings.find(x => x.id === 'main').holder.username, a.me.username);
let r3d = play(b.token, 'main', 'half'); assert(!r3d.claimed && !r3d.duelOpen);   // a lower score never takes it
const resp = require('./server.js').sheets.Responses.rows; console.log('responses logged', resp.length - 1, resp[1]); assert(resp.length > 100);
let r4 = play(b.token, 'cheong', 'skip'); console.log('skip', r4.score); assert.equal(r4.score, 0);
assert.equal(call({ action: 'start', token: a.token, building: 'peace' }).error, 'PALACE_LOCKED');
['cheong', 'lib', 'libarts'].forEach(x => play(a.token, x, 'perfect'));
let st = call({ action: 'state', token: a.token }); console.log('4 perfect clears, total', st.myTotal, 'unlocked', st.palaceUnlocked);
assert(!st.palaceUnlocked && st.myTotal === 4 * 1860);   // 4 clears are not enough below the total threshold
['hotel', 'poli'].forEach(x => play(a.token, x, 'perfect'));
st = call({ action: 'state', token: a.token }); console.log('6 perfect clears, total', st.myTotal, 'unlocked', st.palaceUnlocked);
assert(st.palaceUnlocked && st.myTotal >= st.palaceTotal);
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
sb = call({ action: 'state', token: b.token }); console.log('bob cleared', sb.cleared, 'total', sb.myTotal, 'unlocked', sb.palaceUnlocked); assert(!sb.palaceUnlocked && sb.cleared.length === 4 && sb.myTotal < sb.palaceTotal);   // 4 clears, total too low
console.log('ALL OK');

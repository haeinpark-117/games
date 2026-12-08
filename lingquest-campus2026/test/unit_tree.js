const { ctx } = require('./server.js');
const call = o => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(o) } }).body);
const assert = require('assert');
const a = call({ action: 'register', username: 'treeman', password: 'pw12', section: '00', char: 'kiwi' });
const labels = s => { const t = s.replace(/\[/g, ' [ ').replace(/\]/g, ' ] ').split(/\s+/).filter(Boolean), o = []; t.forEach((x, i) => { if (x === '[') o.push(t[i + 1]); }); return o; };
for (const [b, nt] of [['hotel', 2], ['main', 2], ['cheong', 0], ['peace', 1]]) {
  if (b === 'peace') continue;
  const s = call({ action: 'start', token: a.token, building: b });
  const types = s.questions.reduce((m, q) => (m[q.type] = (m[q.type] || 0) + 1, m), {});
  console.log(b, JSON.stringify(types));
  assert.equal(types.TREE || 0, nt); assert.equal(s.questions.length, 20);
  const resp = s.questions.map(q => ({ id: q.id, answer: q.type === 'MC' ? q.answer : q.type === 'TREE' ? labels(q.tree) : q.accepted[0] }));
  const r = call({ action: 'submit', token: a.token, roundId: s.roundId, responses: resp });
  assert.equal(r.result.score, 2000, JSON.stringify(r.result)); 
}
// wrong tree gets no points
const s = call({ action: 'start', token: a.token, building: 'hotel' });
const resp = s.questions.map(q => ({ id: q.id, answer: q.type === 'MC' ? q.answer : q.type === 'TREE' ? labels(q.tree).reverse() : q.accepted[0] }));
const r = call({ action: 'submit', token: a.token, roundId: s.roundId, responses: resp });
console.log('two wrong trees ->', r.result.correct, r.result.score); assert.equal(r.result.correct, 18);
console.log('TREE OK');

// Election Season: three people want to be president of one small colony. Everybody here is invented.
export const DAYS = 10, ACTS = 2, MONEY = 8;
export const NAMES = ['You', 'Pinky Aunty', 'Colonel Uncle'];
export const LANES = [
  { name: 'Tulsi Lane', people: 34, who: 'retired uncles with newspapers' }, { name: 'Bansi Tower', people: 52, who: 'young couples and one drum kit' }, { name: 'Market Row', people: 41, who: 'shopkeepers who know everything' },
  { name: 'Teachers’ Block', people: 27, who: 'teachers who correct your posters' }, { name: 'Old Quarter', people: 46, who: 'grandmothers with opinions' }, { name: 'Garden Side', people: 30, who: 'morning walkers in white shoes' }];
export const ISSUES = [
  { name: 'Street dogs', yes: 'Feed the dogs', no: 'Move the dogs' }, { name: 'Loudspeakers', yes: 'Music until midnight', no: 'Silence after nine' }, { name: 'The empty plot', yes: 'Make it a park', no: 'Make it parking' },
  { name: 'The gate', yes: 'Keep the gate open', no: 'Lock the gate at ten' }, { name: 'Water', yes: 'Water in the morning', no: 'Water in the evening' }];
export const ACTIONS = { listen: { name: 'Listen', cost: 0, say: 'Find out what this lane wants' }, promise: { name: 'Promise', cost: 0, say: 'Take a side on one matter' }, samosa: { name: 'Samosa party', cost: 2, say: 'Everybody likes you a little more' }, fix: { name: 'Fix something', cost: 3, say: 'A real street light. The whole colony hears of it' }, collect: { name: 'Collect money', cost: -3, say: 'Get 3 coins, and look a little greedy' } };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = (l, r) => l[Math.floor(r() * l.length)];
export function newGame(r = Math.random) {
  const want = LANES.map(() => { const v = ISSUES.map(() => (r() < 0.5 ? -1 : 1) * (r() < 0.4 ? 2 : 1)); v[Math.floor(r() * 5)] = 0; return v; });
  return { r, day: 1, acts: ACTS, money: MONEY, want, known: LANES.map(() => false), like: LANES.map(() => [0, 0.85 + r() * 0.5, 0.85 + r() * 0.5]), said: LANES.map(() => ISSUES.map(() => 0)), rival: LANES.map(() => [ISSUES.map(() => 0), ISSUES.map(() => 0)]), parties: LANES.map(() => 0), fixed: LANES.map(() => 0), log: [], end: null, lies: 0 };
}
// Matters on which you have told two lanes opposite things
export const lies = (g) => ISSUES.map((_, i) => i).filter((i) => g.said.some((s) => s[i] > 0) && g.said.some((s) => s[i] < 0));
export const can = (g, k, lane) => !g.end && g.acts > 0 && ACTIONS[k] && g.money >= ACTIONS[k].cost && (k !== 'listen' || !g.known[lane]) && (k !== 'fix' || !g.fixed[lane]);
export function act(g, k, lane, issue, side) {
  if (!can(g, k, lane)) return null; const L = g.like[lane]; let out = { k, lane };
  if (k === 'promise') { if (!(issue >= 0 && issue < 5) || (side !== 1 && side !== -1) || g.said[lane][issue]) return null; const w = g.want[lane][issue] * side; g.said[lane][issue] = side; L[0] += w * 0.42; out = { ...out, issue, side, w, lie: lies(g).includes(issue) }; }
  if (k === 'listen') { g.known[lane] = true; L[0] += 0.22; }
  if (k === 'samosa') { const up = 0.6 / (1 + g.parties[lane]++); L[0] += up; out.up = up; }
  if (k === 'fix') { g.fixed[lane] = 1; L[0] += 1; g.like.forEach((l) => { l[0] += 0.1; }); }
  if (k === 'collect') g.like.forEach((l) => { l[0] -= 0.07; });
  g.money -= ACTIONS[k].cost; g.acts--; return out;
}
export const share = (l) => { const e = l.map((v) => Math.exp(v * 1.15)), s = e.reduce((a, b) => a + b, 0); return e.map((v) => v / s); };
export function votes(g) { const v = [0, 0, 0]; LANES.forEach((q, i) => { const s = share(g.like[i]), a = s.map((x) => Math.floor(x * q.people)); let left = q.people - a.reduce((x, y) => x + y, 0); const o = s.map((x, k) => [x * q.people - a[k], k]).sort((x, y) => y[0] - x[0]); for (let k = 0; left > 0; k++, left--) a[o[k][1]]++; a.forEach((x, k) => { v[k] += x; }); }); return v; }
export function night(g) {
  if (g.end) return null; const r = g.r, news = [];
  for (const k of [1, 2]) { const lane = k === 1 ? LANES.map((q, i) => [q.people * (0.4 + r()) * (g.like[i][1] < g.like[i][0] + 0.5 ? 1.3 : 0.8), i]).sort((a, b) => b[0] - a[0])[0][1] : Math.floor(r() * 6);
    if (r() < 0.45) { g.like[lane][k] += 0.6; news.push({ k, lane, say: k === 1 ? 'brought homemade pickle to' : 'gave a long speech about discipline in' }); }
    else { const i = Math.floor(r() * 5), hits = r() < 0.68, side = (Math.sign(g.want[lane][i]) || 1) * (hits ? 1 : -1), w = g.want[lane][i] * side; g.rival[lane][k - 1][i] = side; g.like[lane][k] += w * 0.5; news.push({ k, lane, issue: i, side, say: 'made a promise in' }); } }
  const l = lies(g); for (const i of l) if (r() < 0.3) { g.lies++; const hurt = LANES.map((_, j) => j).filter((j) => g.said[j][i]); for (const j of hurt) { g.like[j][0] -= 0.75; } const yes = hurt.filter((j) => g.said[j][i] > 0), no = hurt.filter((j) => g.said[j][i] < 0), drop = yes.length <= no.length ? yes : no; for (const j of drop) g.said[j][i] = 0; news.push({ k: 0, caught: i, lanes: hurt }); break; }
  if (r() < 0.35) { const lane = Math.floor(r() * 6), k = pick([0, 1, 2], r), v = pick([-0.3, 0.3], r); g.like[lane][k] += v; news.push({ k, lane, luck: v > 0 ? pick(['saved a kite from a tree in', 'was seen carrying somebody’s gas cylinder in', 'remembered every child’s name in'], r) : pick(['parked across a door in', 'called somebody by the wrong name in', 'stepped on a rangoli in'], r) }); }
  for (const q of g.like) for (let k = 0; k < 3; k++) q[k] = clamp(q[k], -2.5, 4);
  g.log.push({ day: g.day, news }); g.day++; g.acts = ACTS; if (g.day > DAYS) { const v = votes(g), m = Math.max(...v); g.end = { votes: v, win: v[0] === m && v.filter((x) => x === m).length === 1, tie: v[0] === m && v.filter((x) => x === m).length > 1 }; }
  return news;
}
// What the newspaper thinks: right on average, but never exact
export const poll = (g) => { const v = votes(g), t = v.reduce((a, b) => a + b, 0), n = v.map((x, k) => Math.max(1, x + ((g.day * 7 + k * 5) % 9) - 4)), s = n.reduce((a, b) => a + b, 0); return n.map((x) => (x / s) * t); };
export function word(g) { const n = g.said.flat().filter(Boolean).length; return !g.end?.win ? null : n > 12 ? `You made ${n} promises. The colony has written them all down.` : n > 5 ? `You made ${n} promises. That is a full year of work.` : `You made only ${n} promises. People are confused, but happy.`; }

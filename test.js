const L = require('./lib.js');
const a = require('assert');

// parsing
a.deepStrictEqual(L.parseNumbers('1 2 3'), [1, 2, 3]);
a.deepStrictEqual(L.parseNumbers('1,5 2\n3;4'), [1.5, 2, 3, 4]);
a.deepStrictEqual(L.parseNumbers(' -2.5e2 '), [-250]);
a.throws(() => L.parseNumbers('12abc'));
a.deepStrictEqual(L.parsePairs('0 1\n1 2\n2 3'), { xs: [0, 1, 2], ys: [1, 2, 3] });
a.throws(() => L.parsePairs('0 1\n1'));

// stats against hand values
const s = L.stats([2, 4, 4, 4, 5, 5, 7, 9]);
a.strictEqual(s.n, 8);
a.ok(Math.abs(s.mean - 5) < 1e-12);
a.ok(Math.abs(s.median - 4.5) < 1e-12);
a.ok(Math.abs(s.sd - Math.sqrt(32 / 7)) < 1e-12);   // sample sd
a.ok(Math.abs(s.sem - Math.sqrt(32 / 7) / Math.sqrt(8)) < 1e-12);
a.ok(Math.abs(s.range - 7) < 1e-12);
a.ok(Math.abs(s.variance - 32 / 7) < 1e-12);

// constant data: sd 0
const c = L.stats([3, 3, 3, 3]);
a.strictEqual(c.sd, 0);
a.strictEqual(c.sem, 0);
a.ok(Math.abs(c.mean - 3) < 1e-12);

// median on odd count
a.strictEqual(L.stats([1, 9, 5]).median, 5);

// exact line -> slope, intercept, r2
const f = L.linreg([0, 1, 2, 3, 4], [3, 5, 7, 9, 11]);
a.ok(Math.abs(f.slope - 2) < 1e-12);
a.ok(Math.abs(f.intercept - 3) < 1e-12);
a.ok(Math.abs(f.r2 - 1) < 1e-12);
a.ok(f.residuals.every(r => Math.abs(r) < 1e-12));

// negative slope
const g = L.linreg([0, 1, 2, 3], [10, 8, 6, 4]);
a.ok(Math.abs(g.slope + 2) < 1e-12 && Math.abs(g.intercept - 10) < 1e-12);

// errors
a.throws(() => L.stats([]));
a.throws(() => L.linreg([1, 2], [1, 2]));
a.throws(() => L.linreg([1, 1, 1], [1, 2, 3]));

// random properties: mean of scaled data, slope recovered from y = mx + b
let seed = 12345;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let i = 0; i < 500; i++) {
  const n = 3 + Math.floor(rnd() * 20);
  const base = (rnd() - 0.5) * 200;
  const xs = [], ys = [];
  const m = (rnd() - 0.5) * 20, b = (rnd() - 0.5) * 100;
  for (let k = 0; k < n; k++) { const x = k + rnd(); xs.push(x); ys.push(m * x + b); }
  const fit = L.linreg(xs, ys);
  a.ok(Math.abs(fit.slope - m) < 1e-9, 'slope ' + fit.slope + ' vs ' + m);
  a.ok(Math.abs(fit.intercept - b) < 1e-9, 'intercept');
  a.ok(Math.abs(fit.r2 - 1) < 1e-12, 'r2');
  const st = L.stats(ys.map(v => v - m * 0 + 0));
  // mean of a linear map equals the map of the mean
  const st2 = L.stats(xs.map(v => v * 3 + 7));
  a.ok(Math.abs(st2.mean - (L.stats(xs).mean * 3 + 7)) < 1e-9);
  // shifting data leaves sd unchanged
  a.ok(Math.abs(st.sd - L.stats(ys.map(v => v + 42)).sd) < 1e-9);
  // residuals sum to zero
  const rs = fit.residuals.reduce((p, q) => p + q, 0);
  a.ok(Math.abs(rs) < 1e-7);
  a.ok(base === base);
}
console.log('lab analyzer tests passed (500 random cases)');

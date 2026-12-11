import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const Lab = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("parsing a list of readings", () => {
  assert.deepEqual(Lab.parseNumbers("1 2 3"), [1, 2, 3]);
  assert.deepEqual(Lab.parseNumbers("1;2;3"), [1, 2, 3]);
  assert.deepEqual(Lab.parseNumbers(" 9.8\n9.9 "), [9.8, 9.9]);
  assert.deepEqual(Lab.parseNumbers(""), []);
  assert.deepEqual(Lab.parseNumbers("−5 +7"), [-5, 7], "typographic minus and leading plus");
});

test("a comma can be a decimal point, and three parts are a list", () => {
  assert.deepEqual(Lab.parseNumbers("1,5 2,5"), [1.5, 2.5], "European decimal comma");
  assert.deepEqual(Lab.parseNumbers("1,2,3"), [1, 2, 3], "three parts is a list");
  assert.throws(() => Lab.parseNumbers("abc"), /غير رقمية/);
  assert.throws(() => Lab.parseNumbers("1 x"), /غير رقمية/);
});

test("parsing x y pairs", () => {
  const p = Lab.parsePairs("1 2\n3 4\n5, 6");
  assert.deepEqual(p.xs, [1, 3, 5]);
  assert.deepEqual(p.ys, [2, 4, 6]);
  assert.throws(() => Lab.parsePairs("1 2 3"), /زوجين/);
  assert.throws(() => Lab.parsePairs("1 x"), /غير رقمية/);
});

test("statistics of repeated readings", () => {
  const s = Lab.stats([9.8, 9.9, 9.7, 9.85]);
  close(s.n, 4, 0, "count");
  close(s.mean, 9.8125, 1e-12, "mean");
  close(s.median, 9.825, 1e-12, "median of an even count");
  close(s.sd, 0.0854, 1e-4, "sample sd");
  close(s.sem, 0.0427, 1e-4, "standard error of the mean");
  close(s.range, 0.2, 1e-12, "range");
  close(s.min, 9.7, 1e-12, "min");
  close(s.max, 9.9, 1e-12, "max");
  close(s.expanded, 0.0854, 1e-4, "expanded uncertainty is twice the sem");
});

test("median of an odd count, and single readings", () => {
  close(Lab.stats([1, 5, 3]).median, 3, 1e-12, "odd median");
  const one = Lab.stats([7]);
  close(one.mean, 7, 1e-12, "single mean");
  assert.equal(one.sd, 0, "no spread from one reading");
  assert.throws(() => Lab.stats([]), /لا توجد قياسات/);
});

test("a perfect straight line gives the exact slope, intercept and r squared", () => {
  const xs = [1, 2, 3, 4, 5];
  const ys = xs.map(x => 2 * x + 1);
  const f = Lab.linreg(xs, ys);
  close(f.slope, 2, 1e-12, "slope");
  close(f.intercept, 1, 1e-12, "intercept");
  close(f.r2, 1, 1e-12, "r squared");
  close(f.ssRes, 0, 1e-12, "no residual");
  f.residuals.forEach(r => close(r, 0, 1e-12, "residual"));
});

test("a noisy fit: r squared between 0 and 1, residuals sum to zero", () => {
  const xs = [1, 2, 3, 4, 5, 6];
  const ys = [2.1, 3.9, 6.2, 7.8, 10.1, 12.2];
  const f = Lab.linreg(xs, ys);
  assert.ok(f.r2 > 0.99 && f.r2 <= 1, `r squared ${f.r2}`);
  close(f.residuals.reduce((a, b) => a + b, 0), 0, 1e-9, "residuals sum to zero");
  assert.ok(f.slopeSe > 0 && f.interceptSe > 0, "standard errors are positive");
  close(f.meanX, 3.5, 1e-12, "mean x");
});

test("least squares refuses what it cannot fit", () => {
  assert.throws(() => Lab.linreg([1, 2], [1, 2]), /3 أزواج/, "two points are not enough");
  assert.throws(() => Lab.linreg([1, 2, 3], [1, 2]), /غير متساوي/, "mismatched lengths");
  assert.throws(() => Lab.linreg([2, 2, 2], [1, 2, 3]), /مفيش ميل/, "no slope when x never changes");
});

test("significant figures", () => {
  assert.equal(Lab.sigFig(0.00123456, 3), "0.00123");
  assert.equal(Lab.sigFig(123456, 3), "123000");
  assert.equal(Lab.sigFig(9.8125, 3), "9.81");
  assert.equal(Lab.sigFig(0, 3), "0");
});

test("the fit recovers a known line from 300 seeded noisy samples", () => {
  let seed = 777;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const xs = [], ys = [];
  for (let i = 0; i < 300; i += 1) {
    const x = i / 10;
    xs.push(x);
    ys.push(3 * x - 2 + (rnd() - 0.5) * 0.4);
  }
  const f = Lab.linreg(xs, ys);
  close(f.slope, 3, 0.02, "slope recovered");
  close(f.intercept, -2, 0.1, "intercept recovered");
  assert.ok(f.r2 > 0.99, `r squared ${f.r2}`);
});

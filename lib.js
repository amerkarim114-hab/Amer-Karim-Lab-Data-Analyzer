// Amer Karim Lab Data Analyzer - core math (no DOM, works in Node and browser)
(function (root) {
  'use strict';

  function parseNumbers(text) {
    var raw = String(text == null ? '' : text).trim();
    if (!raw) return [];
    var tokens = raw.split(/[\s;]+/).filter(function (t) { return t.length; });
    var out = [];
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      var parts = t.split(',');
      if (parts.length > 2) {
        for (var j = 0; j < parts.length; j++) push(parts[j]);
      } else {
        push(parts.join('.'));
      }
    }
    return out;

    function push(s) {
      if (s === '') return;
      var cleaned = s.replace(/[\u2212\u2013\u2014]/g, '-').replace(/^\+/, '');
      if (!/^-?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(cleaned)) {
        throw new Error('قيمة غير رقمية: ' + s);
      }
      out.push(Number(cleaned));
    }
  }

  function parsePairs(text) {
    var lines = String(text == null ? '' : text).split(/\r?\n/);
    var xs = [], ys = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      var cols = line.split(/[\s;,\t]+/).filter(function (c) { return c.length; });
      if (cols.length !== 2) {
        throw new Error('السطر ' + (i + 1) + ' لازم يكون زوجين (x y): ' + line);
      }
      var x = parseNumbers(cols[0]), y = parseNumbers(cols[1]);
      if (x.length !== 1 || y.length !== 1) {
        throw new Error('قيمة غير رقمية في السطر ' + (i + 1));
      }
      xs.push(x[0]); ys.push(y[0]);
    }
    return { xs: xs, ys: ys };
  }

  function stats(xs) {
    if (!xs || !xs.length) throw new Error('لا توجد قياسات');
    var n = xs.length;
    var sorted = xs.slice().sort(function (a, b) { return a - b; });
    var sum = 0;
    for (var i = 0; i < n; i++) sum += xs[i];
    var mean = sum / n;
    var median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
    var ss = 0;
    for (var k = 0; k < n; k++) ss += (xs[k] - mean) * (xs[k] - mean);
    var sd = n > 1 ? Math.sqrt(ss / (n - 1)) : 0;
    var sem = n > 1 ? sd / Math.sqrt(n) : 0;
    var relPct = mean !== 0 ? Math.abs(sem / mean) * 100 : null;
    return {
      n: n, sum: sum, mean: mean, median: median,
      min: sorted[0], max: sorted[n - 1], range: sorted[n - 1] - sorted[0],
      sd: sd, variance: n > 1 ? ss / (n - 1) : 0, sem: sem,
      expanded: 2 * sem, relPct: relPct, ss: ss
    };
  }

  function linreg(xs, ys) {
    if (!xs || !ys || xs.length !== ys.length) throw new Error('عدد x و y غير متساوي');
    var n = xs.length;
    if (n < 3) throw new Error('محتاج 3 أزواج على الأقل');
    var mx = 0, my = 0;
    for (var i = 0; i < n; i++) { mx += xs[i]; my += ys[i]; }
    mx /= n; my /= n;
    var sxx = 0, sxy = 0, syy = 0;
    for (var j = 0; j < n; j++) {
      var dx = xs[j] - mx, dy = ys[j] - my;
      sxx += dx * dx; sxy += dx * dy; syy += dy * dy;
    }
    if (sxx === 0) throw new Error('قيم x كلها متساوية، مفيش ميل');
    var slope = sxy / sxx;
    var intercept = my - slope * mx;
    var ssRes = 0, residuals = [];
    for (var k = 0; k < n; k++) {
      var r = ys[k] - (slope * xs[k] + intercept);
      residuals.push(r);
      ssRes += r * r;
    }
    var r2 = syy === 0 ? 1 : 1 - ssRes / syy;
    var slopeSe = syy === 0 ? 0 : Math.sqrt(ssRes / (n - 2) / sxx);
    var interceptSe = syy === 0 ? 0 : Math.sqrt((ssRes / (n - 2)) * (1 / n + (mx * mx) / sxx));
    return {
      n: n, slope: slope, intercept: intercept, r2: r2,
      slopeSe: slopeSe, interceptSe: interceptSe,
      residuals: residuals, meanX: mx, meanY: my, sxx: sxx, ssRes: ssRes
    };
  }

  function sigFig(v, figs) {
    if (!isFinite(v)) return String(v);
    if (v === 0) return '0';
    return Number(v.toPrecision(figs || 3)).toString();
  }

  var api = { parseNumbers: parseNumbers, parsePairs: parsePairs, stats: stats, linreg: linreg, sigFig: sigFig };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.LabCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

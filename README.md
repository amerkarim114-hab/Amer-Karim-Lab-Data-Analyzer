<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim Lab Data Analyzer

A small, offline-friendly tool for school lab work: repeated measurements and (x, y) data from an experiment.

## What it does

- **Repeated measurements:** count, sum, mean, median, min, max, range, sample standard deviation `s`, standard error `s/√n`, expanded uncertainty `U = 2s/√n`, relative error.
- **Experiment data:** best-fit line `y = b x + a` by least squares, standard errors of the slope and intercept, coefficient of determination `R²`, and a scatter plot with the fitted line drawn in the page.
- Input accepts spaces, new lines, semicolons, and decimal commas (`1,5` is read as `1.5`).
- No libraries, no tracking, works offline once the page is saved.

## Files

| File | Purpose |
|---|---|
| `index.html` | the page (Arabic interface, right to left) |
| `lib.js` | the maths: parsing, statistics, least squares |
| `test.js` | Node tests: known values plus 500 random cases |

## Tests

```
node test.js
```

The tests check the statistics against hand-computed values, check that a straight line is recovered exactly (`R² = 1`), and check 500 random data sets for slope, intercept, residuals summing to zero, and the properties of the mean and standard deviation.

## Live

https://amerkarim114-hab.github.io/Amer-Karim-Lab-Data-Analyzer/

## Author

Amer Karim. Unofficial student tool.

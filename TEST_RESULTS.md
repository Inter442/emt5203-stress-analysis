# EMT 5203 Automated Validation Results

This report was generated from executing `node tests/make-report.js`, using independent matrix/rosette solvers.

**Result: 36/36 PASS**. Tolerance: 10⁻⁶ × max(1, |reference|).

Reference values are calculations from governing equations; they are not copied from contradictory supplied example numbers.

## 1 · Combined normal and positive shear

σx=80, σy=20, τxy=30 MPa; θ=30°

| Variable | Expected independently | App result | Abs. error | Relative error | Status |
|---|---:|---:|---:|---:|---|
| avg | 50.000000 | 50.000000 | 0.00e+0 | 0.00e+0 | PASS |
| R | 42.426407 | 42.426407 | 0.00e+0 | 0.00e+0 | PASS |
| s1 | 92.426407 | 92.426407 | 0.00e+0 | 0.00e+0 | PASS |
| s2 | 7.573593 | 7.573593 | 0.00e+0 | 0.00e+0 | PASS |
| shmax | 42.426407 | 42.426407 | 0.00e+0 | 0.00e+0 | PASS |
| n | 90.980762 | 90.980762 | 1.42e-14 | 1.56e-16 | PASS |
| shear | -10.980762 | -10.980762 | 0.00e+0 | 0.00e+0 | PASS |
| ny | 9.019238 | 9.019238 | 1.42e-14 | 1.58e-15 | PASS |

## 2 · Zero initial shear

σx=100, σy=40, τxy=0 MPa; θ=45°

| Variable | Expected independently | App result | Abs. error | Relative error | Status |
|---|---:|---:|---:|---:|---|
| avg | 70.000000 | 70.000000 | 0.00e+0 | 0.00e+0 | PASS |
| R | 30.000000 | 30.000000 | 0.00e+0 | 0.00e+0 | PASS |
| s1 | 100.000000 | 100.000000 | 0.00e+0 | 0.00e+0 | PASS |
| s2 | 40.000000 | 40.000000 | 0.00e+0 | 0.00e+0 | PASS |
| shmax | 30.000000 | 30.000000 | 0.00e+0 | 0.00e+0 | PASS |
| n | 70.000000 | 70.000000 | 0.00e+0 | 0.00e+0 | PASS |
| shear | -30.000000 | -30.000000 | 0.00e+0 | 0.00e+0 | PASS |
| ny | 70.000000 | 70.000000 | 0.00e+0 | 0.00e+0 | PASS |

## 3 · Rectangular rosette

ε0=500, ε45=300, ε90=100 με; E=200 GPa; ν=0.30

| Variable | Expected independently | App result | Abs. error | Relative error | Status |
|---|---:|---:|---:|---:|---|
| ex | 500.000000 | 500.000000 | 0.00e+0 | 0.00e+0 | PASS |
| ey | 100.000000 | 100.000000 | 1.42e-14 | 1.42e-16 | PASS |
| gamma | -0.000000 | 0.000000 | 8.53e-14 | 8.53e-14 | PASS |
| e1 | 500.000000 | 500.000000 | 0.00e+0 | 0.00e+0 | PASS |
| e2 | 100.000000 | 100.000000 | 1.42e-14 | 1.42e-16 | PASS |
| sx | 116.483516 | 116.483516 | 0.00e+0 | 0.00e+0 | PASS |
| sy | 54.945055 | 54.945055 | 7.11e-15 | 1.29e-16 | PASS |
| tau | -0.000000 | 0.000000 | 6.56e-15 | 6.56e-15 | PASS |
| stress.s1 | 116.483516 | 116.483516 | 1.42e-14 | 1.22e-16 | PASS |
| stress.s2 | 54.945055 | 54.945055 | 1.42e-14 | 2.59e-16 | PASS |

## 4 · Delta rosette

ε0=400, ε60=250, ε120=150 με; E=200 GPa; ν=0.30

| Variable | Expected independently | App result | Abs. error | Relative error | Status |
|---|---:|---:|---:|---:|---|
| ex | 400.000000 | 400.000000 | 5.68e-14 | 1.42e-16 | PASS |
| ey | 133.333333 | 133.333333 | 2.84e-14 | 2.13e-16 | PASS |
| gamma | 115.470054 | 115.470054 | 1.28e-13 | 1.11e-15 | PASS |
| e1 | 411.963298 | 411.963298 | 1.14e-13 | 2.76e-16 | PASS |
| e2 | 121.370035 | 121.370035 | 0.00e+0 | 0.00e+0 | PASS |
| sx | 96.703297 | 96.703297 | 2.84e-14 | 2.94e-16 | PASS |
| sy | 55.677656 | 55.677656 | 2.13e-14 | 3.83e-16 | PASS |
| tau | 8.882312 | 8.882312 | 1.60e-14 | 1.80e-15 | PASS |
| stress.s1 | 98.543804 | 98.543804 | 1.42e-14 | 1.44e-16 | PASS |
| stress.s2 | 53.837148 | 53.837148 | 0.00e+0 | 0.00e+0 | PASS |

## Additional executed tests

`node tests/tests.js`: 12 numerical test suites covering mixed loadings, shear sign, pure shear, hydrostatic stress, equal normal stress, 0/negative/large plane angles, material constraints, principal-axis consistency, unit conversion and strain forward reconstruction.

`node tests/browser-smoke.js`: simulated DOM event/static SVG output check of startup, tab navigation, invalid input, examples, reset, update and zoom buttons.

**Limitation:** Numerical tests and simulated DOM checks are completed; physical browser screenshots and real GitHub Pages deployment have not been performed.

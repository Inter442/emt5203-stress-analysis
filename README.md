# EMT 5203 – Experimental Stress Analysis

**Dedan Kimathi University of Technology | BSc Mechatronic Engineering | Engineering practical**

A deployable, accessible single-page **2D stress / strain rosette** engineering workbench. Enter a plane-stress state or three strain gauge readings; inspect numeric results, an interactive Mohr circle, traction arrows on a rotated element, gauge layout, principal strain directions, and independently verified reference cases. No backend or third-party runtime dependencies.

> **Academic note:** This is a computational tool, not a certified design package. Treat results as educational and verify before safety-critical use. Some numbers supplied in the assignment prompt contradict its own governing equations; the discrepancies are documented below rather than hidden.

## Project files

```text
EMT5203-Stress-Analysis/
├── index.html
├── css/style.css
├── js/stress.js
├── js/strain.js
├── js/visualizations.js
├── js/validation.js
├── js/app.js
├── tests/tests.js
├── tests/browser-smoke.js
├── TEST_RESULTS.md
├── README.md
└── LICENSE
```

## Objectives and implemented features

1. Determine principal stresses/directions, maximum in-plane shear, 3D absolute shear, and stress on an arbitrary plane.
2. Present dynamically updating SVG Mohr circle with centre, grid, axes, original points, principal points, max-shear points, transformed point, legend, unit annotation, zoom, and doubled-angle annotation.
3. Compare elements at θ = 0 and θ = input, with signed traction vectors, normal and shear stresses on all four faces, and coordinate axes.
4. Recover strain components from rectangular (0°, 45°, 90°) and delta (0°, 60°, 120°) rosettes; compute principal strains, stresses, and directions assuming plane stress.
5. Independently validate four required assignment cases; display expected, actual, absolute error, relative error and pass/fail for every comparison.
6. Provide a responsive professional dashboard, unit choice (MPa/kPa/Pa), examples, reset, calculation, validation, and error feedback.

## Getting started

- Easiest: **open `index.html`** in any current supporting browser (Chrome, Edge, Firefox, Safari); all scripts and styles are local.
- Optional local server from the *project directory*: `python3 -m http.server 8000`, then visit `http://localhost:8000`.
- Use the navigation tabs. Input fields update results on each change; "Recalculate" triggers the same on demand. Input units are preserved in displayed stress results and diagrams. Rosette stresses are in MPa; strain inputs and outputs are in με.
- **Do not move individual files out of their folders:** `index.html` references scripts and styles by relative paths.

## Engineering conventions and mathematical background

### Plane stress and physical axes

The original components constitute the symmetric matrix

```text
[ σx    τxy ]
[ τxy   σy  ]
```

Normal tension is positive. Positive `τxy` acts in the +y direction on the +x face and +x direction on the +y face; the opposite faces carry opposite shear vectors. `θ` denotes a *counterclockwise rotation of the positive x-plane normal* into the x′ axis (not a rotation of the drawing's physical loading). The rotated y′ axis is 90° counterclockwise from x′. Degrees are converted to radians for trigonometry. The rotated engineering components are:

- `σavg = (σx + σy)/2`; `A = (σx − σy)/2`; `R = hypot(A, τxy)`.
- `σ1,2 = σavg ± R`, with `σ1 ≥ σ2`.
- `θp1 = ½ atan2(2τxy, σx − σy)`; `θp2 = θp1 + 90°`.
- `τmax,in-plane = R`; associated normal stress `σavg`; `θs+ = θp1 − 45°`, `θs− = θs+ + 90°` (the first yields `+R`).
- `σx′ = σavg + A cos(2θ) + τxy sin(2θ)`.
- `τx′y′ = −A sin(2θ) + τxy cos(2θ)`.
- `σy′ = (σx + σy) − σx′`.
- For plane stress, the third principal stress `σ3 = 0` (not necessarily the smallest). `τmax,3D = ½ max(|σ1−σ2|, |σ1|, |σ2|)` may exceed in-plane maximum shear.

**Principal physical meaning:** a principal face has zero in-plane shear; principal normal stresses are extreme normal values. A shear extremum occurs 45° away. If `R = 0`, any in-plane orientation is principal, so the application displays *Indeterminate* rather than a spurious principal angle.

### Mohr circle plotting convention

**Positive engineering shear is plotted upward**. The initial x-face point is `(σx, τxy)` and its orthogonal y-face point `(σy, −τxy)`. The circle centre is `(σavg, 0)` with radius `R`; intersections with the normal-stress axis occur at `σ2` and `σ1`, and top/bottom at `±R`. A positive physical angle `θ` moves **clockwise by 2θ** in this graph because `τ′ = −A sin(2θ) + τxy cos(2θ)` and `σ′ = σavg + A cos(2θ) + τxy sin(2θ)`. Other textbooks sometimes plot positive shear downward; their geometric rotation sense then appears reversed. The diagram's x axis is automatically scaled around the circle centre and zoom can be adjusted with +/-/Fit.

### Strain from gauges

Measured normal strain at physical gauge orientation `α` is

`ε(α) = εx cos²α + εy sin²α + γxy sinα cosα`.

`γxy` is **engineering** shear strain, equal to `2 εxy` where `εxy` denotes tensor off-diagonal strain. All displayed gauge readings are microstrain: `1 με = 10⁻⁶` dimensionless strain.

**Rectangular 0°/45°/90° rosette** (subtract the 0° and 90° readings from twice the 45° reading):

`εx = ε0`, `εy = ε90`, `γxy = 2ε45 − ε0 − ε90`.

**Delta 0°/60°/120° rosette** (add and subtract the final two directional equations):

`εx = ε0`, `εy = [2(ε60 + ε120) − ε0]/3`, `γxy = [2/√3](ε60 − ε120)`.

The **principal strain** expressions are

`εavg = (εx + εy)/2`, `Rε = sqrt(((εx−εy)/2)² + (γxy/2)²)`, `ε1,2 = εavg ± Rε`, `θp = ½ atan2(γxy, εx−εy)`.

### Constitutive law (isotropic, homogeneous, linearly elastic, plane stress)

`σx = E(εx + ν εy)/(1−ν²)`

`σy = E(εy + ν εx)/(1−ν²)`

`τxy = E γxy/[2(1+ν)]`

Use **dimensionless** strain in these equations. Internally E is converted from GPa to MPa by multiplication by 1000; thus stresses are displayed in MPa. This model assumes no out-of-plane traction and ignores temperature changes, transverse sensitivity, anisotropy and plastic deformation. Input validation requires finite numeric values, `E > 0`, and stability range `−1 < ν < 0.5` for ordinary 3D isotropic elasticity.

## Validation reference cases and demonstrated results

The **independent validation algorithm** computes stress eigenvalues from the characteristic determinant and actual traction from matrix-vector multiplication, rather than reusing the stress transformation implementation. For rosettes it solves three general direction-cosine gauge equations with pivoted Gaussian elimination and reconstructs stresses from principal strain eigenvalues. Error is `abs(actual − expected)`. Relative error is `abs difference / max(1, |expected|)`. A comparison passes if `abs difference ≤ 10⁻⁶ × max(1, |expected|)`. Angular degeneracies are tested separately.

**Case 1, stress:** `σx=80`, `σy=20`, `τ=30` MPa, `θ=30°`. Hand calculations: `σavg=(80+20)/2=50`; `R=sqrt(30²+30²)=42.426407`; `σ1=92.426407`, `σ2=7.573593` MPa. At 30°, `σn=50+30 cos60°+30 sin60°=90.980762` MPa and `τnt=−30 sin60°+30 cos60°=−10.980762` MPa.

**Case 2, stress:** `σx=100`, `σy=40`, `τ=0` MPa, `θ=45°`. Hand calculations: `σavg=70`, `R=30`, `σ1=100`, `σ2=40`, `τmax=30`, `σn=70`, `τnt=−30` MPa.

**Case 3, rectangular rosette:** `ε0=500`, `ε45=300`, `ε90=100` με; `E=200` GPa, `ν=.3`. Hand calculations: `εx=500`, `εy=100`, `γ=600−500−100=0` με. `ε1=500`, `ε2=100` με. `σx=(200000/.91)(.0005+.3×.0001)=116.483516` MPa. `σy=(200000/.91)(.0001+.3×.0005)=54.945055` MPa. `τ=0`.

**Case 4, delta rosette:** `ε0=400`, `ε60=250`, `ε120=150` με; `E=200` GPa, `ν=.3`. Hand calculations: `εx=400`, `εy=[2(250+150)−400]/3=133.333333`, `γ=2(250−150)/√3=115.470054` με. Then `ε1=411.963298`, `ε2=121.370035` με, `θp=11.706612°`. Constitutive result: `σx=96.703297`, `σy=55.677656`, `τxy=8.882312` MPa, with principal stresses `σ1=98.543804` and `σ2=53.837148` MPa.

### Corrections of assignment's supplied numbers

1. Case 1's supplied `σn≈75.981 MPa` and `τnt≈+10.981 MPa` are mathematically inconsistent with **θ = +30°** and the given signs; correct values are **90.981 and −10.981 MPa**.
2. Case 3 supplied `σx≈120.879` and `σy≈74.725 MPa` are inconsistent with `E=200 GPa`, `ν=.30` and `εx=500`, `εy=100` με; correct values are **116.484 and 54.945 MPa**.
3. Case 4 says `εy≈166.667 με`; using the requested delta formula gives **133.333 με**. The other specified value `γ≈115.470 με` is correct.

**Do not replace computed answers with incorrect supplied benchmark numbers.** Detail per-variable expected, computed, error and status directly in the Verification tab and `TEST_RESULTS.md`.

## Automated testing

Run from project root with Node.js installed: `node tests/tests.js`. The tests are dependency-free and check the four rubric cases plus sign changes, hydrostatic/pure shear, invariants, negative angles, unit scaling, constitutive alignment and invalid material properties. Run `node tests/browser-smoke.js` to simulate the dashboard wiring without a graphical browser. All four benchmark cases are also recalculated automatically on page load and via the Verification tab.

JavaScript syntax can be checked using `node --check js/filename.js`. Browser visual acceptance should also verify mobile sizes, SVG label legibility and arrow direction using actual browser devices: the automated DOM smoke test is not a screenshot or full browser-rendering test.

## Public GitHub Pages deployment

1. Sign in to GitHub and create a **public repository** named `EMT5203-Stress-Analysis` (or similar). This project does not need a backend or a build workflow.
2. Upload **all contents** of this project directory at the repository root, keeping `css/`, `js/`, and `tests/` as directories. Commit the changes to the `main` branch, preferably through GitHub's **Add file → Upload files** interface or with Git.
3. In the repository open **Settings → Pages → Build and deployment**. Set **Source: Deploy from a branch**, **Branch: main**, **Folder: /(root)**, then **Save**.
4. Once GitHub reports the site is published, follow the Pages **Visit site** link. A normal project URL is `https://YOUR-USERNAME.github.io/EMT5203-Stress-Analysis/` (replace placeholders with real account/repository names).
5. Open the live URL and check all four tabs, example/reset controls, Mohr SVG and rosette SVG, error messages and Verification status, on phone and desktop. Share the verified live URL with your lecturer.

Official [GitHub Pages publishing-source documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). **This package has not been published to a user-owned GitHub repository; there is no verified live URL.**

## Limitations / academic integrity

- Single 2D plane-stress state only, not a 3D finite element stress solver. Absolute 3D shear uses zero out-of-plane stress, not a reconstructed strain of a thickness direction.
- Rosette input is three ideal normal gauges and isotropic linearly elastic behavior, without sensor calibration/noise compensation, experimental uncertainty, or thermal correction.
- Extremely large numeric entries may exceed representable floating-point range; ordinary engineering-scale finite numbers are intended.
- SVG arrow length is schematic, while descriptive signed values and arrow **direction** correspond to actual calculated tractions; the rotated sketch does not visually depict strain deformation magnitude.
- In singular equal-principal states, principal-axis orientation is undefined; the interface intentionally reports *Indeterminate*.
- Numeric validation checks use independent methods but do not replace laboratory comparisons, actual browser accessibility audits or real-world peer review.

## Foundational references

- MIT OpenCourseWare, *Stress and Strain Transformations*, 3.032 (2007): https://ocw.mit.edu/courses/3-032-mechanical-behavior-of-materials-fall-2007/6e90475e58ce6975b034dab5f48cc2a2_lec7.pdf
- MIT OpenCourseWare, *Transformation of Stress Components*, 16.001 (2021): https://ocw.mit.edu/courses/16-001-unified-engineering-materials-and-structures-fall-2021/mit16_001_f21_lec11lec12.pdf
- University of Oxford, *Plane Strain and Measurement of Strain*: https://users.ox.ac.uk/~kneabz/Stress8_ht08.pdf
- GitHub Documentation, *Configuring a publishing source*: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## License

MIT License, see `LICENSE`. Dashboard is independently developed for this practical, without external visual assets.

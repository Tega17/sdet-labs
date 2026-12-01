# Bug Report Example: Intentional broken images

> This is a worked example for practice, not a defect in production. The site deliberately serves broken images on `/broken_images`. Writing the report this way shows how to record *expected* failures so they are not logged as bugs by mistake.

**Title:** [/broken_images] Images return a broken response, by design of the test page

**Severity:** Trivial (no user impact on this practice site)
**Priority:** P3
**Environment:** https://the-internet.herokuapp.com/broken_images, Chromium (Playwright), macOS, 1280×720, tested in this suite

**Preconditions:** none

**Steps to reproduce:**
1. Open `/broken_images`.
2. Inspect every `img` element and read `naturalWidth`.

**Expected result (per the page's purpose):** at least one image is broken, so the page can be used to test broken-image detection.

**Actual result:** at least one `img` has `naturalWidth === 0`. This matches the expected result, so this is **not a defect**. It is recorded here as a calibration example.

**Evidence:** `tests/hour2/mouse.spec.ts`, test "report broken images", passes.

**Notes:** Real product tests should be stricter. A real page should assert zero broken images and report each `src` that fails.

---

## Worked example 2: a real finding to verify yourself

Use the template to report anything you find while running the suite. Before filing, reproduce it three times. If it reproduces on each run, record how often it happened. If it does not, record it as intermittent and attach the trace from `test-results/`.

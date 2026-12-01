# sdet-labs

Playwright test suite for https://the-internet.herokuapp.com/, built as the hands-on capstone of the SDET course (Playwright MCP + AI).

## Run it

```bash
npm ci
npx playwright install chromium
npx playwright test                          # full suite
npx playwright test tests/hour5              # capstone only
npx playwright test --repeat-each=3          # stability check
npx playwright show-report                   # open the HTML report
```

Override the target with `BASE_URL=https://example.test npx playwright test`.

## Layout

```
pages/       Page Objects (login, checkboxes, dropdown, dynamic loading, upload)
fixtures/    Public demo credentials and a sample upload file
tests/       hour1 ... hour5 (labs and capstone)
docs/        Test plan, bug report template and worked example
.github/     CI workflow (runs on push and pull request)
```

## Design choices

- **Role and label locators** first; CSS only where the page offers nothing better.
- **No fixed sleeps.** Web-first assertions wait for the outcome. The one longer timeout (10 s, dynamic loading) is documented in the test.
- **Auth reuse:** `setup` logs in once and saves state to `.auth/user.json`; the `secure` project reuses it.
- **Public demo data only.** The credentials in `fixtures/users.ts` are published by the site.

## Results

Local run (Chromium, macOS): 35 tests across all hours, passing; see [docs/test-plan.md](docs/test-plan.md) for scope and risks.

## Continuous integration

`.github/workflows/playwright.yml` installs dependencies, runs the suite, and uploads the HTML report as an artifact on every run.

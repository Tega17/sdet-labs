# Test Plan: the-internet.herokuapp.com (Capstone)

## 1. Scope

- **Target:** https://the-internet.herokuapp.com/
- **In scope (automated):** login, checkboxes, dropdown, dynamic loading, file upload, HTTP status codes, plus the Hour 2–4 labs (hovers, context menu, drag and drop, frames, windows, dialogs, file download).
- **Out of scope:** visual design, performance and load, cross-browser beyond Chromium, accessibility audit (recommended as a follow-up).

## 2. Objectives

1. Confirm the core user journeys work: sign in, interact with forms, upload a file.
2. Confirm the site's documented behaviour holds, so the suite is a reliable reference for automation practice.
3. Keep the suite fast and deterministic: no fixed sleeps, zero flaky tests across repeated runs.

## 3. Risk-based prioritisation

| Area | Risk | Priority | Automated by |
|------|------|----------|--------------|
| Login (auth) | High: gatekeeper for secure content | P1 | `capstone.spec.ts`, `login.spec.ts` |
| Upload | High: data input, server handling | P1 | `capstone.spec.ts`, `files-status.spec.ts` |
| Dynamic content | Medium: timing-related flake source | P2 | `capstone.spec.ts`, `dynamic.spec.ts` |
| Forms (checkbox, dropdown) | Medium: state changes | P2 | `capstone.spec.ts`, `forms.spec.ts` |
| Frames and windows | Medium: context switching | P2 | `frames-windows.spec.ts` |
| Status codes | Low: informational pages | P3 | `files-status.spec.ts` |

## 4. Approach

- **Layers:** UI tests with Playwright for user journeys; API-level `request` checks where the UI adds nothing (HTTP status).
- **Design:** Page Object Model (`pages/`), shared demo credentials (`fixtures/users.ts`), role and label locators.
- **Waits:** web-first assertions only. Any timeout above the default is documented in the test, with the reason.
- **Reporting:** HTML report and traces retained on failure; screenshots on failure.

## 5. Environment

| Item | Value |
|------|-------|
| Browser | Chromium (Desktop Chrome profile) |
| Node.js | 20 (CI), tested locally on 25 |
| Runner | `npx playwright test` locally; GitHub Actions on push and pull request |
| Data | Public demo accounts only; no real credentials |

## 6. Entry and exit criteria

- **Entry:** the site responds to `/`; dependencies installed (`npm ci`).
- **Exit:** all P1 and P2 tests pass; `npx playwright test --repeat-each=3` shows no flaky results; CI passes on the branch.

## 7. Risks and mitigations

| Risk | Mitigation |
|------|------------|
| Public demo site is slow or down | Retry the run once before investigating; use a longer timeout only where the site has a known delay |
| Site content changes | Locators use roles and labels; a failing locator is a signal to update the page object, not to add a sleep |
| Intentionally broken pages (e.g. `/broken_images`) | Assert the known behaviour, and document it as intentional |
| Shared state between tests | Each test loads its own page; auth is reused from saved storage state only in the `secure` project |

## 8. Not automated (and why)

- Visual regression: the site is a demo and changes rarely, so the maintenance cost outweighs the value here.
- Drag-and-drop accuracy across browsers: only Chromium is in scope; the HTML5 drag event differs between engines.
- Load testing: out of scope for a functional capstone.

## 9. Deliverables

- Automated suite in `tests/` and `pages/`
- This test plan
- Bug report template in `docs/bug-report-template.md` and one worked example in `docs/bug-report-example.md`
- CI workflow in `.github/workflows/playwright.yml`

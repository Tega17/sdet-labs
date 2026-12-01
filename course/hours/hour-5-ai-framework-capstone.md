# Hour 5: AI-Assisted Framework and Capstone

**Goal:** bring everything together into a small, interview-ready framework, add CI, and produce a portfolio piece you can explain line by line.

## Concept (10 min)

Hiring managers for SDET roles usually look for:

- **Framework design:** page objects, fixtures, config per environment, reusable helpers.
- **Reliability:** no sleeps, deterministic data, retries used deliberately, traces on failure.
- **Pipeline:** tests run in CI on every change, with reports and artifacts.
- **Judgement:** what to automate, what to leave manual, and why. Test pyramid thinking.
- **AI use, responsibly:** AI speeds up drafting and exploration. Engineers own review, correctness and maintainability.

## Lab 5.1: Structure and config (15 min)

Target layout:

```
sdet-labs/
├── playwright.config.ts
├── pages/            LoginPage.ts, CheckboxesPage.ts, ...
├── fixtures/         users.ts, sample.txt
├── tests/            hour1 ... hour5
└── .github/workflows/playwright.yml
```

Add environment selection to `playwright.config.ts` so you can point at another target later:

```ts
const baseURL = process.env.BASE_URL ?? 'https://the-internet.herokuapp.com';
// then in use: { baseURL, ... }
```

## Lab 5.2: Use the AI to map the site (15 min)

With Playwright MCP, ask:

> "Crawl the the-internet.herokuapp.com home page links. For each page, list the main user action and one assertable outcome. Output a table."

Turn the table into a coverage plan. Pick **five** pages to cover in your capstone, and justify the choice. Good choices cover different risk: forms, dynamic content, navigation, uploads, auth.

## Lab 5.3: Capstone suite (45 min)

Write a suite of at least **8 tests** across at least **4 pages**, using the Page Object pattern. Each test must:

- use role or label locators
- assert a user-visible outcome
- have no fixed waits
- pass with `npx playwright test --repeat-each=3`

Suggested coverage:

| Area | Page | Example assertion |
|------|------|-------------------|
| Auth | /login | secure area message |
| Forms | /checkboxes | toggling state |
| Dropdown | /dropdown | selected value |
| Dynamic | /dynamic_loading/2 | hidden text becomes visible |
| Frames | /iframe | editor text |
| Windows | /windows | new page heading |
| Upload | /upload | uploaded file name |
| Status | /status_codes/404 | HTTP status |

## Lab 5.4: Add CI (20 min)

Create `.github/workflows/playwright.yml`:

```yaml
name: Playwright tests
on:
  push:
  pull_request:
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test
      - if: always()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 7
```

Run `npm ci` and `npm install` once locally so `package-lock.json` exists before you commit.

## Lab 5.5: Review with AI as a reviewer (15 min)

Ask the AI to review your suite:

> "Act as a senior SDET reviewing this Playwright suite. Find flakiness risks, weak assertions, duplicated code, and missing negative tests. Rank the findings by severity."

Triage each finding yourself: fix it, or write down why you disagree. Interviewers value that judgement as much as the fix.

## Capstone deliverable

Produce these four items:

1. **Repository** with the framework above, a passing run and an HTML report.
2. **Test plan (one page):** scope, risks, what is automated, what is not, and why.
3. **Bug report:** find one real defect or inconsistency on the site (for example a broken image, a wrong status, or a visual issue on `/challenging_dom`). Write it in standard form: title, steps, expected, actual, severity, evidence screenshot.
4. **Two-minute walkthrough:** record yourself explaining the framework, one tricky test and how you avoided flakiness.

## Interview preparation

Be ready to answer these, using your own project as the example:

1. Walk me through a test you wrote. How did you choose its locators?
2. A test passes locally and fails in CI. How do you debug it?
3. How do you decide what to automate?
4. How do you handle an async UI update without sleeps?
5. What is the difference between a Page Object and a fixture?
6. How did you use AI in this project, and what did you reject from its output? Why?
7. How would you scale this to 1,000 tests across three teams?

**Strong-answer tips:** name the trade-off, give a concrete example from your suite, and say what you would measure (flake rate, run time, failure triage time).

## AI exercise: mock interview (10 min)

> "Interview me for an SDET role using Playwright and TypeScript. Ask one question at a time, wait for my answer, then give feedback on accuracy, depth and clarity."

Answer honestly and review the feedback.

## Final checklist (job-ready criteria)

- [ ] Suite runs green locally with `--repeat-each=3`
- [ ] CI pipeline passes on a push
- [ ] README in the repo explains setup, structure and how to run
- [ ] Test plan and bug report are written
- [ ] You can answer the seven interview questions without notes
- [ ] You can explain every line of one test you did not write, and say what you changed after AI review

## Next steps after the course

- Add API tests with `request` fixtures for one endpoint you can reach.
- Add visual snapshots (`toHaveScreenshot`) and discuss when they are worth the maintenance.
- Learn one more tool your target employers use (Jira, a CI platform, or a performance tool such as k6).
- Publish the repo on GitHub with a clear README: this is your portfolio.

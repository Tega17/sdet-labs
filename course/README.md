# SDET Hands-On: Playwright MCP + AI (5 Hours)

A five-hour, lab-driven course that takes you from "what is test automation?" to a small, AI-assisted Playwright test suite. Every exercise runs against **https://the-internet.herokuapp.com/**, a public practice site built for test automation.

## Who this is for

- QA engineers moving toward SDET / automation roles
- Developers who want a practical Playwright foundation
- Anyone who wants to learn how AI agents (via Playwright MCP) can help explore, write and debug tests

**Prerequisites:** basic HTML/CSS, basic JavaScript or TypeScript, a terminal, and a local machine. A GitHub account is needed only for the Hour 5 CI step.

## Learning outcomes

By the end you will be able to:

1. Explain what an SDET does and how a test pyramid shapes a test strategy.
2. Set up Node.js, Playwright and the Playwright MCP server, and drive a browser with natural language.
3. Pick robust locators and perform common UI interactions (forms, dropdowns, checkboxes, hovers, drag and drop).
4. Handle dynamic content, iframes, new windows, alerts, and file uploads without `sleep()`.
5. Write authentication, download and API-aware tests with meaningful assertions.
6. Use AI to explore pages, generate test candidates, review them, and refactor them into a maintainable Page Object framework.

## Schedule

| Hour | Module | Main output |
|------|--------|-------------|
| 1 | [Test foundations and Playwright MCP setup](hours/hour-1-foundations-and-mcp.md) | First passing test, first AI-driven exploration |
| 2 | [Locators and core interactions](hours/hour-2-locators-and-interactions.md) | Test file covering forms, dropdowns, checkboxes, hovers |
| 3 | [Waits, dynamic content, frames and windows](hours/hour-3-dynamic-content-frames-windows.md) | Tests with no hard-coded sleeps |
| 4 | [Auth, files and reliable assertions](hours/hour-4-auth-files-assertions.md) | Login, upload and download tests with Page Objects |
| 5 | [AI-assisted framework and capstone](hours/hour-5-ai-framework-capstone.md) | Mini framework plus a capstone test plan |

Each hour is roughly: 10 min concept, 35 min labs, 10 min AI exercise, 5 min checkpoint.

## Setup (do this before Hour 1)

```bash
# 1. Node.js 20+ (check)
node -v

# 2. Create the lab project
mkdir -p ~/sdet-labs && cd ~/sdet-labs
npm init -y
npm install -D @playwright/test
npx playwright install chromium

# 3. Verify
npx playwright --version
```

### Register the Playwright MCP server with Claude Code

```bash
claude mcp add playwright -- npx @playwright/mcp@latest
```

Restart your Claude session, then confirm the `playwright` server is listed (`/mcp`). You should see browser tools such as `browser_navigate`, `browser_snapshot`, `browser_click` and `browser_type`.

> If the MCP tools are not visible, the course still works: every lab includes a plain Playwright code path.

## How to use the AI parts

- **Playwright MCP** lets the AI drive a real browser and read the accessibility snapshot of the page. Use it to explore, find selectors and confirm behaviour.
- **Code generation** turns what you observed into a `.spec.ts` file.
- **Review** is your job. AI output is a draft: check every assertion against what the page actually does.

Golden rule: **never accept a test you have not run and read.**

## Ground rules for the practice site

- It is intentionally broken in places (for example, `/broken_images`, `/challenging_dom`, `/dynamic_controls`). Treat those as learning targets, not bugs in your setup.
- Do not enter real passwords anywhere. The login lab uses the public demo credentials shown on the site.
- The site runs on a free host and can be slow or briefly unavailable. Retry once before debugging your code.

## Folder layout you will end with

```
sdet-labs/
├── playwright.config.ts
├── tests/
│   ├── hour1/
│   ├── hour2/
│   ├── hour3/
│   ├── hour4/
│   └── hour5/
├── pages/            # Page Objects (Hour 4-5)
└── fixtures/         # test data (Hour 4-5)
```

# Toolshop 2.4 capstone: search, filter and sort

Automated UI and API tests for the product search, filter and sort features of the [Toolshop practice site](https://practicesoftwaretesting.com), written with Playwright and TypeScript. They support a ship or hold recommendation for release 2.4.

This repo contains no application. The tests run against the live Toolshop site and its API.

## Run it from a fresh clone

You need [Node.js](https://nodejs.org/) (the current LTS version) and [Git](https://git-scm.com/).

```bash
git clone https://github.com/Caleb125-source/qa-bootcamp-capstone-caleb.git
cd qa-bootcamp-capstone-caleb
npm ci                              # installs the exact versions in package-lock.json
npx playwright install chromium     # on a fresh Linux machine, add --with-deps
cp .env.example .env                # the site and API URLs
npm run check                       # expect "HTTP status: 200" and a last line of "PASS"
npx playwright test                 # runs every test
```

`.env` holds `TOOLSHOP_URL` (the website) and `TOOLSHOP_API_URL` (the API). Only change them if you're told to use different URLs. Never commit `.env`: it is listed in `.gitignore`.

### Reading the results

A full run ends with **10 passed**. Four of those lines show `✘`, and that is expected.

| What you see | What it means |
| --- | --- |
| `✓` | The test passed. |
| `✘`, and the test still counts as passed | A **known defect**: the test is marked `test.fail()`, it failed as expected, and the defect is still there. |
| `✓` on a test marked `test.fail()`, and the run reports a failure | The defect has been **fixed**. Remove the `test.fail()` mark and update `docs/defects.md`. |
| `failed` in the summary | Something new is wrong. Decide whether the problem is the product, the test or the environment before changing anything. |

Other useful commands:

```bash
npx playwright test tests/api/      # API tests only
npx playwright test -g "R1-07"      # one scenario, by its ID
npx playwright test --headed        # watch the UI tests in a browser
npx playwright show-report          # open the HTML report of the last run
npx tsc -p .                        # type check: Playwright doesn't do this, so run it before committing
```

## What the tests cover

Each test is named after its scenario ID in the [test plan](docs/test-plan.md). Expected results come from the product owner's answers, or from a written assumption where no answer exists, never from what the site does today.

| Scenario | What it checks | Level | Today |
| --- | --- | --- | --- |
| R1-01 | Search for part of a word (`pli`) | API | Passes |
| R1-02 | Search for text in the middle of a word (`ammer`) on `/products` | API | Passes |
| R1-02 | The same search on `/products/search` | API | Known defect DEF-001 |
| R1-07 | Search "hammer" in the UI finds every hammer, Sledgehammer included | UI | Known defect DEF-001 |
| R2-02 | The default view, sorted price high to low, shows the dearest product first | UI | Known defect DEF-003 |
| R9-01 | An exact price as both limits returns every product at that price | API | Passes |
| R9-02 | One cent either side of a price leaves that product out | API | Passes |
| R12-01 | Each sub-category returns exactly its own products | API | Passes |
| R14-01 | An unknown sort value gets a clear 4xx error, not a 500 | API | Known defect DEF-004 |
| Smoke | The home page loads | UI | Passes |

### Not done

Two cases on the [automation plan](docs/automation-plan.md) were not automated. No code was started for either, so nothing is left half-written or skipped in the run.

| Scenario | What it would check | Level | Why it isn't done |
| --- | --- | --- | --- |
| R4-01 | Set a price range with the slider, then search: only products in the range are shown | UI | It needs a helper that moves the price slider with the keyboard, and that wasn't built in time. |
| R13-01 | Special characters and HTML typed in the search box are shown as plain text and never break the page | UI | Not reached: time ran out after the higher-risk cases. |

**What this means for the release decision:** R4-01 was the only automated check for hold trigger **H2** (results that ignore the selected price range or category). H2 has no automated evidence, so it has to be checked by hand ([test plan](docs/test-plan.md), R4-01 steps) before a ship or hold call. R13-01 can't cause a hold on its own, but the page's handling of typed HTML is untested.

No test hard-codes a product count, id or price. Each one reads the live catalogue from the API just before it acts and works out its expected result from that, because the shared catalogue changes during the day. The tests only read data, so there is nothing to clean up.

### Known issue: shared data changing mid-test

The live site is shared by every team, and other teams create products on it during the day. If one is added in the seconds between a test reading the catalogue and making its check, that test can fail even though the product behaved correctly. The failure shows a product that is "not in the catalogue". That is an environment problem, not a defect. Re-run the test before investigating it.

## Repository layout

| Path | Contents |
| --- | --- |
| `tests/ui/` | UI tests |
| `tests/api/` | API tests, using Playwright's `request` fixture |
| `tests/pages/` | Page objects. `HomePage` holds every locator and action for search, sort and paging, with role-based locators only. |
| `tests/helpers/` | `catalogue.ts` reads the live catalogue. `api.ts` reads every page of a list and checks each status code. |
| `tests/smoke.spec.ts` | Checks that the site is reachable |
| `scripts/check.ts` | The setup check run by `npm run check` |
| `.github/workflows/playwright.yml` | CI: runs every test on each push to `main` and each pull request into it, and keeps the HTML report for 7 days |

## Documents

- [Test plan](docs/test-plan.md): scope, assumptions and the product owner's answers, risks, scenarios and release criteria.
- [Automation plan](docs/automation-plan.md): which scenarios are automated, in risk order, and why.
- [Defect log](docs/defects.md): DEF-001 to DEF-005, each with its steps, evidence and the source of its expected result.

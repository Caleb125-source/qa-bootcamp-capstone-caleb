# Toolshop 2.4 capstone: search, filter and sort

Automated UI and API tests for the product search, filter and sort features of the [Toolshop practice site](https://practicesoftwaretesting.com), written with Playwright and TypeScript. They support a ship or hold recommendation for release 2.4.

This repo contains no application. The tests run against the live Toolshop site and its API.

> **Recommendation: hold release 2.4.** Search misses products (DEF-001) and searching drops the price range (DEF-006), and too many high-risk scenarios didn't run. It assumes the live site behaves like 2.4. Full reasoning, evidence and what would change it: [docs/release-recommendation.md](docs/release-recommendation.md).

## Run the tests

Before you start: install [Node.js](https://nodejs.org/) (the current LTS version), clone this repo, and open a terminal in its folder. Then run:

```bash
npm ci                            # install the exact dependency versions
npx playwright install chromium   # install the browser (on a fresh Linux machine, add --with-deps)
npx playwright test               # run every test
```

No `.env` file is needed: the tests use the live Toolshop addresses by default. To point them somewhere else, copy `.env.example` to `.env` and change `TOOLSHOP_URL` and `TOOLSHOP_API_URL`. `npm run check` then confirms the API can be reached. Never commit `.env`.

### Reading the results

A full run ends with **10 passed**. Four of those lines show `✘`, and that is expected: they are the [known defects](#known-defects-expected-failures).

| What you see | What it means |
| --- | --- |
| `✓` | The test passed. |
| `✘`, and the test still counts as passed | A known defect: the test is marked `test.fail()`, it failed as expected, and the defect is still there. |
| `✓` on a test marked `test.fail()`, and the run reports a failure | The defect has been fixed. Remove the `test.fail()` mark and update `docs/defects.md`. |
| `failed` in the summary | Something new is wrong. Decide whether the problem is the product, the test or the environment before changing anything. |

## What the suite covers

The suite is the 10 automated tests that `npx playwright test` runs. Each one is named after its scenario ID in the [test plan](docs/test-plan.md). Expected results come from the product owner's answers, or from a written assumption where there is no answer, never from what the site does today.

| Scenario | What it checks | Level | Result |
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

These hold triggers (test plan, section 7.2) have automated evidence: **H1** (search misses products) and **H3** (products hidden by default).

## What the suite doesn't cover

**Tested by hand, not in the suite.** These were run once, on 11 Dec 2026. The suite won't catch it if they change later.

| Scenario | What it checks | Result |
| --- | --- | --- |
| R4-01 | Set a price range with the slider, then search: only products in the range are shown | **Fail:** the slider jumped back to $100 and the $20.14 Claw Hammer was shown (DEF-006). Re-run with [screenshots](docs/evidence/DEF-006-step3-after-search-range-back-to-100-2026-12-11.png). |
| R13-01 | Special characters and HTML in the search box are shown as plain text and never break the page | **Pass:** `<script>` and `<b>bold</b>` shown as plain text, with no pop-up. Single characters do nothing (DEF-007). [Screenshot](docs/evidence/R13-01-script-shown-as-plain-text-2026-12-11.png). |

**Not tested.** 64 of the 74 scenarios in the test plan were skipped. The Status column in [section 5 of the test plan](docs/test-plan.md) gives the reason for each. For the release decision, this means:
- **H2** (results outside the selected filters) has evidence by hand only (R4-01, failed).
- **H4** (sort wrong across pages) has **no evidence**: no R11 scenario was run.
- **H6** (too little evidence) **applies**: scenarios for risks scored 6 or more were skipped, so the evidence alone points to a hold.

**Out of scope by design** (test plan, section 2):
- Keyboard and mobile use: not decided for this release.
- Browsers other than Chromium.
- Rentals, product pages, cart, checkout and sign-in.
- Creating, editing or deleting products.
- Other languages.
- Whether the live site (footer: v2.5) is the same as release 2.4. It is assumed to be (A15), so the recommendation is conditional on it.

## Known defects (expected failures)

These tests fail because of a confirmed product defect. Each is marked `test.fail()` with a comment giving the defect id, so the run stays green while the defect exists and flags the day it is fixed. Each was checked by running it without its mark, to confirm it fails only because of its defect.

| Defect | Severity | Test marked `test.fail()` | What fails |
| --- | --- | --- | --- |
| DEF-001 | High | R1-02 (`/products/search`), R1-07 | Search misses products when the term is in the middle of a word, so "hammer" leaves out Sledgehammer |
| DEF-003 | High | R2-02 | The default view only asks for prices $1–$100, so every product over $100 is hidden |
| DEF-004 | Low | R14-01 | `GET /products?sort=bogus` returns 500 instead of a clear 4xx |

**Found, but not marked in the suite:**
- **DEF-006** (High): searching resets the price range. Found by hand (R4-01) and re-run on 11 Dec with screenshots ([DEF-006 report](docs/defects.md#defect-def-006-searching-resets-the-price-range-the-shopper-set)). There is no automated test for it.
- **DEF-002, DEF-005, DEF-007**: possible defects (rentals in search, negative prices, short searches ignored). They wait for the product owner to confirm the expected behaviour.

Full reports, with steps, evidence and the source of each expected result: [docs/defects.md](docs/defects.md).

## Good to know

- **No fixed data.** No test hard-codes a product count, id or price. Each one reads the live catalogue from the API just before it acts, because the shared catalogue changes during the day. The tests only read data, so there is nothing to clean up.
- **Shared data can change mid-test.** Other teams create products on the same site. If one appears between a test reading the catalogue and making its check, the failure shows a product "not in the catalogue". That is an environment problem, not a defect: re-run before investigating.
- **The API sometimes returns 500 for a minute** while the shared site resets its data. If every test fails while reading the catalogue (`GET /products?page=1 returned 500`), wait and re-run.

Other useful commands:

```bash
npx playwright test tests/api/      # API tests only
npx playwright test -g "R1-07"      # one scenario, by its ID
npx playwright test --headed        # watch the UI tests in a browser
npx playwright show-report          # open the HTML report of the last run
npx tsc -p .                        # type check: Playwright doesn't do this, so run it before committing
```

## Repository layout

| Path | Contents |
| --- | --- |
| `tests/ui/` | UI tests |
| `tests/api/` | API tests, using Playwright's `request` fixture |
| `tests/pages/` | Page objects. `HomePage` holds every locator and action for search, sort and paging, with role-based locators only. |
| `tests/helpers/` | `catalogue.ts` reads the live catalogue. `api.ts` reads every page of a list and checks each status code. |
| `tests/smoke.spec.ts` | Checks that the site is reachable |
| `scripts/check.ts` | The optional setup check run by `npm run check` |
| `docs/evidence/` | Screenshots from the scenarios run by hand, named by defect or scenario ID and date |
| `.github/workflows/playwright.yml` | CI: runs every test on each push to `main` and each pull request into it, and keeps the HTML report for 7 days |

## Documents

- [Release recommendation](docs/release-recommendation.md): hold, with the evidence for each claim, the gaps, and what would change the call.
- [Test plan](docs/test-plan.md): scope, assumptions and the product owner's answers, risks, scenarios with what was built, and release criteria.
- [Automation plan](docs/automation-plan.md): which scenarios are automated, in risk order, and why.
- [Defect log](docs/defects.md): DEF-001 to DEF-007, each with its steps, evidence, severity and the source of its expected result.

# Thursday automation list: Toolshop 2.4, search, filter and sort

These are the scenarios from [test-plan.md](test-plan.md) section 5 that I will automate on Thursday.

To make the list, a scenario has to be:

- **Repeatable:** its expected result comes from a stated rule plus the live catalogue snapshot, so it gives the same verdict on every run, however the catalogue changes.
- **Stable:** no timing races, no mouse drags, no network-speed thresholds.
- **Worth protecting:** it covers one of the highest-scored risks, or a defect we already know about that must stay visible until it's fixed.
- **Finishable in one day:** together with the shared helpers it needs.

## What gets built first

1. **The catalogue snapshot helper.** It fetches every page of `GET /products` (`is_rental=false`) and `GET /categories/tree`, and reads `per_page` from the response. Every case below depends on it. I build it first and check it against the live API.
2. **Comparison helpers.** One compares results by product id as a set, one checks the order of a sorted list, and one leaves out "TDO" products.
3. **A UI helper** that reads product ids from the card links (`/product/{id}`) on every results page. Names aren't unique, because TDO products share them.

---

## The cases

The cases are in the order I'll automate them, riskiest first. If time runs out, what's left undone is the lowest risk.

- **Risk score first**, highest to lowest (test plan, section 4).
- **When scores tie, higher impact first**, the same rule the risk table uses.
- **If they still tie, a confirmed rule before an assumption.** A failure against the product owner's answer is firm evidence for a hold. A failure against my own assumption can still be argued.
- **For the same risk, API before UI.** The API case proves the expected-result logic that the UI case reuses, so a later UI failure points straight at the page, not the data.

**Cases 1–4 were planned to cover every hold trigger this list automates (H1, H2, H3; test plan, section 7.2).**

- Case 4 (R4-01) was not automated.
- So H1 and H3 have automated evidence.
- H2's evidence comes from R4-01 run by hand, which failed (DEF-006).

Cases 5–8 add confidence, but none of them can turn a hold into a ship.

| # | Scenario | Level | Risk (score) | Source | Feeds | Status today |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | R1-01 + R1-02: search for part of a word and for text in the middle of a word | API | 1 (9) | PO (Q1) | H1 hold | R1-01 passes; R1-02 is a known defect |
| 2 | R1-07: search "hammer" in the UI | UI | 1 (9) | PO (Q1) | H1 hold | Known defect |
| 3 | R2-02: the default view, sorted price high to low, shows the most expensive product first | UI | 2 (9) | A8 (Q8, not answered) | H3 hold | Known defect |
| 4 | R4-01: set a price range, then search | UI | 4 (6) | PO (Q4) | H2 hold | Not automated; run by hand: Fail, DEF-006 (see README) |
| 5 | R9-01 + R9-02: an exact price as both limits, and one cent either side | API | 9 (4) | PO (Q7) | Regression | Passes |
| 6 | R12-01: each sub-category returns exactly its own products | API | 12 (3) | Brief | Regression | Passes |
| 7 | R13-01: special characters and HTML in the UI search box | UI | 13 (3) | PO (not asked) | Security and page stability | Not automated; run by hand: Pass (see README) |
| 8 | R14-01: an unknown sort value | API | 14 (2) | A14 (Q14, not answered) | Known risk | Known defect (500) |

**Why each case sits where it does:**

1. **R1-01 + R1-02:** the highest score, confirmed by the product owner. It also checks the catalogue snapshot that every later case compares against. If this one is wrong, every later verdict is suspect, so it goes first.

2. **R1-07:** the same risk, seen the way the shopper sees it. H1 is defined "in the UI", so this case decides the hold. It follows case 1, so if it fails, the fault is in the page, not the test data.

3. **R2-02:** the same score as R1, but it rests on my assumption, because Q8 wasn't answered. The product owner could still call the behaviour intended. It is ranked lower by a tie-break, not demoted: it still runs before anything below score 9.

4. **R4-01:** the next score down, confirmed by the product owner, and the last case that can trigger a hold.

5. **R9-01 + R9-02:** score 4, confirmed. It passes today, so its job is to catch a price-filter regression before Friday's run.

6. **R12-01:** score 3, impact High. One test covers every sub-category in the live tree, so it ranks above case 7 because it covers more of the product.

7. **R13-01:** the same score and impact as case 6. It is the only check of what the page does with text the shopper types, which the product owner says "must never break the page". Only a UI test can see a script run.

8. **R14-01:** the lowest score, it rests on an unanswered assumption, and shoppers can't reach it through the page. A failure here can never cause a hold on its own.

---

### 1. R1-01 + R1-02: search for part of a word, and for text in the middle of a word (API)

**Why I chose it:** Missing search results is the joint-highest risk and the main reason for a hold (H1). One test, run with two inputs, protects behaviour that works today (`pli`) and keeps the Sledgehammer defect (`ammer`) visible, with no timing involved.

**Left out:** R1-03 (both search endpoints agree on terms built from product names) waits, because building terms from the catalogue adds logic I'd rather get right on Friday than rush today.

---

### 2. R1-07: search "hammer" in the UI (UI)

**Why I chose it:** This is what the shopper actually sees for the highest risk. It's a plain type-and-submit flow with stable selectors, and the expected result comes from the same catalogue snapshot as case 1.

**Left out:** R1-08 (search, then sort, and check the results don't change) waits, because it reuses this test's page code and is a quick addition on Friday once R1-07 is stable.

---

### 3. R2-02: the default view, sorted price high to low, shows the most expensive product first (UI)

**Why I chose it:** It shows the shopper impact of a score-9 risk (the $178 Workbench is never shown) in one short, deterministic flow: open the page, choose a sort, read the first card.

**Left out:** R2-01 (capture the price range the page requests by default) waits, because it checks how the page builds its request, while R2-02 already proves what the shopper loses.

---

### 4. R4-01: set a price range, then search (UI)

**Why I chose it:** It's the clearest case of results that don't respect the filters (H2). The arrow keys move the slider by a set amount each press, and waiting for the search response makes the check deterministic.

**Left out:** R4-02 (tick a category, then search) waits, because it needs a search term that matches products in two or more sub-categories, picked from the catalogue, and that setup is the riskiest part to finish in one day.

---

### 5. R9-01 + R9-02: an exact price as both limits, and one cent either side (API)

**Why I chose it:** These are the clearest boundary cases in the plan, the API answers them deterministically, and the price X is picked from the catalogue, so nothing is hard-coded.

**Left out:** R9-05 (the whole-dollar slider against a price with cents, in the UI) waits, because it needs a slider helper that's worth building only once R4-01 has shown the keyboard approach is reliable.

---

### 6. R12-01: each sub-category returns exactly its own products (API)

**Why I chose it:** It loops over every sub-category in the live tree, so one test covers the whole category filter, keeps working as the catalogue changes, and is a strong regression check for an area that works today.

**Left out:** R12-05 (tick a parent category in the UI) waits, because its expected result is skewed by the default $1–$100 range (risk 2) until the tests work out expected results from the range the UI actually sends.

---

### 7. R13-01: special characters and HTML in the UI search box (UI)

**Why I chose it:** The product owner said special characters "must never break the page".

The "Searched for" label shows the shopper's text back on the page, which is the one place typed code could run, and only the UI can show that. It's one short flow per input, with no slider and no timing, so it's stable.

**Left out:** R14-06 (the same characters sent to the API) waits for Friday. It only proves the server doesn't return a 500, while R13-01 proves what the shopper sees.

---

### 8. R14-01: an unknown sort value (API)

**Why I chose it:** It's the one confirmed 500 error. The check is a single request, and it's the cheapest way to show a negative case and the known-defect policy at work.

**Left out:** R14-05 (bad page numbers) waits. Its expected result (a 4xx error, or a fall-back to page 1) depended on Q14, and the product owner didn't answer it, so it stays on hold under my assumption A14.

---

## Left manual, or for later

| Scenario | Why it isn't on Thursday's list |
| --- | --- |
| R6-01 to R6-03 (results after quick slider moves) | Unstable by nature. R6-02 can be made repeatable by delaying a response in the test, but that's Friday work once the UI helpers exist. |
| R6-05 (fast mouse drag) | Exploratory. Done by hand with a HAR recording as evidence. |
| R7-* (response times) | The numbers depend on the network and the shared site. They're recorded as *Measure* results, not passes or failures, so they don't belong in Thursday's regression set. |
| R3-* (test products in the catalogue) | A data risk, not a 2.4 code defect (A16). A count in the report is enough, and it's a small addition to the snapshot helper. |
| R8-* (filtering while on a later page) | Needs sub-categories of exact sizes, which may not exist in the catalogue. Lower risk (score 4). |
| Everything else marked "Yes" in section 5 | Planned for Friday morning, in risk order, before the run of record. |

---

## How this is run

- API cases (1, 5, 6, 8) go in `tests/api/`, and UI cases (2, 3, 4, 7) in `tests/ui/`.
- Known defects are marked `test.fail()` with the defect id, so CI stays green with only known problems and flags the day a fix lands (test plan, section 6.3).
- The product owner's answers arrived on Thursday.
  - A1, A4 and A7 were confirmed, so cases 1, 2, 4 and 5 now rest on their answers, and no expected result changed.
  - A8 and A14 weren't answered, so cases 3 and 8 still rest on my assumptions.

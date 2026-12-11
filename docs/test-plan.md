# Test plan: Toolshop 2.4, product search, filter and sort

## 1. Scope

| Risk | What I'll test | How |
| --- | --- | --- |
| R1 Search misses products | Search terms matched against the live catalogue: part of a word, a whole word, capitals, extra spaces, two words, no match | API (automated) and UI (automated) |
| R2 Products over $100 hidden by default | The default view includes the most expensive product | UI (automated) and API |
| R3 Test products shown to shoppers | Detect "TDO" or synthetic products in results; report them as a data risk | API (automated) |
| R4 Search ignores the price range already set | Price range, then search; category, then search | UI (automated) |
| R6 Results don't match the filters after quick slider moves | Move the slider quickly, then check every price shown | UI (automated) and by hand |
| R7 Slow results | Time API calls and UI results against the assumed limit; count requests per slider movement | Measured in API and UI tests |
| R8 Wrong page after changing a filter | Filter while on page 2 | UI (automated) |
| R9 Price edges dropped or wrongly included | Exact price at the edge, one cent either side, min equal to max, min above max | API (automated) and by hand |
| R11 Sort wrong across pages | Name and price, both directions, across every page; sort combined with search and filters | API (automated) and UI (automated) |
| R12 Category filter wrong or missing | Every sub-category, a parent category, two categories at once | API (automated) and UI (automated) |
| R13 Search text containing code runs on the page | HTML, a script tag and special characters typed into the search box; the "Searched for" label must show them as plain text | UI (automated) |
| R14 Invalid input causes a server error | Unknown sort option, bad price values, page 0 or a negative page | API (automated) |
| R15 Empty search leaves old results | Clear the box and search again | UI (automated) |

---

## 2. Exclusions

| Item | Reason |
| --- | --- |
| R5 Live site isn't the same as 2.4 | Can't be tested: we have no release candidate. Handled by stating the assumption and making the recommendation conditional. |
| R10 Shoppers using a keyboard or a phone can't use the filters | The product owner said mobile and accessibility are "not decided for this release" (Q13), so they aren't release criteria. Problems I notice while testing are reported as information, not as a reason to hold. |
| R16 Names with accents or special characters sorting oddly | Low likelihood and low impact. The catalogue has no such names, and I can't add products. |
| Creating, editing or deleting products (including checking whether anyone can add products) | It would put more junk into a catalogue every team shares. I'll raise it as a question instead (Q16). |
| Brand filter, eco-friendly filter, CO₂ rating sort | Not in the product owner's list. I'm treating them as out of scope until Q9 is answered. |
| Rentals, product pages, cart, checkout, sign-in | Not part of search, filter or sort. |
| Other languages (the language menu) | Not in the requirements. English only. |
| Browsers other than Chromium | Three days is too short for that. Chromium is the most common browser; a run on Firefox and WebKit is a stretch goal. |
| Fixed product counts or ids | The brief forbids it because the catalogue changes. Every expected result comes from the API at run time. |

---

## 3. Assumptions

The product owner answered on Thursday 10 December.

- I sent 17 questions (Q1–Q17).
- A18–A25 are assumptions I never sent as questions.

Each row's **Source** says what the rule now rests on:

- **Product owner:** their answer settles the rule. It is quoted, and it replaces my assumption.
- **Product owner, in part:** their answer settles part of the rule. The rest stays my assumption, and the row says which part.
- **My assumption, product owner: not decided:** they chose not to decide, so I keep a stated assumption, and the report labels it as mine.
- **My assumption:** the question wasn't answered, or wasn't asked.

**Result:**

- 4 settled (A1, A4, A7, A10)
- 5 settled in part (A3, A11, A12, A18, A19)
- 3 kept because the answer was "not decided" (A13, A19's length limit, A21)
- the rest still mine

| # | Assumption | Source | Affects |
| --- | --- | --- | --- |
| A1 | Search matches text **anywhere in the name**, so "hammer" finds Sledgehammer | **Product owner (Q1):** "Yes, anywhere in the name." | R1 |
| A2 | Search looks at **product names only** | My assumption: Q2 not answered | R1 |
| A3 | An empty search shows **all products** and clears the "Searched for" label | **Product owner, in part (Q3):** "It shows the full catalogue." Clearing the "Searched for" label is still my assumption: not answered. | R15 |
| A4 | A new search **keeps** the category, price range and sort already chosen | **Product owner (Q4):** "Yes, all of them apply together." | R4 |
| A5 | Ticking a parent category shows **all its sub-categories' products** | My assumption: Q5 not answered | R12 |
| A6 | Ticking two categories shows products from **either one** | My assumption: Q6 not answered | R12 |
| A7 | Price limits **include** the edge values (a $20.00 product appears for $10–$20) | **Product owner (Q7):** "Yes, both ends." | R9 |
| A8 | The default view hides **no products**; the slider covers up to the highest price | My assumption: Q8 not answered | R2 |
| A9 | Only **name and price** sorts are in scope | My assumption: Q9 not answered | Scope |
| A10 | Sort applies to **all results across every page** | **Product owner (Q10):** "All results." | R11 |
| A11 | "Quick" means results shown **within 2 seconds, 95% of the time**; the API answers within 1 second | **Product owner, in part (Q11):** "Within about 2 seconds under normal conditions." The 95% figure, the 1 s API limit and the first page load are still my assumptions: not stated. | R7 |
| A12 | "Easy to understand" requires active filters on show, a clear no-results message and a way to clear filters. A result count is nice to have. | **Product owner, in part (Q12):** no results gives "a clear message, never a blank page." Showing active filters and a way to clear them is still my assumption: not answered. | R10, R15 |
| A13 | Keyboard use and mobile layout are **not release criteria** for 2.4. I still note problems I see, and report them as information, not as a reason to hold. | **My assumption, product owner: not decided (Q13):** "Not decided for this release." I had assumed basic keyboard and mobile support was expected. I've dropped that, because a release can't be held against a requirement nobody has set. | R10 |
| A14 | Invalid input gets a **clear 4xx error**; any 500 is a defect | My assumption: Q14 not answered | R14 |
| A15 | The **live site behaves the same as release 2.4** | My assumption: Q15 not answered | Whole recommendation |
| A16 | "TDO" products are **test data** that won't be in production; they're reported as a data risk, not a 2.4 code defect | My assumption: Q16 not answered | R3 |
| A17 | **Hold** the release for missing or wrong results, or a crash, in search, filter or sort; speed and cosmetic issues can **ship as known risks** | My assumption: Q17 not answered | Recommendation |
| A18 | Search **ignores capitals and extra spaces**, and a search of several words finds names that contain **all of them, in any order** | **Product owner, in part (not asked):** "Capital letters don't matter", and spaces at the start or end are ignored. Spaces between words and several-word searches are still my assumption: not asked. | R1, R15 |
| A19 | Search text is **plain text**: `%`, `_`, quotes and HTML have no special meaning, and a very long search (1,000 characters) is either answered or refused with a 4xx | **Product owner, in part (not asked):** special characters "are treated as plain text, and they must never break the page." **Maximum length: not decided**, so a 1,000-character search being answered or refused with a 4xx (never a 500) stays my assumption. | R1, R14 |
| A20 | Price limits accept **decimals** (10.50), and 10, 10.0 and 10.00 mean the same | My assumption: not asked | R9 |
| A21 | Name sort **ignores capitals**. When names or prices are equal, **any order** is fine, but across all pages **each product appears exactly once** | **My assumption, product owner: not decided (equal prices):** "Use your judgement and state an assumption." This is that assumption. Capitals in name sort: not asked. | R11 |
| A22 | Changing the search, category or price **returns the shopper to page 1**. Asking the API for a page past the last one gives an **empty list**, not an error | My assumption: not asked | R8 |
| A23 | The results on screen always match the **latest** search and filters; an older response **never replaces** newer results | My assumption: not asked | R6 |
| A24 | Moving the slider sends a request **once the shopper stops**, not one per step | My assumption: not asked | R7 |
| A25 | The category filter lists **exactly the categories** returned by `GET /categories/tree` | My assumption: not asked | R12 |

### 3.1 What the product owner's answers changed

I checked every answer against the assumptions, the risks and the scenarios.

An answer changes a risk only if it changes its likelihood, its impact or what its tests check. A defect I had already seen doesn't become more likely because the product owner agreed with me, so no score changed.

**Assumptions (section 3)**

- A1, A4, A7 and A10 are now sourced to the product owner's answers. A3, A11, A12, A18 and A19 are sourced to them in part.
- A13 is reworded. I had assumed keyboard and mobile support was expected. The answer was "not decided", so it is now my assumption that they aren't release criteria.
- A19's length limit and A21 stay my assumptions, because the answer was "not decided".
- A18–A25 cite "not asked": I never sent Q18–Q25.

**Risks (section 4)**

- **R13 is now in scope**, with new scenario R13-01. The product owner said special characters "must never break the page". That makes safe handling of search text a stated requirement for the page, and only the API was tested for it (R14-06).
- **R10 is added to Exclusions** with the product owner's reason: not decided for this release (Q13). It was out of scope before, but the reason wasn't written down.
- **R7:** the test idea now uses the product owner's limit of about 2 s, instead of "the agreed limit".
- **R1, R4, R15:** the "Why" now cites the product owner. These defects now break confirmed behaviour, not just my assumption. Scores unchanged.

**Scenarios (section 5)**

- **New: R13-01**, special characters and HTML in the UI search box.
- **Sources:** 44 scenarios now cite the product owner's answer, a "not decided" answer, or "not asked", instead of Q1–Q25.
- **Expected results:** none changed. No answer contradicted an expected result.
- **R7-02 stays *Measure*.** The limit is now the product owner's, but it is "about 2 seconds under normal conditions". A shared public site tested from CI isn't normal conditions, so a hard pass/fail would fail at random. The report compares the results with 2 s instead (section 6.3).

---

## 4. Risks

- **Score** = likelihood × impact.
- Counting Low as 1, Medium as 2 and High as 3.
- Rows are sorted by score, and by impact when scores tie.

| # | Risk | Likelihood | Impact | Score | Why | A test idea |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Search misses products that should match | High | High | 9 | "hammer" doesn't find Sledgehammer, and the product owner has confirmed it should (Q1). A shopper who can't find a product can't buy it. | For several search terms, compare the results with every catalogue product whose name contains the term, fetched live from the API. |
| 2 | Products over $100 are hidden by default | High | High | 9 | The price range starts at $1–$100, so workbenches and cordless drills never show unless the shopper moves the slider. These are the highest-value sales. | Load the home page with no filters; check that the most expensive product in the API appears when sorting by price, high to low. |
| 3 | Test products ("TDO …") are shown to shoppers | High | High | 9 | Junk names, wrong pictures and fake prices damage trust in the shop. The API docs suggest anyone can add products. | Tick each category; check no product has a "TDO" name or "Synthetic product" description. Ask who creates them. |
| 4 | Searching ignores the price range already set | High | Medium | 6 | A shopper who set a $20 limit sees $20.14 items. The results look wrong, and the product owner has confirmed all filters should apply together (Q4). | Set a price range, then search; check every result is inside the range. |
| 5 | The live site isn't the same as release 2.4 | Medium | High | 6 | The footer shows v2.5. If the code differs, our test results may not apply to what ships Friday. | Confirm the version with the team; make the recommendation conditional if unclear. |
| 6 | Results don't match the filters after quick slider moves | Medium | High | 6 | Each slider step sends a request, and older answers can arrive last. The grid then shows $48 items under a $20 limit. | Move the slider quickly; check every product shown is inside the final range. |
| 7 | Search and filtering are slow, or the site stops responding | Medium | High | 6 | One slider movement sent 80 requests, and the site briefly stopped responding. Slow results lose shoppers. | Time search and filter results against the product owner's limit of about 2 s (Q11); count the requests sent per slider movement. |
| 8 | Changing a filter while on a later page shows an empty or wrong page | Medium | Medium | 4 | The shopper thinks nothing matches. | Go to page 2, then pick a category with few products; check results appear on page 1. |
| 9 | Prices exactly at the edge of the range are dropped or wrongly included | Medium | Medium | 4 | The slider moves in whole dollars but prices have cents ($20.14 next to a $20 limit). | Set the range to an exact product price; check that product is included, and that one cent above is not. |
| 10 | Shoppers using a keyboard or a phone can't use the filters | Medium | Medium | 4 | Those shoppers can't narrow results, and there may be legal exposure. | Do search, filter and sort with the keyboard only, and on a small mobile screen. |
| 11 | Sort is wrong across pages | Low | High | 3 | Shoppers miss the cheapest item. It was correct when I checked. | Sort by price; check the order runs across every page, not just page 1. |
| 12 | The category filter returns wrong or missing products | Low | High | 3 | Shoppers can't find products. The API returns 0 products for parent categories. | For each category, compare the UI results with the API results; tick a parent category; tick two categories at once. |
| 13 | Search text containing code runs on the page | Low | High | 3 | A security hole. The "Searched for:" label echoes whatever the shopper typed. | Search for `<script>` and other HTML; check it's shown as plain text and never runs. |
| 14 | Invalid input causes a server error | Low | Medium | 2 | `sort=bogus` returns a 500. Shoppers can't reach this through the UI, but links and API users can. | Send unknown sort options and bad prices to the API; expect a clear error, never a 500. |
| 15 | An empty search leaves old results on screen | Medium | Low | 2 | Confusing, but easy to recover from. The product owner has confirmed an empty search should show the full catalogue (Q3). | Search "xyzzy", clear the box, press Search; check the page resets. |
| 16 | Names with numbers, capitals or accents sort in an odd order | Low | Low | 1 | A small annoyance; the current names sort correctly. | Sort by name; check mixed-case names and names with numbers. |

---

## 5. Scenarios

Scenarios are grouped by risk, starting with the riskiest.

- Risks 5, 10 and 16 aren't in my scope table, so they have no scenarios here.
- IDs are `R<risk>-<number>`, so R1-03 is the third scenario for risk 1.

### What was built (Friday)

The **Status** column in the tables below says what happened to each scenario:

- **Automated:** with its test file.
- **By hand:** with the result, what I saw and the evidence.
- **Skipped:** with the reason.

The **Automate** column still shows what I planned on Wednesday, so the two can be compared.

| Status | Scenarios | Count |
| --- | --- | --- |
| Automated | R1-01, R1-02, R1-07, R2-02, R9-01, R9-02, R12-01, R14-01 | 8 |
| By hand | R4-01 (fail, DEF-006), R13-01 (pass) | 2 |
| Skipped | Every other scenario | 64 |

**What this means for the hold triggers (section 7.2):**

- **H1** (search misses products): automated evidence. R1-02 and R1-07 fail on DEF-001.
- **H2** (results outside the selected filters): evidence by hand only. R4-01 failed: searching drops the price range (DEF-006).
- **H3** (products hidden by default): automated evidence. R2-02 fails on DEF-003.
- **H4** (sort wrong across pages): **no evidence**. No R11 scenario was run.
- **H6** (too little evidence): **applies**. Scenarios for risks scored 6 or more (risks 1, 2, 3, 4, 6 and 7) were skipped. Unless they are run by hand before the presentation, H6 alone means a hold on the evidence.
- In the UI, any search shorter than 3 characters does nothing (DEF-007). So R1-11, a one-character search, could only ever be checked through the API.

### How to read the scenario tables

**Type:** each scenario starts with its type.

- *Positive:* valid input that should work.
- *Negative:* invalid, unwanted or unmatched input.
- *Boundary:* a value at, or just past, a limit.

**Source:** the one source the expected result rests on.

- *Brief:* a quoted line from the product owner's capstone brief.
- *API docs:* a quoted line from the Toolshop API spec (version 5.0.0), https://api.practicesoftwaretesting.com/api/documentation.
- *PO (Q1–Q17):* the product owner's answer to my question, received Thursday 10 December and quoted in section 3. It replaced my assumption.
- *PO (not asked):* an answer the product owner gave on a topic I hadn't sent as a question.
- *A1–A25:* an assumption I've stated in section 3. It stays the source where the product owner didn't answer, said "not decided", or wasn't asked. The bracket says which: *(Q2)* = asked but not answered, *(not decided)* or *(not asked)*.
- *PO + A:* the product owner confirmed part of the expected result and my assumption covers the rest. Section 3 says which part is which. A source only moves fully to the product owner when their answer covers the **whole** expected result.

What the app does today is never a source. It appears only in the Automate column, to describe a known defect.

Where real products or prices are needed, the catalogue snapshot (section 6.1) supplies the data, but the source names the rule.

**Gaps in the API docs** that push sources onto assumptions:

- `q` is documented only on `/products/search`, not on `/products`, although the UI uses it there.
- No 4xx error is documented for bad input on `GET /products` (only 200, 404 and 405).
- The page size isn't documented, so tests read `per_page` from each response.
- `page` is an integer for GET but a string in the QUERY body.

**Automate:**

- *Known defect* = fails today and is expected to (section 6.3).
- *Measure* = records a number and doesn't pass or fail yet.

#### Risk 1: Search misses products that should match (score 9)

| ID | Scenario | Steps | Expected result | Source of expected result | UI / API | Automate | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R1-01 | *Positive:* part of a word | 1. Take a catalogue snapshot. 2. Call `GET /products?q=pli`, every page. 3. Compare product ids. | Exactly the products whose name contains "pli": nothing extra, nothing missing. | PO (Q1) | API | Yes | Automated: `tests/api/search.spec.ts` (passes) |
| R1-02 | *Positive:* text in the middle of a word | 1. Take a snapshot. 2. Call `/products?q=ammer` and `/products/search?q=ammer`, every page. | Both return every product whose name contains "ammer", including Sledgehammer. | PO (Q1) | API | Known defect (today `/products/search` returns nothing) | Automated: `tests/api/search.spec.ts` (passes on `/products`; expected failure on `/products/search`, DEF-001) |
| R1-03 | *Positive:* both search endpoints agree | 1. From the snapshot, build terms: the first word of 3 product names, and a 4-letter fragment from the middle of 3 names. 2. Call `/products?q=` and `/products/search?q=` with each term. | For each term, both endpoints return the same products, and those equal the expected set from the snapshot. | Brief: results "accurate" | API | Known defect (today they differ for mid-word fragments) | Skipped: not on the automation list; lower priority, not reached this week |
| R1-04 | *Positive:* capitals and extra spaces | Call `/products?q=` with `PLIERS`, `pliers`, `"  HAMMER  "` and `hammer`. | `PLIERS` gives the same result as `pliers`, and `"  HAMMER  "` the same as `hammer`. | PO (not asked) | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R1-05 | *Positive:* two words in either order | Call with `combination pliers`, then `pliers combination`. | Both return the same products: every name containing both words. | A18 (not asked) | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R1-06 | *Positive:* GET and QUERY agree | Send the same search as `GET /products/search?q=hammer` and as `QUERY /products/search` with body `{"q":"hammer"}`. | The same product ids, in the same order. | API docs: QUERY takes the "same keys as the GET query parameters" | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R1-07 | *Positive:* search in the UI | 1. Open the home page. 2. Search "hammer". 3. Read every product name on every page. | Every product whose name contains "hammer" (Sledgehammer included), and nothing else. "Searched for: hammer" is shown. | PO (Q1) | UI | Known defect (today Sledgehammer is missing) | Automated: `tests/ui/search.spec.ts` (expected failure, DEF-001) |
| R1-08 | *Positive:* sorting keeps the search results | 1. Search "hammer"; record the products. 2. Sort by Name (A–Z); record them again. | The same products, now in name order. | Brief: results "accurate" | UI | Known defect (today 6 become 7) | Skipped: not on the automation list; lower priority, not reached this week |
| R1-09 | *Negative:* no match | Call `/products?q=xyzzy` and `/products/search?q=xyzzy`. | 200, empty `data` list, `total` = 0. | API docs: 200 returns a paged response | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R1-10 | *Negative:* word only in descriptions | 1. From the snapshot, pick a word that appears in some descriptions but in no product name. 2. Search for it. | No products returned. | A2 (Q2) | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R1-11 | *Boundary:* one-character search | Pick a letter that appears in some names but not all (from the snapshot). Search for it. | Exactly the products whose name contains that letter. | PO (Q1) | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R1-12 | *Boundary:* a full product name | Pick a full product name from the snapshot. Search for it exactly. | That product is returned, along with any other product whose name contains the full text. | Brief: "search for a product by name" | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |

#### Risk 2: Products over $100 are hidden by default (score 9)

| ID | Scenario | Steps | Expected result | Source of expected result | UI / API | Automate | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R2-01 | *Positive:* default view asks for every price | 1. Take a snapshot; note the highest price. 2. Open the home page, touching no filters. 3. Capture the products request. | The request has no price limit, or its upper limit is at least the highest price. | A8 (Q8) | UI | Known defect (today it sends `price,1,100`) | Skipped: not on the automation list; lower priority, not reached this week |
| R2-02 | *Positive:* most expensive product shows first, high to low | 1. Open the home page, touching no filters. 2. Sort by Price (High–Low). 3. Read the first product. | The first product is the most expensive one in the snapshot. | Brief: "sort the results by name and by price" | UI | Known defect (today $89.55, not the $178 Workbench) | Automated: `tests/ui/default-view.spec.ts` (expected failure, DEF-003) |
| R2-03 | *Boundary:* slider covers the whole range | Read the slider's lowest and highest values, its step, and where its handles start. | Lowest ≤ the cheapest price; highest ≥ the dearest price; the handles start at the two ends. | A8 (Q8) | UI | Known defect (today the handles start at $1–$100) | Skipped: not on the automation list; lower priority, not reached this week |
| R2-04 | *Positive:* API price filter includes products over $100 | Call `between=price,<cheapest>,<dearest>` (from the snapshot), every page. | Every product in the snapshot is returned, including those over $100. | PO (Q7) | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R2-05 | *Boundary:* slider max at its top end | Move the max handle to its highest value with the keyboard; sort by Price (High–Low). | The most expensive product is first. | A8 (Q8) | UI | Yes | Skipped: not on the automation list; lower priority, not reached this week |

#### Risk 3: Test products ("TDO …") are shown to shoppers (score 9)

| ID | Scenario | Steps | Expected result | Source of expected result | UI / API | Automate | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R3-01 | *Negative:* test products in the catalogue | 1. Fetch the whole catalogue. 2. List products whose name starts with "TDO" or whose description contains "Synthetic product". 3. Record their count, ids, categories and prices. | None found. | A16 (Q16) | API | Measure (reported as a data risk; the count is tracked across the week) | Skipped: not on the automation list; lower priority, not reached this week |
| R3-02 | *Negative:* test products seen by shoppers | 1. Search "TDO". 2. Tick each sub-category in turn and read the grid. | No "TDO" product is shown. | A16 (Q16) | UI | Measure | Skipped: not on the automation list; lower priority, not reached this week |

#### Risk 4: Searching ignores the price range already set (score 6)

| ID | Scenario | Steps | Expected result | Source of expected result | UI / API | Automate | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R4-01 | *Positive:* price range, then search | 1. Set the slider max to $20 with the keyboard; wait for the grid. 2. Search "hammer". 3. Capture the request; read every price on every page. | The request includes the price range. The products are exactly those whose name contains "hammer" and whose price is $1–$20. | PO (Q4) | UI | Known defect (today the $20.14 claw hammer shows) | By hand: **Fail.** After setting the max to $20 and searching "hammer", the slider jumped back to $100 and the $20.14 Claw Hammer with Fiberglass Handle was shown. DEF-006. Re-run on 11 Dec with [screenshots](defects.md#defect-def-006-searching-resets-the-price-range-the-shopper-set): the slider went back to $100 again. |
| R4-02 | *Positive:* category, then search | 1. From the snapshot, pick a term that matches products in two or more sub-categories. 2. Tick one of them. 3. Search the term. | Only the matching products from the ticked sub-category. | PO (Q4) | UI | Known defect (today the search request drops the category) | Skipped: not on the automation list; lower priority, not reached this week |
| R4-03 | *Positive:* sort, then search | 1. Sort by Price (Low–High). 2. Search "pliers". | The results are sorted low to high, and the sort control still shows that choice. | PO (Q4) | UI | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R4-04 | *Positive:* changing the search keeps the filters | 1. Tick a sub-category and set a price range. 2. Search term A. 3. Search term B. | After step 3 the category and price range are still set, on screen and in the request, and the products match term B and both filters. | PO (Q4) | UI | Known defect | Skipped: not on the automation list; lower priority, not reached this week |
| R4-05 | *Negative:* the filters leave nothing to find | 1. From the snapshot, pick a term and a price range with no product in common. 2. Set the range. 3. Search the term. | The no-results message is shown, not unfiltered results. | PO (Q4) | UI | Known defect | Skipped: not on the automation list; lower priority, not reached this week |

#### Risk 6: Results don't match the filters after quick slider moves (score 6)

| ID | Scenario | Steps | Expected result | Source of expected result | UI / API | Automate | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R6-01 | *Positive:* quick keyboard moves | 1. Search "hammer". 2. Focus the slider's max handle; press Left Arrow quickly 80 times (100 → 20). 3. Wait until no requests are pending. 4. Read every price. | Every product shown is inside the slider's final range, and they are exactly the "hammer" products in that range. | A23 (not asked) | UI | Yes, once per run | Skipped: not on the automation list; lower priority, not reached this week |
| R6-02 | *Negative:* an older response arrives last | 1. Delay the first products response by 2 s in the test browser. 2. Move the max from 100 to 20 in one step; the later response returns at once. 3. Wait for both. | The grid shows the result for the final range. The delayed response is ignored. | A23 (not asked) | UI | Known defect | Skipped: not on the automation list; lower priority, not reached this week |
| R6-03 | *Negative:* a new search overtakes an old one | 1. Delay the response for "pliers" by 2 s. 2. Search "pliers", then immediately "hammer". | The grid shows hammer products under "Searched for: hammer". | A23 (not asked) | UI | Known defect | Skipped: not on the automation list; lower priority, not reached this week |
| R6-04 | *Boundary:* the handles meet | Move the max handle down until it reaches the min handle. | Only products inside that range are shown, or the no-results message if none. | PO (Q7) | UI | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R6-05 | *Negative:* fast mouse drag | Drag each handle quickly back and forth several times, with a HAR recording running. | As R6-01. The HAR file is kept as evidence of the request order. | A23 (not asked) | UI | Manual | Skipped: exploratory, by hand with a HAR recording; not done |

#### Risk 7: Search and filtering are slow, or the site stops responding (score 6)

| ID | Scenario | Steps | Expected result | Source of expected result | UI / API | Automate | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R7-01 | *Positive:* API response time | Send 20 of each call one after another, with a 1 s pause between calls: plain list, search, category, price range, sort, all combined. | 95% answer within 1 s. Where the timing was taken from (WSL or CI) is recorded. | A11 (Q11) | API | Measure | Skipped: *Measure* only; timings depend on the shared site, not run |
| R7-02 | *Positive:* time for the UI to show results | For 10 searches and 10 filter changes, time from the action to the grid finishing its update. | 95% within 2 s. | PO (Q11) + A11 | UI | Measure | Skipped: *Measure* only; timings depend on the shared site, not run |
| R7-03 | *Negative:* requests per slider movement | 1. Count products requests. 2. Move the max from 100 to 20 with the keyboard. 3. Wait 2 s. | One request, sent after the movement stops. | A24 (not asked) | UI | Known defect (today 80, one per step) | Skipped: *Measure* only; timings depend on the shared site, not run |
| R7-04 | *Positive:* first home page load | Load the home page with an empty cache; time until the first products show. | Within 2 s. | A11 (Q11) | UI | Measure | Skipped: *Measure* only; timings depend on the shared site, not run |

#### Risk 8: Changing a filter on a later page shows an empty or wrong page (score 4)

| ID | Scenario | Steps | Expected result | Source of expected result | UI / API | Automate | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R8-01 | *Positive:* category while on page 2 | 1. Pick a sub-category with fewer products than one page holds (`per_page`, from the snapshot). 2. Go to page 2. 3. Tick it. | Page 1 is shown, holding every product in that sub-category. | A22 (not asked) | UI | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R8-02 | *Positive:* search while on page 2 | 1. Go to page 2. 2. Search a term with fewer matches than one page holds (from the snapshot). | Page 1 is shown, with all the matches. | A22 (not asked) | UI | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R8-03 | *Positive:* price range while on page 3 | 1. Go to page 3. 2. Narrow the price range until the snapshot says fewer than one page of products remain. | Page 1 is shown, with those products. | A22 (not asked) | UI | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R8-04 | *Boundary:* exactly one full page, and one more | On page 2, tick a sub-category with exactly `per_page` products, then one with `per_page` + 1 (from the snapshot; skipped if none exists). | Exactly one page: no page 2 link. One more: page 1 is full and page 2 holds 1. | A22 (not asked) | UI | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R8-05 | *Negative:* filter matches nothing while on page 2 | On page 2, search `xyzzy`. | The no-results message is shown, not an empty grid with page links. | PO (Q12) | UI | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R8-06 | *Boundary:* the last page and one past it | Call `/products` with `page=last_page`, then `page=last_page+1`. | The last page holds the remaining products; one past it gives 200 with an empty `data` list. | A22 (not asked) | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |

#### Risk 9: Prices at the edge of the range are dropped or wrongly included (score 4)

| ID | Scenario | Steps | Expected result | Source of expected result | UI / API | Automate | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R9-01 | *Boundary:* exact price as both limits | Pick a real price X from the snapshot. Call `between=price,X,X`. | Every product priced exactly X, and nothing else. | PO (Q7) | API | Yes | Automated: `tests/api/price-filter.spec.ts` (passes) |
| R9-02 | *Boundary:* one cent either side | Call `between=price,X+0.01,<dearest>` and `between=price,<cheapest>,X-0.01`. | The product priced X is in neither result. | PO (Q7) | API | Yes | Automated: `tests/api/price-filter.spec.ts` (passes) |
| R9-03 | *Positive:* range with real prices as edges | Pick two real prices L < H. Call `between=price,L,H`. | Every product priced from L to H, including both edges. | PO (Q7) | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R9-04 | *Boundary:* the cheapest and dearest prices as limits | Call `between=price,<cheapest>,<dearest>`. | The whole catalogue. | PO (Q7) | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R9-05 | *Boundary:* whole-dollar slider and prices with cents | 1. Pick a product priced with cents, e.g. $20.14. 2. Set the slider max to $20, then $21. | Left out at $20, included at $21. | PO (Q7) | UI | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R9-06 | *Positive:* decimal formats | Call `between=price,10,20`, `price,10.0,20.00` and `price,10.00,20`. | All three return the same products. | A20 (not asked) | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R9-07 | *Negative:* min above max | Call `between=price,50,10`. | A clear 4xx error. | A14 (Q14) | API | Known defect (today an empty 200) | Skipped: not on the automation list; lower priority, not reached this week |

#### Risk 11: Sort is wrong across pages (score 3)

| ID | Scenario | Steps | Expected result | Source of expected result | UI / API | Automate | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R11-01 | *Positive:* price low to high, every page | Call `sort=price,asc`, every page; join the pages. | Prices never go down, including where pages meet. | PO (Q10) | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R11-02 | *Positive:* price high to low, every page | As R11-01, with `price,desc`. | Prices never go up. | PO (Q10) | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R11-03 | *Positive:* name A–Z and Z–A, every page | Call `sort=name,asc` and `name,desc`, every page; join the pages. | The names are in alphabetical order (or reverse), ignoring capitals. | A21 (not asked) | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R11-04 | *Positive:* sort with search and filters | Call `/products` with `q`, `by_category`, `between` and `sort=price,asc`, as GET and as QUERY. | The products match all three filters and are sorted by price. GET and QUERY agree. | Brief: "narrow the results" and "sort the results" | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R11-05 | *Positive:* sort in the UI, every page | 1. Sort by Price (Low–High). 2. Read every page. | Each page's first price is ≥ the previous page's last price, and the joined pages hold every product. | PO (Q10) | UI | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R11-06 | *Positive:* sort stays when other things change | 1. Sort by Name (Z–A). 2. Go to page 2. 3. Tick a sub-category. | The sort is still applied and still shown after each step. | PO (Q4) | UI | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R11-07 | *Boundary:* equal values across a page break | From the snapshot, find a price or name shared by several products. Sort by it, every page. | Every product appears exactly once across all pages: none repeated or missing at the page breaks. | A21 (not decided) | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R11-08 | *Boundary:* sorting one result, and none | Sort a search that matches exactly one product (from the snapshot), then one that matches none (`xyzzy`). | One: that product, no error. None: 200 with an empty list. | API docs: 200 returns a paged response | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |

#### Risk 12: The category filter returns wrong or missing products (score 3)

| ID | Scenario | Steps | Expected result | Source of expected result | UI / API | Automate | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R12-01 | *Positive:* each sub-category | For every sub-category in `GET /categories/tree`, call `/products?by_category=<id>`, every page. | Exactly the products in that sub-category, and nothing from another. | Brief: "narrow the results by category" | API | Yes | Automated: `tests/api/category-filter.spec.ts` (passes) |
| R12-02 | *Positive:* parent category | Call `/products?by_category=<parent id>` for each parent in the tree. | Every product in its sub-categories. | A5 (Q5) | API | Known defect (today 0 products) | Skipped: not on the automation list; lower priority, not reached this week |
| R12-03 | *Positive:* two categories at once | Call `by_category=<id1>,<id2>`. | Products from either category. | A6 (Q6) | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R12-04 | *Positive:* UI category list matches the API | Read every category name in the UI's filter list. | The same names and nesting as `GET /categories/tree`. | A25 (not asked) | UI | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R12-05 | *Positive:* tick a parent in the UI | Tick the first parent category in the tree (e.g. "Hand Tools"). | All its sub-categories become ticked; the grid shows every product in them. | A5 (Q5) | UI | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R12-06 | *Positive:* tick, then untick | 1. Tick a sub-category; read every page. 2. Untick it. | Step 1 shows only that sub-category's products. After step 2, all products show again. | Brief: "narrow the results by category" | UI | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R12-07 | *Negative:* a sub-category with no products | Pick a sub-category with no products (from the snapshot; skipped if none). Filter by it in the API and the UI. | API: 200, empty list. UI: the no-results message. | PO (Q12) | API + UI | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R12-08 | *Negative:* category that doesn't exist | Call `by_category=does-not-exist`. | An empty list or a 404, never a 500. | API docs: 404 "when the resource is not found" | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |

#### Risk 13: Search text containing code runs on the page (score 3)

| ID | Scenario | Steps | Expected result | Source of expected result | UI / API | Automate | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R13-01 | *Negative:* special characters and HTML in the search box | 1. Open the home page. 2. Search each of `<script>alert(1)</script>`, `<b>bold</b>`, `%`, `'` and `&` in turn. 3. Each time, read the "Searched for" label and the grid. | The label shows the text exactly as typed, with no bold text and no dialog. The grid shows the matching products or the no-results message, never a blank page or an error. | PO (not asked) | UI | Yes | By hand: **Pass.** `<script>alert(1)</script>` and `<b>bold</b>` were shown as plain text, with no pop-up and the no-results message. `%`, `'` and `&` did nothing. A check of the page's network log showed why: searches under 3 characters are never sent, while `50%` searches normally (DEF-007). [Screenshot](evidence/R13-01-script-shown-as-plain-text-2026-12-11.png). |

#### Risk 14: Invalid input causes a server error (score 2)

| ID | Scenario | Steps | Expected result | Source of expected result | UI / API | Automate | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R14-01 | *Negative:* unknown sort field | Call `/products?sort=bogus`. | A 4xx with a clear message. | A14 (Q14) | API | Known defect (today 500) | Automated: `tests/api/invalid-input.spec.ts` (expected failure, DEF-004) |
| R14-02 | *Negative:* unknown sort direction | Call `/products?sort=price,sideways`. | A 4xx. | A14 (Q14) | API | Known defect (today silently ascending) | Skipped: not on the automation list; lower priority, not reached this week |
| R14-03 | *Negative:* non-numeric price | Call `between=price,abc,10`. | A 4xx. | A14 (Q14) | API | Known defect (today a silent 200) | Skipped: not on the automation list; lower priority, not reached this week |
| R14-04 | *Negative:* badly formed price range | Call `between=price,10`, `between=weight,1,10` and `between=price,-5,10`. | A 4xx for each, never a 500. | A14 (Q14) | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R14-05 | *Negative:* bad page numbers | Call with `page=0`, `page=-1` and `page=abc`. | A 4xx for each, never a 500. | A14 (Q14) | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R14-06 | *Negative:* special characters in search | Call `/products?q=` with `%`, `_`, `'` and `&`. | Never a 500. Each character is matched literally: only names that contain it. | PO (not asked) | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R14-07 | *Boundary:* very long search | Call `/products?q=` with a 1,000-character string. | A 200 with no products, or a 4xx. Never a 500. | A19 (not decided) | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R14-08 | *Negative:* QUERY with a non-JSON body | Send `QUERY /products` with a plain-text body. | 415. | API docs: 415 "the criteria must be sent as application/json" | API | Yes | Skipped: not on the automation list; lower priority, not reached this week |

#### Risk 15: An empty search leaves old results on screen (score 2)

| ID | Scenario | Steps | Expected result | Source of expected result | UI / API | Automate | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R15-01 | *Negative:* empty search box | 1. Search "xyzzy". 2. Clear the box. 3. Press Search. | "Searched for" and the no-results message disappear; all products show. | PO (Q3) + A3 | UI | Known defect (today nothing happens) | Skipped: not on the automation list; lower priority, not reached this week |
| R15-02 | *Boundary:* only spaces | 1. Search "xyzzy". 2. Type three spaces. 3. Press Search. | As R15-01. | PO (Q3) + A3 | UI | Yes | Skipped: not on the automation list; lower priority, not reached this week |
| R15-03 | *Positive:* the X button | 1. Search "hammer". 2. Press X. | The search box and "Searched for" are cleared; all products show. | PO (Q3) + A3 | UI | Yes | Skipped: not on the automation list; lower priority, not reached this week |

---

## 6. Test data and environment

### 6.1 Test data

**Principle.** The catalogue is shared and changes during the week, so:

- No product count, id, name, price or category is hard-coded.
- All data is read from the live API at run time.
- No test creates, edits or deletes anything, and no account or login is needed.

**The catalogue snapshot.** Wherever a scenario needs real products, prices or categories, they are worked out like this:

1. **Take a snapshot.** Immediately before the action being checked, fetch the whole catalogue from `GET /products`, every page, with no `q`, no `between`, and `is_rental=false` (the value the UI sends). Fetch categories from `GET /categories/tree`. Read the page size from `per_page`; don't assume 9.
2. **Pick inputs and apply the rule in test code.** Choose the inputs the scenario needs from the snapshot (see the table below), then work out the expected result. For example: a case-insensitive match anywhere in the name (A1), inclusive price limits (A7), sorting across all pages (A10).
3. **Compare.** Compare the endpoint's or the UI's answer with the expected result, by product id as a set, and also by order when a sort is being tested.

The expected result never comes from the search or filter endpoint being tested, so a buggy endpoint can't agree with itself.

**Data each scenario needs:**

| Data | How it's found | Used by |
| --- | --- | --- |
| Every product: id, name, description, price, category id | Snapshot | Every scenario that compares results |
| The category tree: parents, sub-categories, ids | `GET /categories/tree` | R4-02, R8-01, R8-04, R12-* |
| Search terms with known matches: `pliers`, `pli`, `hammer`, `ammer`, `combination pliers` | Fixed words. Each test first checks the snapshot has at least one match, and stops with "data not available" if not. | R1-*, R4-*, R6-*, R15-03 |
| A term with no match: `xyzzy` | Fixed. The test first checks the snapshot has no match. | R1-09, R8-05, R11-08, R15-* |
| Terms built from names: a first word, a mid-word fragment, a single letter, a full name, a word that appears only in descriptions | Snapshot | R1-03, R1-10, R1-11, R1-12 |
| Prices: the cheapest, the dearest, one over $100, a real price X, two real prices L < H, a price with cents | Snapshot | R2-*, R6-04, R9-* |
| Sub-categories by size: fewer products than one page, exactly one page, one page + 1, and none | Snapshot, grouped by category id | R8-01, R8-04, R12-07 |
| A term that matches products in two or more sub-categories | Snapshot | R4-02 |
| A term and a price range with no product in common | Snapshot | R4-05 |
| A search that matches exactly one product | Snapshot | R11-08 |
| A price or name shared by several products | Snapshot | R11-07 |
| Products that look like test data: name starts "TDO" or description contains "Synthetic product" | Snapshot | R3-* |
| Invalid inputs: `bogus`, `price,sideways`, `price,abc,10`, `price,50,10`, `price,10`, `weight,1,10`, `price,-5,10`, `page=0`, `-1`, `abc`, `does-not-exist`, `%`, `_`, `'`, `&`, a 1,000-character string, a plain-text QUERY body | Fixed strings: these are inputs, not product data | R9-07, R12-08, R14-* |

**When the data isn't there.** If the snapshot has no data of the shape a scenario needs (for example no sub-category with exactly one page of products), the test is skipped with the reason "data not available".

A skipped test counts as **not run**, never as passed, and is listed in the release report.

**When the catalogue changes during a run:**

- Products that look like test data ("TDO …") are left out of the comparisons and counted separately under risk 3, so a test product added mid-run can't fail an unrelated test.
- If a comparison doesn't match, the snapshot is taken again once and the comparison repeated. A mismatch that persists counts as a real failure. The test report says which happened.

### 6.2 Where I will test

| Item | Detail |
| --- | --- |
| System under test | The live site, standing in for release 2.4 (A15). There is no release candidate or staging environment. |
| Website | `TOOLSHOP_URL`, default https://practicesoftwaretesting.com. The footer showed **v2.5, built 2026-11-26** on Wednesday. |
| API | `TOOLSHOP_API_URL`, default https://api.practicesoftwaretesting.com. The spec says **version 5.0.0**. |
| Version check | Every run reads the footer version and build date and attaches them to the report. If they change during the week, the results before and after the change are reported separately. |
| Browser | Chromium (desktop, default viewport). Firefox and WebKit are a stretch goal. |
| Tools | Playwright 1.65 with TypeScript on Node LTS. API tests use Playwright's `request`; UI tests use `page`. |
| Where tests run | Locally on Linux (WSL2), and in GitHub Actions (`ubuntu-latest`) on every push and pull request to `main`. **Friday morning's CI run is the run of record** for the recommendation. |
| Configuration | `.env`, from `.env.example`. No secrets are needed. |
| Evidence | On failure: Playwright trace, screenshot and the raw API response. For UI scenarios marked *Known defect* and for risk 6: a HAR file. The HTML report is uploaded from CI and kept for 7 days. |
| Timing | Every timing is recorded together with where it was measured from (WSL or CI), because it includes network time. |

**Rules for the shared site:**

- 1–2 workers for tests that hit the live site.
- At most 1 retry in CI. A test that passes only on retry is reported as flaky and investigated, never counted as a clean pass.
- The quick-slider test (R6-01) runs once per run, not in a loop. The response-time test (R7-01) waits 1 s between calls.
- No load or stress testing, and no write requests (`POST`, `PUT`, `DELETE`).

### 6.3 Tests for known defects

Scenarios marked *Known defect* check behaviour that is wrong on the live site today. They are marked `test.fail()` in Playwright and annotated with the defect id.

This means:

- CI stays green when only known problems are present.
- When a defect is fixed, the test passes unexpectedly and CI flags it, so the fix gets noticed.

Scenarios marked *Measure* record a number in the report and never fail the run.

For speed, the product owner gave a limit of "about 2 seconds under normal conditions" (Q11). The report compares each timing with 2 s, but it doesn't fail CI: a shared public site tested from CI isn't "normal conditions", so a hard limit would fail at random.

---

## 7. Release criteria

### 7.1 What the recommendation rests on

- **The live site standing in for 2.4 (A15).** Every recommendation says so. If the team can't confirm it by Friday, the recommendation is **conditional**: "this is the call *if* 2.4 behaves like the live site".
- **The product owner's answers.** Where an answer differs from my assumption, the expected result is updated before Friday's run. Behaviour the product owner confirms as intended is not a defect.
- **Friday morning's CI run** (section 6.2) is the evidence. Defects found before then count only if they still reproduce on that run.

### 7.2 Hold

I recommend **hold** if **any one** of these is true on Friday's run. Each trigger lists the scenarios that detect it.

| # | Hold if… | Detected by |
| --- | --- | --- |
| H1 | **A search misses a product it should find, or shows one it shouldn't**, in the UI. For example, "hammer" doesn't show Sledgehammer, once Q1 confirms text anywhere in the name should match. | R1-07, R1-08, R1-02, R1-03 |
| H2 | **A product outside the selected category or price range is shown, or one inside it is missing**, after the page has finished updating. This includes a search that drops a filter already set, and a late response that replaces newer results. | R4-01, R4-02, R4-04, R6-01, R6-02, R6-03, R9-05, R12-05, R12-06 |
| H3 | **Products are hidden from a shopper who hasn't set any filter.** For example, products over $100 don't appear in the default view, once Q8 confirms nothing should be hidden. | R2-01, R2-02, R2-03 |
| H4 | **A sort shows products in the wrong order on any page, or repeats or loses a product across pages**, in the UI or in the API the UI uses. | R11-01 to R11-07 |
| H5 | **A shopper can make search, filter or sort fail using only the page's own controls:** an error message, a blank or frozen grid, a 500 response, or no results within 10 s. | Any UI scenario |
| H6 | **Too little evidence.** Any scenario for a risk scored 6 or more (risks 1, 2, 3, 4, 6, 7) didn't run on Friday's run, whether skipped for data, blocked or flaky, and can't be run by hand before the presentation. | Test report |
| H7 | **The live site doesn't represent 2.4.** The team confirms the search, filter or sort code differs from 2.4, and no 2.4 build can be tested. | Q15 |

Only the product owner can move an H1–H5 defect down to a known risk. If they do, it's recorded in the recommendation as their decision, with its impact.

### 7.3 Ship with known risks

I recommend **ship with known risks** when **none** of H1–H7 applies, but one or more of these is open:

| Known risk | Example | Detected by |
| --- | --- | --- |
| Speed outside A11 that doesn't stop a shopper (results within 10 s) | UI p95 above 2 s; a 7 s first page load | R7-01, R7-02, R7-04 |
| Server errors or silent acceptance that only direct API calls can cause | `sort=bogus` gives a 500; `between=price,abc,10` gives a silent 200 | R9-07, R14-* |
| Extra load that doesn't cause wrong results | 80 requests for one slider movement | R7-03 |
| Behaviour that's confusing but easy to recover from | An empty search leaves the old message on screen | R15-01, R15-02 |
| API-only gaps where the UI works around them | A parent category id returns 0 products, but the UI ticks the sub-categories instead | R12-02 |
| Findings beyond the brief | Picking two categories at once (A6) | R12-03 |
| Test data in the live catalogue | "TDO" products, if A16 holds and production differs | R3-* |

Each known risk is listed in the recommendation with: what the shopper sees, how often, any workaround, and the defect id.

### 7.4 Ship

I recommend **ship** only when every in-scope scenario ran on Friday's run, no defect matching H1–H7 or the known-risks table is open, and every *Measure* result is within A11.

### 7.5 Where things stand on Wednesday

From exploration, under my current assumptions:

| Open problem | Trigger | Depends on |
| --- | --- | --- |
| "hammer" doesn't find Sledgehammer, and the results change when sorted | H1 | Q1 |
| Products over $100 are hidden by default | H3 | Q8 |
| Search drops the price range and category already set | H2 | Q4 |
| A late response can replace newer results after quick slider moves | H2 | Q23 |
| `sort=bogus` gives a 500; bad price ranges are silently accepted | Known risk | Q14 |
| One slider movement sends 80 requests | Known risk | Q24 |
| An empty search does nothing | Known risk | Q3 |
| A parent category returns 0 products in the API | Known risk | Q5 |
| "TDO" test products in the catalogue | Known risk | Q16 |

**If the product owner confirms Q1, Q4 and Q8, the call today would be hold**, conditional on A15.

To get to **ship with known risks**, two things must happen:

1. Those three issues and the slider race are fixed (or the product owner confirms the behaviour is intended).
2. The fixes are shown passing on Friday's run.

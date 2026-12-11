# Defects: Toolshop 2.4, search, filter and sort

Each report follows the team template. Every defect was repeated more than once on the live site, and its expected result names its source (test plan, section 3).

**Possible** means the behaviour looks wrong, but the product owner hasn't said what it should be. Those reports end with a question for the product owner.

| ID | Title | Severity | Status | Tests |
| --- | --- | --- | --- | --- |
| DEF-001 | Search misses products when the term is in the middle of a word | High | Confirmed | R1-02 (API), R1-07 (UI) |
| DEF-002 | Search shows rental equipment that the shop catalogue leaves out | Medium | Possible | None yet |
| DEF-003 | The default view hides every product over $100 | High | Confirmed | R2-02 (UI) |
| DEF-004 | An unknown sort value gives a 500 server error | Low | Confirmed | R14-01 (API) |
| DEF-005 | Products with a negative and a zero price are in the shop catalogue | Low | Possible | None yet |
| DEF-006 | Searching resets the price range the shopper set | High | Confirmed | R4-01 (by hand) |
| DEF-007 | Searches shorter than 3 characters do nothing, with no message | Low | Possible | Found while running R13-01 by hand |

The live site's footer shows v2.5. Every report assumes it behaves like release 2.4 (assumption A15).

---

## Defect DEF-001: search misses products when the term is in the middle of a word

- **Where:** `GET` and `QUERY /products/search`, and the search box on the home page, which uses that endpoint
- **Environment:** Chromium (Playwright 1.65.1) and API · 10 Dec 2026 · https://practicesoftwaretesting.com

**Steps to repeat**

1. Open the home page and search "hammer".
2. Read every product name in the results.
3. Run `curl -s "https://api.practicesoftwaretesting.com/products/search?q=ammer"`.
4. Run `curl -s "https://api.practicesoftwaretesting.com/products?q=ammer"` and compare the two responses.

**Expected**

Every product whose name contains the term anywhere, ignoring capitals, so "hammer" finds Sledgehammer.
*Source: product owner, Q1: "Yes, anywhere in the name."*

**Actual**

- The UI shows every hammer except Sledgehammer.
- `/products/search?q=ammer` returns no products: `"data":[]`.
- `/products?q=ammer` returns every name containing "ammer", Sledgehammer included.

**Evidence**

- Test `R1-07` in `tests/ui/search.spec.ts`, run without its mark, fails on one line only: `- "Sledgehammer [...]"` is missing.
- Test `R1-02: GET /products/search?q=ammer` in `tests/api/search.spec.ts`, run without its mark, fails with `Received: Array []`.
- Both gave the same result in 3 runs out of 3. Both tests are marked `test.fail()` with this defect id.

**Severity: High**

Shoppers can't find products they search for, so they can't buy them. It breaks behaviour the product owner confirmed, and it is hold trigger H1.

---

## Defect DEF-002 (possible): search shows rental equipment that the shop catalogue leaves out

- **Where:** `/products/search`, and the search box on the home page
- **Environment:** Chromium (Playwright 1.65.1) and API · 10 Dec 2026 · https://practicesoftwaretesting.com

**Steps to repeat**

1. Open the home page and search "crane".
2. Run `curl -s "https://api.practicesoftwaretesting.com/products?q=crane"`.
3. Run `curl -s "https://api.practicesoftwaretesting.com/products/search?q=crane"`.

**Expected**

Search shows only products from the shop catalogue, so "crane" shows the no-results message.
*Source: none confirmed. The shop catalogue leaves rentals out (the page asks for `is_rental=false`), but rentals are out of scope in my plan, and the product owner hasn't said whether search should include them.*

**Actual**

- The UI shows a Crane product card.
- `/products?q=crane` returns nothing.
- `/products/search?q=crane` returns Crane, with `"is_rental":true`.

**Evidence**

- The two API responses above.
- The UI showing "Searched for: crane" with the Crane card.
- Screenshot, 11 Dec 2026: "1 product found for 'Crane'", and the search response in the network log shows `"is_rental": true` ([screenshot](evidence/DEF-002-crane-shown-in-search-is-rental-2026-12-11.png)).
- Across the whole catalogue, `/products?q=a` returns 33 products and `/products/search?q=a` returns 35. The extra two are Crane and Excavator, both rentals.

**Severity: Medium** (if confirmed)

Shoppers find equipment they can't buy, and search results don't match the catalogue they browse. Nothing is hidden or broken.

**Question for the product owner:** should shop search results include rental equipment?

---

## Defect DEF-003: the default view hides every product over $100

- **Where:** the home page product grid, with no filters touched. The page sends `QUERY /products` with `between=price,1,100`.
- **Environment:** Chromium (Playwright 1.65.1) · 10 Dec 2026 · https://practicesoftwaretesting.com

**Steps to repeat**

1. Open the home page without touching any filter.
2. Sort by "Price (High - Low)".
3. Read the first product.
4. Compare it with the dearest product in `GET /products?is_rental=false`, reading every page.

**Expected**

With no filters set, nothing is hidden, so the dearest product in the catalogue is shown first.
*Source: assumption A8 (Q8 not answered).*

**Actual**

- The first product is Drawer Tool Cabinet, at $89.55.
- The dearest product, Workbench with Drawers at $178.20, never appears.
- Neither do the other products over $100 (5 of 53 on 10 Dec).

**Evidence**

- Test `R2-02` in `tests/ui/default-view.spec.ts`, run without its mark, fails with `Expected value: "Drawer Tool Cabinet [...] at $89.55"` against `Received array: ["Workbench with Drawers [...] at $178.2"]`.
- The page's request body contains `"between":"price,1,100"`.
- The test is marked `test.fail()` with this defect id.

**Severity: High**

The highest-value products are invisible unless the shopper moves the price slider. It is hold trigger H3. It rests on my assumption, so the product owner could still decide the $1–$100 default is intended.

---

## Defect DEF-004: an unknown sort value gives a 500 server error

- **Where:** `GET /products?sort=bogus`
- **Environment:** API · 10 Dec 2026 · https://api.practicesoftwaretesting.com

**Steps to repeat**

1. Run `curl -s -i "https://api.practicesoftwaretesting.com/products?sort=bogus"`.
2. Read the status code and the response body.

**Expected**

A clear 4xx error explaining that the sort value is wrong.
*Source: assumption A14 (Q14 not answered).*

**Actual**

Status **500**, with the body `{"message":"Something went wrong"}`.

**Evidence**

- Test `R14-01` in `tests/api/invalid-input.spec.ts`, run without its mark, fails with `Expected: < 500, Received: 500` and shows that body.
- The test is marked `test.fail()` with this defect id.

**Severity: Low**

Shoppers can't reach this through the page's sort control. Only shared links and direct API calls can. It is a known risk, not a hold trigger (test plan, section 7.3).

---

## Defect DEF-005 (possible): products with a negative and a zero price are in the shop catalogue

- **Where:** `GET /products?is_rental=false`, under Hand Tools, and `GET /categories/tree`
- **Environment:** API · 10 Dec 2026 · https://api.practicesoftwaretesting.com

**Steps to repeat**

1. Read every page of `GET /products?is_rental=false`.
2. Look for products priced 0 or below.
3. Read `GET /categories/tree`.

**Expected**

Every product in the shop catalogue has a price above zero, and only real categories are listed.
*Source: none confirmed. Test data is covered by risk R3, and the product owner hasn't said whether a zero or negative price is allowed.*

**Actual**

- Two products named "Hunt x2ym16c" are listed, priced −50 and 0.
- A parent category with the same name, with no sub-categories, appears in the category tree.
- Later the same day, another product, "Hunt h5x1qiy", appeared during a test run.

**Evidence**

- The `GET /products` responses from 10 Dec.
- In one R9-02 run, "Hunt h5x1qiy" appeared between the catalogue snapshot and the price-filter call.

**Severity: Low** (Medium if real products can be given a negative price)

Most likely test data that won't be in production. If real products can be created with a negative price, price sorting, price filters and order totals would break.

**Question for the product owner:** can a product be created with a zero or negative price, and will this data exist in production?

---

## Defect DEF-006: searching resets the price range the shopper set

- **Where:** the home page: the price slider, then the search box
- **Environment:** Chrome, by hand · 11 Dec 2026 · https://practicesoftwaretesting.com

**Steps to repeat**

1. Open the home page and wait for the products to load.
2. Click the slider's right-hand (max) handle and press Left Arrow until it shows 20. Wait for the grid to update.
3. Type "hammer" in the search box and click Search.
4. Look at the slider and read every price in the results.

**Expected**

Search and the price range apply together, so only hammers priced from $1 to $20 are shown, and the slider stays at $20.
*Source: product owner, Q4: "Yes, all of them apply together." Q7: price range ends are included.*

**Actual**

- As soon as the search runs, the slider's max handle jumps back to $100.
- The results include the **Claw Hammer with Fiberglass Handle at $20.14**, which is above the $20 limit the shopper set.

**Evidence**

- Scenario R4-01 run by hand on 11 Dec 2026 and recorded as Fail in the test plan: the slider returned to $100 after the search, and the $20.14 Claw Hammer with Fiberglass Handle was in the results.
- Re-run by hand on 11 Dec 2026, with screenshots. Same result: the slider went back to $100.
  1. [Price range set to $1–$20](evidence/DEF-006-step1-price-range-set-to-20-2026-12-11.png): only products up to $20 are shown.
  2. ["hammer" typed, range still $1–$20](evidence/DEF-006-step2-hammer-typed-range-still-20-2026-12-11.png).
  3. [After clicking Search](evidence/DEF-006-step3-after-search-range-back-to-100-2026-12-11.png): the slider shows $1–$100 and "6 products found for 'hammer'". The $20.14 hammer isn't in the visible part of the grid in this screenshot.

**Severity: High**

A shopper who sets a budget sees products above it, and the filter they chose disappears without warning. It breaks behaviour the product owner confirmed, and it is hold trigger H2.

---

## Defect DEF-007 (possible): searches shorter than 3 characters do nothing, with no message

- **Where:** the search box on the home page
- **Environment:** Chrome, by hand, and Chromium (Playwright 1.65.1) to read the network log · 11 Dec 2026 · https://practicesoftwaretesting.com

**Steps to repeat**

1. Open the home page.
2. Search `%`, then `'`, then `&`, then `a`, then `a%`.
3. Search `50%`.

**Expected**

Every search runs, and if nothing matches, the page says so.
*Source: product owner: "What if there are no results? A clear message, never a blank page." Special characters "are treated as plain text". Minimum search length: not asked, so not confirmed.*

**Actual**

- For every search of 1 or 2 characters, nothing happens: no "Searched for" label, no message, and the old products stay on screen.
- `50%` (3 characters) searches normally: "Searched for: 50%".

**Evidence**

- Running R13-01 by hand: `%`, `'` and `&` each did nothing.
- Screenshot, 11 Dec 2026: after searching `$`, the products are unchanged and the network log (Fetch/XHR) has no `search` request ([screenshot](evidence/DEF-007-one-character-search-sends-no-request-2026-12-11.png)).
- The browser's network log: **no request** to `/products/search` for `%`, `'`, `&`, `a`, `a%` or `%a`; `50%` sends `QUERY /products/search` with `{"q":"50%"}`. So the page blocks the search before it reaches the API.
- The API itself handles these characters: `GET /products/search?q=%25`, `q=%27` and `q=%26` all return 200.

**Severity: Low** (if confirmed)

A shopper searching for a short term gets no feedback and may think search is broken. It doesn't show wrong results. It also means a one-character search (scenario R1-11) can't work in the UI.

**Question for the product owner:** is a minimum search length of 3 characters intended? If so, should the page tell the shopper?

# Defects: Toolshop 2.4, search, filter and sort

Each report follows the team template. Every defect was repeated more than once on the live site, and its expected result names its source (test plan, section 3). **Possible** means the behaviour looks wrong, but the product owner hasn't said what it should be.

| ID | Title | Severity | Status | Tests |
| --- | --- | --- | --- | --- |
| DEF-001 | Search misses products when the term is in the middle of a word | High | Confirmed | R1-02 (API), R1-07 (UI) |
| DEF-002 | Search shows rental equipment that the shop catalogue leaves out | Medium | Possible | None yet |
| DEF-003 | The default view hides every product over $100 | High | Confirmed | R2-02 (UI) |
| DEF-004 | An unknown sort value gives a 500 server error | Low | Confirmed | R14-01 (API) |
| DEF-005 | Products with a negative and a zero price are in the shop catalogue | Low | Possible | None yet |

**Environment for every report:**
- **UI:** Chromium (Playwright 1.65.1, Desktop Chrome).
- **API:** Playwright's `request` fixture and `curl`.
- **Date:** 10 Dec 2026.
- **Addresses:** https://practicesoftwaretesting.com and https://api.practicesoftwaretesting.com.
- **Version:** the site footer shows v2.5. I assume it behaves like release 2.4 (A15).

## Defect DEF-001: search misses products when the term is in the middle of a word

- **Where:** `GET` and `QUERY /products/search`, and the search box on the home page, which uses that endpoint.
- **Environment:** Chromium and API, 10 Dec 2026, https://practicesoftwaretesting.com
- **Steps to repeat:**
  1. Open the home page and search "hammer".
  2. Read every product name in the results.
  3. Compare with the API:
     - `curl -s "https://api.practicesoftwaretesting.com/products/search?q=ammer"`
     - `curl -s "https://api.practicesoftwaretesting.com/products?q=ammer"`
- **Expected:** every product whose name contains the term anywhere, ignoring capitals, so "hammer" finds Sledgehammer. (Source: product owner, Q1, "Yes, anywhere in the name.")
- **Actual:**
  - The UI shows every hammer except Sledgehammer.
  - `/products/search?q=ammer` returns no products (`"data":[]`).
  - `/products?q=ammer` returns every name containing "ammer", Sledgehammer included.
- **Evidence:**
  - Test `R1-07` (`tests/ui/search.spec.ts`), with its mark removed, fails on one line only: `- "Sledgehammer [...]"` is missing.
  - Test `R1-02: GET /products/search?q=ammer` (`tests/api/search.spec.ts`), with its mark removed, fails with `+ Received: Array []`.
  - The same results in 3 runs out of 3. Both tests are marked `test.fail()` with this defect id.
- **Severity:** High. Shoppers can't find products they search for, so they can't buy them. It breaks behaviour the product owner confirmed, and it is hold trigger H1.

## Defect DEF-002 (possible): search shows rental equipment that the shop catalogue leaves out

- **Where:** `/products/search`, and the search box on the home page.
- **Environment:** Chromium and API, 10 Dec 2026, https://practicesoftwaretesting.com
- **Steps to repeat:**
  1. Open the home page and search "crane".
  2. Run `curl -s "https://api.practicesoftwaretesting.com/products?q=crane"`.
  3. Run `curl -s "https://api.practicesoftwaretesting.com/products/search?q=crane"`.
- **Expected:** search shows only products from the shop catalogue, so "crane" shows the no-results message. (Source: none confirmed yet. The shop catalogue leaves rentals out, because the page asks for `is_rental=false`. Rentals are out of scope in my plan, and the product owner hasn't said whether search should include them.)
- **Actual:**
  - The UI shows a Crane product card.
  - `/products?q=crane` returns nothing.
  - `/products/search?q=crane` returns Crane with `"is_rental":true`.
  - Across all products, `/products?q=a` returns 33 and `/products/search?q=a` returns 35. The extra two are Crane and Excavator, both rentals.
- **Evidence:** the two API responses above, and the UI showing "Searched for: crane" with the Crane card.
- **Severity:** Medium, if confirmed. Shoppers find equipment they can't buy, and search results don't match the catalogue they browse, but nothing is hidden or broken. **Question for the product owner:** should shop search results include rental equipment?

## Defect DEF-003: the default view hides every product over $100

- **Where:** the home page product grid, with no filters touched. The page sends `QUERY /products` with `between=price,1,100`.
- **Environment:** Chromium, 10 Dec 2026, https://practicesoftwaretesting.com
- **Steps to repeat:**
  1. Open the home page without touching any filter.
  2. Sort by "Price (High - Low)".
  3. Read the first product, and compare it with the dearest product from `GET /products?is_rental=false`, reading every page.
- **Expected:** with no filters set, nothing is hidden, so the dearest product in the catalogue is shown first. (Source: my assumption A8. Q8 wasn't answered.)
- **Actual:**
  - The first product is Drawer Tool Cabinet at $89.55.
  - The dearest product, Workbench with Drawers at $178.20, never appears. Neither do the other products over $100 (5 of 53 on 10 Dec).
- **Evidence:** test `R2-02` (`tests/ui/default-view.spec.ts`), with its mark removed, fails with `Expected value: "Drawer Tool Cabinet [...] at $89.55"` against `Received array: ["Workbench with Drawers [...] at $178.2"]`. The page's request body contains `"between":"price,1,100"`. The test is marked `test.fail()` with this defect id.
- **Severity:** High. The highest-value products are invisible unless the shopper moves the price slider, and it is hold trigger H3. It rests on my assumption, so the product owner could still decide the $1–$100 default is intended.

## Defect DEF-004: an unknown sort value gives a 500 server error

- **Where:** `GET /products?sort=bogus`
- **Environment:** API, 10 Dec 2026, https://api.practicesoftwaretesting.com
- **Steps to repeat:**
  1. Run `curl -s -i "https://api.practicesoftwaretesting.com/products?sort=bogus"`.
- **Expected:** a clear 4xx error that explains the sort value is wrong. A 500 is a defect. (Source: my assumption A14. Q14 wasn't answered.)
- **Actual:** status **500** with the body `{"message":"Something went wrong"}`.
- **Evidence:** test `R14-01` (`tests/api/invalid-input.spec.ts`), with its mark removed, fails with `Expected: < 500, Received: 500` and shows that body. The test is marked `test.fail()` with this defect id.
- **Severity:** Low. Shoppers can't reach it through the page's own sort control. Only shared links and direct API users can. It is a known risk, not a hold trigger (test plan, section 7.3). It does mean the API doesn't check its input.

## Defect DEF-005 (possible): products with a negative and a zero price are in the shop catalogue

- **Where:** `GET /products?is_rental=false`, under Hand Tools, and `GET /categories/tree`.
- **Environment:** API, 10 Dec 2026, https://api.practicesoftwaretesting.com
- **Steps to repeat:**
  1. Read every page of `GET /products?is_rental=false`.
  2. Look for products priced 0 or below.
  3. Read `GET /categories/tree`.
- **Expected:** every product in the shop catalogue has a price above zero, and only real categories are listed. (Source: none confirmed yet. Test data is covered by risk R3, and the product owner hasn't said whether a zero or negative price is allowed.)
- **Actual:**
  - Two products named "Hunt x2ym16c" are listed, priced −50 and 0.
  - A parent category with the same name, with no sub-categories, appears in the category tree.
  - Later the same day, another product, "Hunt h5x1qiy", appeared during a test run.
- **Evidence:** the `GET /products` responses from 10 Dec. The R9-02 failure in one run, where "Hunt h5x1qiy" appeared between the catalogue snapshot and the price-filter call.
- **Severity:** Low, if it's test data that won't be in production. It would be Medium if real products can be created with a negative price, which would break price sorting, price filters and order totals. **Question for the product owner:** can a product be created with a zero or negative price, and will this data exist in production?

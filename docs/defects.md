# Defects: Toolshop 2.4, search, filter and sort

Every defect here was reproduced more than once on the live site. Each one names the source of its expected result (test plan, section 3). **Possible** means the behaviour looks wrong, but no answer from the product owner says what it should be.

| ID | Summary | Status | Found by | Expected result source |
| --- | --- | --- | --- | --- |
| DEF-001 | `/products/search` doesn't match text in the middle of a word, so "hammer" leaves out Sledgehammer | Confirmed | R1-02 (API), R1-07 (UI) | Product owner, Q1 |
| DEF-002 | Search shows rental equipment that the shop catalogue leaves out | Possible | Found while building the R1 API tests | None yet: rentals are out of scope |
| DEF-003 | The default view hides every product over $100 | Confirmed | R2-02 (UI) | My assumption A8 (Q8 not answered) |
| DEF-004 | An unknown sort value gives a 500 server error | Confirmed | R14-01 (API) | My assumption A14 (Q14 not answered) |
| DEF-005 | Test products with a negative and a zero price are in the shop catalogue | Possible | Found while building the R9 API tests | None yet: covered by risk R3, test data |

## DEF-001: `/products/search` doesn't match text in the middle of a word

- **Status:** Confirmed. Seen on 10 Dec 2026, 3 runs out of 3, in both the API and the UI.
- **Expected:** a search returns every product whose name contains the term anywhere, ignoring capitals. Source: product owner, Q1, "Yes, anywhere in the name."
- **Actual:**
  - `GET /products/search?q=ammer` returns no products. `GET /products?q=ammer` returns every name containing "ammer", Sledgehammer included.
  - The UI searches with `QUERY /products/search`, so searching "hammer" on the home page leaves out Sledgehammer.
- **Steps:**
  1. `curl -s "https://api.practicesoftwaretesting.com/products/search?q=ammer"` returns `"data":[]`.
  2. `curl -s "https://api.practicesoftwaretesting.com/products?q=ammer"` includes Sledgehammer.
  3. In the UI, search "hammer". Sledgehammer is not shown.
- **Impact:** a shopper can't find products whose name contains the search word inside a longer word. Hold trigger H1.
- **Tests:** `tests/api/search.spec.ts` (R1-02, `/products/search`) and `tests/ui/search.spec.ts` (R1-07), both marked `test.fail()`.

## DEF-002 (possible): the API and the UI disagree about rental equipment in search

- **Status:** Possible. Seen on 10 Dec 2026.
- **What I saw:** asked through the API (`GET /products?q=crane`), the shop has nothing matching "crane". Searched in the UI, the same term shows a Crane product card. The cause: the UI searches with `/products/search`, which includes rental equipment (`is_rental: true`), while the shop catalogue and `/products` leave it out.
- **Evidence:**
  - `GET /products?q=a` returns 33 products. `GET /products/search?q=a` returns 35. The extra two are Crane and Excavator, both `is_rental: true`.
  - `GET /products/search?q=crane` returns Crane with `"is_rental":true`. `GET /products?q=crane` returns nothing.
- **Why it's only possible:** my plan excludes rentals, and the product owner hasn't said whether search should include them.
- **Expected, if rentals shouldn't appear:** searching "crane" shows the no-results message.
- **Impact if it is a defect:** a shopper finds equipment they can't buy, and search results don't match the catalogue they browse.
- **Question for the product owner:** should shop search results include rental equipment?

## DEF-003: the default view hides every product over $100

- **Status:** Confirmed. Seen on 10 Dec 2026.
- **Expected:** with no filters set, a shopper can see every product, so sorting by price high to low shows the dearest product first. Source: my assumption A8 (Q8 not answered).
- **Actual:** the page asks the API for `between=price,1,100` by default. The dearest product (Workbench with Drawers, $178.20) and every other product over $100 (5 of 53 today) never appear unless the shopper moves the slider.
- **Steps:** open the home page without touching any filter, sort by "Price (High - Low)", and read the first product. It costs $100 or less.
- **Impact:** the highest-value products are invisible by default. Hold trigger H3, unless the product owner says the $1–$100 default is intended.
- **Test:** `tests/ui/default-view.spec.ts` (R2-02), marked `test.fail()`.

## DEF-004: an unknown sort value gives a 500 server error

- **Status:** Confirmed. Seen on 10 Dec 2026.
- **Expected:** a clear 4xx error that explains the problem. A 500 counts as a defect. Source: my assumption A14 (Q14 not answered).
- **Actual:** `GET /products?sort=bogus` returns **500** with `{"message":"Something went wrong"}`.
- **Steps:** `curl -s -i "https://api.practicesoftwaretesting.com/products?sort=bogus"`.
- **Impact:** shoppers can't reach this through the page, but links and API users can. A known risk, not a hold trigger (test plan, section 7.3).
- **Test:** `tests/api/invalid-input.spec.ts` (R14-01), marked `test.fail()`.

## DEF-005 (possible): products with a negative and a zero price are in the shop catalogue

- **Status:** Possible. Seen on 10 Dec 2026.
- **What I saw:** two products named "Hunt x2ym16c" are in the shop catalogue (`GET /products?is_rental=false`) under Hand Tools. One is priced **−50** and the other **0**. A parent category with the same name also appears in `GET /categories/tree`, with no sub-categories.
- **Why it's only possible:** like the "TDO" products (risk R3), these look like test data that another team created on the shared site, not part of release 2.4. They show that the API accepts a negative price, which is a defect if real products can be created that way.
- **Impact if it is a defect:** a negative price breaks price sorting and totals, and junk products and categories damage trust in the shop.
- **Question for the product owner:** can products be created with a zero or negative price, and will this data exist in production?

# Release recommendation: Toolshop 2.4, search, filter and sort

## Recommendation: hold release 2.4

This assumes the live site behaves like release 2.4.

- **Status:** Final, 11 Dec 2026
- **Run of record:** [CI run 48857738449 on `main`](https://github.com/Caleb125-source/qa-bootcamp-capstone-caleb/actions/runs/48857738449) ([test plan, section 7.1](test-plan.md#71-what-the-recommendation-rests-on))
- **Release criteria:** hold triggers H1 to H7 ([test plan, section 7.2](test-plan.md#72-hold))

---

## Why: two confirmed defects

Both break behaviour the product owner has signed off, and each one is a hold trigger.

### 1. Search misses products (H1, DEF-001, high)

- **What happens:** searching "hammer" in the shop doesn't show the Sledgehammer.
- **Expected:** search matches text anywhere in a product name. The product owner confirmed this ([Q1](test-plan.md#3-assumptions)).
- **Evidence:**
  - R1-07 ([tests/ui/search.spec.ts](../tests/ui/search.spec.ts)) shows it in the UI.
  - R1-02 ([tests/api/search.spec.ts](../tests/api/search.spec.ts)) traces it to the `/products/search` endpoint, which returns nothing for "ammer".
  - Both gave the same result in 3 runs out of 3, and both run in CI.
- **Defect report:** [DEF-001](defects.md#defect-def-001-search-misses-products-when-the-term-is-in-the-middle-of-a-word)

### 2. Search throws away the price range (H2, DEF-006, high)

- **What happens:** I set the price limit to $20 and searched "hammer". The slider jumped back to $100, and a $20.14 hammer was shown.
- **Expected:** all filters apply together. The product owner confirmed this ([Q4](test-plan.md#3-assumptions)).
- **Evidence:** R4-01 run by hand twice ([test plan, "What was built"](test-plan.md#what-was-built-friday)). The second run has [screenshots](evidence/DEF-006-step3-after-search-range-back-to-100-2026-12-11.png) showing the slider back at $100 after the search.
- **How strong:** weaker than for DEF-001. No automated test covers it, and the screenshots don't show the $20.14 hammer itself, only the reset range.
- **Defect report:** [DEF-006](defects.md#defect-def-006-searching-resets-the-price-range-the-shopper-set)

---

## Why: too little evidence (H6)

Incomplete evidence is a hold reason of its own.

| Scenarios | Count |
| --- | --- |
| Automated | 8 |
| Run by hand | 2 |
| Skipped | 64 |
| **Planned** | **74** |

*Source: [test plan, "What was built"](test-plan.md#what-was-built-friday).*

- Scenarios were skipped for **every** risk scored 6 or more (risks 1, 2, 3, 4, 6 and 7).
- For three of them, **nothing ran at all**:
  - test data in the catalogue (risk 3)
  - results after quick slider moves (risk 6)
  - speed (risk 7)

---

## Possible holds: waiting on the product owner

These become holds if the product owner confirms the expected behaviour.

### Products over $100 are hidden by default (DEF-003, high)

- **What happens:** the dearest product, at $178.20, is missing from the default view. The page asks only for prices from $1 to $100. On 10 Dec this hid 5 of 53 products.
- **Evidence:** R2-02 ([tests/ui/default-view.spec.ts](../tests/ui/default-view.spec.ts)), automated, runs in CI.
- **Becomes a hold (H3) if:** the product owner confirms nothing should be hidden by default ([Q8](test-plan.md#3-assumptions), not yet answered).
- **Defect report:** [DEF-003](defects.md#defect-def-003-the-default-view-hides-every-product-over-100)

### Rental equipment appears in search results (DEF-002, possible)

- **What happens:** searching "crane" shows a Crane, which the shop catalogue leaves out as a rental.
- **Evidence:** found by exploring, with a [screenshot](evidence/DEF-002-crane-shown-in-search-is-rental-2026-12-11.png) showing the Crane in search and `"is_rental": true` in the response. No test covers it.
- **Becomes a hold (H1, a search "shows one it shouldn't") if:** the product owner confirms search should leave rentals out.
- **Defect report:** [DEF-002](defects.md#defect-def-002-possible-search-shows-rental-equipment-that-the-shop-catalogue-leaves-out)

---

## Known risks: to ship once the holds are cleared

These fit "ship with known risks" ([test plan, section 7.3](test-plan.md#73-ship-with-known-risks)).

| Defect | What happens | Evidence | Waiting on |
| --- | --- | --- | --- |
| [DEF-004](defects.md#defect-def-004-an-unknown-sort-value-gives-a-500-server-error) (low) | An invalid sort value sent to the API causes a server error. Shoppers can't reach it through the page. | R14-01 ([tests/api/invalid-input.spec.ts](../tests/api/invalid-input.spec.ts)), automated | — |
| [DEF-007](defects.md#defect-def-007-possible-searches-shorter-than-3-characters-do-nothing-with-no-message) (possible) | Searches shorter than 3 characters do nothing, with no message. | R13-01, by hand | Product owner: is a minimum length intended? |
| [DEF-005](defects.md#defect-def-005-possible-products-with-a-negative-and-a-zero-price-are-in-the-shop-catalogue) (possible) | Products with zero and negative prices are in the catalogue. Most likely test data. | API responses, 10 Dec | Product owner: will this data exist in production? |

---

## The biggest risk that remains

**The areas I didn't test.**

- **Quick slider moves (R6):** no evidence that results stay correct.
- **Sorting across pages (H4):** no evidence. No R11 scenario was run.

Both could show shoppers the wrong products. Neither is covered by the automated suite, so a problem there would go unnoticed.

**The version assumption.** The live site's footer showed v2.5 on Wednesday. The recommendation assumes it behaves like release 2.4 ([A15](test-plan.md#3-assumptions), [test plan, section 6.2](test-plan.md#62-where-i-will-test)). That hasn't been confirmed.

---

## What would change my mind

I would move to **ship with known risks** if all of these happen:

1. **DEF-001 and DEF-006 are fixed and shown passing**, or the product owner accepts them as known risks. Only the product owner can make that call.
   - DEF-001: R1-02 and R1-07 pass in CI with their `test.fail()` marks removed.
   - DEF-006: R4-01 passes when re-run by hand, with a screenshot.

2. **The product owner answers Q8 and the question on rentals in search.**
   - If nothing should be hidden by default, DEF-003 must be fixed too.
   - If search should leave rentals out, DEF-002 must be fixed too.

3. **The skipped scenarios for risks scored 6 or more are run**, at least by hand, so H6 no longer applies. This includes the slider checks (R6).

4. **The sort checks across pages (R11) are run**, so there is evidence on H4.

5. **The team confirms the live site matches release 2.4** (Q15).

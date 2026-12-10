import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { describe, getCatalogue, productsWhoseNameContains } from '../helpers/catalogue';

// Expected result source: product owner, Q1 ("Does search match part of a name?
// Yes, anywhere in the name.") and "Is search case-sensitive? No."

test(
  'R1-07: searching "hammer" in the UI shows every product whose name contains "hammer"',
  {
    annotation: [
      {
        type: 'issue',
        description:
          'DEF-001: /products/search does not match text in the middle of a word, so Sledgehammer is missing',
      },
      { type: 'source', description: 'Product owner, Q1: "Yes, anywhere in the name."' },
    ],
  },
  async ({ page, request }) => {
    // Known defect DEF-001. The UI searches with QUERY /products/search, which
    // doesn't match text in the middle of a word: "hammer" leaves out Sledgehammer,
    // while GET /products?q=hammer includes it. Seen on 10 Dec 2026.
    // Remove test.fail() when DEF-001 is fixed: this test will then report
    // "expected to fail, but passed".
    test.fail();

    const home = new HomePage(page);
    await home.goto();

    // Snapshot just before the search, so the expected set matches today's catalogue.
    const catalogue = await getCatalogue(request);
    const byId = new Map(catalogue.map((product) => [product.id, product]));
    const expected = productsWhoseNameContains(catalogue, 'hammer').map(describe).sort();

    await home.search('hammer');
    await expect(home.searchedForHeading('hammer')).toBeVisible();

    const shown = (await home.productIdsOnAllPages())
      .map((id) => (byId.has(id) ? describe(byId.get(id)!) : `not in catalogue [${id}]`))
      .sort();

    // A sorted list, not a set: a product shown twice is a failure too.
    expect(shown, 'products shown in the UI vs every catalogue name containing "hammer"').toEqual(
      expected,
    );
  },
);

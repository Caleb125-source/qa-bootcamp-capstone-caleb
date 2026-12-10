import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { describe, getCatalogue } from '../helpers/catalogue';

// Expected result source: my assumption A8 (Q8 not answered): "The default view
// hides no products; the slider covers up to the highest price."

test(
  'R2-02: the default view, sorted price high to low, shows the most expensive product first',
  {
    annotation: [
      {
        type: 'issue',
        description: 'DEF-003: the default view asks for prices $1–$100 only, so every product over $100 is hidden',
      },
      { type: 'source', description: 'Assumption A8 (Q8 not answered): the default view hides no products' },
    ],
  },
  async ({ page, request }) => {
    // Known defect DEF-003. With no filters touched, the page asks the API for
    // between=price,1,100, so the dearest products (over $100) never appear.
    // Seen on 10 Dec 2026. Remove test.fail() when DEF-003 is fixed, or if the
    // product owner says the $1–$100 default is intended.
    test.fail();

    const home = new HomePage(page);
    await home.goto();

    // Snapshot just before the sort. Several products may share the top price,
    // so any of them is an acceptable first product.
    const catalogue = await getCatalogue(request);
    const byId = new Map(catalogue.map((product) => [product.id, product]));
    const topPrice = Math.max(...catalogue.map((product) => product.price));
    const dearest = catalogue.filter((product) => product.price === topPrice).map(describe);

    await home.sortBy('Price (High - Low)');

    const [firstId] = await home.productIdsOnThisPage();
    const first = byId.get(firstId);
    const shownFirst = first ? `${describe(first)} at $${first.price}` : `not in shop catalogue [${firstId}]`;

    expect(
      dearest.map((name) => `${name} at $${topPrice}`),
      `the dearest product(s) in the catalogue (received) should include the first product shown after sorting price high to low (expected)`,
    ).toContain(shownFirst);
  },
);

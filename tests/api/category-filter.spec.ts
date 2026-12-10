import { test, expect } from '@playwright/test';
import { API_URL, describe, getCatalogue } from '../helpers/catalogue';
import { getEveryPage } from '../helpers/api';

// Expected result source: the brief, "narrow the results by category".
//
// This test only reads. It creates no data, so there is nothing to clean up.

interface Category {
  id: string;
  name: string;
  sub_categories?: Category[];
}

test('R12-01: each sub-category returns exactly its own products', async ({ request }) => {
  const catalogue = await getCatalogue(request);

  // The live tree, never a fixed list: other teams add categories to the shared site.
  const response = await request.get(`${API_URL}/categories/tree`);
  expect(response.status(), 'GET /categories/tree').toBe(200);
  const tree = (await response.json()) as Category[];
  const subCategories = tree.flatMap((parent) => parent.sub_categories ?? []);
  expect(subCategories.length, 'sub-categories in the tree').toBeGreaterThan(0);

  for (const sub of subCategories) {
    const expected = catalogue
      .filter((product) => product.category?.id === sub.id)
      .map(describe)
      .sort();

    const { products, total } = await getEveryPage(request, '/products', {
      by_category: sub.id,
      is_rental: 'false',
    });

    // Soft checks: every sub-category is checked, and all mismatches are reported together.
    expect.soft(products.map(describe).sort(), `by_category=${sub.id} (${sub.name})`).toEqual(expected);
    expect.soft(products.length, `${sub.name}: products collected vs "total"`).toBe(total);
  }
});

import { test, expect, type APIRequestContext } from '@playwright/test';
import { API_URL, describe, getCatalogue, productsWhoseNameContains, type Product } from '../helpers/catalogue';

// Expected result source: product owner, Q1 ("Does search match part of a name?
// Yes, anywhere in the name.") and "Is search case-sensitive? No."
//
// These tests only read. They create no data, so there is nothing to clean up.

interface SearchCase {
  id: string;
  path: '/products' | '/products/search';
  term: string;
  defect?: string;
}

// One verdict per test: each row becomes its own test, so a known defect in one
// row can't hide a regression in another.
const cases: SearchCase[] = [
  { id: 'R1-01', path: '/products', term: 'pli' },
  { id: 'R1-02', path: '/products', term: 'ammer' },
  {
    id: 'R1-02',
    path: '/products/search',
    term: 'ammer',
    // DEF-001: /products/search doesn't match text in the middle of a word.
    // "ammer" returns no products, while /products returns every name containing
    // it, Sledgehammer included. Seen on 10 Dec 2026. Remove this line when fixed.
    defect: 'DEF-001: /products/search does not match text in the middle of a word',
  },
];

interface SearchPage {
  data: Product[];
  last_page: number;
  total: number;
}

/** GET every page of a search, checking each response is a 200. */
async function searchEveryPage(request: APIRequestContext, path: string, term: string) {
  const products: Product[] = [];
  let page = 1;
  let lastPage = 1;
  let total = 0;
  do {
    const response = await request.get(`${API_URL}${path}`, { params: { q: term, page } });
    expect(response.status(), `GET ${path}?q=${term}&page=${page}`).toBe(200);
    const body = (await response.json()) as SearchPage;
    products.push(...body.data);
    lastPage = body.last_page;
    total = body.total;
    page++;
  } while (page <= lastPage);
  return { products, total };
}

test.describe('Search matches text anywhere in the name (API)', () => {
  for (const c of cases) {
    test(
      `${c.id}: GET ${c.path}?q=${c.term} returns every product whose name contains "${c.term}"`,
      {
        annotation: [
          ...(c.defect ? [{ type: 'issue', description: c.defect }] : []),
          { type: 'source', description: 'Product owner, Q1: "Yes, anywhere in the name."' },
        ],
      },
      async ({ request }) => {
        test.fail(!!c.defect, c.defect);

        // Expected: worked out from the shop catalogue, never from the endpoint under test.
        const catalogue = await getCatalogue(request);
        const byId = new Map(catalogue.map((product) => [product.id, product]));
        const expected = productsWhoseNameContains(catalogue, c.term).map(describe).sort();

        const { products, total } = await searchEveryPage(request, c.path, c.term);
        const returned = products
          .map((product) => (byId.has(product.id) ? describe(product) : `not in shop catalogue: ${describe(product)}`))
          .sort();

        // A sorted list, not a set: a product returned twice is a failure too.
        expect(returned, `${c.path}?q=${c.term} vs every catalogue name containing "${c.term}"`).toEqual(
          expected,
        );
        expect(products.length, 'products collected across all pages vs the "total" the API reports').toBe(
          total,
        );
      },
    );
  }
});

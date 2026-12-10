import { test, expect } from '@playwright/test';
import { describe, getCatalogue, type Product } from '../helpers/catalogue';
import { fromCents, getEveryPage, toCents } from '../helpers/api';

// Expected result source: product owner, Q7 ("Are the price range ends
// included? Yes, both ends.").
//
// These tests only read. They create no data, so there is nothing to clean up.

/**
 * Picks a real price X from the catalogue: the median of the positive prices,
 * so there are products on both sides of it. Prices of zero or below are left
 * out, because they're test data (DEF-005), not prices a shopper would filter by.
 */
function pickBoundary(catalogue: Product[]) {
  const cents = catalogue.map((product) => toCents(product.price)).filter((c) => c > 0).sort((a, b) => a - b);
  return {
    x: cents[Math.floor(cents.length / 2)],
    cheapest: cents[0],
    dearest: cents[cents.length - 1],
  };
}

/** Catalogue products priced from low to high cents, both ends included. */
function pricedBetween(catalogue: Product[], low: number, high: number): string[] {
  return catalogue
    .filter((product) => toCents(product.price) >= low && toCents(product.price) <= high)
    .map(describe)
    .sort();
}

async function filterByPrice(request: Parameters<typeof getEveryPage>[0], low: number, high: number) {
  const { products, total } = await getEveryPage(request, '/products', {
    between: `price,${fromCents(low)},${fromCents(high)}`,
    is_rental: 'false',
  });
  expect(products.length, 'products collected across all pages vs the "total" the API reports').toBe(total);
  return products.map(describe).sort();
}

test('R9-01: an exact price as both limits returns every product at that price, and nothing else', async ({
  request,
}) => {
  const catalogue = await getCatalogue(request);
  const { x } = pickBoundary(catalogue);

  const returned = await filterByPrice(request, x, x);

  expect(returned, `between=price,${fromCents(x)},${fromCents(x)}`).toEqual(pricedBetween(catalogue, x, x));
});

test('R9-02: one cent either side of a price leaves out the product at that price', async ({ request }) => {
  const catalogue = await getCatalogue(request);
  const { x, cheapest, dearest } = pickBoundary(catalogue);

  const above = await filterByPrice(request, x + 1, dearest);
  const below = await filterByPrice(request, cheapest, x - 1);

  expect(above, `between=price,${fromCents(x + 1)},${fromCents(dearest)}`).toEqual(
    pricedBetween(catalogue, x + 1, dearest),
  );
  expect(below, `between=price,${fromCents(cheapest)},${fromCents(x - 1)}`).toEqual(
    pricedBetween(catalogue, cheapest, x - 1),
  );
});

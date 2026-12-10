import type { APIRequestContext } from '@playwright/test';

/**
 * The catalogue snapshot (test plan, section 6.1): every product the shop sells,
 * read straight from the API. Expected results are worked out from this, never
 * from the endpoint under test, and never from fixed counts or ids.
 */

export const API_URL = process.env.TOOLSHOP_API_URL ?? 'https://api.practicesoftwaretesting.com';

export interface Product {
  id: string;
  name: string;
  price: number;
  category?: { id: string; name: string };
}

interface ProductPage {
  data: Product[];
  last_page: number;
}

/** Fetches every page of GET /products, with is_rental=false as the UI sends it. */
export async function getCatalogue(request: APIRequestContext): Promise<Product[]> {
  const products: Product[] = [];
  let page = 1;
  let lastPage = 1;
  do {
    const response = await request.get(`${API_URL}/products`, {
      params: { page, is_rental: 'false' },
    });
    if (!response.ok()) {
      throw new Error(`GET /products?page=${page} returned ${response.status()}`);
    }
    const body = (await response.json()) as ProductPage;
    products.push(...body.data);
    lastPage = body.last_page;
    page++;
  } while (page <= lastPage);
  return products;
}

/** Products whose name contains the term anywhere, ignoring capitals (product owner, Q1). */
export function productsWhoseNameContains(products: Product[], term: string): Product[] {
  const needle = term.trim().toLowerCase();
  return products.filter((product) => product.name.toLowerCase().includes(needle));
}

/** "Sledgehammer [01M9…]": readable in a failure diff, and still unique. */
export function describe(product: Product): string {
  return `${product.name} [${product.id}]`;
}

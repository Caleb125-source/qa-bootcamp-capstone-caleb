import { expect, type APIRequestContext } from '@playwright/test';
import { API_URL, type Product } from './catalogue';

interface ProductPage {
  data: Product[];
  last_page: number;
  total: number;
}

/**
 * GETs every page of a product list and checks each response is a 200.
 * Returns the products and the "total" the API reported, so a test can check
 * that paging lost or repeated nothing.
 */
export async function getEveryPage(
  request: APIRequestContext,
  path: string,
  params: Record<string, string>,
): Promise<{ products: Product[]; total: number }> {
  const products: Product[] = [];
  let page = 1;
  let lastPage = 1;
  let total = 0;
  do {
    const response = await request.get(`${API_URL}${path}`, { params: { ...params, page } });
    const query = new URLSearchParams({ ...params, page: String(page) }).toString();
    expect(response.status(), `GET ${path}?${query}`).toBe(200);
    const body = (await response.json()) as ProductPage;
    products.push(...body.data);
    lastPage = body.last_page;
    total = body.total;
    page++;
  } while (page <= lastPage);
  return { products, total };
}

/** Prices as whole cents, so $14.15 + 1 cent is exactly 1416, with no rounding drift. */
export const toCents = (price: number): number => Math.round(price * 100);
export const fromCents = (cents: number): string => (cents / 100).toFixed(2);

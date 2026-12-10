import { test, expect } from '@playwright/test';
import { API_URL } from '../helpers/catalogue';

// Expected result source: my assumption A14 (Q14 not answered): "Invalid input
// gets a clear 4xx error; any 500 is a defect."
//
// This test only reads. It creates no data, so there is nothing to clean up.

test(
  'R14-01: an unknown sort value gets a clear 4xx error, not a server error',
  {
    annotation: [
      { type: 'issue', description: 'DEF-004: GET /products?sort=bogus returns 500 "Something went wrong"' },
      { type: 'source', description: 'Assumption A14 (Q14 not answered): invalid input gets a clear 4xx' },
    ],
  },
  async ({ request }) => {
    // Known defect DEF-004. An unknown sort value returns 500 with
    // {"message":"Something went wrong"}. Seen on 10 Dec 2026.
    // Remove test.fail() when DEF-004 is fixed.
    test.fail();

    const response = await request.get(`${API_URL}/products`, { params: { sort: 'bogus' } });
    const body = await response.text();

    expect(response.status(), `GET /products?sort=bogus (body: ${body})`).toBeGreaterThanOrEqual(400);
    expect(response.status(), `GET /products?sort=bogus (body: ${body})`).toBeLessThan(500);
    expect(body, 'a 4xx should explain what was wrong').toMatch(/sort/i);
  },
);

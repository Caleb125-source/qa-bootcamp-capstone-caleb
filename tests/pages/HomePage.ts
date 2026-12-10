import { expect, type Locator, type Page, type Response } from '@playwright/test';

/**
 * Page object for the Toolshop home page: search, results grid and paging.
 *
 * It holds the locators and actions only. Tests make the verdicts. The only
 * expect() calls here are waits: they hold the test until the page has drawn
 * what the API sent, so nothing depends on a fixed delay.
 */
export class HomePage {
  readonly searchBox: Locator;
  readonly searchButton: Locator;
  readonly productCards: Locator;
  readonly pageButtons: Locator;
  readonly sortControl: Locator;

  constructor(private readonly page: Page) {
    this.sortControl = page.getByRole('combobox', { name: 'sort' });
    this.searchBox = page.getByRole('textbox', { name: 'Search' });
    this.searchButton = page.getByRole('button', { name: 'Search', exact: true });
    // Each product card is a link that contains the product name as a level-5 heading.
    this.productCards = page.getByRole('link').filter({
      has: page.getByRole('heading', { level: 5 }),
    });
    this.pageButtons = page.getByRole('button', { name: /^Page-\d+$/ });
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
    await expect(this.productCards.first()).toBeVisible();
  }

  searchedForHeading(term: string): Locator {
    return this.page.getByRole('heading', { name: `Searched for: ${term}` });
  }

  /**
   * Types the term and presses Search, then waits until the grid shows the
   * products in the search response. The "Searched for" heading appears before
   * the grid updates, so waiting for the heading alone would read old results.
   */
  async search(term: string): Promise<void> {
    const response = this.nextProductsResponse();
    await this.searchBox.fill(term);
    await this.searchButton.click();
    await this.waitForGridToShow(await response);
  }

  /**
   * Chooses a sort option by its visible label, e.g. "Price (High - Low)", then
   * waits until the grid shows the products in the sorted response.
   */
  async sortBy(label: string): Promise<void> {
    const response = this.nextProductsResponse();
    await this.sortControl.selectOption({ label });
    await this.waitForGridToShow(await response);
  }

  /** Product ids on every results page, in the order shown. */
  async productIdsOnAllPages(): Promise<string[]> {
    const ids = await this.productIdsOnThisPage();
    const pageCount = await this.pageButtons.count();
    for (let n = 2; n <= pageCount; n++) {
      const response = this.nextProductsResponse();
      await this.page.getByRole('button', { name: `Page-${n}`, exact: true }).click();
      await this.waitForGridToShow(await response);
      ids.push(...(await this.productIdsOnThisPage()));
    }
    return ids;
  }

  /** Ids from the card links (/product/{id}). Names aren't unique, ids are. */
  async productIdsOnThisPage(): Promise<string[]> {
    const hrefs = await this.productCards.evaluateAll((links) =>
      links.map((link) => link.getAttribute('href') ?? ''),
    );
    return hrefs.map((href) => href.split('/').pop() ?? '');
  }

  /** The next response from GET or QUERY /products or /products/search. */
  private nextProductsResponse(): Promise<Response> {
    return this.page.waitForResponse((response) =>
      /^\/products(\/search)?$/.test(new URL(response.url()).pathname),
    );
  }

  /** Waits until the cards on screen are exactly the products in the response. */
  private async waitForGridToShow(response: Response): Promise<void> {
    const body = (await response.json()) as { data: { id: string }[] };
    const sent = body.data.map((product) => product.id).sort();
    await expect
      .poll(async () => (await this.productIdsOnThisPage()).sort(), {
        message: 'the grid never showed the products the API sent',
      })
      .toEqual(sent);
  }
}

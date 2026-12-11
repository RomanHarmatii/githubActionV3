import { expect } from "@playwright/test";

export class Root {
  constructor(page, url) {
    this.page = page;
    this.url = url;
  }

  getElement(selector) {
    return this.page.locator(selector);
  }

  visit() {
    return this.page.goto(this.url);
  }

  toHaveText(element, expectedText) {
    return expect(element).toHaveText(expectedText);
  }
}

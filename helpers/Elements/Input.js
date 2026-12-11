import { BaseElement } from "./BaseElement";
import { expect } from "@playwright/test";

export class Input extends BaseElement {
  constructor(page, selector) {
    super(page, selector);
  }
  type(text) {
    return this.element.fill(text);
  }

  toHaveValue(expectedValue) {
    return expect(this.element).toHaveValue(expectedValue);
  }
}

import { BaseElement } from "./BaseElement";

export class Button extends BaseElement {
  constructor(page, selector) {
    super(page, selector);
  }
  click() {
    return this.element.click();
  }
}

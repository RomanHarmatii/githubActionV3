import { Root } from "../POM/root";

export class BaseElement extends Root {
  constructor(page, selector) {
    super(page);
    this.selector = selector;
  }
  get element() {
    return this.getElement(this.selector);
  }
}

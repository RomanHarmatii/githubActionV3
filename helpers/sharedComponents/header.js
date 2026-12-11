import { Root } from "../POM/root.js";

export class Header extends Root {
  constructor(page) {
    super(page);
  }

  get utilitiesButton() {
    return this.getElement('[href="/utilities"]');
  }

  get cypressApiButton() {
    return this.getElement('[href="/cypress-api"]');
  }
}

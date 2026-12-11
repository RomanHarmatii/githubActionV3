import { BaseElement } from "../Elements/BaseElement.js";
import { Root } from "./root.js";
import { Header } from "../sharedComponents/header.js";
import { Button } from "../Elements/Button.js";
import { Input } from "../Elements/Input.js";

let url = "/commands/querying";

export class QueryingPage extends Root {
  constructor(page) {
    super(page, url);
    this.header = new Header(page);
  }

  get emailField() {
    return new Input(this.page, "#inputEmail");
  }
  get passwordField() {
    return new Input(this.page, "#inputPassword");
  }
  get submitButton() {
    return new Button(this.page, '[data-cy="submit"]');
  }
}

import { Root } from "../POM/root.js";
import { Header } from "../sharedComponents/header.js";

let url = "/commands/actions";

export default class ActionsPage extends Root {
  constructor(page) {
    super(page, url);
    this.header = new Header(page);
  }

  get submitButton() {
    return this.getElement('[type="submit"]');
  }
  get password() {
    return this.getElement('[type="password"]');
  }
  get couponCodeConfirmationText() {
    return this.getElement('[class="action-form"]~p');
  }
}

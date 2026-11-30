import { $ } from '@wdio/globals'
import Page from './page.js'

class CheckoutPage extends Page {
  get firstNameInput() { return $('#first-name') }
  get lastNameInput() { return $('#last-name') }
  get postalCodeInput() { return $('#postal-code') }
  get continueButton() { return $('[data-test="continue-to-summary"]') }
  get orderSummaryTitle() { return $('[data-test="checkout-title"]') }
  get orderItems() { return $('main ul') }
  get shippingInfo() { return $('[data-test="shipping-info"]') }
  get subtotalLabel() { return $('[data-test="checkout-subtotal"]') }
  get taxLabel() { return $('[data-test="checkout-tax"]') }
  get totalLabel() { return $('[data-test="checkout-total"]') }
  get finishButton() { return $('[data-test="finish-button"]') }
  get confirmationHeading() { return $('[data-test="checkout-success-title"]') }
  get confirmationMessage() { return $('[data-test="checkout-success-message"]') }

  async fillShippingInfo({ firstName, lastName, postalCode }) {
    await this.firstNameInput.setValue(firstName)
    await this.lastNameInput.setValue(lastName)
    await this.postalCodeInput.setValue(postalCode)
    await this.continueButton.click()
  }

  async finishOrder() {
    await this.finishButton.click()
  }

  async getDisplayedAmounts() {
    return {
      subtotal: await this.parsePrice(await this.subtotalLabel.getText()),
      tax: await this.parsePrice(await this.taxLabel.getText()),
      total: await this.parsePrice(await this.totalLabel.getText())
    }
  }
}

export default new CheckoutPage()
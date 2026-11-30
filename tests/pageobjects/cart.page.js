import { $, $$ } from '@wdio/globals'
import Page from './page.js'

class CartPage extends Page {
  get cartBadge() { return $('[data-test="cart-badge"]') }
  get cartTitle() { return $('[data-test="cart-title"]') }
  get emptyCartTitle() { return $('[data-test="cart-empty-title"]') }
  get emptyCartMessage() { return $('[data-test="cart-empty-message"]') }
  get cartItemsContainer() { return $('[data-test="cart-items"]') }
  get cartItems() { return $$('[data-test="cart-item"]') }
  get cartItemTotals() { return $$('[data-test^="cart-item-total-"]') }
  get subtotalLabel() { return $('[data-test="cart-subtotal"]') }
  get taxLabel() { return $('[data-test="cart-tax"]') }
  get totalLabel() { return $('[data-test="cart-total"]') }
  get checkoutButton() { return $('[data-test="checkout-button"]') }
  get continueShoppingLink() {
    return $('[data-test="continue-shopping"], [data-test="continue-shopping-link"]')
  }

  async isCartEmpty() {
    if (await this.emptyCartTitle.isExisting() && await this.emptyCartTitle.isDisplayed()) {
      const text = (await this.emptyCartTitle.getText()).trim().toLowerCase()
      return text.includes('your cart is empty')
    }
    return (await this.cartItems).length === 0
  }

  async getBadgeCount() {
    if (!(await this.cartBadge.isExisting()) || !(await this.cartBadge.isDisplayed())) {
      return 0
    }
    const raw = (await this.cartBadge.getText()).trim()
    const parsed = Number.parseInt(raw, 10)
    return Number.isNaN(parsed) ? 0 : parsed
  }

  async getItemCount() {
    if (await this.isCartEmpty()) {
      return 0
    }
    return (await this.cartItems).length
  }

  async getItemDetails(index) {
    const items = await this.cartItems
    const item = items[index]
    const name = (await item.$('[data-test="cart-item-name"]').getText()).trim()
    const unitPrice = await this.parsePrice(await item.$('[data-test="cart-item-price"]').getText())
    const quantity = Number.parseInt((await item.$('[data-test^="quantity-item-"]').getText()).trim(), 10)
    const lineTotal = await this.parsePrice(await item.$('[data-test^="cart-item-total-"]').getText())
    return { name, unitPrice, quantity, lineTotal }
  }

  async getLineTotals() {
    const els = await this.cartItemTotals
    const totals = []
    for (const el of els) {
      totals.push(await this.parsePrice(await el.getText()))
    }
    return totals
  }

  async getLineTotalByItemId(itemId) {
    const el = $(`[data-test="cart-item-total-${itemId}"]`)
    await el.waitForDisplayed({ timeout: 5000 })
    return this.parsePrice(await el.getText())
  }

  async getCalculatedItemsSum() {
    const itemCount = await this.getItemCount()
    let subtotal = 0

    for (let index = 0; index < itemCount; index += 1) {
      const { unitPrice, quantity } = await this.getItemDetails(index)
      subtotal += unitPrice * quantity
    }

    return Number(subtotal.toFixed(2))
  }

  async incrementItemQuantity(index) {
    const items = await this.cartItems
    const plusBtn = await items[index].$('button[data-test^="increase-qty-item-"]')
    await plusBtn.click()
  }

  async decrementItemQuantity(index) {
    const items = await this.cartItems
    const minusBtn = await items[index].$('button[data-test^="decrease-qty-item-"]')
    await minusBtn.click()
  }

  async removeItem(index) {
    const items = await this.cartItems
    const removeBtn = await items[index].$('button[data-test^="remove-item-"]')
    await removeBtn.click()
  }

  async getDisplayedAmounts() {
    return {
      subtotal: await this.parsePrice(await this.subtotalLabel.getText()),
      tax: await this.parsePrice(await this.taxLabel.getText()),
      total: await this.parsePrice(await this.totalLabel.getText())
    }
  }

  async calculateExpectedSummary(taxRate = 0.08) {
    const subtotal = await this.getCalculatedItemsSum()
    const tax = Number((subtotal * taxRate).toFixed(2))
    const total = Number((subtotal + tax).toFixed(2))
    return { subtotal, tax, total }
  }

  async continueShopping() {
    await this.continueShoppingLink.waitForDisplayed({ timeout: 5000 })
    await this.continueShoppingLink.click()
  }

  async proceedToCheckout() {
    await this.checkoutButton.waitForDisplayed({ timeout: 5000 })
    await this.checkoutButton.click()
  }
}

export default new CartPage()
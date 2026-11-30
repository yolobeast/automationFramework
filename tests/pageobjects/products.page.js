import { $, $$, browser } from '@wdio/globals'
import Page from './page.js'

class ProductsPage extends Page {
  get inventoryContainer() { return $('[data-test="inventory-container"]') }
  get inventoryItems() { return $$('[data-test="inventory-item"]') }
  get itemNames() { return $$('[data-test="inventory-item-name"]') }
  get itemPrices() { return $$('[data-test="inventory-item-price"]') }
  get addToCartButtons() { return $$('button[data-test^="add-to-cart-"]') }
  get searchInput() { return $('[data-test="search-products"]') }
  get categorySelect() { return $('[data-test="filter-category"]') }
  get sortSelect() { return $('[data-test="sort-select"]') }
  get cartLink() { return $('[data-test="nav-cart"]') }
  get cartBadge() { return $('[data-test="cart-badge"]') }

  async waitForProductsToLoad() {
    await this.inventoryContainer.waitForDisplayed({ timeout: 10000 })
    await browser.waitUntil(
      async () => (await this.inventoryItems).length > 0,
      { timeout: 10000, timeoutMsg: 'Expected product cards to render in inventory-container' }
    )
  }

  async getProductCount() {
    return (await this.inventoryItems).length
  }

  async getAllProductNames() {
    const els = await this.itemNames
    const names = []
    for (const el of els) {
      names.push((await el.getText()).trim())
    }
    return names
  }

  async getAllProductPrices() {
    const els = await this.itemPrices
    const prices = []
    for (const el of els) {
      prices.push(await this.parsePrice(await el.getText()))
    }
    return prices
  }

  async selectCategory(category) {
    await this.categorySelect.waitForDisplayed({ timeout: 5000 })
    const optionByValue = await this.categorySelect.$(`option[value="${category}"]`)
    if (await optionByValue.isExisting()) {
      await this.categorySelect.selectByAttribute('value', category)
    } else {
      await this.categorySelect.selectByVisibleText(category)
    }
  }

  async selectSort(sortOption) {
    await this.sortSelect.waitForDisplayed({ timeout: 5000 })
    const optionByValue = await this.sortSelect.$(`option[value="${sortOption}"]`)
    if (await optionByValue.isExisting()) {
      await this.sortSelect.selectByAttribute('value', sortOption)
    } else {
      await this.sortSelect.selectByVisibleText(sortOption)
    }
  }

  async searchProducts(query) {
    await this.searchInput.waitForDisplayed({ timeout: 5000 })
    await this.searchInput.setValue(query)
  }

  async setItemQuantityAtIndex(index, targetQty) {
    const items = await this.inventoryItems
    const card = items[index]
    const valueEl = await card.$('[data-test^="qty-value-"]')
    const incBtn = await card.$('button[data-test^="qty-increase-"]')
    const decBtn = await card.$('button[data-test^="qty-decrease-"]')

    let current = Number.parseInt((await valueEl.getText()).trim(), 10)
    while (current < targetQty) {
      await incBtn.click()
      current += 1
    }
    while (current > targetQty && current > 1) {
      await decBtn.click()
      current -= 1
    }
  }

  async addItemAtIndex(index) {
    const items = await this.inventoryItems
    const card = items[index]
    const addBtn = await card.$('button[data-test^="add-to-cart-"]')
    await addBtn.waitForClickable({ timeout: 5000 })
    await addBtn.click()
  }

  async addItemBySlug(slug) {
    const addBtn = $(`[data-test="add-to-cart-${slug}"]`)
    await addBtn.waitForClickable({ timeout: 5000 })
    await addBtn.click()
  }

  async getCartBadgeCount() {
    if (!(await this.cartBadge.isExisting()) || !(await this.cartBadge.isDisplayed())) {
      return 0
    }
    const parsed = Number.parseInt((await this.cartBadge.getText()).trim(), 10)
    return Number.isNaN(parsed) ? 0 : parsed
  }

  async openCart() {
    await this.cartLink.waitForClickable({ timeout: 5000 })
    await this.cartLink.click()
  }
}

export default new ProductsPage()
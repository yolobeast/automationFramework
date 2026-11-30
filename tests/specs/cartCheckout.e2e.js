import { browser, expect } from '@wdio/globals'
import LoginPage from '../pageobjects/login.page.js'
import ProductsPage from '../pageobjects/products.page.js'
import CartPage from '../pageobjects/cart.page.js'
import CheckoutPage from '../pageobjects/checkout.page.js'

const TAX_RATE = 0.08

async function addItemsAndWaitForBadge(productIndexes) {
  for (const [position, productIndex] of productIndexes.entries()) {
    await ProductsPage.addItemAtIndex(productIndex)
    const expectedMinBadge = position + 1
    await browser.waitUntil(
      async () => (await CartPage.getBadgeCount()) >= expectedMinBadge,
      {
        timeout: 8000,
        timeoutMsg: `Expected cart badge to reach at least ${expectedMinBadge} after adding product at index ${productIndex}`
      }
    )
  }
}

async function expectCartPricingToMatch() {
  const itemCount = await CartPage.getItemCount()

  for (let index = 0; index < itemCount; index += 1) {
    const item = await CartPage.getItemDetails(index)
    const expectedLineTotal = Number((item.unitPrice * item.quantity).toFixed(2))
    await expect(item.lineTotal).toBeCloseTo(expectedLineTotal, 2)
  }

  const displayed = await CartPage.getDisplayedAmounts()
  const expected = await CartPage.calculateExpectedSummary(TAX_RATE)
  await expect(displayed.subtotal).toBeCloseTo(expected.subtotal, 2)
  await expect(displayed.tax).toBeCloseTo(expected.tax, 2)
  await expect(displayed.total).toBeCloseTo(expected.total, 2)
}

describe('Cart and Checkout Flow', () => {
  beforeEach(async () => {
    await LoginPage.open()
    await LoginPage.login('fern_signal', 'test_sauce')
    await ProductsPage.waitForProductsToLoad()
  })

  it('verifies empty cart state and continues shopping', async () => {
    await ProductsPage.openCart()

    await expect(await CartPage.isCartEmpty()).toBe(true)
    await expect(CartPage.emptyCartTitle).toBeDisplayed()
    await expect(CartPage.emptyCartTitle).toHaveText('Your cart is empty')
    await expect(CartPage.emptyCartMessage).toHaveText('Head back to the store and add some items.')
    await expect(await CartPage.getItemCount()).toBe(0)
    await expect(await CartPage.getBadgeCount()).toBe(0)

    await CartPage.continueShopping()
    await ProductsPage.waitForProductsToLoad()
    await expect(await ProductsPage.getProductCount()).toBeGreaterThan(0)
  })

  it('adds items, updates quantities, and validates line totals, subtotal, 8% tax, and total', async () => {
    const productCount = await ProductsPage.getProductCount()
    const productNames = await ProductsPage.getAllProductNames()
    await expect(productNames[0]).toBe('After Hours Hoodie')
    await expect(productNames[productCount - 1]).toBe('Trailmark Day Pack')
    await addItemsAndWaitForBadge([0, productCount - 1])

    await ProductsPage.openCart()
    await expect(await CartPage.isCartEmpty()).toBe(false)
    await expect(await CartPage.getItemCount()).toBe(2)
    await expect(await CartPage.getBadgeCount()).toBe(2)
    await expect(CartPage.cartTitle).toHaveText(/Your Cart \(2 items?\)/i)

    const beforeFirst = await CartPage.getItemDetails(0)
    await CartPage.incrementItemQuantity(0)

    await browser.waitUntil(
      async () => (await CartPage.getItemDetails(0)).quantity === beforeFirst.quantity + 1,
      { timeout: 5000, timeoutMsg: 'Expected first item quantity to increment by 1' }
    )

    await expect(await CartPage.getBadgeCount()).toBe(3)
    await expectCartPricingToMatch()

    await CartPage.decrementItemQuantity(0)
    await browser.waitUntil(
      async () => (await CartPage.getItemDetails(0)).quantity === beforeFirst.quantity,
      { timeout: 5000, timeoutMsg: 'Expected first item quantity to decrement by 1' }
    )
    await expect(await CartPage.getBadgeCount()).toBe(2)
    await expectCartPricingToMatch()
  })

  it('removes an item from the cart and recalculates totals', async () => {
    const lastProductIndex = (await ProductsPage.getProductCount()) - 1
    await addItemsAndWaitForBadge([0, lastProductIndex])
    await ProductsPage.openCart()

    await expect(await CartPage.getItemCount()).toBe(2)
    await CartPage.removeItem(0)

    await browser.waitUntil(
      async () => (await CartPage.getItemCount()) === 1,
      { timeout: 5000, timeoutMsg: 'Expected cart item count to drop to 1 after removal' }
    )

    await expect(CartPage.cartTitle).toHaveText('Your Cart (1 item)')
    await expectCartPricingToMatch()
  })

  it('completes end-to-end checkout from the cart', async () => {
    await addItemsAndWaitForBadge([0])
    await ProductsPage.openCart()
    const cartAmounts = await CartPage.getDisplayedAmounts()
    await CartPage.proceedToCheckout()
    await expect(browser).toHaveUrl(/\/checkout/)

    await CheckoutPage.fillShippingInfo({
      firstName: 'Test',
      lastName: 'User',
      postalCode: 'L3R 1A1'
    })
    await expect(CheckoutPage.orderSummaryTitle).toHaveText('Order Summary')
    await expect(CheckoutPage.orderItems).toHaveText(/After Hours Hoodie/)
    await expect(CheckoutPage.shippingInfo).toHaveText('Test User — L3R 1A1')

    const checkoutAmounts = await CheckoutPage.getDisplayedAmounts()
    await expect(checkoutAmounts.subtotal).toBeCloseTo(cartAmounts.subtotal, 2)
    await expect(checkoutAmounts.tax).toBeCloseTo(cartAmounts.tax, 2)
    await expect(checkoutAmounts.total).toBeCloseTo(cartAmounts.total, 2)

    await CheckoutPage.finishOrder()
    await expect(CheckoutPage.confirmationHeading).toHaveText('Order Placed!')
    await expect(CheckoutPage.confirmationMessage).toHaveText(
      'Thank you for your purchase. Your order has been successfully submitted.'
    )
  })
})
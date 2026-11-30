# Bugs Found in the Application Under Test

These tickets describe reproducible issues in the Morrow Supply QA practice site at the configured `BASE_URL`. They are application-under-test defects, not WebdriverIO framework failures.

## BUG-001: “Price: High to Low” sorts products in ascending order

- **Priority:** P2
- **Area:** Products catalog sorting
- **Precondition:** Sign in with an active practice account and open the full catalog.
- **Steps to reproduce:**
  1. Select **Price: High to Low** in the sort control.
  2. Read the displayed product prices from top to bottom.
- **Expected:** Prices are ordered from highest to lowest.
- **Actual:** Prices are ordered from lowest to highest (for example, `$4.99` appears before `$49.99`).
- **Impact:** Users cannot find the most expensive products first; the high-to-low sort acceptance criterion fails.

## BUG-002: Bolt T-Shirt cannot be added to the cart

- **Priority:** P2
- **Area:** Products catalog / cart
- **Precondition:** Sign in with an active practice account and open the catalog.
- **Steps to reproduce:**
  1. Click **Add to Cart** for **Bolt T-Shirt** (`bolt-t-shirt`).
  2. Check the cart badge or open the cart.
- **Expected:** The product is added and the cart badge increases.
- **Actual:** The button remains **Add to Cart** and the cart count does not change.
- **Impact:** The product cannot be purchased through the catalog. Cart-flow tests use other products so they can validate the remaining cart and checkout behavior.

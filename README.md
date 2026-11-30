# WebdriverIO E2E Test Framework

This project contains end-to-end tests written using WebdriverIO.

## Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (which includes npm)

## Setup

1.  **Clone the repository:**

    ```bash
    git clone <repository-url>
    ```

2.  **Navigate to the project directory:**

    ```bash
    cd automationFramework
    ```

3.  **Install the dependencies:**
    ```bash
    npm install
    ```

4.  **Configure the website URL:** Copy `.env.example` to `.env` and set `BASE_URL` to the site under test.

## Running the Tests

To run the tests, execute the following command from the root of the project:

```bash
npm run wdio
```

This command starts WebdriverIO and executes the specs in `tests/specs`.

## Automated Test Cases

The end-to-end suite covers the following scenarios:

1. **Practice-account login:** Sign in with each active account (`fern_signal`, `lens_warp`, and `count_echo`). Verify the locked account (`quiet_lock`) and invalid credentials are rejected with an error.
2. **Catalog count and category filters:** Verify all 12 products are shown, then verify the counts for All categories (12), Apparel (5), Accessories (4), Gear (2), and Books (1).
3. **Catalog sorting:** Verify Name A to Z, Name Z to A, Price Low to High, and Price High to Low against the displayed names or prices.
4. **Empty cart and continue shopping:** Open the cart before adding products, verify the empty state and zero item count, then return to the catalog.
5. **Add products from list boundaries:** Add the first and last products in the catalog, and verify the cart item count and badge.
6. **Quantity and pricing:** Increase and decrease quantity, verify the badge and line totals, then independently calculate subtotal, 8% tax, and total.
7. **Checkout and confirmation:** Enter shipping information, verify the order summary and displayed amounts, finish checkout, and verify the confirmation message.
8. **Mobile responsiveness:** At a 390px viewport, sign in, browse the catalog, add a product, open the cart, and verify the pages have no horizontal overflow.

Known issues observed in the application under test are documented in [BUGS.md](./BUGS.md).

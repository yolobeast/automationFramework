import { $, browser } from '@wdio/globals'
import Page from './page.js'

class LoginPage extends Page {
  get usernameInput() { return $('#user-name') }
  get passwordInput() { return $('#password') }
  get loginButton() { return $('button[type="submit"]') }
  get errorBanner() { return $('[data-test="login-error-message"], [role="alert"]') }
  get loggedInUsername() { return $('[data-test="logged-in-user"] span') }
  get logoutButton() { return $('[data-test="logout-button"]') }

  async open() {
    await super.open('/login')
  }

  async login(username, password) {
    await this.usernameInput.setValue(username)
    await this.passwordInput.setValue(password)
    await this.loginButton.click()
  }

  async logout() {
    await this.logoutButton.waitForClickable({ timeout: 5000 })
    await this.logoutButton.click()
    await browser.waitUntil(
      async () => (await browser.getUrl()).includes('/login'),
      { timeout: 5000, timeoutMsg: 'Expected logout to return to the login page' }
    )
  }

  async isLoggedIn() {
    await browser.waitUntil(
      async () => !(await browser.getUrl()).includes('/login'),
      { timeout: 5000, timeoutMsg: 'Expected URL to leave /login after authentication' }
    )
    return !(await browser.getUrl()).includes('/login')
  }
}

export default new LoginPage()
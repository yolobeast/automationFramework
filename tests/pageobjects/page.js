import { browser } from '@wdio/globals'

export default class Page {
  async open(path = '/') {
    await browser.url(path)
  }

  async parsePrice(text) {
    const cleaned = text.replace(/[^0-9.]/g, '')
    return Number.parseFloat(cleaned)
  }
}
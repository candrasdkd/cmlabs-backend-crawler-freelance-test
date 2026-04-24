const chalk = require('../utils/logger');

const BROWSER_ARGS = [
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--disable-blink-features=AutomationControlled',
  '--disable-infobars',
];

const DEFAULT_CONTEXT_OPTIONS = {
  viewport: { width: 1280, height: 800 },
  userAgent:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
    '(KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  locale: 'id-ID',
  timezoneId: 'Asia/Jakarta',
};

/**
 * Launch a stealth headless Chromium browser.
 * @param {import('playwright').BrowserType} chromium
 * @returns {Promise<import('playwright').Browser>}
 */
async function launchBrowser(chromium) {
  chalk.info('Launching Chromium (headless)...');
  return chromium.launch({ headless: true, args: BROWSER_ARGS });
}

/**
 * Create a new browser context with realistic settings.
 * @param {import('playwright').Browser} browser
 * @returns {Promise<import('playwright').BrowserContext>}
 */
async function createContext(browser) {
  const context = await browser.newContext(DEFAULT_CONTEXT_OPTIONS);

  // Mask webdriver fingerprint
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
  });

  return context;
}

module.exports = { launchBrowser, createContext };

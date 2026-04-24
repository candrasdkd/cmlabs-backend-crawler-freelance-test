import { Browser, BrowserContext, chromium } from 'playwright';
import log from '../utils/logger';

/**
 * BROWSER ARGS
 * Argumen baris perintah untuk Chromium.
 * - --disable-blink-features=AutomationControlled: Menghapus jejak bahwa browser ini dikendalikan otomatis.
 * - --no-sandbox: Diperlukan agar bisa berjalan di server Linux/Docker.
 */
const BROWSER_ARGS: string[] = [
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--disable-blink-features=AutomationControlled',
  '--disable-infobars',
];

/**
 * DEFAULT CONTEXT OPTIONS
 * Pengaturan agar browser terlihat seperti user asli dari Indonesia.
 * - userAgent: Menggunakan ID browser Chrome asli.
 * - locale & timezone: Supaya website menganggap kita pengunjung lokal (Jakarta).
 */
const DEFAULT_CONTEXT_OPTIONS = {
  viewport: { width: 1280, height: 800 },
  userAgent:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
    '(KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  locale: 'id-ID',
  timezoneId: 'Asia/Jakarta',
} as const;

/**
 * Membuka browser Chromium dalam mode headless (tanpa jendela GUI).
 */
export async function launchBrowser(): Promise<Browser> {
  log.info('Membuka browser Chromium (headless)...');
  return chromium.launch({ headless: true, args: BROWSER_ARGS });
}

/**
 * Membuat 'Context' browser baru.
 * Context itu ibarat satu jendela Incognito baru yang bersih.
 */
export async function createContext(browser: Browser): Promise<BrowserContext> {
  const context = await browser.newContext(DEFAULT_CONTEXT_OPTIONS);

  // MASK WEBDRIVER FINGERPRINT
  // Banyak website mengecek 'navigator.webdriver'. Jika true, mereka tahu kita bot.
  // Kode di bawah ini memaksa nilainya jadi false.
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
  });

  return context;
}


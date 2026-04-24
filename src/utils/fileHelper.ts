import fs from 'fs/promises';
import path from 'path';
import { Page } from 'playwright';

/**
 * Ensure a directory exists, creating it recursively if needed.
 */
export async function ensureDir(dir: string): Promise<void> {
  await fs.mkdir(dir, { recursive: true });
}

/**
 * Save HTML content to a file.
 * @returns filename (without path)
 */
export async function saveHtml(dir: string, name: string, content: string): Promise<string> {
  const filename = `${name}.html`;
  await fs.writeFile(path.join(dir, filename), content, 'utf8');
  return filename;
}

/**
 * Save a Playwright screenshot.
 * @returns filename (without path)
 */
export async function saveScreenshot(page: Page, dir: string, name: string): Promise<string> {
  const filename = `${name}.png`;
  await page.screenshot({ path: path.join(dir, filename), fullPage: false });
  return filename;
}

/**
 * Save data as a JSON file.
 * @returns filename (without path)
 */
export async function saveJson(dir: string, name: string, data: unknown): Promise<string> {
  const filename = `${name}.json`;
  await fs.writeFile(path.join(dir, filename), JSON.stringify(data, null, 2), 'utf8');
  return filename;
}

/**
 * Read all .html files from a directory.
 */
export async function listHtmlFiles(dir: string): Promise<string[]> {
  try {
    const files = await fs.readdir(dir);
    return files.filter((f) => f.endsWith('.html'));
  } catch {
    return [];
  }
}

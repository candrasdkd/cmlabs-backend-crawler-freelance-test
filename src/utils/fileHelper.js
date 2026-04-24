const fs = require('fs/promises');
const path = require('path');

/**
 * Ensure a directory exists, creating it recursively if needed.
 * @param {string} dir
 */
async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

/**
 * Save HTML content to a file.
 * @param {string} dir
 * @param {string} name
 * @param {string} content
 * @returns {Promise<string>} filename
 */
async function saveHtml(dir, name, content) {
  const filename = `${name}.html`;
  await fs.writeFile(path.join(dir, filename), content, 'utf8');
  return filename;
}

/**
 * Save a Playwright screenshot.
 * @param {import('playwright').Page} page
 * @param {string} dir
 * @param {string} name
 * @returns {Promise<string>} filename
 */
async function saveScreenshot(page, dir, name) {
  const filename = `${name}.png`;
  await page.screenshot({ path: path.join(dir, filename), fullPage: false });
  return filename;
}

/**
 * Save a JSON file.
 * @param {string} dir
 * @param {string} name - filename without extension
 * @param {*} data
 * @returns {Promise<string>} filename
 */
async function saveJson(dir, name, data) {
  const filename = `${name}.json`;
  await fs.writeFile(path.join(dir, filename), JSON.stringify(data, null, 2), 'utf8');
  return filename;
}

/**
 * Read all .html files from a directory.
 * @param {string} dir
 * @returns {Promise<string[]>}
 */
async function listHtmlFiles(dir) {
  try {
    const files = await fs.readdir(dir);
    return files.filter((f) => f.endsWith('.html'));
  } catch {
    return [];
  }
}

module.exports = { ensureDir, saveHtml, saveScreenshot, saveJson, listHtmlFiles };

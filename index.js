/**
 * CLI Entry Point
 * Run: node index.js
 *      npm run crawl
 */
const path = require('path');
const { performance } = require('perf_hooks');
const { crawlMany, OUT_DIR } = require('./src/services/crawlerService');
const { DEFAULT_TARGETS } = require('./src/config/targets');
const { saveJson } = require('./src/utils/fileHelper');
const log = require('./src/utils/logger');

async function main() {
  console.log('\n\x1b[1m🕷️  Node Crawler — SPA / SSR / PWA\x1b[0m');
  console.log(`📋 Targets: ${DEFAULT_TARGETS.map((t) => t.url).join(' | ')}\n`);

  const start = performance.now();
  const results = await crawlMany(DEFAULT_TARGETS);

  const ok = results.filter((r) => r.status === 'success').length;
  const fail = results.filter((r) => r.status === 'failed').length;

  console.log('');
  log.done(`SELESAI — ${ok} sukses, ${fail} gagal`);
  log.info(`Output  : ${path.resolve(OUT_DIR)}`);
  log.info(`Duration: ${((performance.now() - start) / 1000).toFixed(2)}s\n`);
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});

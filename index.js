/**
 * CLI Runner — jalankan langsung: node index.js
 * Menggunakan core crawler module yang sama dengan API server.
 */
const path = require('path');
const fs = require('fs/promises');
const { performance } = require('perf_hooks');
const { crawlAll, OUT_DIR } = require('./crawler');

const TARGETS = [
  { name: 'cmlabs',     url: 'https://cmlabs.co' },
  { name: 'sequence',   url: 'https://sequence.day' },
  { name: 'react_docs', url: 'https://react.dev' },   // website bebas (SPA)
];

async function main() {
  console.log('🕷️  Node Crawler — SPA / SSR / PWA Ready');
  console.log(`📋 Targets: ${TARGETS.map((t) => t.url).join(', ')}\n`);

  const startTime = performance.now();
  const results = await crawlAll(TARGETS);

  const summaryPath = path.join(OUT_DIR, 'crawl_summary.json');
  await fs.writeFile(summaryPath, JSON.stringify(results, null, 2), 'utf8');

  const ok = results.filter((r) => r.status === 'success').length;
  const fail = results.filter((r) => r.status === 'failed').length;
  const total = ((performance.now() - startTime) / 1000).toFixed(2);

  console.log(`\n🎉  SELESAI — ${ok} sukses, ${fail} gagal`);
  console.log(`📂  Output  : ${path.resolve(OUT_DIR)}`);
  console.log(`📄  Summary : ${summaryPath}`);
  console.log(`⏱️   Durasi  : ${total}s\n`);
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});

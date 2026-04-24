/**
 * API Server Entry Point
 * Run: node server.js
 *      npm start
 */
const app = require('./src/api/app');
const log = require('./src/utils/logger');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('\n\x1b[1m🚀 Crawler API Server\x1b[0m');
  console.log(`\n   Base URL: \x1b[36mhttp://localhost:${PORT}\x1b[0m\n`);
  console.log('   \x1b[33mEndpoints:\x1b[0m');
  console.log('   POST  /crawl           → crawl custom URL list');
  console.log('   GET   /crawl/preset    → crawl 3 preset targets');
  console.log('   GET   /results         → list saved HTML files');
  console.log('   GET   /results/summary → last crawl summary JSON');
  console.log('   GET   /results/:file   → view crawled HTML');
  console.log('   GET   /health          → health check\n');
});

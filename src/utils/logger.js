/**
 * Minimal logger with emoji prefixes and timestamps.
 * Drop-in replacement for chalk without extra dependencies.
 */

const ts = () => new Date().toTimeString().split(' ')[0];

const log = {
  info:    (msg) => console.log(`\x1b[36m[${ts()}] ℹ  ${msg}\x1b[0m`),
  success: (msg) => console.log(`\x1b[32m[${ts()}] ✅ ${msg}\x1b[0m`),
  warn:    (msg) => console.warn(`\x1b[33m[${ts()}] ⚠️  ${msg}\x1b[0m`),
  error:   (msg) => console.error(`\x1b[31m[${ts()}] ❌ ${msg}\x1b[0m`),
  step:    (msg) => console.log(`\x1b[35m[${ts()}] 🔹 ${msg}\x1b[0m`),
  done:    (msg) => console.log(`\x1b[32m[${ts()}] 🎉 ${msg}\x1b[0m`),
};

module.exports = log;

/**
 * Minimal logger with emoji prefixes and timestamps.
 */

const ts = (): string => new Date().toTimeString().split(' ')[0];

const log = {
  info:    (msg: string): void => console.log(`\x1b[36m[${ts()}] ℹ  ${msg}\x1b[0m`),
  success: (msg: string): void => console.log(`\x1b[32m[${ts()}] ✅ ${msg}\x1b[0m`),
  warn:    (msg: string): void => console.warn(`\x1b[33m[${ts()}] ⚠️  ${msg}\x1b[0m`),
  error:   (msg: string): void => console.error(`\x1b[31m[${ts()}] ❌ ${msg}\x1b[0m`),
  step:    (msg: string): void => console.log(`\x1b[35m[${ts()}] 🔹 ${msg}\x1b[0m`),
  done:    (msg: string): void => console.log(`\x1b[32m[${ts()}] 🎉 ${msg}\x1b[0m`),
};

export default log;

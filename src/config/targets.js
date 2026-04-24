/**
 * Default preset targets.
 * Type is auto-detected at runtime — this is just a label hint.
 */
const DEFAULT_TARGETS = [
  {
    name: 'cmlabs',
    url: 'https://cmlabs.co',
    hint: 'ssr', // Laravel SSR
  },
  {
    name: 'sequence',
    url: 'https://sequence.day',
    hint: 'spa', // React SPA
  },
  {
    name: 'github',
    url: 'https://github.com',
    hint: 'ssr', // GitHub — hybrid SSR + SPA (Turbo), data-rich
  },
];

module.exports = { DEFAULT_TARGETS };

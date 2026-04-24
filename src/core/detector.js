/**
 * Detects the website rendering type (SPA / SSR / PWA)
 * by inspecting DOM signals and browser APIs inside the page context.
 *
 * @param {import('playwright').Page} page
 * @returns {Promise<'spa'|'ssr'|'pwa'>}
 */
async function detectWebsiteType(page) {
  return page.evaluate(() => {
    const hasManifest = !!document.querySelector('link[rel="manifest"]');
    const hasServiceWorker = 'serviceWorker' in navigator;

    // Framework fingerprints
    const isNext = !!document.getElementById('__NEXT_DATA__');
    const isNuxt = !!document.getElementById('__NUXT__');
    const isReactHydrated =
      !!document.documentElement.getAttribute('data-reactroot') ||
      document.body?.innerHTML?.includes('__reactFiber') ||
      document.body?.innerHTML?.includes('data-reactid');

    // SSR signals: content rendered before JS runs
    const bodyText = (document.body?.innerText || '').trim();
    const hasSubstantialSSRContent = bodyText.length > 500;
    const scriptTags = document.querySelectorAll('script[src]').length;

    // PWA = manifest + service worker
    if (hasManifest && hasServiceWorker) return 'pwa';

    // SSR frameworks
    if (isNext || isNuxt || hasSubstantialSSRContent) return 'ssr';

    // SPA: heavy scripts, thin body
    if (scriptTags > 8 && bodyText.length < 300) return 'spa';

    // Default fallback
    return hasSubstantialSSRContent ? 'ssr' : 'spa';
  });
}

/**
 * Detect frontend framework/libraries used on the page.
 * @param {import('playwright').Page} page
 * @returns {Promise<string[]>}
 */
async function detectTechStack(page) {
  return page.evaluate(() => {
    const stack = [];
    const html = document.documentElement.innerHTML;

    // Frameworks
    if (document.getElementById('__NEXT_DATA__')) stack.push('Next.js');
    if (document.getElementById('__NUXT__')) stack.push('Nuxt.js');
    if (window.React || html.includes('data-reactroot') || html.includes('_reactFiber')) stack.push('React');
    if (window.Vue || html.includes('__vue__')) stack.push('Vue.js');
    if (window.angular || html.includes('ng-version')) stack.push('Angular');
    if (window.Ember) stack.push('Ember.js');
    if (window.Svelte || html.includes('__svelte')) stack.push('Svelte');

    // CSS Frameworks
    if (document.querySelector('[class*="tailwind"], [class*="tw-"]') || html.includes('tailwind')) stack.push('Tailwind CSS');
    if (document.querySelector('[class*="bootstrap"]') || window.bootstrap) stack.push('Bootstrap');

    // Analytics & Tag Managers
    if (window.ga || window.gtag || html.includes('google-analytics')) stack.push('Google Analytics');
    if (window.fbq || html.includes('facebook.net/en_US/fbevents')) stack.push('Facebook Pixel');
    if (window.dataLayer || html.includes('googletagmanager')) stack.push('Google Tag Manager');
    if (window.Hotjar || html.includes('hotjar')) stack.push('Hotjar');

    // CMS & Backend hints
    if (html.includes('wp-content') || html.includes('wp-json')) stack.push('WordPress');
    if (html.includes('Shopify') || html.includes('shopify')) stack.push('Shopify');
    if (html.includes('csrf-token')) stack.push('Laravel/Rails (CSRF)');

    // PWA
    if ('serviceWorker' in navigator) stack.push('Service Worker');
    if (document.querySelector('link[rel="manifest"]')) stack.push('Web App Manifest');

    return [...new Set(stack)]; // deduplicate
  });
}

module.exports = { detectWebsiteType, detectTechStack };

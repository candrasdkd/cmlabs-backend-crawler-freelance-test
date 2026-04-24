import { CrawlTarget, WebsiteType } from '../types';

export const DEFAULT_TARGETS: CrawlTarget[] = [
  {
    name: 'cmlabs',
    url: 'https://cmlabs.co',
    hint: 'ssr' as WebsiteType,
  },
  {
    name: 'sequence',
    url: 'https://sequence.day',
    hint: 'spa' as WebsiteType,
  },
  {
    name: 'github',
    url: 'https://github.com',
    hint: 'ssr' as WebsiteType, // GitHub — hybrid SSR + SPA (Turbo), data-rich
  },
];

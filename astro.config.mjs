import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { kramdownIal } from './src/lib/kramdown-ial.mjs';

export default defineConfig({
  site: 'https://meetups.vcz.fr',
  // `preserve` mirrors Jekyll: foo.astro -> foo.html, foo/index.astro -> foo/index.html.
  build: { format: 'preserve' },
  markdown: {
    processor: satteri({
      mdastPlugins: [kramdownIal],
      // kramdown syntax used in posts.
      features: { definitionList: true },
    }),
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } },
  },
});

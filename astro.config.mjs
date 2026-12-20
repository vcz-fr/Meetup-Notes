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
  vite: {
    build: {
      // Vite's default CSS target is an older Baseline snapshot that flattens nesting and polyfills light-dark().
      // Baseline widely available as of 2026-12: browsers released by 2024-06. Move it forward from time to time.
      cssTarget: ['chrome126', 'edge126', 'firefox127', 'safari17.5', 'ios17.5'],
      // Vite drops every comment when minifying: keep legal ones (/*! … */, @license) for bundled licence notices.
      rolldownOptions: { output: { comments: { legal: true } } },
    },
  },
});

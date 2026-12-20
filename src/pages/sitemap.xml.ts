import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { readdir } from 'node:fs/promises';
import { getPosts, xmlDate } from '../lib/posts';
import { escapeXml } from '../lib/xml';

export const GET: APIRoute = async ({ site }) => {
  const abs = (path: string) => new URL(path, site).href;
  const posts = await getPosts();
  const groups = await getCollection('groups');
  // jekyll-sitemap also listed static PDFs.
  const pdfs = (await readdir('public', { recursive: true }))
    .filter((file) => file.endsWith('.pdf'))
    .map((file) => `/${file.split(/[\\/]/).join('/')}`);

  const urls: { loc: string; lastmod?: string }[] = [
    { loc: '/' },
    { loc: '/meetups/' },
    { loc: '/search.html' },
    ...groups.map((group) => ({ loc: `/meetups/${group.id}.html` })),
    ...posts.map((post) => ({ loc: post.url, lastmod: xmlDate(post.date) })),
    ...pdfs.map((loc) => ({ loc })),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(({ loc, lastmod }) => `<url><loc>${escapeXml(abs(loc))}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`)
  .join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};

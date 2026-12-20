import type { APIRoute } from 'astro';
import { getPosts, xmlDate } from '../lib/posts';
import { SITE } from '../lib/site';
import { cdata, escapeHtmlText, escapeXml } from '../lib/xml';

const LIMIT = 50;

// Atom, shaped like jekyll-feed's output. Entry ids must stay identical
// (URL without .html) or readers will re-surface every entry as unread.
export const GET: APIRoute = async ({ site }) => {
  const abs = (path: string) => new URL(path, site).href;
  const posts = (await getPosts()).slice(0, LIMIT);
  const entries = posts.map((post) => {
    const url = abs(post.url);
    const title = escapeXml(escapeHtmlText(post.entry.data.title));
    const html = post.entry.rendered?.html ?? '';
    const summary = /^\s*(<(\w+)[^>]*>[\s\S]*?<\/\2>)/.exec(html)?.[1] ?? '';
    return `<entry>
<title type="html">${title}</title>
<link href="${url}" rel="alternate" type="text/html" title="${title}" />
<published>${xmlDate(post.date)}</published>
<updated>${xmlDate(post.date)}</updated>
<id>${abs(`/${post.path}`)}</id>
<content type="html" xml:base="${url}">${cdata(html)}</content>
<author><name>${escapeXml(SITE.author)}</name></author>
${post.categories.map((c) => `<category term="${escapeXml(c)}" />`).join('')}
<summary type="html">${cdata(summary)}</summary>
</entry>`;
  });

  const body = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
<link href="${abs('/feed.xml')}" rel="self" type="application/atom+xml" />
<link href="${abs('/')}" rel="alternate" type="text/html" />
<updated>${posts[0] ? xmlDate(posts[0].date) : ''}</updated>
<id>${abs('/feed.xml')}</id>
<title type="html">${escapeXml(SITE.title)}</title>
<subtitle>${escapeXml(SITE.description)}</subtitle>
<author><name>${escapeXml(SITE.author)}</name></author>
${entries.join('\n')}
</feed>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } });
};

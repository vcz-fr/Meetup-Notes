import { getCollection, type CollectionEntry } from 'astro:content';
import { WORDS_PER_MINUTE } from './site';

export interface Post {
  entry: CollectionEntry<'posts'>;
  date: Date;
  /** Jekyll `date` permalink: /:categories/:year/:month/:day/:title.html */
  url: string;
  /** `url` without leading slash and `.html`, used as the route param. */
  path: string;
  categories: string[];
  /** Rendered body as plain text. */
  text: string;
  words: number;
}

const FILENAME = /(\d{4})-(\d{2})-(\d{2})-([^/]+)$/;

function toPost(entry: CollectionEntry<'posts'>): Post {
  const match = FILENAME.exec(entry.id);
  if (!match) throw new Error(`Post filename must be YYYY-MM-DD-slug.md: ${entry.filePath}`);
  const [, year, month, day, slug] = match;
  const categories = entry.data.categories;
  const categoryPath = [...new Set(categories.map((c) => c.toLowerCase()))].join('/');
  const path = `${categoryPath}/${year}/${month}/${day}/${slug}`;
  const text = htmlToText(entry.rendered?.html ?? '');
  return {
    entry,
    date: new Date(Date.UTC(+year, +month - 1, +day)),
    url: `/${path}.html`,
    path,
    categories,
    text,
    words: text ? text.split(' ').length : 0,
  };
}

let cache: Promise<Post[]> | undefined;

/** All posts, newest first (Jekyll order: date, then path, descending). */
export function getPosts(): Promise<Post[]> {
  cache ??= getCollection('posts').then((entries) =>
    entries.map(toPost).sort((a, b) => b.date.getTime() - a.date.getTime() || (a.entry.id < b.entry.id ? 1 : -1)),
  );
  return cache;
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

export function htmlToText(html: string): string {
  return html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->/gi, '')
    .replace(/<[^>]+>/g, '') // strip_html semantics: no separator
    .replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e: string) =>
      e[0] === '#'
        ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1))
        : (ENTITIES[e] ?? m),
    )
    .replace(/\s+/g, ' ')
    .trim();
}

export const readingTime = (words: number) => Math.ceil(words / WORDS_PER_MINUTE);

/** "February 24, 2026" */
export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });

/** Jekyll date_to_xmlschema: 2026-02-24T00:00:00+00:00 */
export const xmlDate = (d: Date) => d.toISOString().replace(/\.\d{3}Z$/, '+00:00');

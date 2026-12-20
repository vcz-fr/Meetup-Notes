import { getCollection, type CollectionEntry } from 'astro:content';
import { WORDS_PER_MINUTE } from './site';

export interface Post {
  entry: CollectionEntry<'posts'>;
  date: Date;
  /** Jekyll `date` permalink without `.html` (Cloudflare redirects /x.html to /x): /:categories/:year/:month/:day/:title */
  url: string;
  /** `url` without leading slash, used as the route param. */
  path: string;
  categories: string[];
  /** Rendered body without tags, entities still encoded (Jekyll's strip_html): safe to inject as HTML. */
  stripped: string;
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
  const stripped = stripHtml(entry.rendered?.html ?? '');
  const text = decodeEntities(stripped);
  return {
    entry,
    date: new Date(Date.UTC(+year, +month - 1, +day)),
    url: `/${path}`,
    path,
    categories,
    stripped,
    text,
    words: text ? text.split(' ').length : 0,
  };
}

/** All posts, newest first (Jekyll order: date, then path, descending). */
export async function getPosts(): Promise<Post[]> {
  return (await getCollection('posts'))
    .map(toPost)
    .sort((a, b) => b.date.getTime() - a.date.getTime() || (a.entry.id < b.entry.id ? 1 : -1));
}

/** Jekyll's strip_html + normalize_whitespace: tags go, entities stay. */
const stripHtml = (html: string) =>
  html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>|<!--[\s\S]*?-->/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

const decodeEntities = (s: string) =>
  s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e: string) =>
    e[0] === '#'
      ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1))
      : (ENTITIES[e] ?? m),
  );

export const readingTime = (words: number) => Math.ceil(words / WORDS_PER_MINUTE);

/** "February 24, 2026" */
export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });

/** Jekyll date_to_xmlschema: 2026-02-24T00:00:00+00:00 */
export const xmlDate = (d: Date) => d.toISOString().replace(/\.\d{3}Z$/, '+00:00');

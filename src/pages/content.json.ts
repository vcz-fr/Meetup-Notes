import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getPosts, xmlDate } from '../lib/posts';

// Search index consumed by src/scripts/search.js.
export const GET: APIRoute = async ({ site }) => {
  const abs = (path: string) => new URL(path, site).href;
  const meetups = (await getPosts()).map((post) => ({
    title: post.entry.data.title,
    url: abs(post.url),
    date: xmlDate(post.date),
    content: post.text,
    categories: post.categories,
  }));
  const categories = (await getCollection('groups'))
    .sort((a, b) => a.id.localeCompare(b.id))
    .map((group) => ({
      id: group.data.collection,
      name: group.data['human-name'],
      url: abs(`/meetups/${group.id}.html`),
    }));
  return Response.json({ meetups, categories });
};

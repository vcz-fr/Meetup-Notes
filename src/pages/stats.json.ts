import type { APIRoute } from 'astro';
import { getPosts, readingTime } from '../lib/posts';

/** Jekyll `date | jsonify`: "2026-02-24 00:00:00 +0000" */
const rubyDate = (d: Date) => d.toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, ' +0000');

export const GET: APIRoute = async ({ site }) => {
  const posts = await getPosts();
  // The Jekyll template subtracted 5 words per post; kept so the numbers don't jump.
  const counted = posts.map((post) => ({ post, words: Math.max(0, post.words - 5) }));
  const wordCount = counted.reduce((sum, { words }) => sum + words, 0);
  return Response.json({
    posts: counted.map(({ post, words }) => ({
      title: post.entry.data.title,
      url: new URL(post.url, site).href,
      date: rubyDate(post.date),
      categories: post.categories,
      word_count: words,
      reading_time_mn: readingTime(words),
    })),
    stats: {
      category_count: new Set(posts.flatMap((post) => post.categories)).size,
      post_count: posts.length,
      word_count: wordCount,
      reading_time_mn: readingTime(wordCount),
    },
  });
};

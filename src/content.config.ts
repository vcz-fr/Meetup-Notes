import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  // Keep the raw path as id (default slugifies/lowercases): date and slug are parsed from it.
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/posts',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    categories: z.array(z.string()).min(1),
  }),
});

const groups = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/groups' }),
  schema: z.object({
    collection: z.string(),
    'human-name': z.string(),
  }),
});

export const collections = { posts, groups };

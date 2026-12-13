-- Retarget the Gemini 4 Hydrogen guide's title and excerpt (which feed <title> and <meta name="description">) at the
-- Search Console queries it ranks for: whether Hydrogen is any good ("review", "benchmark", "performance", "sucks"),
-- its speed ("tokens per second", "latency") and comparisons with Argon, Haiku and 3.8 Flash. Values and the fixed UTC
-- updated_at timestamp match prisma/seed-data/posts.ts so production and freshly seeded databases stay identical. Each
-- update guards on the previous value so an edit already made in the admin is preserved, and bumps updated_at so sitemap
-- lastmod and article:modified_time reflect the change. On a fresh database migrations run before the seed, so these
-- match no rows and the seed inserts the new values directly.

UPDATE "posts"
SET "title" = 'Is Gemini 4 Hydrogen good? Speed, benchmarks and pricing',
    "updated_at" = TIMESTAMP '2026-12-13 02:11:35'
WHERE "slug" = 'gemini-4-hydrogen-developer-guide'
  AND "title" = 'Gemini 4 Hydrogen: features, pricing and speed vs 3.8 Flash';

UPDATE "posts"
SET "excerpt" = 'Gemini 4 Hydrogen benchmarks, speed (180 tokens/s) and price ($1.50/$7.50, free tier) vs 3.8 Flash, Argon and Haiku 5.5, and when I''d pick it.',
    "updated_at" = TIMESTAMP '2026-12-13 02:11:35'
WHERE "slug" = 'gemini-4-hydrogen-developer-guide'
  AND "excerpt" = 'Google Gemini 4 Hydrogen features, pricing ($1.50/$7.50, free tier) and speed vs 3.8 Flash, Argon and Haiku 5.5, plus Search and Next.js AI SDK code.';

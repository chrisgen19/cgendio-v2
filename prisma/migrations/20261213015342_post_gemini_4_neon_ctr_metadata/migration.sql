-- Retarget the Gemini 4 Neon guide's title and excerpt (which feed <title> and <meta name="description">) at the
-- Search Console queries it ranks for: four-way model comparisons ("hydrogen vs neon vs argon vs carbon") and "which
-- Gemini 4 model is best". Values and the fixed UTC updated_at timestamp match prisma/seed-data/posts.ts so production
-- and freshly seeded databases stay identical. Each update guards on the previous value so an edit already made in the
-- admin is preserved, and bumps updated_at so sitemap lastmod and article:modified_time reflect the change. On a fresh
-- database migrations run before the seed, so these match no rows and the seed inserts the new values directly.

UPDATE "posts"
SET "title" = 'Gemini 4 Neon vs Carbon vs Hydrogen vs Argon: which to use',
    "updated_at" = TIMESTAMP '2026-12-13 01:53:42'
WHERE "slug" = 'gemini-4-neon-developer-guide'
  AND "title" = 'Gemini 4 Neon vs Carbon and Hydrogen: pricing and benchmarks';

UPDATE "posts"
SET "excerpt" = 'Which Gemini 4 model should you use? Neon, Carbon, Hydrogen and Argon compared on price, benchmarks, speed and cost per task, and the one I''d pick.',
    "updated_at" = TIMESTAMP '2026-12-13 01:53:42'
WHERE "slug" = 'gemini-4-neon-developer-guide'
  AND "excerpt" = 'Gemini 4 Neon ($3/$15, paid tier only) vs Carbon, Hydrogen and Argon: per-task cost, coding benchmarks, API changes and which Gemini 4 model to pick.';

-- Tighten the Gemini 4 Neon and Hydrogen guide titles and excerpts (which feed <title> and <meta name="description">)
-- to fit within Google's SERP limits and target the top Search Console queries. Values and the fixed UTC updated_at
-- timestamp match prisma/seed-data/posts.ts so production and freshly seeded databases stay identical.
-- Each update guards on the previous value so an edit already made in the admin is preserved, and bumps updated_at so
-- sitemap lastmod and article:modified_time reflect the change. On a fresh database migrations run before the seed, so
-- these match no rows and the seed inserts the new values directly.

UPDATE "posts"
SET "title" = 'Gemini 4 Neon vs Carbon and Hydrogen: pricing and benchmarks',
    "updated_at" = TIMESTAMP '2026-11-29 04:59:30'
WHERE "slug" = 'gemini-4-neon-developer-guide'
  AND "title" = 'Gemini 4 Neon for developers: which Gemini 4 model to pick, and what it really costs';

UPDATE "posts"
SET "excerpt" = 'Gemini 4 Neon ($3/$15, paid tier only) vs Carbon, Hydrogen and Argon: per-task cost, coding benchmarks, API changes and which Gemini 4 model to pick.',
    "updated_at" = TIMESTAMP '2026-11-29 04:59:30'
WHERE "slug" = 'gemini-4-neon-developer-guide'
  AND "excerpt" = 'Google shipped four Gemini 4 models in six weeks. What Neon costs per task next to Hydrogen and Carbon, what changes in your code when you switch, what developers on Hacker News make of it, and which one I''d point a project at.';

UPDATE "posts"
SET "title" = 'Gemini 4 Hydrogen: features, pricing and speed vs 3.8 Flash',
    "updated_at" = TIMESTAMP '2026-11-29 04:59:30'
WHERE "slug" = 'gemini-4-hydrogen-developer-guide'
  AND "title" = 'Gemini 4 Hydrogen for developers: performance, cost, and how I''d use it';

UPDATE "posts"
SET "excerpt" = 'Google Gemini 4 Hydrogen features, pricing ($1.50/$7.50, free tier) and speed vs 3.8 Flash, Argon and Haiku 5.5, plus Search and Next.js AI SDK code.',
    "updated_at" = TIMESTAMP '2026-11-29 04:59:30'
WHERE "slug" = 'gemini-4-hydrogen-developer-guide'
  AND "excerpt" = 'How fast Google''s Gemini 4 Hydrogen really is, what it costs next to 3.8 Flash, Claude Haiku 5.5 and Sonnet 5.5, what developers on Hacker News and X make of it, and how I''d wire it into a Next.js app with the AI SDK.';

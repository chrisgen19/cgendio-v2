-- Tighten the remaining four long published post titles (<= 60 chars) and excerpts (<= 155 chars) so every published
-- post fits within Google's SERP limits and keeps the brand suffix under postTitle(). Values and the fixed UTC
-- updated_at timestamp match prisma/seed-data/posts.ts so production and freshly seeded databases stay identical.
-- Each update guards on the previous value so an edit already made in the admin is preserved, and bumps updated_at so
-- sitemap lastmod and article:modified_time reflect the change. On a fresh database migrations run before the seed, so
-- these match no rows and the seed inserts the new values directly.

UPDATE "posts"
SET "title" = 'WordPress 7.2 and Gutenberg: what ships and what breaks',
    "updated_at" = TIMESTAMP '2026-11-29 06:03:30'
WHERE "slug" = 'wordpress-7-2-gutenberg-developer-guide'
  AND "title" = 'WordPress 7.2 and Gutenberg for developers: what''s shipping, what''s delayed, and what breaks';

UPDATE "posts"
SET "excerpt" = 'WordPress 7.2 ships December 8 with a DataForm inspector, inline SVG icons and PHP 8.6. What lands, what got pulled and the breaking changes to check.',
    "updated_at" = TIMESTAMP '2026-11-29 06:03:30'
WHERE "slug" = 'wordpress-7-2-gutenberg-developer-guide'
  AND "excerpt" = 'WordPress 7.2 lands December 8 with inline SVG admin icons, a DataForm inspector, client-side media in the Media Library, and Gutenberg 23.7 to 24.3. What actually ships, what got pulled (Secrets API, React 19 in core, real-time collaboration), and the CSS, JS and PHP breaking changes to check first.';

UPDATE "posts"
SET "title" = 'GPT-6.2 Astra vs Sol: pricing, benchmarks and Responses API',
    "updated_at" = TIMESTAMP '2026-11-29 06:03:30'
WHERE "slug" = 'gpt-6-2-astra-sol-developer-guide'
  AND "title" = 'GPT-6.2 Astra and Sol for developers: when Astra is worth 4x Sol, and what changes in the Responses API';

UPDATE "posts"
SET "excerpt" = 'OpenAI GPT-6.2 Astra ($8/$40) vs Sol ($2/$10): per-task cost, reasoning effort dial, Responses API caching changes and when Astra is worth 4x Sol.',
    "updated_at" = TIMESTAMP '2026-11-29 06:03:30'
WHERE "slug" = 'gpt-6-2-astra-sol-developer-guide'
  AND "excerpt" = 'OpenAI shipped GPT-6.2 Astra ($8/$40) and Sol ($2/$10) on November 17. What they cost per task, the Responses API caching and reasoning changes that break old habits, what Hacker News developers make of both, and how I''d wire them into a Next.js app.';

UPDATE "posts"
SET "title" = 'Claude Fable 5.2 vs Opus 5.5: pricing, coding and API guide',
    "updated_at" = TIMESTAMP '2026-11-29 06:03:30'
WHERE "slug" = 'claude-fable-5-2-developer-guide'
  AND "title" = 'Claude Fable 5.2 for developers: what''s new, what people are saying, and how I''d use it';

UPDATE "posts"
SET "excerpt" = 'Claude Fable 5.2 ($8/$40, up to 30% faster than 5.1) vs Opus 5.5: coding benchmarks, breaking API changes and best uses in Claude Code and Next.js.',
    "updated_at" = TIMESTAMP '2026-11-29 06:03:30'
WHERE "slug" = 'claude-fable-5-2-developer-guide'
  AND "excerpt" = 'What changed in Claude Fable 5.2, what developers on Hacker News and X make of it, and how I''d wire it into a Next.js app, Claude Code and agent workflows, including when Opus 5.5 is the better pick.';

UPDATE "posts"
SET "title" = 'WordPress news, October 2026: security patches and 7.2',
    "updated_at" = TIMESTAMP '2026-11-29 06:03:30'
WHERE "slug" = 'wordpress-news-october-2026'
  AND "title" = 'WordPress news, October 2026: what to patch and what''s coming in 7.2';

UPDATE "posts"
SET "excerpt" = 'WordPress October 2026 roundup: security releases 7.0.2, 7.1.1 and 7.1.2 (wp2shell, Comment2Shell), 7.1 changes, 7.2 plans and the WP Engine ruling.',
    "updated_at" = TIMESTAMP '2026-11-29 06:03:30'
WHERE "slug" = 'wordpress-news-october-2026'
  AND "excerpt" = 'A roundup of the last three months for people who look after WordPress sites: three core security releases, a backdoor that rebuilds itself, what 7.1 shipped, what 7.2 plans, the WP Engine ruling, and what developers are saying about it.';

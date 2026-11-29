import type {Post} from '../../src/server/content-schema';

/**
 * Bodies live in prisma/seed-data/posts/<slug>.md and reading time is computed from them (prisma/seed.mts). Published
 * posts are ported from the v1 site, with its exact timestamps so nothing looks changed at cutover (#81 Phase D). The
 * canvas posts and v1's four title-only drafts stay drafts until they're written, with no date, so publishing one in
 * the admin stamps the real date.
 */
// `date` is left out because it's derived from `publishedAt`; `updatedAt` is optional on drafts with no v1 version
export type SeedPost = Omit<Post, 'readMinutes' | 'date' | 'publishedAt'> &
  ({status: 'PUBLISHED'; publishedAt: string; updatedAt: string} | {status: 'DRAFT'; updatedAt?: string});

export const posts: SeedPost[] = [
  {
    slug: 'wordpress-7-2-gutenberg-developer-guide',
    title: 'WordPress 7.2 and Gutenberg: what ships and what breaks',
    tag: 'WordPress',
    status: 'PUBLISHED',
    publishedAt: '2026-11-26T22:38:36.049Z',
    updatedAt: '2026-11-29T06:03:30.000Z',
    excerpt:
      'WordPress 7.2 ships December 8 with a DataForm inspector, inline SVG icons and PHP 8.6. What lands, what got pulled and the breaking changes to check.',
  },
  {
    slug: 'gpt-6-2-astra-sol-developer-guide',
    title: 'GPT-6.2 Astra vs Sol: pricing, benchmarks and Responses API',
    tag: 'AI workflow',
    status: 'PUBLISHED',
    publishedAt: '2026-11-23T00:00:00.000Z',
    updatedAt: '2026-11-29T06:03:30.000Z',
    excerpt:
      'OpenAI GPT-6.2 Astra ($8/$40) vs Sol ($2/$10): per-task cost, reasoning effort dial, Responses API caching changes and when Astra is worth 4x Sol.',
  },
  {
    slug: 'gemini-4-neon-developer-guide',
    title: 'Gemini 4 Neon vs Carbon and Hydrogen: pricing and benchmarks',
    tag: 'AI workflow',
    status: 'PUBLISHED',
    publishedAt: '2026-11-22T14:04:58.003Z',
    updatedAt: '2026-11-29T04:59:30.000Z',
    excerpt:
      'Gemini 4 Neon ($3/$15, paid tier only) vs Carbon, Hydrogen and Argon: per-task cost, coding benchmarks, API changes and which Gemini 4 model to pick.',
  },
  {
    slug: 'gemini-4-hydrogen-developer-guide',
    title: 'Gemini 4 Hydrogen: features, pricing and speed vs 3.8 Flash',
    tag: 'AI workflow',
    status: 'PUBLISHED',
    publishedAt: '2026-11-14T03:44:29.753Z',
    updatedAt: '2026-11-29T04:59:30.000Z',
    excerpt:
      'Google Gemini 4 Hydrogen features, pricing ($1.50/$7.50, free tier) and speed vs 3.8 Flash, Argon and Haiku 5.5, plus Search and Next.js AI SDK code.',
  },
  {
    slug: 'claude-fable-5-2-developer-guide',
    title: 'Claude Fable 5.2 vs Opus 5.5: pricing, coding and API guide',
    tag: 'AI workflow',
    status: 'PUBLISHED',
    publishedAt: '2026-11-13T00:56:26.078Z',
    updatedAt: '2026-11-29T06:03:30.000Z',
    excerpt:
      'Claude Fable 5.2 ($8/$40, up to 30% faster than 5.1) vs Opus 5.5: coding benchmarks, breaking API changes and best uses in Claude Code and Next.js.',
  },
  {
    slug: 'wordpress-news-october-2026',
    title: 'WordPress news, October 2026: security patches and 7.2',
    tag: 'WordPress',
    status: 'PUBLISHED',
    publishedAt: '2026-10-05T05:00:00.000Z',
    updatedAt: '2026-11-29T06:03:30.000Z',
    excerpt:
      'WordPress October 2026 roundup: security releases 7.0.2, 7.1.1 and 7.1.2 (wp2shell, Comment2Shell), 7.1 changes, 7.2 plans and the WP Engine ruling.',
  },
  {
    slug: 'redirect-maps-wordpress-to-nextjs',
    title: 'Redirect maps for a WordPress to Next.js migration',
    tag: 'Migration',
    status: 'PUBLISHED',
    publishedAt: '2026-09-30T16:00:00.000Z',
    updatedAt: '2026-10-04T03:27:38.521Z',
    excerpt:
      'How I plan the redirect layer so a group of sites can change platforms without breaking the URLs that people and search engines already use.',
  },
  {
    slug: 'migrating-20-wordpress-sites-to-nextjs-without-losing-seo',
    title: 'Migrating 20+ WordPress sites to Next.js without losing SEO',
    tag: 'Migration',
    status: 'DRAFT',
    excerpt: '[Excerpt]',
  },
  {
    slug: 'bulk-redirects-at-the-edge-with-cloudflare-and-vercel',
    title: 'Bulk redirects at the edge with Cloudflare and Vercel',
    tag: 'Infrastructure',
    status: 'DRAFT',
    excerpt: '[Excerpt]',
  },
  {
    slug: 'my-claude-code-setup-subagents-skills-and-mcp',
    title: 'My Claude Code setup: subagents, skills and MCP',
    tag: 'AI workflow',
    status: 'DRAFT',
    excerpt: '[Excerpt]',
  },
  {
    slug: 'two-reviewers-one-pr-claude-code-and-codex-reviews',
    title: 'Two reviewers, one PR: Claude Code and Codex reviews',
    tag: 'AI workflow',
    status: 'DRAFT',
    excerpt: '[Excerpt]',
  },
  {
    slug: 'contact-form-7-to-iterable',
    title: 'Sending Contact Form 7 leads to Iterable without SMTP',
    tag: 'WordPress',
    status: 'DRAFT',
    updatedAt: '2026-10-04T03:27:38.539Z',
    excerpt: '[Excerpt]',
  },
  {
    slug: 'budget-app-accounts',
    title: 'I built an accounts feature for my budget app, then simplified it',
    tag: 'Product',
    status: 'DRAFT',
    updatedAt: '2026-10-04T03:27:38.542Z',
    excerpt: '[Excerpt]',
  },
  {
    slug: 'self-hosting-on-coolify',
    title: 'Self-hosting Next.js and Postgres on a VPS with Coolify',
    tag: 'Infrastructure',
    status: 'DRAFT',
    updatedAt: '2026-10-04T03:27:38.546Z',
    excerpt: '[Excerpt]',
  },
  {
    slug: 'claude-code-setup',
    title: 'My Claude Code setup: CLAUDE.md, subagents and review loops',
    tag: 'AI workflow',
    status: 'DRAFT',
    updatedAt: '2026-10-04T03:27:38.548Z',
    excerpt: '[Excerpt]',
  },
];

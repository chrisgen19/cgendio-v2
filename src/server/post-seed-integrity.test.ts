import {existsSync, readFileSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import {posts} from '../../prisma/seed-data/posts';

/*
 * House rules for the post bodies in prisma/seed-data/posts, checked by machine rather than by eye: no em or en dashes
 * (CLAUDE.md), and no link that would leave the page over plain http. Bodies are optional, so posts without one (v1's
 * title-only drafts, which seed PLACEHOLDER_BODY) are skipped rather than failed.
 */
const NEON_SLUG = 'gemini-4-neon-developer-guide';
const GPT_6_2_SLUG = 'gpt-6-2-astra-sol-developer-guide';
const WP_7_2_SLUG = 'wordpress-7-2-gutenberg-developer-guide';
const bodyPath = (slug: string) => new URL(`../../prisma/seed-data/posts/${slug}.md`, import.meta.url);
const withBodies = posts.filter((post) => existsSync(bodyPath(post.slug)));

/**
 * The guarded post metadata updates in a migration folder: each `UPDATE "posts" SET <field> = <to>, updated_at = ...
 * WHERE slug = ... AND <field> = <from>`, with SQL quoting undone and updated_at as an ISO string.
 */
const readMigrationUpdates = (folder: string) => {
  const sql = readFileSync(new URL(`../../prisma/migrations/${folder}/migration.sql`, import.meta.url), 'utf8');
  const unquote = (value: string) => value.replaceAll("''", "'");
  return [
    ...sql.matchAll(
      /UPDATE "posts"\s+SET "(title|excerpt)" = '((?:[^']|'')+)',\s+"updated_at" = TIMESTAMP '([^']+)'\s+WHERE "slug" = '([^']+)'\s+AND "\1" = '((?:[^']|'')+)';/g,
    ),
  ].map(([, field, to = '', updatedAt = '', slug = '', from = '']) => ({
    field: field as 'title' | 'excerpt',
    from: unquote(from),
    to: unquote(to),
    updatedAt: `${updatedAt.replace(' ', 'T')}.000Z`,
    slug,
  }));
};

const NEON_CTR_MIGRATION = '20261213015342_post_gemini_4_neon_ctr_metadata';
const HYDROGEN_CTR_MIGRATION = '20261213021135_post_gemini_4_hydrogen_ctr_metadata';
const HYDROGEN_SLUG = 'gemini-4-hydrogen-developer-guide';

/** Every em or en dash in `text`. CLAUDE.md bans both in anything written for the site. */
export const findDashes = (text: string) => text.match(/[–—]/g) ?? [];

/**
 * Link targets that leave the page over plain http, from both Markdown links and bare autolinks. Site-relative and
 * in-page links are fine.
 */
export const findInsecureLinks = (text: string) => {
  const markdown = [...text.matchAll(/\]\(([^)\s]+)/g)].map((match) => match[1] ?? '');
  const autolinks = [...text.matchAll(/<((?:https?|ftp):\/\/[^>\s]+)>/g)].map((match) => match[1] ?? '');
  return [...markdown, ...autolinks].filter((url) => !url.startsWith('https://') && !url.startsWith('/') && !url.startsWith('#'));
};

describe('findDashes', () => {
  it('finds an em dash and an en dash', () => {
    expect(findDashes('a — b and 1–2')).toEqual(['—', '–']);
  });

  it('leaves hyphens alone, including the double hyphen in a quoted comment', () => {
    expect(findDashes('all models -- including Neon -- make errors, cost-per-task')).toEqual([]);
  });
});

describe('findInsecureLinks', () => {
  it('flags a plain http link', () => {
    expect(findInsecureLinks('[a](http://example.test/p)')).toEqual(['http://example.test/p']);
  });

  it('accepts https, site-relative and in-page links', () => {
    expect(findInsecureLinks('[a](https://x.test) [b](/writing/post) [c](#sources)')).toEqual([]);
  });

  it('flags a bare autolink that is not https', () => {
    expect(findInsecureLinks('see <http://example.test/p> and <https://ok.test>')).toEqual(['http://example.test/p']);
  });
});

describe('seeded post metadata', () => {
  it('uses no em or en dashes in any title or excerpt', () => {
    const offenders = posts.flatMap((post) => [
      ...findDashes(post.title).map(() => `${post.slug} title`),
      ...findDashes(post.excerpt).map(() => `${post.slug} excerpt`),
    ]);
    expect(offenders).toEqual([]);
  });

  it('keeps every published post within SERP title (<= 60) and description (<= 155) limits', () => {
    const published = posts.filter((post) => post.status === 'PUBLISHED');
    expect(published.length).toBeGreaterThan(0);
    for (const post of published) {
      expect(post.title.length, `${post.slug} title (${post.title.length})`).toBeLessThanOrEqual(60);
      expect(post.excerpt.length, `${post.slug} excerpt (${post.excerpt.length})`).toBeLessThanOrEqual(155);
    }
  });
});

describe('seeded post bodies', () => {
  // A guard, not a count: a filter typo must not empty the loop below
  it('cover more than one post', () => {
    expect(withBodies.length).toBeGreaterThan(1);
  });

  describe.each(withBodies)('$slug', (post) => {
    const body = readFileSync(bodyPath(post.slug), 'utf8');

    it('uses no em or en dashes', () => {
      expect(findDashes(body)).toEqual([]);
    });

    it('links only over https', () => {
      expect(findInsecureLinks(body)).toEqual([]);
    });
  });
});

describe('the Gemini 4 Neon post', () => {
  const post = posts.find((candidate) => candidate.slug === NEON_SLUG);

  it('is seeded as published, with the publish timestamp and SEO metadata revision timestamp', () => {
    expect(post?.status).toBe('PUBLISHED');
    expect(post).toMatchObject({publishedAt: '2026-11-22T14:04:58.003Z', updatedAt: '2026-12-13T01:53:42.000Z'});
  });

  it('carries the agreed title, tag and excerpt', () => {
    expect(post?.title).toBe('Gemini 4 Neon vs Carbon vs Hydrogen vs Argon: which to use');
    expect(post?.tag).toBe('AI workflow');
    expect(post?.excerpt).toBe(
      "Which Gemini 4 model should you use? Neon, Carbon, Hydrogen and Argon compared on price, benchmarks, speed and cost per task, and the one I'd pick.",
    );
  });

  it('has a body file at its slug', () => {
    expect(existsSync(bodyPath(NEON_SLUG))).toBe(true);
  });
});

describe('Gemini 4 SEO metadata migration', () => {
  const updates = readMigrationUpdates('20261129045930_post_gemini_4_seo_metadata');

  const previousMetadata: Record<string, {title: string; excerpt: string}> = {
    'gemini-4-neon-developer-guide': {
      title: 'Gemini 4 Neon for developers: which Gemini 4 model to pick, and what it really costs',
      excerpt:
        "Google shipped four Gemini 4 models in six weeks. What Neon costs per task next to Hydrogen and Carbon, what changes in your code when you switch, what developers on Hacker News make of it, and which one I'd point a project at.",
    },
    'gemini-4-hydrogen-developer-guide': {
      title: "Gemini 4 Hydrogen for developers: performance, cost, and how I'd use it",
      excerpt:
        "How fast Google's Gemini 4 Hydrogen really is, what it costs next to 3.8 Flash, Claude Haiku 5.5 and Sonnet 5.5, what developers on Hacker News and X make of it, and how I'd wire it into a Next.js app with the AI SDK.",
    },
  };

  // Both guides were retitled again by later migrations, so their values must match what those guard on instead
  const later = [NEON_CTR_MIGRATION, HYDROGEN_CTR_MIGRATION].flatMap((folder) => readMigrationUpdates(folder).map((update) => ({...update, folder})));

  it('guards on the previous values and updates both Gemini 4 guides to their seeded values, or to what a later migration guards on', () => {
    expect(updates).toHaveLength(4);
    for (const {slug, field, from, to, updatedAt} of updates) {
      expect(from, `${slug} previous ${field}`).toBe(previousMetadata[slug]?.[field]);
      const next = later.find((candidate) => candidate.slug === slug && candidate.field === field);
      if (next) {
        expect(next.from, `${slug} ${field} chains into ${next.folder}`).toBe(to);
        continue;
      }
      const seeded = posts.find((candidate) => candidate.slug === slug);
      expect(seeded?.[field], `${slug} ${field}`).toBe(to);
      expect(seeded?.updatedAt, `${slug} updatedAt`).toBe(updatedAt);
    }
  });
});

describe('the GPT-6.2 Astra and Sol post', () => {
  const post = posts.find((candidate) => candidate.slug === GPT_6_2_SLUG);

  it('is seeded as published, with the publish timestamp and SEO metadata revision timestamp', () => {
    expect(post?.status).toBe('PUBLISHED');
    expect(post).toMatchObject({publishedAt: '2026-11-23T00:00:00.000Z', updatedAt: '2026-11-29T06:03:30.000Z'});
  });

  it('carries the agreed title, tag and excerpt', () => {
    expect(post?.title).toBe('GPT-6.2 Astra vs Sol: pricing, benchmarks and Responses API');
    expect(post?.tag).toBe('AI workflow');
    expect(post?.excerpt).toBe(
      'OpenAI GPT-6.2 Astra ($8/$40) vs Sol ($2/$10): per-task cost, reasoning effort dial, Responses API caching changes and when Astra is worth 4x Sol.',
    );
  });

  it('has a body file at its slug', () => {
    expect(existsSync(bodyPath(GPT_6_2_SLUG))).toBe(true);
  });
});

describe('the WordPress 7.2 and Gutenberg post', () => {
  const post = posts.find((candidate) => candidate.slug === WP_7_2_SLUG);

  it('is seeded as published, with the publish timestamp and SEO metadata revision timestamp', () => {
    expect(post?.status).toBe('PUBLISHED');
    expect(post).toMatchObject({publishedAt: '2026-11-26T22:38:36.049Z', updatedAt: '2026-11-29T06:03:30.000Z'});
  });

  it('carries the agreed title, tag and excerpt', () => {
    expect(post?.title).toBe('WordPress 7.2 and Gutenberg: what ships and what breaks');
    expect(post?.tag).toBe('WordPress');
    expect(post?.excerpt).toBe(
      'WordPress 7.2 ships December 8 with a DataForm inspector, inline SVG icons and PHP 8.6. What lands, what got pulled and the breaking changes to check.',
    );
  });

  it('has a body file at its slug', () => {
    expect(existsSync(bodyPath(WP_7_2_SLUG))).toBe(true);
  });
});

describe('remaining posts SEO metadata migration', () => {
  const updates = readMigrationUpdates('20261129060330_post_remaining_seo_metadata');

  const previousMetadata: Record<string, {title: string; excerpt: string}> = {
    'wordpress-7-2-gutenberg-developer-guide': {
      title: "WordPress 7.2 and Gutenberg for developers: what's shipping, what's delayed, and what breaks",
      excerpt:
        'WordPress 7.2 lands December 8 with inline SVG admin icons, a DataForm inspector, client-side media in the Media Library, and Gutenberg 23.7 to 24.3. What actually ships, what got pulled (Secrets API, React 19 in core, real-time collaboration), and the CSS, JS and PHP breaking changes to check first.',
    },
    'gpt-6-2-astra-sol-developer-guide': {
      title: 'GPT-6.2 Astra and Sol for developers: when Astra is worth 4x Sol, and what changes in the Responses API',
      excerpt:
        "OpenAI shipped GPT-6.2 Astra ($8/$40) and Sol ($2/$10) on November 17. What they cost per task, the Responses API caching and reasoning changes that break old habits, what Hacker News developers make of both, and how I'd wire them into a Next.js app.",
    },
    'claude-fable-5-2-developer-guide': {
      title: "Claude Fable 5.2 for developers: what's new, what people are saying, and how I'd use it",
      excerpt:
        "What changed in Claude Fable 5.2, what developers on Hacker News and X make of it, and how I'd wire it into a Next.js app, Claude Code and agent workflows, including when Opus 5.5 is the better pick.",
    },
    'wordpress-news-october-2026': {
      title: "WordPress news, October 2026: what to patch and what's coming in 7.2",
      excerpt:
        'A roundup of the last three months for people who look after WordPress sites: three core security releases, a backdoor that rebuilds itself, what 7.1 shipped, what 7.2 plans, the WP Engine ruling, and what developers are saying about it.',
    },
  };

  it('guards on the previous values and updates all four posts to match their seeded title, excerpt and updatedAt', () => {
    expect(updates).toHaveLength(8);
    for (const {slug, field, from, to, updatedAt} of updates) {
      expect(from, `${slug} previous ${field}`).toBe(previousMetadata[slug]?.[field]);
      const seeded = posts.find((candidate) => candidate.slug === slug);
      expect(seeded?.[field], `${slug} ${field}`).toBe(to);
      expect(seeded?.updatedAt, `${slug} updatedAt`).toBe(updatedAt);
    }
  });
});

describe('Gemini 4 Neon CTR metadata migration', () => {
  const updates = readMigrationUpdates(NEON_CTR_MIGRATION);

  it('guards on the previous Neon title and excerpt and updates them to the seeded values and updatedAt', () => {
    const previous = {
      title: 'Gemini 4 Neon vs Carbon and Hydrogen: pricing and benchmarks',
      excerpt:
        'Gemini 4 Neon ($3/$15, paid tier only) vs Carbon, Hydrogen and Argon: per-task cost, coding benchmarks, API changes and which Gemini 4 model to pick.',
    };
    expect(updates).toHaveLength(2);
    const seeded = posts.find((candidate) => candidate.slug === NEON_SLUG);
    for (const {slug, field, from, to, updatedAt} of updates) {
      expect(slug).toBe(NEON_SLUG);
      expect(from, `previous ${field}`).toBe(previous[field]);
      expect(seeded?.[field], field).toBe(to);
      expect(seeded?.updatedAt, 'updatedAt').toBe(updatedAt);
    }
  });
});

describe('Gemini 4 Hydrogen CTR metadata migration', () => {
  const updates = readMigrationUpdates(HYDROGEN_CTR_MIGRATION);

  it('guards on the previous Hydrogen title and excerpt and updates them to the seeded values and updatedAt', () => {
    const previous = {
      title: 'Gemini 4 Hydrogen: features, pricing and speed vs 3.8 Flash',
      excerpt:
        'Google Gemini 4 Hydrogen features, pricing ($1.50/$7.50, free tier) and speed vs 3.8 Flash, Argon and Haiku 5.5, plus Search and Next.js AI SDK code.',
    };
    expect(updates).toHaveLength(2);
    const seeded = posts.find((candidate) => candidate.slug === HYDROGEN_SLUG);
    expect(seeded).toMatchObject({title: 'Is Gemini 4 Hydrogen good? Speed, benchmarks and pricing', publishedAt: '2026-11-14T03:44:29.753Z'});
    for (const {slug, field, from, to, updatedAt} of updates) {
      expect(slug).toBe(HYDROGEN_SLUG);
      expect(from, `previous ${field}`).toBe(previous[field]);
      expect(seeded?.[field], field).toBe(to);
      expect(seeded?.updatedAt, 'updatedAt').toBe(updatedAt);
    }
  });
});

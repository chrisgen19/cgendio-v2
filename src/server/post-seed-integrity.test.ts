import {existsSync, readFileSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import {posts} from '../../prisma/seed-data/posts';

/*
 * House rules for the post bodies in prisma/seed-data/posts, checked by machine rather than by eye: no em or en dashes
 * (CLAUDE.md), and no link that would leave the page over plain http. Bodies are optional, so posts without one (v1's
 * title-only drafts, which seed PLACEHOLDER_BODY) are skipped rather than failed.
 */
const NEON_SLUG = 'gemini-4-neon-developer-guide';
const bodyPath = (slug: string) => new URL(`../../prisma/seed-data/posts/${slug}.md`, import.meta.url);
const withBodies = posts.filter((post) => existsSync(bodyPath(post.slug)));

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

  it('is seeded as published, with the timestamps the production admin stamped', () => {
    expect(post?.status).toBe('PUBLISHED');
    expect(post).toMatchObject({publishedAt: '2026-11-22T14:04:58.003Z', updatedAt: '2026-11-22T14:04:58.005Z'});
  });

  it('carries the agreed title, tag and excerpt', () => {
    expect(post?.title).toBe('Gemini 4 Neon vs Carbon and Hydrogen: pricing and benchmarks');
    expect(post?.tag).toBe('AI workflow');
    expect(post?.excerpt).toBe(
      'Gemini 4 Neon ($3/$15, paid tier only) vs Carbon, Hydrogen and Argon: per-task cost, coding benchmarks, API changes and which Gemini 4 model to pick.',
    );
  });

  it('has a body file at its slug', () => {
    expect(existsSync(bodyPath(NEON_SLUG))).toBe(true);
  });
});

describe('Gemini 4 SEO metadata migration', () => {
  const sql = readFileSync(new URL('../../prisma/migrations/20261129045930_post_gemini_4_seo_metadata/migration.sql', import.meta.url), 'utf8');
  const unquote = (value: string) => value.replaceAll("''", "'");
  const updates = [
    ...sql.matchAll(
      /UPDATE "posts"\s+SET "(title|excerpt)" = '((?:[^']|'')+)',\s+"updated_at" = CURRENT_TIMESTAMP\s+WHERE "slug" = '([^']+)'\s+AND "\1" = '((?:[^']|'')+)';/g,
    ),
  ].map(([, field, to = '', slug = '']) => ({field: field as 'title' | 'excerpt', to: unquote(to), slug}));

  it('updates both Gemini 4 guides to match their seeded title and excerpt', () => {
    expect(updates).toHaveLength(4);
    for (const {slug, field, to} of updates) {
      const seeded = posts.find((candidate) => candidate.slug === slug);
      expect(seeded?.[field], `${slug} ${field}`).toBe(to);
    }
  });
});

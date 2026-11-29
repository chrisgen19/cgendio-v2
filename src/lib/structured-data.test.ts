import {describe, expect, it} from 'vitest';
import type {PageCopy, Post, PostDetail} from '@/server/content';
import {articleModifiedAt, blogJsonLd, postJsonLd} from './structured-data';

const copy = {'about.name': 'Chris Diomampo', 'blog.lede': 'Notes on Next.js and WordPress.'} as PageCopy;

const post: Post = {
  slug: 'sample-post',
  title: 'Sample post',
  tag: 'Next.js',
  date: '2026-11-26',
  publishedAt: '2026-11-26T22:38:36.049Z',
  readMinutes: 5,
  excerpt: 'A short summary.',
};

const postDetail: PostDetail = {
  ...post,
  body: 'Body text.',
  coverImageUrl: null,
  updatedAt: '2026-11-29T06:03:30.000Z',
};

describe('postJsonLd', () => {
  it('emits full ISO datePublished and dateModified matching the stored timestamps', () => {
    const graph = postJsonLd(postDetail, copy)['@graph'];
    const article = graph[0];
    const trail = graph[1];

    expect(article).toMatchObject({
      '@type': 'BlogPosting',
      '@id': expect.stringMatching(/\/writing\/sample-post#article$/),
      headline: postDetail.title,
      description: postDetail.excerpt,
      datePublished: postDetail.publishedAt,
      dateModified: postDetail.updatedAt,
      articleSection: postDetail.tag,
      keywords: postDetail.tag,
      author: {'@type': 'Person', name: 'Chris Diomampo'},
      isPartOf: {'@id': expect.stringMatching(/\/writing#blog$/)},
    });
    expect(trail).toMatchObject({'@type': 'BreadcrumbList'});
  });

  it('clamps dateModified to datePublished when updatedAt precedes a future publishedAt', () => {
    const scheduled: PostDetail = {
      ...postDetail,
      publishedAt: '2026-11-30T16:00:00.000Z',
      updatedAt: '2026-11-29T10:00:00.000Z',
    };
    expect(articleModifiedAt(scheduled)).toBe(scheduled.publishedAt);
    expect(postJsonLd(scheduled, copy)['@graph'][0]).toMatchObject({
      datePublished: scheduled.publishedAt,
      dateModified: scheduled.publishedAt,
    });
  });
});

describe('blogJsonLd', () => {
  it('emits full ISO datePublished on each listed BlogPosting entry', () => {
    const blog = blogJsonLd(copy, [post])['@graph'][0];
    expect(blog).toMatchObject({
      '@type': 'Blog',
      blogPost: [
        {
          '@type': 'BlogPosting',
          '@id': expect.stringMatching(/\/writing\/sample-post#article$/),
          headline: post.title,
          datePublished: post.publishedAt,
        },
      ],
    });
  });
});

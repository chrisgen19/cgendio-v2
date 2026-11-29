import {describe, expect, it} from 'vitest';
import {MAX_SERP_TITLE, ogCardPath, pageMetadata, postTitle, SITE_NAME} from './metadata';

describe('pageMetadata', () => {
  it('advertises the Markdown version only when asked', () => {
    const types = (markdown?: boolean) =>
      pageMetadata({title: 'A post', description: 'About it.', path: '/writing/a-post', markdown}).alternates?.types;
    expect(types(true)).toMatchObject({'text/markdown': '/writing/a-post.md'});
    expect(types()).not.toHaveProperty('text/markdown');
    // The feed link stays either way: a route's alternates replace the root layout's
    expect(types(true)).toHaveProperty('application/rss+xml');
    expect(types()).toHaveProperty('application/rss+xml');
  });
});

describe('postTitle', () => {
  const maxTemplated = MAX_SERP_TITLE - SITE_NAME.length - 3;

  it('keeps the layout suffix when the full title fits within MAX_SERP_TITLE', () => {
    const fits = 'x'.repeat(maxTemplated);
    expect(postTitle(fits)).toBe(fits);
  });

  it('omits the layout suffix via {absolute} once the suffix would exceed MAX_SERP_TITLE', () => {
    const tooLong = 'x'.repeat(maxTemplated + 1);
    expect(postTitle(tooLong)).toEqual({absolute: tooLong});
  });
});

describe('ogCardPath', () => {
  it('is the generated card under the page', () => {
    expect(ogCardPath('/projects/access-hire')).toBe('/projects/access-hire/opengraph-image/card');
  });
});

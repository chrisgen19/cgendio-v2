import {describe, expect, it} from 'vitest';
import {MAX_SERP_TITLE, ogCardPath, pageMetadata, postTitle, TITLE_TEMPLATE} from './metadata';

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
  const render = (title: string) => {
    const result = postTitle(title);
    return typeof result === 'string' ? TITLE_TEMPLATE.replace('%s', result) : result.absolute;
  };

  it('keeps the layout suffix on a post title of MAX_SERP_TITLE characters or fewer', () => {
    const fits = 'x'.repeat(MAX_SERP_TITLE);
    expect(postTitle(fits)).toBe(fits);
    expect(render(fits)).toBe(`${fits} · Chris Diomampo`);
  });

  it('omits the layout suffix via {absolute} once the post title alone is longer than MAX_SERP_TITLE', () => {
    const tooLong = 'x'.repeat(MAX_SERP_TITLE + 1);
    expect(postTitle(tooLong)).toEqual({absolute: tooLong});
    expect(render(tooLong)).toBe(tooLong);
  });
});

describe('ogCardPath', () => {
  it('is the generated card under the page', () => {
    expect(ogCardPath('/projects/access-hire')).toBe('/projects/access-hire/opengraph-image/card');
  });
});

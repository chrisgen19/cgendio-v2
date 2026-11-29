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

  const suffixLength = TITLE_TEMPLATE.replace('%s', '').length;
  const maxTemplated = MAX_SERP_TITLE - suffixLength;

  it('keeps the layout suffix when the rendered title fits within MAX_SERP_TITLE', () => {
    const fits = 'x'.repeat(maxTemplated);
    expect(postTitle(fits)).toBe(fits);
    expect(render(fits)).toHaveLength(MAX_SERP_TITLE);
  });

  it('omits the layout suffix via {absolute} once the rendered title would exceed MAX_SERP_TITLE', () => {
    const tooLong = 'x'.repeat(maxTemplated + 1);
    expect(postTitle(tooLong)).toEqual({absolute: tooLong});
    expect(render(tooLong)).toBe(tooLong);
  });
});

describe('ogCardPath', () => {
  it('is the generated card under the page', () => {
    expect(ogCardPath('/projects/access-hire')).toBe('/projects/access-hire/opengraph-image/card');
  });
});

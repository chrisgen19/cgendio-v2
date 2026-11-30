import {runInNewContext} from 'node:vm';
import {describe, expect, it} from 'vitest';
import {ANALYTICS_OPT_OUT_KEY, INTERNAL_COOKIE} from './analytics';
import {CLARITY_READY, clarityPageTags, clarityScript} from './clarity';

const ID = 'zc88qmno9y';

type RunOptions = {
  pathname?: string;
  cookie?: string;
  webdriver?: boolean;
  storage?: Record<string, string> | (() => never);
};

/** Runs the loader against a fake browser: what it queued for clarity.js and which script tag it inserted, if any. */
const run = ({pathname = '/', cookie = '', webdriver = false, storage = {}}: RunOptions = {}) => {
  const inserted: Array<{src?: string; async?: number}> = [];
  const firstScript = {parentNode: {insertBefore: (tag: {src?: string}) => inserted.push(tag)}};
  const document = {cookie, createElement: () => ({}), getElementsByTagName: () => [firstScript]};
  const dispatched: string[] = [];
  const window: Record<string, unknown> = {dispatchEvent: (event: {type: string}) => dispatched.push(event.type)};
  const Event = class {
    constructor(readonly type: string) {}
  };
  const context: Record<string, unknown> = {window, document, location: {pathname}, navigator: {webdriver}, Event};
  if (typeof storage === 'function') {
    Object.defineProperty(context, 'localStorage', {get: storage});
  } else {
    context.localStorage = {getItem: (key: string) => storage[key] ?? null};
  }
  runInNewContext(clarityScript(ID), context);
  const queue = (window.clarity as {q?: IArguments[]} | undefined)?.q ?? [];
  return {inserted, queued: queue.map((entry) => Array.from(entry)), dispatched};
};

describe('clarityScript', () => {
  it("loads the project's tag on a public page", () => {
    expect(run().inserted).toEqual([{async: 1, src: `https://www.clarity.ms/tag/${ID}`}]);
  });

  it('denies both storage types, so Clarity runs without cookies', () => {
    expect(run().queued).toEqual([['consentv2', {ad_Storage: 'denied', analytics_Storage: 'denied'}]]);
  });

  it.each(['/admin', '/admin/posts', '/sign-in', '/preview/post/x'])('loads nothing on %s', (pathname) => {
    expect(run({pathname})).toEqual({inserted: [], queued: [], dispatched: []});
  });

  it("loads nothing in the owner's browser", () => {
    expect(run({cookie: `theme=dark; ${INTERNAL_COOKIE}=1`})).toEqual({inserted: [], queued: [], dispatched: []});
  });

  it('announces itself once window.clarity exists, so page tags set at hydration can follow', () => {
    expect(run().dispatched).toEqual([CLARITY_READY]);
  });

  it('does not match a cookie whose name only ends the same way', () => {
    expect(run({cookie: `x${INTERNAL_COOKIE}=1`}).inserted).toHaveLength(1);
  });

  it('loads nothing when navigator.webdriver is true', () => {
    expect(run({webdriver: true})).toEqual({inserted: [], queued: [], dispatched: []});
  });

  it.each(['1', 'true'])('loads nothing when localStorage opt-out is %j', (value) => {
    expect(run({storage: {[ANALYTICS_OPT_OUT_KEY]: value}})).toEqual({inserted: [], queued: [], dispatched: []});
  });

  it.each(['0', 'false', ''])('still loads Clarity when localStorage opt-out is %j', (value) => {
    expect(run({storage: {[ANALYTICS_OPT_OUT_KEY]: value}}).inserted).toHaveLength(1);
  });

  it('still loads Clarity when reading localStorage throws', () => {
    expect(
      run({
        storage: () => {
          throw new Error('SecurityError');
        },
      }).inserted,
    ).toHaveLength(1);
  });
});

describe('clarityPageTags', () => {
  it.each([
    ['/', {page_type: 'home'}],
    ['/projects/access-hire', {page_type: 'case_study', project: 'access-hire'}],
    ['/writing', {page_type: 'blog'}],
    ['/writing/', {page_type: 'blog'}],
    ['/writing/redirect-maps-wordpress-to-nextjs', {page_type: 'post', post: 'redirect-maps-wordpress-to-nextjs'}],
    ['/contact', {page_type: 'contact'}],
    ['/projects', {page_type: 'other'}],
    ['/design-lab/fresh-fruit', {page_type: 'other'}],
  ])('%s is tagged %j', (pathname, tags) => {
    expect(clarityPageTags(pathname)).toEqual(tags);
  });

  it.each([
    ['?tag=wordpress', {page_type: 'blog', blog_tag: 'wordpress'}],
    ['?tag=nextjs&page=2', {page_type: 'blog', blog_tag: 'nextjs'}],
    ['?page=2', {page_type: 'blog'}],
    ['', {page_type: 'blog'}],
  ])('/writing%s is tagged %j', (search, tags) => {
    expect(clarityPageTags('/writing', search)).toEqual(tags);
  });

  it('ignores a query outside the blog index', () => {
    expect(clarityPageTags('/writing/a-post', 'tag=wordpress')).toEqual({page_type: 'post', post: 'a-post'});
    expect(clarityPageTags('/', 'tag=wordpress')).toEqual({page_type: 'home'});
  });
});

import {runInNewContext} from 'node:vm';
import {afterEach, describe, expect, it} from 'vitest';
import {ANALYTICS_OPT_OUT_KEY, gaConfigScript, INTERNAL_COOKIE, internalCookie, track, trackParams} from './analytics';

const ID = 'G-TEST000000';

describe('track', () => {
  const global = globalThis as {window?: unknown};

  afterEach(() => {
    delete global.window;
  });

  it('sends the event through gtag once the tag has loaded', () => {
    const calls: unknown[][] = [];
    global.window = {gtag: (...args: unknown[]) => calls.push(args)};
    track('generate_lead', {form_topic: 'Next.js & React'});
    expect(calls).toEqual([['event', 'generate_lead', {form_topic: 'Next.js & React'}]]);
  });

  it('sends no params object when there are none', () => {
    const calls: unknown[][] = [];
    global.window = {gtag: (...args: unknown[]) => calls.push(args)};
    track('cv_download');
    expect(calls).toEqual([['event', 'cv_download', {}]]);
  });

  it('does nothing before gtag has loaded', () => {
    global.window = {};
    expect(() => track('cv_download')).not.toThrow();
  });

  it('sends the event to Clarity too, with each param as a tag set before it', () => {
    const calls: unknown[][] = [];
    global.window = {clarity: (...args: unknown[]) => calls.push(args)};
    track('generate_lead', {form_topic: 'NEXTJS'});
    expect(calls).toEqual([
      ['set', 'form_topic', 'NEXTJS'],
      ['event', 'generate_lead'],
    ]);
  });

  it('sends to both when both tags are on the page', () => {
    const gtag: unknown[][] = [];
    const clarity: unknown[][] = [];
    global.window = {gtag: (...args: unknown[]) => gtag.push(args), clarity: (...args: unknown[]) => clarity.push(args)};
    track('cv_download');
    expect(gtag).toEqual([['event', 'cv_download', {}]]);
    expect(clarity).toEqual([['event', 'cv_download']]);
  });

  it('does nothing on the server', () => {
    expect(() => track('cv_download')).not.toThrow();
  });
});

describe('trackParams', () => {
  it('turns data-track-* attributes into snake_case params', () => {
    expect(trackParams({track: 'contact_email', trackMethod: 'mailto', trackFormTopic: 'WordPress'})).toEqual({
      method: 'mailto',
      form_topic: 'WordPress',
    });
  });

  it('ignores other data attributes and empty values', () => {
    expect(trackParams({track: 'cv_download', state: 'open', trackMethod: undefined})).toEqual({});
  });
});

describe('internalCookie', () => {
  it('lasts a year on the whole site and is Secure on https', () => {
    expect(internalCookie(true)).toBe(`${INTERNAL_COOKIE}=1; Path=/; Max-Age=31536000; SameSite=Lax; Secure`);
  });

  it('drops Secure on http, so local builds can still set it', () => {
    expect(internalCookie(false)).toBe(`${INTERNAL_COOKIE}=1; Path=/; Max-Age=31536000; SameSite=Lax`);
  });
});

describe('gaConfigScript', () => {
  type RunOptions = {
    cookie?: string;
    pathname?: string;
    webdriver?: boolean;
    storage?: Record<string, string> | (() => never);
    setUp?: (window: Record<string, unknown>) => void;
  };

  /** Runs the config script against a fake browser and returns what it queued for gtag.js and injected into the DOM. */
  const run = ({cookie = '', pathname = '/', webdriver = false, storage = {}, setUp}: RunOptions = {}) => {
    const inserted: Array<{src?: string; async?: boolean}> = [];
    const firstScript = {parentNode: {insertBefore: (tag: {src?: string; async?: boolean}) => inserted.push(tag)}};
    const document = {cookie, createElement: () => ({}), getElementsByTagName: () => [firstScript]};
    const window: Record<string, unknown> = {};
    setUp?.(window);
    const context: Record<string, unknown> = {window, location: {pathname}, document, navigator: {webdriver}};
    if (typeof storage === 'function') {
      Object.defineProperty(context, 'localStorage', {get: storage});
    } else {
      context.localStorage = {getItem: (key: string) => storage[key] ?? null};
    }
    runInNewContext(gaConfigScript(ID), context);
    const queued = ((window.dataLayer as IArguments[] | undefined) ?? []).map((entry) => Array.from(entry));
    return {window, queued, inserted};
  };

  it('configures the measurement id and injects gtag.js for a normal visitor', () => {
    const {queued, inserted} = run({cookie: 'theme=dark'});
    expect(queued.find(([command]) => command === 'config')).toEqual(['config', ID, {}]);
    expect(inserted).toEqual([{async: true, src: `https://www.googletagmanager.com/gtag/js?id=${ID}`}]);
  });

  it('marks the traffic internal when the admin cookie is there', () => {
    const {queued} = run({cookie: `theme=dark; ${INTERNAL_COOKIE}=1`});
    expect(queued.find(([command]) => command === 'config')).toEqual(['config', ID, {traffic_type: 'internal'}]);
  });

  it('does not match a cookie whose name only ends the same way', () => {
    const {queued} = run({cookie: `x${INTERNAL_COOKIE}=1`});
    expect(queued.find(([command]) => command === 'config')).toEqual(['config', ID, {}]);
  });

  it('skips defining gtag and loading gtag.js when navigator.webdriver is true', () => {
    const {window, queued, inserted} = run({webdriver: true});
    expect(window[`ga-disable-${ID}`]).toBe(true);
    expect(window.gtag).toBeUndefined();
    expect(window.dataLayer).toBeUndefined();
    expect(queued).toEqual([]);
    expect(inserted).toEqual([]);
  });

  it.each(['1', 'true'])('skips defining gtag and loading gtag.js when localStorage opt-out is %j', (value) => {
    const {window, queued, inserted} = run({storage: {[ANALYTICS_OPT_OUT_KEY]: value}});
    expect(window[`ga-disable-${ID}`]).toBe(true);
    expect(window.gtag).toBeUndefined();
    expect(window.dataLayer).toBeUndefined();
    expect(queued).toEqual([]);
    expect(inserted).toEqual([]);
  });

  it.each(['0', 'false', ''])('keeps tracking when localStorage opt-out is %j', (value) => {
    const {queued, inserted} = run({storage: {[ANALYTICS_OPT_OUT_KEY]: value}});
    expect(queued.find(([command]) => command === 'config')).toEqual(['config', ID, {}]);
    expect(inserted).toHaveLength(1);
  });

  it('still tracks normal visitors when reading localStorage throws', () => {
    const {queued, inserted} = run({
      storage: () => {
        throw new Error('SecurityError');
      },
    });
    expect(queued.find(([command]) => command === 'config')).toEqual(['config', ID, {}]);
    expect(inserted).toHaveLength(1);
  });

  it('installs the opt-out and skips gtag on untracked pages', () => {
    const {window, queued, inserted} = run({pathname: '/admin'});
    expect(window[`ga-disable-${ID}`]).toBe(true);
    expect(window.gtag).toBeUndefined();
    expect(queued).toEqual([]);
    expect(inserted).toEqual([]);
  });

  it('still skips gtag for webdriver even when another script owns ga-disable-<id>', () => {
    const {window, queued, inserted} = run({
      webdriver: true,
      setUp: (w) => {
        Object.defineProperty(w, `ga-disable-${ID}`, {configurable: true, get: () => false});
      },
    });
    expect(window.gtag).toBeUndefined();
    expect(queued).toEqual([]);
    expect(inserted).toEqual([]);
  });
});

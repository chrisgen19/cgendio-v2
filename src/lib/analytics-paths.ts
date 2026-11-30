/**
 * Pages Google Analytics must never record: the admin, the sign-in page and signed draft previews. They don't mount the
 * tag, but a client-side navigation can still land on one while gtag.js is loaded (or still processing its queue), so
 * the tag's own config script also checks this pattern before every hit (see gaOptOutScript).
 */
export const UNTRACKED_PATH = /^\/(?:admin|preview|sign-in)(?:\/|$)/;

export const isUntrackedPath = (pathname: string) => UNTRACKED_PATH.test(pathname);

/**
 * `localStorage` key that opts this browser out of analytics (GA4 and Microsoft Clarity) completely. Set it to `'1'` or
 * `'true'` in DevTools (`localStorage.setItem('cg_analytics_opt_out', '1')`) to skip loading both tags on this device.
 * Setting it mid-visit stops GA4 hits at once (the `ga-disable-<id>` getter re-checks it on every hit), while Clarity
 * needs a full reload. Clearing it needs a full reload for both, since neither tag was loaded on the opted-out page.
 */
export const ANALYTICS_OPT_OUT_KEY = 'cg_analytics_opt_out';

/**
 * Source of an inline JS function that returns true when this browser has opted out of analytics: an automated browser
 * (`navigator.webdriver`) or `ANALYTICS_OPT_OUT_KEY` set to `'1'` or `'true'` in `localStorage`. Storage errors (private
 * modes, sandboxed iframes) count as not opted out. Shared by gaOptOutScript, gaConfigScript and clarityScript so the
 * three checks can't drift apart; call it as `(${OPTED_OUT_FN})()` or keep a reference to re-check later.
 */
export const OPTED_OUT_FN =
  'function(){if(typeof navigator!=="undefined"&&navigator.webdriver===true)return true;' +
  `try{var v=typeof localStorage!=="undefined"&&localStorage.getItem(${JSON.stringify(ANALYTICS_OPT_OUT_KEY)});return v==="1"||v==="true"}catch(e){return false}}`;

/**
 * Inline script that turns GA's documented opt-out flag, window['ga-disable-<id>'], into an accessor: gtag.js reads it
 * before every hit, so it reports true while an untracked page is showing, in automated browsers (`navigator.webdriver`),
 * or when `ANALYTICS_OPT_OUT_KEY` is set in `localStorage` (see OPTED_OUT_FN). It never weakens an opt-out made elsewhere: a `true` already set
 * (a consent script, an extension) is kept, a later assignment of `true` still opts the visit out, and a flag another
 * script already controls with its own getter is left alone. Storage errors (private modes, sandboxed iframes) and
 * non-redefinable flags are swallowed so the rest of the GA config still runs.
 */
export const gaOptOutScript = (measurementId: string) =>
  `(function(){var k=${JSON.stringify(`ga-disable-${measurementId}`)},r=new RegExp(${JSON.stringify(UNTRACKED_PATH.source)}),` +
  `l=${OPTED_OUT_FN},d=Object.getOwnPropertyDescriptor(window,k);` +
  'if(d&&(d.get||d.set))return;var o=!!d&&d.value===true;' +
  'try{Object.defineProperty(window,k,{configurable:true,get:function(){return o||r.test(location.pathname)||l()},set:function(v){o=v===true}})}catch(e){}})();';

/** The parts of a link click that decide whether it may stay a client-side navigation. */
type LinkClick = {
  /** The page the click happens on: `location.href`. */
  from: string;
  /** The link's resolved `href`. */
  to: string;
  /** The link's `target` attribute, if any. */
  target?: string | null;
  /** A modifier key or a non-primary button: the browser opens a new tab or window, so the page itself stays put. */
  modified?: boolean;
  download?: boolean;
};

/**
 * Whether a link click crosses between an untracked page (admin, sign-in, a draft preview) and a public one in the
 * same tab, so it has to be a full page load. A client-side navigation would keep both in one document: Clarity's
 * history wrapper would record the preview URL on Back (it stops and restarts itself on every URL change, so a stop
 * from the app can't hold it), and the previous page stays in the DOM, hidden, where Clarity's snapshot reads it.
 * Same-origin links on one side of the line stay client-side.
 */
export const crossesTrackingBoundary = ({from, to, target, modified, download}: LinkClick) => {
  if (modified || download || (target && target !== '_self')) return false;
  const current = new URL(from);
  const next = new URL(to, current);
  if (next.origin !== current.origin) return false;
  return isUntrackedPath(current.pathname) !== isUntrackedPath(next.pathname);
};

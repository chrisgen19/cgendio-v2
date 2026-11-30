import Script from 'next/script';
import {gaConfigScript} from '@/lib/analytics';
import {analyticsEnv} from '@/lib/env';
import {TrackClicks} from './track-clicks';

/**
 * Google Analytics 4 through gtag.js, only when GA_MEASUREMENT_ID is set (ported from the previous site, #81).
 *
 * Mounted by the public chrome rather than the root layout, so /admin, /sign-in and draft previews never load it: the
 * root layout wraps those too. Client-side navigations are counted by GA's enhanced measurement, which listens for
 * history changes, not here. next/script keys the inline script by id, so moving between pages runs it once.
 *
 * The inline script installs GA's opt-out accessor (window['ga-disable-<id>']) and skips defining gtag or injecting
 * gtag.js when `navigator.webdriver` is true (Playwright/automation), when `cg_analytics_opt_out` is set in `localStorage`, or
 * on an untracked path. Once loaded, the accessor keeps checking the URL and opt-out state before every hit (see
 * gaOptOutScript). For non-opted-out visits, the config marks the owner's browser as internal traffic via the admin
 * cookie (see gaConfigScript), and TrackClicks sends the `data-track` events.
 */
export function GoogleAnalytics() {
  const id = analyticsEnv().GA_MEASUREMENT_ID;
  if (!id) return null;
  return (
    <>
      {/* lazyOnload: waits for the page's load event and an idle moment, so gtag stays out of hydration */}
      <Script id="ga-config" strategy="lazyOnload">
        {gaConfigScript(id)}
      </Script>
      <TrackClicks />
    </>
  );
}

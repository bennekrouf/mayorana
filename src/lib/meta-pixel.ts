// The Meta advertising pixel, loaded only after the visitor has agreed.
//
// Two rules hold everywhere in this file:
//
//   1. Nothing is injected, and no `fbq` call is queued, before `getConsent()`
//      says 'granted'. The snippet Meta hands out creates `window.fbq` and
//      buffers calls *before* the script arrives, so queueing early and
//      loading late would still send everything the moment it does.
//   2. Events carry no personal data. `track` takes a small, named set of
//      parameters and nothing else, so a future caller cannot quietly pass an
//      email through it.
//
// The only conversion worth measuring here is the download click. An install
// cannot be seen from a web page — see `navigateToBuild` in
// DownloadGateProvider for where this is called.

import { adsPixelId, getConsent } from './consent';

type Fbq = {
  (...args: unknown[]): void;
  queue?: unknown[];
  loaded?: boolean;
  version?: string;
  push?: unknown;
  callMethod?: (...args: unknown[]) => void;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

const SCRIPT_ID = 'meta-pixel';

/** Whether `load` has already run to completion in this page. */
function alreadyLoaded(): boolean {
  return typeof document !== 'undefined' && !!document.getElementById(SCRIPT_ID);
}

/**
 * Inject the pixel and send the first PageView.
 *
 * Safe to call repeatedly: the second call does nothing. Does nothing at all
 * without consent or without a configured id, so callers do not have to check.
 */
export function load(): void {
  if (typeof window === 'undefined') return;
  const id = adsPixelId();
  if (!id) return;
  if (getConsent() !== 'granted') return;
  if (alreadyLoaded()) return;

  // Meta's standard snippet, written out rather than eval'd from a string so
  // it is reviewable and so no inline script is needed in the CSP.
  const fbq: Fbq = function (...args: unknown[]) {
    const f = window.fbq as Fbq;
    if (f.callMethod) {
      f.callMethod(...args);
    } else {
      f.queue?.push(args);
    }
  } as Fbq;
  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = '2.0';
  window.fbq = window.fbq ?? fbq;
  window._fbq = window._fbq ?? window.fbq;

  const script = document.createElement('script');
  script.id = SCRIPT_ID;
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);

  window.fbq('init', id);
  window.fbq('track', 'PageView');
}

/**
 * A page view for a client-side navigation. The app router does not reload
 * the document, so without this every visit counts as one page.
 */
export function pageView(): void {
  if (typeof window === 'undefined') return;
  if (getConsent() !== 'granted') return;
  if (!alreadyLoaded()) return;
  window.fbq?.('track', 'PageView');
}

/** What a download event is allowed to say. No names, no addresses, no ids
 *  of people — only which build was taken. */
export interface DownloadEvent {
  /** Tool id as in src/data/tools.ts, e.g. "gitagent". */
  app: string;
  /** 'macos' | 'windows' | 'linux', as the button offered it. */
  os: string;
}

/**
 * The download conversion.
 *
 * Sent as `Lead` — a standard event, so it can be used as a campaign
 * objective — with `content_name` naming the build. A no-op without consent,
 * which is what makes it safe to call unconditionally from the download path.
 */
export function trackDownload({ app, os }: DownloadEvent): void {
  if (typeof window === 'undefined') return;
  if (getConsent() !== 'granted') return;
  if (!alreadyLoaded()) return;
  window.fbq?.('track', 'Lead', {
    content_name: app,
    content_category: os,
  });
}

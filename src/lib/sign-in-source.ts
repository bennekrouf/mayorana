// Tells the gateway that someone signed in here, and where they first came
// from (src/lib/attribution.ts), and what they were looking at when they did
// (src/lib/sign-in-context.ts): PUT /api/user/signup-source. The gateway
// keeps, per email, every site and app the person signs in on, and for a
// newcomer the channel that brought them, which the platform's admin list
// shows. Once per browser session per account; a failed report is tried
// again on the next page.

import { capture, read, type Attribution } from './attribution';
import { gatewayFetch } from './gateway';
import { clearSignInContext, signInContext } from './sign-in-context';

const REPORTED_KEY = 'mayorana.signInReported';
/** This site, as the gateway's list of sign-ins names it. */
const VIA = 'mayorana.ch';

/** The attribution in the fields the gateway keeps. */
function asSource(a: Attribution | null): Record<string, string> {
  const landing: Record<string, string> = a?.landing ? { landing: a.landing } : {};
  if (!a || a.source === 'direct') return landing;
  if (a.medium === 'referral') return { referrer: `https://${a.source}`, ...landing };
  return {
    utm_source: a.source,
    // ChatGPT and others tag a source and no medium: nothing worth showing.
    ...(a.medium && a.medium !== 'unknown' ? { utm_medium: a.medium } : {}),
    ...(a.campaign ? { utm_campaign: a.campaign } : {}),
    ...landing,
  };
}

/** A report on its way: a second call meanwhile would count the sign-in twice. */
let inFlight = false;

export function reportSignIn(uid: string) {
  if (typeof window === 'undefined' || inFlight) return;
  // A sign-in just made, for a product, is always told, even when this
  // session already reported one: the product is kept for returning users too.
  const context = signInContext();
  try {
    if (!context.product && sessionStorage.getItem(REPORTED_KEY) === uid) return;
  } catch { /* private mode: report on every page, the gateway only moves a timestamp */ }
  inFlight = true;
  gatewayFetch('/api/user/signup-source', {
    method: 'PUT',
    body: JSON.stringify({ via: VIA, source: { ...asSource(read() ?? capture()), ...context } }),
  })
    .then(() => {
      clearSignInContext();
      try { sessionStorage.setItem(REPORTED_KEY, uid); } catch { /* ignore */ }
    })
    .catch(() => { /* tried again on the next page */ })
    .finally(() => { inFlight = false; });
}

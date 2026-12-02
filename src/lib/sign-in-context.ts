// What someone was looking at when they signed in: which product, on which
// page, and whether it was a download that asked for it. Sent with the sign-in
// report (src/lib/sign-in-source.ts), so the platform's admin list can say
// "signed in on mayorana.ch for ais-monitor" and not only "signed in on
// mayorana.ch".
//
// The product is, in order: the one a download was for; the one whose page or
// panel is open (both are /apps/<slug>); the ?tool= the founding page carries;
// the last product page seen in this tab. Kept in sessionStorage because a
// sign-in may leave the page (redirect) and the report is sent once they are
// back.

const INTENT_KEY = 'mayorana.signInIntent';
const VIEWED_KEY = 'mayorana.lastProduct';
/** An intent older than this was for a sign-in that did not happen. */
const MAX_AGE_MS = 30 * 60 * 1000;

interface Intent {
  product?: string;
  /** 'download' when the download panel asked; 'sign-in' otherwise. */
  action: string;
  /** The path the sign-in started on, locale included. */
  page: string;
  at: number;
}

/** Set by a caller that knows better than the URL, for the next signIn(). */
let override: { product: string; action: string } | null = null;

/** The tool id in an /apps/<slug> path (page or panel), else null. */
export function productFromPath(path: string): string | null {
  const match = path.match(/\/apps\/([a-z0-9][a-z0-9-]*)(?:\/|$)/i);
  return match ? match[1].toLowerCase() : null;
}

/** Remember the product whose page or panel is open. Called on navigation. */
export function noteProductViewed(path: string) {
  const product = productFromPath(path);
  if (!product) return;
  try { sessionStorage.setItem(VIEWED_KEY, product); } catch { /* private mode */ }
}

/** The next sign-in is for this product, started by this action. */
export function signInFor(product: string, action: string) {
  override = { product, action };
}

/** Called as a sign-in starts: work out what it is for and keep it. */
export function noteSignInStart() {
  if (typeof window === 'undefined') return;
  const page = window.location.pathname;
  let product = override?.product ?? productFromPath(page) ?? undefined;
  if (!product) {
    const tool = new URLSearchParams(window.location.search).get('tool');
    if (tool && /^[a-z0-9-]{1,60}$/i.test(tool)) product = tool.toLowerCase();
  }
  if (!product) {
    try { product = sessionStorage.getItem(VIEWED_KEY) ?? undefined; } catch { /* ignore */ }
  }
  const intent: Intent = { action: override?.action ?? 'sign-in', page, at: Date.now(), ...(product ? { product } : {}) };
  override = null;
  try { sessionStorage.setItem(INTENT_KEY, JSON.stringify(intent)); } catch { /* private mode */ }
}

/** The fields to send with the report: empty when no sign-in was seen
 *  starting here (a session restored from an earlier visit). */
export function signInContext(): Record<string, string> {
  try {
    const raw = sessionStorage.getItem(INTENT_KEY);
    if (!raw) return {};
    const intent = JSON.parse(raw) as Partial<Intent>;
    if (!intent.at || Date.now() - intent.at > MAX_AGE_MS) return {};
    return {
      ...(intent.product ? { product: intent.product } : {}),
      ...(intent.action ? { action: intent.action } : {}),
      ...(intent.page ? { page: intent.page } : {}),
    };
  } catch {
    return {};
  }
}

/** Once the report is in: the intent has been told. */
export function clearSignInContext() {
  try { sessionStorage.removeItem(INTENT_KEY); } catch { /* ignore */ }
}

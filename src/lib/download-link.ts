// Signed, short-lived links to the builds under /downloads/.
//
// nginx serves a build (a .dmg, .exe, .msi, .tar.gz, .zip…) only with a valid
// `md5` and `expires` in the query string, checked by its secure_link module
// against the same secret as here, or to an app's own updater (its
// "<app>/<version> (update)" User-Agent). Anything else is sent to the app's
// page, where the download button asks for a sign-in. The manifests beside
// the builds (latest.json, releases.json, *.sha256) and the Claude skills stay
// open. The nginx side is in docs/nginx-downloads.conf.
//
// The hash is nginx's: base64url(md5("<expires><path> <secret>")), unpadded.

import { createHash } from 'node:crypto';

/** How long a link works once handed out: long enough to start the download. */
const LINK_LIFETIME_S = 10 * 60;

const DOWNLOADS_PREFIX = '/downloads/';

export class DownloadLinkError extends Error {}

/** The secret shared with nginx, or null when this server has none (local dev). */
function secret(): string | null {
  return process.env.DOWNLOAD_LINK_SECRET || null;
}

/**
 * `href` (a build's address on this site) with a signature that lets nginx
 * serve it for the next few minutes. Its other query parameters are kept:
 * nginx signs the path only.
 */
export function signDownloadLink(href: string, now: Date = new Date()): string {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    throw new DownloadLinkError('not a URL');
  }
  if (url.hostname !== 'mayorana.ch' || !url.pathname.startsWith(DOWNLOADS_PREFIX) || url.pathname.includes('..')) {
    throw new DownloadLinkError('not a build on this site');
  }
  const key = secret();
  // No secret: a local build, where nginx is not in front. The plain address.
  if (!key) return url.toString();

  const expires = Math.floor(now.getTime() / 1000) + LINK_LIFETIME_S;
  const md5 = createHash('md5')
    .update(`${expires}${url.pathname} ${key}`)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  url.searchParams.set('md5', md5);
  url.searchParams.set('expires', String(expires));
  return url.toString();
}

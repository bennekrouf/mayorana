// POST /api/download-link { href } with the sign-in in X-Google-Auth
// → { url }: the build's address, signed for a few minutes (src/lib/download-link.ts).
// 401 when nobody is signed in, 400 when href is not a build on this site.
//
// The sign-in is checked by asking the api0 gateway for the person's
// preferences with their token: the same call the download panel makes
// anyway, and the gateway answers 401 to a token it does not accept.

import { GATEWAY_URL } from '@/lib/gateway';
import { DownloadLinkError, signDownloadLink } from '@/lib/download-link';

export const dynamic = 'force-dynamic';

async function signedIn(token: string): Promise<boolean> {
  try {
    const response = await fetch(`${GATEWAY_URL}/api/user/prefs`, {
      headers: { 'X-Google-Auth': token },
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  const token = request.headers.get('x-google-auth');
  if (!token || !(await signedIn(token))) {
    return Response.json({ error: 'signin' }, { status: 401 });
  }

  let href = '';
  try {
    href = String((await request.json())?.href ?? '');
  } catch {
    return Response.json({ error: 'href' }, { status: 400 });
  }

  try {
    return Response.json({ url: signDownloadLink(href) });
  } catch (error) {
    if (error instanceof DownloadLinkError) return Response.json({ error: 'href' }, { status: 400 });
    throw error;
  }
}

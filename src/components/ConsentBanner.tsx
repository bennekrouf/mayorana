'use client';

// The consent bar, and the pixel loader that watches it.
//
// One component does both on purpose: the pixel must start on the click that
// grants consent, not on the next page load, and keeping that next to the
// buttons is what makes it obvious.
//
// It renders nothing at all when no pixel is configured
// (NEXT_PUBLIC_META_PIXEL_ID unset) or when the visitor has already answered.
// A banner on a site that loads no tracker would be theatre.

import { useCallback, useEffect, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { getLocalizedPath } from '@/lib/i18n-utils';
import {
  adsPixelId,
  getServerSnapshot,
  getSnapshot,
  setConsent,
  subscribe,
} from '@/lib/consent';
import { load as loadPixel, pageView } from '@/lib/meta-pixel';

export default function ConsentBanner() {
  const t = useTranslations('consent');
  const locale = useLocale();
  const pathname = usePathname();

  // The answer lives in localStorage, which is an external store — so it is
  // read as one. `undefined` on the server and through hydration, meaning
  // "not known here"; the banner draws nothing for it, so the HTML is the
  // same for every visitor and nobody sees a bar appear and vanish.
  const answer = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // Someone who agreed on an earlier visit, and the click that agrees now:
  // both land here, because both change what the store says.
  useEffect(() => {
    if (answer === 'granted') loadPixel();
  }, [answer]);

  // App-router navigations do not reload the document, so each one needs its
  // own PageView. A no-op until the pixel is actually running.
  useEffect(() => {
    pageView();
  }, [pathname]);

  const accept = useCallback(() => setConsent('granted'), []);
  const refuse = useCallback(() => setConsent('denied'), []);

  if (!adsPixelId()) return null;
  // `undefined` is "not read yet", `'granted'`/`'denied'` is answered. Only a
  // real `null` — read, and no answer stored — gets the bar.
  if (answer !== null) return null;

  return (
    <div
      role="dialog"
      aria-label={t('title')}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80"
    >
      <div className="container mx-auto flex max-w-4xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {t('body')}{' '}
          <Link href={getLocalizedPath(locale, '/privacy')} className="text-primary hover:underline">
            {t('privacy_link')}
          </Link>
        </p>
        <div className="flex flex-shrink-0 gap-2">
          {/* Refusing is as plain and as easy as accepting: same size, same
              shape, no dark pattern. Consent that is nudged is not consent. */}
          <button
            type="button"
            onClick={refuse}
            className="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            {t('refuse')}
          </button>
          <button
            type="button"
            onClick={accept}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            {t('accept')}
          </button>
        </div>
      </div>
    </div>
  );
}

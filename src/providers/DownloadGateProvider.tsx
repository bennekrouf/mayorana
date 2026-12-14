'use client';

// The founding-users offer, at the moment it matters: when someone clicks a
// download button.
//
// The builds are free. What we want back is the ability to talk to the people
// who use them — a download in the nginx log is an IP address, not a person.
// So a download by someone not signed in first opens a short explanation and
// a Google or GitHub sign-in; a download by someone signed in is recorded
// against their account (which apps, which OS, when) and goes straight through.
//
// Signing in is optional, except for the tools marked `signinRequired`. The link
// to skip it is there, and it is honest — no delay, no trick — but it is
// deliberately the quiet option: the one thing on the panel that looks like a
// button is the sign-in.

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { FiArrowRight, FiMail, FiX } from 'react-icons/fi';
import { FaGithub } from 'react-icons/fa';
import { MicrosoftIcon } from '@/components/auth/ProviderIcon';
import { getLocalizedPath } from '@/lib/i18n-utils';
import { useAuth, type SignInProvider } from '@/providers/AuthProvider';
import { getUserPrefs, isSignedIn, updateUserPrefs } from '@/lib/gateway';
import { capture as captureAttribution, withAttribution } from '@/lib/attribution';
import { trackDownload } from '@/lib/meta-pixel';
import { park, takeParked } from '@/lib/parked';
import { noteProductViewed, signInFor } from '@/lib/sign-in-context';
import { usePathname } from 'next/navigation';
import type { OS } from '@/data/tools';

export interface DownloadRequest {
  /** Tool id as in src/data/tools.ts, e.g. "ais-monitor". */
  app: string;
  /** Display name for the panel copy. */
  appName: string;
  os: OS;
  href: string;
  /** No skip link: the tool's `signinRequired` in src/data/tools.ts. */
  signinRequired?: boolean;
  /** An Azure tool: its users have a work Microsoft account to sign in with. */
  workAccount?: boolean;
}

interface DownloadGateContextType {
  requestDownload: (request: DownloadRequest) => void;
}

const DownloadGateContext = createContext<DownloadGateContextType>({
  requestDownload: (request) => {
    // No provider mounted (a page outside the locale layout): plain download.
    window.location.href = request.href;
  },
});

export function useDownloadGate() {
  return useContext(DownloadGateContext);
}

// The download a sign-in was for, across one that leaves the page: see
// src/lib/parked.ts.
const PENDING_KEY = 'mayorana.pendingDownload';

const stashPending = (request: DownloadRequest) => park(PENDING_KEY, request);
const takePending = () => takeParked<DownloadRequest>(PENDING_KEY);

/** Start the browser download. `src=member` marks it in the access log as a
 *  download we can follow up on; the stats script counts the split. The utm_*
 *  pair says which channel first brought this person to the site — see
 *  src/lib/attribution.ts for why it cannot be read off the request itself. */
function navigateToBuild(href: string, member: boolean, request?: DownloadRequest) {
  const url = new URL(withAttribution(href));
  if (member) url.searchParams.set('src', 'member');
  // The advertising conversion, if the visitor agreed to one. Every download
  // on the site goes through here, which is the only reason one call covers
  // them all. A no-op without consent, and it never carries who they are —
  // only which build. Fired before the navigation: `fbq` posts an image
  // request synchronously, so leaving the page straight after is fine.
  if (request) trackDownload({ app: request.app, os: request.os });
  window.location.href = url.toString();
}

/**
 * Record the download on the person's account. Best-effort: the download
 * must never wait on, or fail because of, the bookkeeping.
 */
async function recordDownload(request: DownloadRequest): Promise<void> {
  try {
    const prefs = await getUserPrefs();
    const downloads = (prefs.downloads as Record<string, unknown> | undefined) ?? {};
    const previous = (downloads[request.app] as { count?: number } | undefined) ?? {};
    await updateUserPrefs({
      founding_user: true,
      downloads: {
        ...downloads,
        [request.app]: {
          os: request.os,
          last_at: new Date().toISOString(),
          count: (previous.count ?? 0) + 1,
        },
      },
    });
  } catch (error) {
    console.warn('[DownloadGate] could not record download:', error);
  }
}

export function DownloadGateProvider({ children }: { children: ReactNode }) {
  const { enabled, user, signIn, prepare } = useAuth();
  const [pending, setPending] = useState<DownloadRequest | null>(null);
  const [busy, setBusy] = useState(false);
  // Guards the resume-after-redirect path so it runs once, not on every
  // auth-state change.
  const resumed = useRef(false);
  // Mirror of `pending` readable from the auth subscription's closure: while
  // a panel is open, the popup path owns the download, not the subscription.
  const panelOpen = useRef(false);
  useEffect(() => {
    panelOpen.current = pending !== null;
    // The panel offers sign-in: get Firebase ready while it is read.
    if (pending) prepare();
  }, [pending, prepare]);

  // Every localised page mounts this provider, so this is the one place that
  // sees an arrival whatever page it landed on. Cheap after the first visit:
  // an untagged arrival with something already stored reads one key and stops.
  useEffect(() => {
    captureAttribution();
  }, []);

  // A product's page or panel (/apps/<slug>): remembered, so a sign-in from
  // the header after closing it still says which product it followed.
  const pathname = usePathname();
  useEffect(() => {
    if (pathname) noteProductViewed(pathname);
  }, [pathname]);

  const deliver = useCallback(async (request: DownloadRequest, member: boolean) => {
    setBusy(true);
    if (member) {
      // Bounded: the gateway may be slow or (before its deploy) absent, and
      // the person is waiting on a click.
      await Promise.race([recordDownload(request), new Promise((r) => setTimeout(r, 2500))]);
    }
    navigateToBuild(request.href, member, request);
    setPending(null);
    setBusy(false);
  }, []);

  const requestDownload = useCallback((request: DownloadRequest) => {
    if (!enabled) {
      navigateToBuild(request.href, false, request);
      return;
    }
    if (user) {
      void deliver(request, true);
      return;
    }
    setPending(request);
  }, [enabled, user, deliver]);

  // Back from a redirect sign-in: React state is gone, but the download that
  // started it is parked in sessionStorage. AuthProvider restores the session;
  // finish the download once the user appears.
  useEffect(() => {
    // Also turns true when the popup sign-in completes; with the panel still
    // open that download is handleSignIn's to finish.
    if (!user || resumed.current || panelOpen.current) return;
    resumed.current = true;
    const parked = takePending();
    // A reaction to the session arriving, run after this render settles.
    if (parked) void Promise.resolve().then(() => deliver(parked, true));
  }, [user, deliver]);

  // Back from the sign-in page with the browser's Back button, which can bring
  // this page back as it was left: the panel open and waiting. Nobody signed
  // in, so hand it back.
  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => {
      if (!e.persisted || !panelOpen.current) return;
      takePending();
      setBusy(false);
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  const handleSignIn = async (provider: SignInProvider) => {
    if (!pending) return;
    // Parked in case signing in leaves this page.
    stashPending(pending);
    signInFor(pending.app, 'download');
    setBusy(true);
    const outcome = await signIn(provider);
    if (outcome === 'signed-in' && isSignedIn()) {
      // Popup path: the session is in place. The parked copy is consumed
      // here so the subscription above does not deliver it a second time.
      takePending();
      resumed.current = true;
      await deliver(pending, true);
    } else if (outcome === 'redirecting') {
      // Leaving the page, which takes a moment during which this still runs:
      // the parked copy has to be there on the way back. The panel stays busy.
    } else {
      // Popup (or link dialog) closed without signing in: back to the panel.
      takePending();
      setBusy(false);
    }
  };

  const handleSkip = () => {
    if (!pending) return;
    void deliver(pending, false);
  };

  return (
    <DownloadGateContext.Provider value={{ requestDownload }}>
      {children}
      {pending && (
        <DownloadGatePanel
          request={pending}
          busy={busy}
          onSignIn={handleSignIn}
          onSkip={handleSkip}
          onClose={() => { if (!busy) setPending(null); }}
        />
      )}
    </DownloadGateContext.Provider>
  );
}

function DownloadGatePanel({
  request,
  busy,
  onSignIn,
  onSkip,
  onClose,
}: {
  request: DownloadRequest;
  busy: boolean;
  onSignIn: (provider: SignInProvider) => void;
  onSkip: () => void;
  onClose: () => void;
}) {
  const t = useTranslations('download_gate');
  const tAuth = useTranslations('auth');
  const locale = useLocale();
  // A required sign-in has no skip link. For an Azure tool, whose users already
  // have a work Microsoft account, that one leads and the copy asks for it.
  const required = request.signinRequired === true;
  const work = required && request.workAccount === true;
  const primary = 'bg-primary text-primary-foreground hover:bg-primary/90';
  const secondary = 'border border-border hover:bg-secondary';
  const googleButton = (
    <button
      key="google"
      onClick={() => onSignIn('google')}
      disabled={busy}
      className={`w-full flex items-center justify-center gap-3 px-4 py-3 rounded-lg font-medium disabled:opacity-60 transition-colors ${work ? secondary : primary}`}
    >
      <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden>
        <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.3-1.6 3.8-5.4 3.8-3.3 0-5.9-2.7-5.9-6s2.6-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z" />
      </svg>
      {busy && !work ? t('downloading') : t('signin')}
    </button>
  );
  const microsoftButton = (
    <button
      key="microsoft"
      onClick={() => onSignIn('microsoft')}
      disabled={busy}
      className={`w-full flex items-center justify-center gap-3 px-4 py-3 rounded-lg font-medium disabled:opacity-60 transition-colors ${work ? primary : secondary}`}
    >
      <MicrosoftIcon className="w-5 h-5" />
      {work ? (busy ? t('downloading') : t('signin_microsoft')) : tAuth('sign_in_microsoft')}
    </button>
  );
  const leading = work ? [microsoftButton, googleButton] : [googleButton, microsoftButton];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="download-gate-title"
        className="w-full max-w-md rounded-2xl border border-border bg-background shadow-2xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-3">
          <h2 id="download-gate-title" className="text-xl font-bold leading-tight">
            {required ? t('required_title', { app: request.appName }) : t('title')}
          </h2>
          <button
            onClick={onClose}
            disabled={busy}
            className="shrink-0 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            aria-label={t('cancel')}
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        <p className="text-sm text-muted-foreground leading-relaxed mb-3">
          {t(work ? 'required_body' : required ? 'required_body_personal' : 'body', { app: request.appName })}
        </p>
        {/* The offer in full, with the tool carried along so the page's
            first question is already answered. */}
        <Link
          href={`${getLocalizedPath(locale, '/founding')}?tool=${encodeURIComponent(request.app)}`}
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline underline-offset-2 mb-6"
        >
          {t('learn_more')} <FiArrowRight className="h-3.5 w-3.5" />
        </Link>

        <div className="flex flex-col gap-3">{leading}</div>
        <button
          onClick={() => onSignIn('github')}
          disabled={busy}
          className="w-full mt-3 flex items-center justify-center gap-3 px-4 py-3 rounded-lg font-medium border border-border hover:bg-secondary disabled:opacity-60 transition-colors"
        >
          <FaGithub className="w-5 h-5" aria-hidden />
          {t('signin_github')}
        </button>
        <button
          onClick={() => onSignIn('email')}
          disabled={busy}
          className="w-full mt-3 flex items-center justify-center gap-3 px-4 py-3 rounded-lg font-medium border border-border hover:bg-secondary disabled:opacity-60 transition-colors"
        >
          <FiMail className="w-5 h-5" aria-hidden />
          {tAuth('sign_in_email')}
        </button>

        {!required && (
          <div className="mt-5 text-center">
            <button
              onClick={onSkip}
              disabled={busy}
              className="text-xs text-muted-foreground/80 hover:text-foreground underline underline-offset-2 disabled:opacity-60 transition-colors"
            >
              {t('skip')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

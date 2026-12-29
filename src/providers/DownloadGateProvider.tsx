'use client';

// The founding-users offer, at the moment it matters: when someone clicks a
// download button.
//
// The builds are free. What we want back is the ability to talk to the people
// who use them — a download in the nginx log is an IP address, not a person.
// So every download asks for a sign-in first (Google, Microsoft, GitHub or a
// code by email): there is no "just download" link. Signed in, the panel asks
// one more thing, the language they want (English unless they pick French),
// then the download starts and is recorded against their account (which app,
// which OS, which language, when).
//
// A sign-in that is not for a download (the header's button, the founding
// page) asks the same question once, if the account has no language yet: no
// way in skips it.
//
// Both also carry the product-emails box (src/lib/email-consent.ts), unticked,
// for whoever has not chosen yet. Asked here, after the sign-in, it works the
// same for every provider, including those that leave the page.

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
import { getUserPrefs, isSignedIn, signInToken, updateUserPrefs } from '@/lib/gateway';
import { getEmailConsent, setEmailConsent } from '@/lib/email-consent';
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
  /** An Azure tool: its users have a work Microsoft account to sign in with. */
  workAccount?: boolean;
}

/** The language a person wants the app and our messages in. */
export type DownloadLanguage = 'en' | 'fr';
const LANGUAGES: { id: DownloadLanguage; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'fr', label: 'Français' },
];

/** The panel's two steps: sign in, then pick the language. */
type Stage = 'signin' | 'language';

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
function navigateToBuild(href: string, member: boolean, request?: DownloadRequest, language?: DownloadLanguage) {
  const url = new URL(withAttribution(href));
  if (member) url.searchParams.set('src', 'member');
  if (language) url.searchParams.set('lang', language);
  // The advertising conversion, if the visitor agreed to one. Every download
  // on the site goes through here, which is the only reason one call covers
  // them all. A no-op without consent, and it never carries who they are —
  // only which build. Fired before the navigation: `fbq` posts an image
  // request synchronously, so leaving the page straight after is fine.
  if (request) trackDownload({ app: request.app, os: request.os });
  window.location.href = url.toString();
}

/**
 * The build's address signed for a few minutes, which nginx needs before it
 * serves the file (src/lib/download-link.ts). Null when the site would not
 * sign it: nobody signed in after all, or the route is down.
 */
async function signedBuildLink(href: string): Promise<string | null> {
  try {
    const token = await signInToken();
    if (!token) return null;
    const response = await fetch('/api/download-link', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Google-Auth': token },
      body: JSON.stringify({ href }),
    });
    if (!response.ok) return null;
    const body = await response.json();
    return typeof body.url === 'string' ? body.url : null;
  } catch {
    return null;
  }
}

/**
 * Record the download on the person's account. Best-effort: the download
 * must never wait on, or fail because of, the bookkeeping.
 */
async function recordDownload(request: DownloadRequest, language: DownloadLanguage): Promise<void> {
  try {
    const prefs = await getUserPrefs();
    const downloads = (prefs.downloads as Record<string, unknown> | undefined) ?? {};
    const previous = (downloads[request.app] as { count?: number } | undefined) ?? {};
    await updateUserPrefs({
      founding_user: true,
      language,
      downloads: {
        ...downloads,
        [request.app]: {
          os: request.os,
          language,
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
  const [stage, setStage] = useState<Stage>('signin');
  // English unless they chose French before (kept in their preferences).
  const [language, setLanguage] = useState<DownloadLanguage>('en');
  const [busy, setBusy] = useState(false);
  // A sign-in from anywhere else whose account has no language yet.
  const [askOnSignIn, setAskOnSignIn] = useState(false);
  // The product-emails box: offered until they have chosen, never pre-ticked.
  const [offerEmails, setOfferEmails] = useState(false);
  const [wantsEmails, setWantsEmails] = useState(false);
  const languageChecked = useRef<string | null>(null);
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

  // Whatever the way in, a signed-in account has a language: checked once per
  // account per page load. A download in progress asks for it itself.
  useEffect(() => {
    if (!user) {
      languageChecked.current = null;
      return;
    }
    if (languageChecked.current === user.uid) return;
    languageChecked.current = user.uid;
    void getUserPrefs()
      .then((prefs) => {
        if (prefs.language === 'en' || prefs.language === 'fr') return;
        if (!panelOpen.current) setAskOnSignIn(true);
      })
      .catch(() => {});
  }, [user]);

  // Left out when their choice is unknown, or a plan already brings the emails.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    getEmailConsent()
      .then((consent) => !cancelled && setOfferEmails(consent.opt_in === null && !consent.receives))
      .catch(() => {});
    return () => {
      cancelled = true;
      setOfferEmails(false);
      setWantsEmails(false);
    };
  }, [user]);

  // Only a yes is recorded: an unticked box is not a refusal.
  const saveEmails = useCallback(async (chosen: DownloadLanguage) => {
    if (!offerEmails || !wantsEmails) return;
    try {
      await setEmailConsent(true, 'sign-in', chosen);
      setOfferEmails(false);
    } catch (error) {
      console.warn('[DownloadGate] could not save the email choice:', error);
    }
  }, [offerEmails, wantsEmails]);

  const saveLanguage = async () => {
    setBusy(true);
    await saveEmails(language);
    try {
      await updateUserPrefs({ language });
    } catch (error) {
      console.warn('[DownloadGate] could not save the language:', error);
    }
    setAskOnSignIn(false);
    setBusy(false);
  };

  const deliver = useCallback(async (request: DownloadRequest, chosen: DownloadLanguage) => {
    setBusy(true);
    // Bounded: the gateway may be slow or (before its deploy) absent, and
    // the person is waiting on a click.
    const [signed] = await Promise.all([
      signedBuildLink(request.href),
      Promise.race([
        Promise.all([recordDownload(request, chosen), saveEmails(chosen)]),
        new Promise((r) => setTimeout(r, 2500)),
      ]),
    ]);
    if (!signed) {
      // The sign-in did not hold (expired, or refused by the gateway): ask again.
      setStage('signin');
      setBusy(false);
      return;
    }
    navigateToBuild(signed, true, request, chosen);
    setPending(null);
    setStage('signin');
    setBusy(false);
  }, [saveEmails]);

  /** Signed in: open the panel on the language step, preset to their last choice. */
  const askLanguage = useCallback((request: DownloadRequest) => {
    setPending(request);
    setStage('language');
    setBusy(false);
    void getUserPrefs()
      .then((prefs) => { if (prefs.language === 'fr' || prefs.language === 'en') setLanguage(prefs.language); })
      .catch(() => {});
  }, []);

  const requestDownload = useCallback((request: DownloadRequest) => {
    if (!enabled) {
      // No sign-in configured (a local build without Firebase): nothing to gate with.
      navigateToBuild(request.href, false, request);
      return;
    }
    if (user) {
      askLanguage(request);
      return;
    }
    setStage('signin');
    setPending(request);
  }, [enabled, user, askLanguage]);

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
    if (parked) void Promise.resolve().then(() => askLanguage(parked));
  }, [user, askLanguage]);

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
      askLanguage(pending);
    } else if (outcome === 'redirecting') {
      // Leaving the page, which takes a moment during which this still runs:
      // the parked copy has to be there on the way back. The panel stays busy.
    } else {
      // Popup (or link dialog) closed without signing in: back to the panel.
      takePending();
      setBusy(false);
    }
  };

  const handleDownload = () => {
    if (!pending) return;
    void deliver(pending, language);
  };

  const emails = offerEmails && (
    <EmailsChoice checked={wantsEmails} onChange={setWantsEmails} disabled={busy} />
  );

  return (
    <DownloadGateContext.Provider value={{ requestDownload }}>
      {children}
      {pending && (
        <DownloadGatePanel
          request={pending}
          busy={busy}
          stage={stage}
          language={language}
          onLanguage={setLanguage}
          emails={emails}
          onSignIn={handleSignIn}
          onDownload={handleDownload}
          onClose={() => { if (!busy) { setPending(null); setStage('signin'); } }}
        />
      )}
      {askOnSignIn && !pending && user && (
        <LanguagePrompt language={language} busy={busy} onLanguage={setLanguage} emails={emails} onSave={saveLanguage} />
      )}
    </DownloadGateContext.Provider>
  );
}

function DownloadGatePanel({
  request,
  busy,
  stage,
  language,
  onLanguage,
  emails,
  onSignIn,
  onDownload,
  onClose,
}: {
  request: DownloadRequest;
  busy: boolean;
  stage: Stage;
  language: DownloadLanguage;
  onLanguage: (language: DownloadLanguage) => void;
  emails: ReactNode;
  onSignIn: (provider: SignInProvider) => void;
  onDownload: () => void;
  onClose: () => void;
}) {
  const t = useTranslations('download_gate');
  const tAuth = useTranslations('auth');
  const locale = useLocale();
  // For an Azure tool, whose users already have a work Microsoft account, that
  // one leads and the copy asks for it.
  const work = request.workAccount === true;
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
            {stage === 'language'
              ? t('language_title', { app: request.appName })
              : t('required_title', { app: request.appName })}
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

        {stage === 'language' ? (
          <>
            <p className="text-sm text-muted-foreground leading-relaxed mb-5">{t('language_body')}</p>
            <LanguageChoice language={language} onLanguage={onLanguage} disabled={busy} />
            {emails}
            <button
              type="button"
              onClick={onDownload}
              disabled={busy}
              autoFocus
              className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium disabled:opacity-60 transition-colors ${primary}`}
            >
              {busy ? t('downloading') : t('language_download')}
            </button>
          </>
        ) : (
        <>
        <p className="text-sm text-muted-foreground leading-relaxed mb-3">
          {t(work ? 'required_body' : 'required_body_personal', { app: request.appName })}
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

        </>
        )}
      </div>
    </div>
  );
}

function LanguageChoice({
  language,
  onLanguage,
  disabled,
}: {
  language: DownloadLanguage;
  onLanguage: (language: DownloadLanguage) => void;
  disabled: boolean;
}) {
  const t = useTranslations('download_gate');
  return (
    <div role="radiogroup" aria-label={t('language_label')} className="grid grid-cols-2 gap-3 mb-6">
      {LANGUAGES.map((l) => (
        <button
          key={l.id}
          type="button"
          role="radio"
          aria-checked={language === l.id}
          onClick={() => onLanguage(l.id)}
          disabled={disabled}
          className={`px-4 py-3 rounded-lg border font-medium transition-colors disabled:opacity-60 ${
            language === l.id
              ? 'border-primary bg-primary/10 text-foreground'
              : 'border-border text-muted-foreground hover:bg-secondary hover:text-foreground'
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}

function EmailsChoice({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled: boolean;
}) {
  const t = useTranslations('download_gate');
  return (
    <label className="flex items-start gap-3 mb-6 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
        className="mt-0.5 h-4 w-4 flex-shrink-0 accent-primary disabled:opacity-60"
      />
      <span className="text-sm text-muted-foreground leading-relaxed">{t('emails_label')}</span>
    </label>
  );
}

/**
 * The language question after a sign-in that was not for a download. No close
 * button and no Escape: it is one click, English already chosen.
 */
function LanguagePrompt({
  language,
  busy,
  onLanguage,
  emails,
  onSave,
}: {
  language: DownloadLanguage;
  busy: boolean;
  onLanguage: (language: DownloadLanguage) => void;
  emails: ReactNode;
  onSave: () => void;
}) {
  const t = useTranslations('download_gate');
  return (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="language-prompt-title"
        className="w-full max-w-md rounded-2xl border border-border bg-background shadow-2xl p-6 sm:p-8"
      >
        <h2 id="language-prompt-title" className="text-xl font-bold leading-tight mb-3">
          {t('language_prompt_title')}
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed mb-5">{t('language_prompt_body')}</p>
        <LanguageChoice language={language} onLanguage={onLanguage} disabled={busy} />
        {emails}
        <button
          type="button"
          onClick={onSave}
          disabled={busy}
          autoFocus
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-60 transition-colors"
        >
          {t('language_continue')}
        </button>
      </div>
    </div>
  );
}

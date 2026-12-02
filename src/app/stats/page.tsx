// File: src/app/stats/page.tsx
'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  FiDownload,
  FiRefreshCw,
  FiAlertCircle,
  FiChevronDown,
  FiChevronRight,
  FiCopy,
  FiCheck,
} from 'react-icons/fi';

interface DayDetail {
  total: number;
  installs: number;
  updates: number;
  active: number;
  excluded: number;
  by_app: Record<string, number>;
  by_platform: Record<string, number>;
  by_country: Record<string, number>;
  by_signin?: Record<string, number>;
  /** Which channel found the people who took a first install that day.
   *  Absent from a stats.json written before download links were tagged. */
  by_source?: Record<string, number>;
  by_medium?: Record<string, number>;
  /** Per-app splits behind the funnel table. Absent from a stats.json written
   *  before the script emitted them; the table is hidden then. */
  installs_by_app?: Record<string, number>;
  updates_by_app?: Record<string, number>;
  members_by_app?: Record<string, number>;
  active_by_app?: Record<string, number>;
}

/** What an app reports about itself through its opt-out usage statistics. */
interface AppUsage {
  /** Distinct installs that sent anything that day. */
  active: number;
  /** Installs reporting their very first launch. */
  new: number;
  /** Installs whose first run completed. */
  activated: number;
}

interface UsageStats {
  counting_since: string | null;
  daily: Record<string, { by_app?: Record<string, AppUsage> }>;
}

interface SiteStats {
  requests: number;
  bot_requests: number;
  unverified_requests: number;
  api_requests: number;
  api_clients_peak_day: number;
  probe_requests: number;
  visitor_days: number;
  by_country: Record<string, number>;
  top_paths: Record<string, number>;
  /** Visitor-days per referring host; absent from a stats.json older than the script. */
  referrers?: Record<string, number>;
  /** The bot / unverified / probe counts are optional: they were summary-only
   *  until the script started emitting them per day, and a file written before
   *  that has no way to answer a narrowed range. */
  daily: Record<string, {
    visitors: number;
    requests: number;
    api_requests?: number;
    bot_requests?: number;
    unverified_requests?: number;
    probe_requests?: number;
    /** Distinct readers per blog post that day. Absent before posts were counted. */
    posts?: Record<string, number>;
  }>;
}

interface Stats {
  sites?: Record<string, SiteStats>;
  generated_at: string;
  counting_since: string | null;
  days_recorded: number;
  geoip: string;
  totals: { downloads: number; installs: number; updates: number; excluded: number };
  excluded_by_reason: Record<string, number>;
  by_app: Record<string, number>;
  by_platform: Record<string, number>;
  by_country: Record<string, number>;
  by_source?: Record<string, number>;
  by_medium?: Record<string, number>;
  active_installs_daily_avg_7d: number;
  daily: Record<string, DayDetail>;
  usage?: UsageStats;
}

// ISO codes are terse; a name is easier to scan. Anything unmapped falls
// through to the code itself rather than being hidden.
const COUNTRY_NAMES: Record<string, string> = {
  CH: 'Switzerland', FR: 'France', DE: 'Germany', US: 'United States',
  GB: 'United Kingdom', IT: 'Italy', ES: 'Spain', NL: 'Netherlands',
  BE: 'Belgium', AT: 'Austria', CA: 'Canada', IN: 'India', BR: 'Brazil',
  PL: 'Poland', SE: 'Sweden', unknown: 'Unknown',
};

function withCountryNames(data: Record<string, number>) {
  return Object.fromEntries(
    Object.entries(data).map(([code, n]) => [
      COUNTRY_NAMES[code] ? `${COUNTRY_NAMES[code]} (${code})` : code,
      n,
    ]),
  );
}

/** A row of bars that also works without a mouse. A hover tooltip is
 *  unreachable on a touch screen, so tapping a bar names it in the caption
 *  below, which otherwise carries the first and last day of the window. */
function Bars<T>({
  days,
  value,
  heightClass,
}: {
  days: [string, T][];
  value: (d: T) => number;
  heightClass: string;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const peak = Math.max(1, ...days.map(([, d]) => value(d)));
  // Past roughly one bar per 3px the gaps consume the whole row and every bar
  // collapses to zero width — a year of history on a phone drew nothing at all.
  const gap = days.length > 60 ? 'gap-px' : days.length > 24 ? 'gap-0.5' : 'gap-1';
  const shown = days.find(([day]) => day === picked);

  return (
    <>
      <div className={`flex items-end ${gap} ${heightClass}`}>
        {days.map(([day, d]) => (
          <button
            key={day}
            type="button"
            onClick={() => setPicked(picked === day ? null : day)}
            aria-label={`${day}: ${value(d)}`}
            className="flex h-full min-w-0 flex-1 flex-col justify-end"
          >
            <div
              className={`w-full rounded-t transition-colors ${
                picked === day ? 'bg-primary' : 'bg-primary/70 hover:bg-primary'
              }`}
              style={{ height: `${Math.max(2, (value(d) / peak) * 100)}%` }}
            />
          </button>
        ))}
      </div>
      <p className="mt-2 flex justify-between gap-2 text-[11px] tabular-nums text-gray-500 dark:text-gray-400">
        {shown ? (
          <span className="text-gray-900 dark:text-white">
            {shown[0]} · {value(shown[1])}
          </span>
        ) : (
          <>
            <span>{days[0][0]}</span>
            <span>{days[days.length - 1][0]}</span>
          </>
        )}
      </p>
    </>
  );
}

type SiteDay = SiteStats['daily'][string];

/**
 * Sum a per-day field across the chosen window, falling back to the all-time
 * total when the stats file is older than that field.
 *
 * Without the fallback an old file would read as a confident zero, which is
 * worse than an honest all-time number — so the caller is told which it got
 * and labels it.
 */
function sumDaily(
  days: [string, SiteDay][],
  value: (d: SiteDay) => number,
  recorded: (d: SiteDay) => boolean,
  allTimeTotal: number,
): { value: number; allTime: boolean } {
  if (!days.some(([, d]) => recorded(d))) return { value: allTimeTotal, allTime: true };
  return { value: days.reduce((n, [, d]) => n + value(d), 0), allTime: false };
}

/** The `n` largest entries, biggest first.
 *
 *  The stats file is written with its keys sorted alphabetically, so taking the
 *  first few entries of a breakdown gave the alphabetically-first paths — `/en`,
 *  `/en/about`, `/en/apps` — however little traffic they had, and hid the blog
 *  index, the second-busiest page. Never slice a breakdown without this. */
function largest(data: Record<string, number> | undefined, n: number): [string, number][] {
  return Object.entries(data ?? {}).sort((a, b) => b[1] - a[1]).slice(0, n);
}

/** Readers per blog post over the chosen days, biggest first. */
function postsInRange(days: [string, SiteDay][], n: number): [string, number][] {
  const total: Record<string, number> = {};
  for (const [, d] of days) sumInto(total, d.posts);
  return largest(total, n);
}

/** One hosted product. Downloads do not apply to these — the question is how
 *  many people came at all, so visitors and requests lead. */
function SiteCard({
  name,
  site,
  rangeDays,
}: {
  name: string;
  site: SiteStats;
  rangeDays: number | null;
}) {
  const days = inRange(site.daily ?? {}, rangeDays);
  const paths = largest(site.top_paths, 5);
  const referrers = largest(site.referrers, 6);
  const posts = postsInRange(days, 8);

  // Totals for the window, so a card never contradicts the range selector.
  const visitorDays = days.reduce((n, [, d]) => n + (d.visitors ?? 0), 0);
  const requests = days.reduce((n, [, d]) => n + (d.requests ?? 0), 0);
  const apiRequests = days.reduce((n, [, d]) => n + (d.api_requests ?? 0), 0);
  const filtered = sumDaily(
    days,
    (d) => (d.bot_requests ?? 0) + (d.unverified_requests ?? 0),
    (d) => d.bot_requests !== undefined,
    site.bot_requests + (site.unverified_requests ?? 0),
  );
  const probes = sumDaily(
    days,
    (d) => d.probe_requests ?? 0,
    (d) => d.probe_requests !== undefined,
    site.probe_requests ?? 0,
  );

  return (
    <div className="min-w-0 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 sm:p-5">
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <h3 className="min-w-0 truncate text-base font-bold text-gray-900 dark:text-white">{name}</h3>
        <span
          className="shrink-0 text-xs text-gray-500 dark:text-gray-400"
          title={`Declared crawlers, plus addresses that requested pages but never loaded a stylesheet or script.${filtered.allTime ? ' All-time: this stats file predates per-day bot counts.' : ''}`}
        >
          {filtered.value.toLocaleString()} bot req filtered{filtered.allTime ? ' (all-time)' : ''}
        </span>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-3 mb-4">
        <div>
          <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white tabular-nums">
            {visitorDays.toLocaleString()}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">visitor-days</p>
        </div>
        <div>
          <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white tabular-nums">
            {requests.toLocaleString()}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">requests</p>
        </div>
        {apiRequests > 0 && (
          <div>
            <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white tabular-nums">
              {apiRequests.toLocaleString()}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              API calls · {site.api_clients_peak_day ?? 0} client
              {site.api_clients_peak_day === 1 ? '' : 's'}
            </p>
          </div>
        )}
      </div>

      {days.length > 0 && (
        <div className="mb-4">
          <Bars days={days} value={(d) => d.visitors} heightClass="h-12" />
        </div>
      )}

      {probes.value > 0 && (
        <p className="text-xs text-amber-700 dark:text-amber-400 mb-3">
          {probes.value.toLocaleString()} vulnerability probes blocked
          {probes.allTime ? ' (all-time)' : ''}
        </p>
      )}

      {paths.length > 0 && (
        <ul className="space-y-1 text-xs">
          {paths.map(([path, n]) => (
            <li key={path} className="flex justify-between gap-3">
              {/* min-w-0, or the un-breakable path sets the card's minimum width
                  and the whole page scrolls sideways on a phone. */}
              <span className="min-w-0 flex-1 truncate font-mono text-gray-600 dark:text-gray-300">{path}</span>
              <span className="shrink-0 text-gray-900 dark:text-white tabular-nums">{n}</span>
            </li>
          ))}
        </ul>
      )}

      {/* Readers per post for the selected range — unlike the paths above,
          every post is counted, not just the site's top few pages. */}
      {posts.length > 0 && (
        <div className="mt-4 pt-3 border-t border-gray-100 dark:border-slate-700">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1.5">
            Most read posts
          </p>
          <ul className="space-y-1 text-xs">
            {posts.map(([post, n]) => (
              <li key={post} className="flex justify-between gap-3">
                <span className="min-w-0 flex-1 truncate font-mono text-gray-600 dark:text-gray-300">{post}</span>
                <span className="shrink-0 text-gray-900 dark:text-white tabular-nums" title="readers">{n}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Where visitors came from — all-time, not the selected range: the
          per-day series would have to ship every host to recompute it, and
          the question is "which channels work at all", not "this week". */}
      {referrers.length > 0 && (
        <div className="mt-4 pt-3 border-t border-gray-100 dark:border-slate-700">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1.5">
            Came from
          </p>
          <ul className="space-y-1 text-xs">
            {referrers.map(([host, n]) => (
              <li key={host} className="flex justify-between gap-3">
                <span className="min-w-0 flex-1 truncate text-gray-600 dark:text-gray-300">{host}</span>
                <span className="shrink-0 text-gray-900 dark:text-white tabular-nums">{n}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}


// Ranges are applied in the browser: the server ships a year of per-day
// detail, so switching period is instant and costs no request.
//
// `key` is the range's spelling in the URL. The selected range lives in the
// query string rather than in component state so that a particular view is a
// link — /stats?range=today is the one to bookmark or send to someone.
const RANGES: { label: string; key: string; days: number | null }[] = [
  { label: 'Today', key: 'today', days: 1 },
  { label: '7 days', key: '7d', days: 7 },
  { label: '30 days', key: '30d', days: 30 },
  { label: '90 days', key: '90d', days: 90 },
  { label: 'All', key: 'all', days: null },
];

/** The view with no ?range= at all, and the one whose link stays clean. */
const DEFAULT_RANGE = '7d';

/** Rows the daily table shows before asking. */
const DAILY_ROWS = 7;

function inRange<T>(daily: Record<string, T>, days: number | null): [string, T][] {
  const all = Object.entries(daily ?? {}).sort((a, b) => a[0].localeCompare(b[0]));
  return days === null ? all : all.slice(-days);
}

function sumInto(target: Record<string, number>, source: Record<string, number> | undefined) {
  for (const [key, n] of Object.entries(source ?? {})) target[key] = (target[key] ?? 0) + n;
}

function Tile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="min-w-0 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 sm:px-4">
      <div className="flex items-baseline justify-between gap-2">
        <p className="min-w-0 truncate text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          {label}
        </p>
        <p className="shrink-0 text-lg sm:text-xl font-bold leading-tight text-gray-900 dark:text-white tabular-nums">{value}</p>
      </div>
      {hint && <p className="truncate text-[11px] leading-tight text-gray-500 dark:text-gray-400">{hint}</p>}
    </div>
  );
}

/** Bars scale to the largest value rather than the total, so one dominant
 *  entry does not flatten the rest into invisibility. */
function Breakdown({ title, data }: { title: string; data: Record<string, number> }) {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...entries.map(([, n]) => n));

  return (
    <div className="min-w-0 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 sm:p-5">
      <h2 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">{title}</h2>
      {entries.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">Nothing recorded yet.</p>
      ) : (
        <ul className="space-y-2.5">
          {entries.map(([key, n]) => (
            <li key={key}>
              <div className="flex justify-between gap-3 text-sm mb-1">
                <span className="min-w-0 flex-1 truncate text-gray-700 dark:text-gray-300">{key}</span>
                <span className="shrink-0 font-medium text-gray-900 dark:text-white tabular-nums">{n}</span>
              </div>
              <div className="h-1.5 rounded-full bg-gray-100 dark:bg-slate-700 overflow-hidden">
                <div className="h-full rounded-full bg-primary" style={{ width: `${(n / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function pairs(data: Record<string, number>) {
  return Object.entries(data)
    .sort((a, b) => b[1] - a[1])
    .map(([k, n]) => `${k} ${n}`)
    .join(' · ');
}

/** One row per day, expandable to the per-app and per-platform split for
 *  that day — the daily view the totals cannot answer on their own. */
function DailyTable({ daily }: { daily: Record<string, DayDetail> }) {
  const [open, setOpen] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  // Newest first: the question is almost always "what happened recently".
  const rows = Object.entries(daily).sort((a, b) => b[0].localeCompare(a[0]));
  // A year of rows is eight metres of scrolling on a phone before the
  // breakdowns below come into reach, so the tail is behind a button.
  const visible = showAll ? rows : rows.slice(0, DAILY_ROWS);

  return (
    <div className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden">
      <div className="px-4 sm:px-5 py-4 border-b border-gray-200 dark:border-slate-700">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
          Daily ({visible.length} day{visible.length === 1 ? '' : 's'})
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[340px] text-xs sm:text-sm">
          <thead>
            <tr className="text-left text-[10px] sm:text-xs uppercase tracking-normal sm:tracking-wide text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-slate-700">
              <th className="px-2.5 sm:px-5 py-2 font-semibold">Day</th>
              <th className="px-1.5 sm:px-3 py-2 font-semibold text-right">Total</th>
              <th className="px-1.5 sm:px-3 py-2 font-semibold text-right">Installs</th>
              <th className="px-1.5 sm:px-3 py-2 font-semibold text-right">Updates</th>
              <th className="px-2.5 sm:px-5 py-2 font-semibold text-right">Active</th>
            </tr>
          </thead>
          <tbody>
            {visible.map(([day, d]) => {
              const expanded = open === day;
              return (
                <React.Fragment key={day}>
                  <tr
                    className="border-b border-gray-100 dark:border-slate-700/50 hover:bg-gray-50 dark:hover:bg-slate-700/30 cursor-pointer"
                    onClick={() => setOpen(expanded ? null : day)}
                    aria-expanded={expanded}
                  >
                    {/* The chevron shares the day cell rather than taking a
                        column of its own — on a 375px screen that column was
                        the one pushed off the edge. */}
                    <td className="px-2.5 sm:px-5 py-3 font-medium whitespace-nowrap text-gray-900 dark:text-white">
                      <span className="flex items-center gap-1">
                        {expanded
                          ? <FiChevronDown className="h-4 w-4 shrink-0 text-gray-400" />
                          : <FiChevronRight className="h-4 w-4 shrink-0 text-gray-400" />}
                        {day}
                      </span>
                    </td>
                    <td className="px-1.5 sm:px-3 py-3 text-right tabular-nums text-gray-900 dark:text-white">{d.total}</td>
                    <td className="px-1.5 sm:px-3 py-3 text-right tabular-nums text-gray-600 dark:text-gray-300">{d.installs}</td>
                    <td className="px-1.5 sm:px-3 py-3 text-right tabular-nums text-gray-600 dark:text-gray-300">{d.updates}</td>
                    <td className="px-2.5 sm:px-5 py-3 text-right tabular-nums text-gray-600 dark:text-gray-300">{d.active}</td>
                  </tr>
                  {expanded && (
                    <tr className="bg-gray-50 dark:bg-slate-700/20">
                      <td colSpan={5} className="px-3 sm:px-5 py-3 text-xs text-gray-600 dark:text-gray-300 space-y-1 break-words">
                        <div><span className="font-semibold">Apps:</span> {pairs(d.by_app) || '—'}</div>
                        <div><span className="font-semibold">Platforms:</span> {pairs(d.by_platform) || '—'}</div>
                        <div><span className="font-semibold">Countries:</span> {pairs(withCountryNames(d.by_country ?? {})) || '—'}</div>
                        {d.excluded > 0 && (
                          <div className="text-gray-500 dark:text-gray-400">
                            <span className="font-semibold">Filtered out:</span> {d.excluded} bot / self request
                            {d.excluded === 1 ? '' : 's'}
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      {rows.length > visible.length && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="w-full border-t border-gray-200 dark:border-slate-700 px-4 py-3 text-sm font-medium text-primary hover:bg-gray-50 dark:hover:bg-slate-700/30"
        >
          Show all {rows.length} days
        </button>
      )}
    </div>
  );
}

/** One product's funnel for the chosen range. */
interface AppRow {
  app: string;
  /** First installs from the website. */
  installs: number;
  /** Of those, taken while signed in — the people we can reach. */
  signedIn: number;
  /** Builds taken from the in-app update banner. */
  updates: number;
  /** Installs whose updater checked in, averaged per day. Every app has this. */
  activeAvg: number;
  /** What the app reports about itself, or null for an app that does not
   *  send usage statistics (yet). */
  reported: { new: number; activeAvg: number; activated: number } | null;
}

/**
 * The per-app funnel: downloaded (signed in or not), installed, still in use.
 *
 * The download side comes from the access log and exists for every app. The
 * "installed" side only exists for apps that send usage statistics: a download
 * is not an install, and nothing in a web server's log can tell the two apart.
 * Usage is matched to the same calendar window as the downloads, by date, not
 * by counting entries — a day with no pings is simply absent from it.
 */
function buildAppRows(stats: Stats, days: [string, DayDetail][]): AppRow[] | null {
  if (!days.some(([, d]) => d.installs_by_app !== undefined)) return null;
  const from = days[0]?.[0];
  const to = days[days.length - 1]?.[0];
  const span = Math.max(1, days.length);

  const installs: Record<string, number> = {};
  const updates: Record<string, number> = {};
  const members: Record<string, number> = {};
  const active: Record<string, number> = {};
  for (const [, d] of days) {
    sumInto(installs, d.installs_by_app);
    sumInto(updates, d.updates_by_app);
    sumInto(members, d.members_by_app);
    sumInto(active, d.active_by_app);
  }

  const reported: Record<string, { new: number; active: number; activated: number }> = {};
  for (const [day, entry] of Object.entries(stats.usage?.daily ?? {})) {
    if (!from || day < from || day > to) continue;
    for (const [app, u] of Object.entries(entry.by_app ?? {})) {
      const r = (reported[app] ??= { new: 0, active: 0, activated: 0 });
      r.new += u.new ?? 0;
      r.active += u.active ?? 0;
      r.activated += u.activated ?? 0;
    }
  }

  const apps = new Set([...Object.keys(installs), ...Object.keys(active), ...Object.keys(reported)]);
  return [...apps]
    .map((app) => ({
      app,
      installs: installs[app] ?? 0,
      signedIn: members[app] ?? 0,
      updates: updates[app] ?? 0,
      activeAvg: (active[app] ?? 0) / span,
      reported: reported[app]
        ? {
            new: reported[app].new,
            activeAvg: reported[app].active / span,
            activated: reported[app].activated,
          }
        : null,
    }))
    .sort((a, b) => b.installs - a.installs || b.activeAvg - a.activeAvg || a.app.localeCompare(b.app));
}

/** An average per day. Whole numbers hide small apps: 3 check-ins over a week
 *  rounds to 0, which reads as "nobody runs it". One decimal below 10. */
function perDay(n: number): string {
  return n < 10 ? n.toFixed(1) : String(Math.round(n));
}

function AppFunnel({ rows }: { rows: AppRow[] }) {
  const cell = 'px-2 sm:px-3 py-2.5 text-right tabular-nums';
  const dash = <span className="text-gray-400 dark:text-gray-500">—</span>;
  return (
    <div className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden mb-6">
      <div className="px-4 sm:px-5 py-4 border-b border-gray-200 dark:border-slate-700">
        <h2 className="text-sm font-semibold text-gray-900 dark:text-white">Per app</h2>
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          Downloaded, signed in or not, and still running. Columns marked * are reported by the app
          itself (anonymous usage statistics, on by default, opt-out); — means the app does not send them.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-xs sm:text-sm">
          <thead>
            <tr className="text-left text-[10px] sm:text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-slate-700">
              <th className="px-3 sm:px-5 py-2 font-semibold">App</th>
              <th className="px-2 sm:px-3 py-2 font-semibold text-right">Installs</th>
              <th className="px-2 sm:px-3 py-2 font-semibold text-right">Signed in</th>
              <th className="px-2 sm:px-3 py-2 font-semibold text-right">Anonymous</th>
              <th className="px-2 sm:px-3 py-2 font-semibold text-right">Updates</th>
              <th className="px-2 sm:px-3 py-2 font-semibold text-right" title="Installs whose update check ran, average per day">Active/day</th>
              <th className="px-2 sm:px-3 py-2 font-semibold text-right" title="First launches reported by the app">Launched*</th>
              <th className="px-2 sm:px-3 py-2 font-semibold text-right" title="Installs that sent statistics, average per day">In use/day*</th>
              <th className="px-2 sm:px-3 sm:pr-5 py-2 font-semibold text-right" title="Installs whose first run completed">Activated*</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.app} className="border-b border-gray-100 dark:border-slate-700/50 last:border-0">
                <td className="px-3 sm:px-5 py-2.5 font-medium text-gray-900 dark:text-white whitespace-nowrap">{r.app}</td>
                <td className={`${cell} text-gray-900 dark:text-white`}>{r.installs}</td>
                <td className={`${cell} text-gray-600 dark:text-gray-300`}>{r.signedIn}</td>
                <td className={`${cell} text-gray-600 dark:text-gray-300`}>{r.installs - r.signedIn}</td>
                <td className={`${cell} text-gray-600 dark:text-gray-300`}>{r.updates}</td>
                <td className={`${cell} text-gray-600 dark:text-gray-300`}>{perDay(r.activeAvg)}</td>
                <td className={`${cell} text-gray-600 dark:text-gray-300`}>{r.reported ? r.reported.new : dash}</td>
                <td className={`${cell} text-gray-600 dark:text-gray-300`}>{r.reported ? perDay(r.reported.activeAvg) : dash}</td>
                <td className={`${cell} sm:pr-5 text-gray-600 dark:text-gray-300`}>{r.reported ? r.reported.activated : dash}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Everything the page computes for the chosen range. Named so the report
 *  builder below can be handed it without repeating the shape inline. */
interface View {
  days: [string, DayDetail][];
  totals: { downloads: number; installs: number; updates: number; excluded: number };
  byApp: Record<string, number>;
  byPlatform: Record<string, number>;
  byCountry: Record<string, number>;
  bySignin: Record<string, number>;
  bySource: Record<string, number>;
  /** Null when the stats file predates the per-app split. */
  perApp: AppRow[] | null;
  activeAvg: number;
  from: string | null;
}

/** A breakdown as indented "key: n" lines, biggest first. */
function lines(data: Record<string, number>, indent = '  '): string {
  const entries = Object.entries(data).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) return `${indent}(none)`;
  return entries.map(([key, n]) => `${indent}${key}: ${n}`).join('\n');
}

/**
 * The visible dashboard as plain text, for pasting into a chat with an LLM.
 *
 * Deliberately not JSON. These numbers mean nothing without their units and
 * counting rules — a model handed a bare object invents its own reading of
 * "active" or "visitor-day" — so every section carries its label, each figure
 * says whether it follows the selected range or is all-time, and the caveats
 * from the page footer come along at the end.
 *
 * Numbers are written bare (1234, not 1,234): thousands separators are a
 * display concern and nothing should have to unpick them. The per-day detail
 * the table keeps behind a click is included in full, since pasting is the one
 * moment where more context costs nothing.
 */
function buildReport(stats: Stats, view: View, range: { label: string; days: number | null }): string {
  const days = view.days;
  const span = days.length
    ? `${days[0][0]} to ${days[days.length - 1][0]}, ${days.length} day${days.length === 1 ? '' : 's'}`
    : 'no days in range';
  const out: string[] = [];

  out.push('# mayorana.ch — download and traffic stats');
  out.push('');
  out.push(`Range shown: ${range.label} (${span})`);
  out.push(`Snapshot generated: ${stats.generated_at}`);
  out.push(`Counting since: ${stats.counting_since ?? 'unknown'} · ${stats.days_recorded ?? 0} day(s) recorded in total`);
  out.push(`Country data: ${stats.geoip ?? 'disabled'}`);
  out.push('');

  out.push('## Desktop downloads (selected range)');
  out.push(`Downloads: ${view.totals.downloads}`);
  out.push(`First installs (from the website): ${view.totals.installs}`);
  out.push(`Updates (from in-app banners): ${view.totals.updates}`);
  out.push(`Active installs: ${view.activeAvg} (daily average over the period)`);
  out.push(`Filtered out in this period: ${view.totals.excluded} request(s)`);
  out.push('');

  if (days.length > 0) {
    // Newest first, the order the table on the page uses.
    const rows = [...days].reverse();
    out.push('## Daily');
    out.push('| Day | Total | Installs | Updates | Active |');
    out.push('| --- | ---: | ---: | ---: | ---: |');
    for (const [day, d] of rows) {
      out.push(`| ${day} | ${d.total ?? 0} | ${d.installs ?? 0} | ${d.updates ?? 0} | ${d.active ?? 0} |`);
    }
    out.push('');

    const detailed = rows.filter(([, d]) => (d.total ?? 0) > 0);
    if (detailed.length > 0) {
      out.push('### Daily detail');
      for (const [day, d] of detailed) {
        out.push(`${day}:`);
        out.push(`  apps: ${pairs(d.by_app) || '—'}`);
        out.push(`  platforms: ${pairs(d.by_platform) || '—'}`);
        out.push(`  countries: ${pairs(withCountryNames(d.by_country ?? {})) || '—'}`);
        if (d.excluded > 0) out.push(`  filtered out: ${d.excluded} bot / self request(s)`);
      }
      out.push('');
    }
  }

  out.push('## By app (selected range)');
  out.push(lines(view.byApp));
  out.push('');
  out.push('## By platform (selected range)');
  out.push(lines(view.byPlatform));
  out.push('');
  out.push('## By country (selected range)');
  out.push(lines(withCountryNames(view.byCountry)));
  out.push('');
  out.push('## Filtered out, by reason (all-time)');
  out.push(lines(stats.excluded_by_reason ?? {}));
  out.push('');
  if (view.perApp && view.perApp.length > 0) {
    out.push('## Per app (selected range)');
    out.push('Installs = first installs from the website (updates excluded). Active/day = installs');
    out.push("whose update check ran, averaged per day. Columns marked * come from the app's own");
    out.push('anonymous usage statistics (opt-out); "—" means the app does not send them.');
    out.push('| App | Installs | Signed in | Anonymous | Updates | Active/day | Launched* | In use/day* | Activated* |');
    out.push('| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |');
    for (const r of view.perApp) {
      const rep = r.reported;
      out.push(
        `| ${r.app} | ${r.installs} | ${r.signedIn} | ${r.installs - r.signedIn} | ${r.updates} | ${perDay(r.activeAvg)} | ` +
          `${rep ? rep.new : '—'} | ${rep ? perDay(rep.activeAvg) : '—'} | ${rep ? rep.activated : '—'} |`,
      );
    }
    out.push('');
  }

  out.push('## First installs — signed in vs anonymous (selected range)');
  out.push(`  Signed in (reachable): ${view.bySignin.signed_in ?? 0}`);
  out.push(`  Anonymous: ${view.bySignin.anonymous ?? 0}`);
  out.push('');
  out.push('## First installs — by source (selected range)');
  out.push('Which channel first brought this person to the site, captured on arrival and');
  out.push("carried on the download URL. 'untagged' means the download predates the tagging");
  out.push('or lost the parameters on the way — it is coverage, not a channel. Updates are');
  out.push('excluded: an app checking for a new build did not come from anywhere.');
  out.push(lines(view.bySource));
  out.push('');

  const sites = Object.entries(stats.sites ?? {}).sort((a, b) => b[1].visitor_days - a[1].visitor_days);
  if (sites.length > 0) {
    out.push('## Products — site traffic');
    out.push('A visitor-day is one address on one day, so a weekly regular counts seven times.');
    out.push('');
    for (const [name, site] of sites) {
      // Recomputed from each site's own series through the same inRange() the
      // card uses, so the report and the card cannot disagree.
      const siteDays = inRange(site.daily ?? {}, range.days);
      const visitorDays = siteDays.reduce((n, [, d]) => n + (d.visitors ?? 0), 0);
      const requests = siteDays.reduce((n, [, d]) => n + (d.requests ?? 0), 0);
      const apiRequests = siteDays.reduce((n, [, d]) => n + (d.api_requests ?? 0), 0);

      out.push(`### ${name}`);
      out.push(`Visitor-days: ${visitorDays}`);
      out.push(`Requests: ${requests}`);
      if (apiRequests > 0) {
        out.push(`API calls: ${apiRequests} (peak clients in a day: ${site.api_clients_peak_day ?? 0})`);
      }
      // All-time, not range-scoped: summarise_sites() in downloads-stats.py
      // drops these from the per-day series, so the page has no way to narrow
      // them. Labelled rather than silently shown next to range figures.
      const filtered = sumDaily(
        siteDays,
        (d) => (d.bot_requests ?? 0) + (d.unverified_requests ?? 0),
        (d) => d.bot_requests !== undefined,
        site.bot_requests + (site.unverified_requests ?? 0),
      );
      const probes = sumDaily(
        siteDays,
        (d) => d.probe_requests ?? 0,
        (d) => d.probe_requests !== undefined,
        site.probe_requests ?? 0,
      );
      out.push(`Bot requests filtered${filtered.allTime ? ' (all-time)' : ''}: ${filtered.value}`);
      if (probes.value > 0) {
        out.push(`Vulnerability probes blocked${probes.allTime ? ' (all-time)' : ''}: ${probes.value}`);
      }
      if (siteDays.length > 0) {
        out.push(`Daily visitors: ${siteDays.map(([day, d]) => `${day} ${d.visitors ?? 0}`).join(' · ')}`);
      }
      // Both of these are all-time on the page rather than range-scoped;
      // saying so stops a model folding them into the selected window.
      const paths = largest(site.top_paths, 5);
      if (paths.length > 0) {
        out.push('Top paths (all-time):');
        out.push(paths.map(([path, n]) => `  ${path}: ${n}`).join('\n'));
      }
      const posts = postsInRange(siteDays, 15);
      if (posts.length > 0) {
        out.push('Most read blog posts (selected range, distinct readers per day, summed):');
        out.push(posts.map(([post, n]) => `  ${post}: ${n}`).join('\n'));
      }
      const referrers = largest(site.referrers, 6);
      if (referrers.length > 0) {
        out.push('Came from (all-time, visitor-days per referring host):');
        out.push(referrers.map(([host, n]) => `  ${host}: ${n}`).join('\n'));
      }
      out.push('');
    }
  }

  out.push('## How these numbers are counted');
  out.push('Counts are unique IP per file per day, excluding bots, HEAD requests and checksum');
  out.push('fetches — so they undercount shared networks and overcount anyone on a changing IP.');
  out.push('Active installs are averaged over the period, not summed: the same install switched');
  out.push('on every day is one install, not seven. Anything marked all-time is not narrowed');
  out.push('by the selected range; everything else is. Top paths and referrers are always');
  out.push("all-time, and are summed from each day's top entries, so a path that sits just");
  out.push('outside the daily cut-off every day reads as zero here.');

  return out.join('\n');
}

function StatsDashboard() {
  const searchParams = useSearchParams();
  // An unknown or missing ?range= falls back to the default rather than
  // showing nothing: a mistyped link should still render the page.
  const range = RANGES.find((r) => r.key === searchParams.get('range'))
    ?? RANGES.find((r) => r.key === DEFAULT_RANGE)!;
  const rangeDays = range.days;

  const selectRange = useCallback((key: string) => {
    // history.replaceState, not router.replace: the range is applied in the
    // browser from data already in hand, but router.replace treats it as a
    // navigation and refetches the route on every click — which spent the
    // /stats rate limit and broke the promise made where RANGES is defined,
    // that switching period "costs no request". Next reflects a direct
    // history call in useSearchParams without going to the server.
    //
    // replace rather than push, so flipping through the ranges does not bury
    // the previous page under a dozen history entries.
    window.history.replaceState(null, '', key === DEFAULT_RANGE ? '/stats' : `/stats?range=${key}`);
  }, []);

  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const fetchStats = useCallback(async (): Promise<string | null> => {
    const response = await fetch('/api/stats');

    // Rate limiting and proxy errors reply in plain text, so parsing before
    // checking the status turns a clear 429 into an opaque JSON syntax error.
    const isJson = response.headers.get('content-type')?.includes('application/json');
    const body = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      return (typeof body === 'string' ? body.trim() : body.message || body.error)
        || `Request failed (${response.status})`;
    }
    if (typeof body === 'string') return 'The stats endpoint returned something that is not JSON.';
    setStats(body);
    return null;
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const failure = await fetchStats();
      if (failure) setError(failure);
    } catch (err) {
      setError(`Could not reach the stats endpoint. ${err}`);
    }
    setLoading(false);
  }, [fetchStats]);

  // First load. `loading` starts true, so only the async outcome sets state.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      let failure: string | null;
      try {
        failure = await fetchStats();
      } catch (err) {
        failure = `Could not reach the stats endpoint. ${err}`;
      }
      if (cancelled) return;
      if (failure) setError(failure);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [fetchStats]);

  // Everything on the page is recomputed for the chosen window, so the tiles,
  // the chart and the breakdowns can never disagree with each other.
  const view = useMemo(() => {
    if (!stats) return null;
    const days = inRange(stats.daily ?? {}, rangeDays);
    const perApp = buildAppRows(stats, days);
    const totals = { downloads: 0, installs: 0, updates: 0, excluded: 0 };
    const byApp: Record<string, number> = {};
    const byPlatform: Record<string, number> = {};
    const byCountry: Record<string, number> = {};
    const bySignin: Record<string, number> = {};
    const bySource: Record<string, number> = {};
    let activeSum = 0;

    for (const [, d] of days) {
      totals.downloads += d.total ?? 0;
      totals.installs += d.installs ?? 0;
      totals.updates += d.updates ?? 0;
      totals.excluded += d.excluded ?? 0;
      activeSum += d.active ?? 0;
      sumInto(byApp, d.by_app);
      sumInto(byPlatform, d.by_platform);
      sumInto(byCountry, d.by_country);
      sumInto(bySignin, d.by_signin);
      sumInto(bySource, d.by_source);
    }

    return {
      days,
      totals,
      byApp,
      byPlatform,
      byCountry,
      bySignin,
      bySource,
      perApp,
      // Averaged, not summed: the same install switched on every day is one
      // install, not seven.
      activeAvg: days.length ? Math.round(activeSum / days.length) : 0,
      from: days.length ? days[0][0] : null,
    };
  }, [stats, rangeDays]);

  // Tolerates an older stats.json: the page and the script that writes the
  // file deploy separately, so the shapes can lag each other.
  const chart = view?.days ?? [];

  const copyReport = useCallback(async () => {
    if (!stats || !view) return;
    const report = buildReport(stats, view, range);
    try {
      await navigator.clipboard.writeText(report);
    } catch {
      // clipboard API needs a secure context and a permission the browser can
      // refuse; the old selection trick works where it does not.
      const field = document.createElement('textarea');
      field.value = report;
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      document.execCommand('copy');
      document.body.removeChild(field);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [stats, view, range]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 p-4 sm:p-6">
      <div className="max-w-5xl mx-auto">
        {/* Wraps rather than scrolls sideways: in one scrolling strip the
            Refresh button sat off the right edge of a phone screen. On mobile
            the range picker takes its own full-width row. */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-6">
          <h1 className="mr-auto text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <FiDownload className="h-6 w-6 text-primary" />
            Downloads
          </h1>
          {/* Only once there is something to copy: an empty report would be
              a worse answer than a button that is not there. */}
          {stats && view && (
            <button
              onClick={copyReport}
              title="Copy everything shown, as text to paste into a chat"
              className="order-1 sm:order-last inline-flex shrink-0 items-center gap-2 px-3 sm:px-4 py-2 min-h-[44px] sm:min-h-0 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-200 text-sm font-medium hover:bg-gray-50 dark:hover:bg-slate-700"
            >
              {copied
                ? <FiCheck className="h-4 w-4 text-green-600 dark:text-green-400" />
                : <FiCopy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          )}
          <button
            onClick={() => load()}
            disabled={loading}
            className="order-1 sm:order-last inline-flex shrink-0 items-center gap-2 px-3 sm:px-4 py-2 min-h-[44px] sm:min-h-0 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50"
          >
            <FiRefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <div className="order-2 flex w-full sm:w-auto rounded-lg border border-gray-200 dark:border-slate-700 overflow-hidden">
            {RANGES.map((r) => (
              <button
                key={r.label}
                onClick={() => selectRange(r.key)}
                aria-current={range.key === r.key ? 'true' : undefined}
                className={`flex-1 sm:flex-none px-2 sm:px-3 py-2 min-h-[44px] sm:min-h-0 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                  range.key === r.key
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 p-5 flex gap-3">
            <FiAlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800 dark:text-amber-200">{error}</p>
          </div>
        )}

        {stats && view && (
          <>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Desktop downloads</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 mb-4">
              <Tile
                label="Downloads"
                value={view.totals.downloads.toLocaleString()}
                hint={view.from ? `since ${view.from}` : undefined}
              />
              <Tile label="First installs" value={view.totals.installs.toLocaleString()} hint="from the website" />
              <Tile label="Updates" value={view.totals.updates.toLocaleString()} hint="from in-app banners" />
              <Tile
                label="Active installs"
                value={view.activeAvg.toLocaleString()}
                hint="daily average over the period"
              />
            </div>

            <div className="mb-6">
              <DailyTable daily={Object.fromEntries(view.days)} />
            </div>

            {/* The founding-users funnel: of the people who took a first
                build, how many signed in first — i.e. how many we can reach.
                Updates are left out; they say nothing about the offer. */}
            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <Breakdown
                title="First installs · signed in vs anonymous"
                data={{
                  'Signed in (reachable)': view.bySignin.signed_in ?? 0,
                  Anonymous: view.bySignin.anonymous ?? 0,
                }}
              />
              {/* Where the people who installed first came from, carried on
                  the download URL from the visit that brought them. 'untagged'
                  is a download that predates the tagging or lost the
                  parameters on the way — coverage, not a channel. */}
              <Breakdown title="First installs · by source" data={view.bySource} />
            </div>

            {stats.sites && Object.keys(stats.sites).length > 0 && (
              <div className="mb-4">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Products</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                  Site traffic for everything on this server. A visitor-day is one address on one
                  day, so a weekly regular counts seven times — it tracks engagement, not headcount.
                </p>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Object.entries(stats.sites)
                    .sort((a, b) => b[1].visitor_days - a[1].visitor_days)
                    .map(([name, site]) => (
                      <SiteCard key={name} name={name} site={site} rangeDays={rangeDays} />
                    ))}
                </div>
              </div>
            )}

            <div className="mb-4">
              <Breakdown title="By country" data={withCountryNames(view.byCountry)} />
            </div>

            {view.perApp && view.perApp.length > 0 && <AppFunnel rows={view.perApp} />}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
              <Breakdown title="By app" data={view.byApp} />
              <Breakdown title="By platform" data={view.byPlatform} />
              <Breakdown title="Filtered out (bots / self)" data={stats.excluded_by_reason ?? {}} />
            </div>

            {chart.length > 0 && (
              <div className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 sm:p-5 mb-6">
                <h2 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">
                  Last {chart.length} day{chart.length === 1 ? '' : 's'}
                </h2>
                <Bars days={chart} value={(d) => d.total} heightClass="h-32" />
              </div>
            )}

            <p className="mt-6 text-xs text-gray-500 dark:text-gray-400">
              Generated {new Date(stats.generated_at).toLocaleString()} · showing {view.days.length} day
              {view.days.length === 1 ? '' : 's'} of {stats.days_recorded ?? 0} recorded ·{' '}
              {view.totals.excluded.toLocaleString()} request
              {view.totals.excluded === 1 ? '' : 's'} filtered out in this period · country data:{' '}
              {stats.geoip ?? 'disabled'}. Top-path breakdowns are all-time.
              Counts are unique IP per file per day, excluding bots, HEAD requests and checksum fetches —
              so they undercount shared networks and overcount anyone on a changing IP.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * useSearchParams needs a Suspense boundary: without one, Next has to opt the
 * whole route out of prerendering, and the build says so.
 */
export default function StatsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 dark:bg-slate-900" />}>
      <StatsDashboard />
    </Suspense>
  );
}

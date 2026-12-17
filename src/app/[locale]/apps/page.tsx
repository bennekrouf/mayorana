'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import LayoutTemplate from '@/components/layout/LayoutTemplate';
import { Shield, Zap, ExternalLink, ArrowRight } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { getLocalizedPath } from '@/lib/i18n-utils';
import { appI18nKey, desktopToolsConfig, toolLogo, type Status } from '@/data/tools';
import { StatusBadge } from '@/components/ui/ToolVisuals';

// One tile in the catalogue grid. A desktop app opens its detail page (in the
// side panel over this page, via the intercepted route in @panel), where the
// downloads and release notes are; a web app opens its own site.
interface Tile {
  id: string;
  name: string;
  tagline: string;
  status: Status;
  tags: string[];
  /** The app's own logo (an image path); otherwise `icon` on a plain square. */
  logo?: string;
  icon?: React.ReactNode;
  href: string;
  external: boolean;
}

// Display order of the grid, by tool id. Every id from desktopToolsConfig and
// the web apps below, except the Azure Integration Suite (its own tab,
// /solutions/azure), must appear here, or it won't render.
const ORDER = [
  'minicrm',
  'publishkit',
  'trackcut',
  'polishcast',
  'jobscout',
  'cvenom',
  'gitagent',
  'shipscreen',
  'surfacewatch',
  'spreadradar',
  'solanize',
];

// Display order and label for each filter chip. Every tag assigned to an app
// is expected to appear here; a tag missing from this list gets no chip.
const FILTER_TAGS: { id: string; label: string }[] = [
  { id: 'git', label: 'Git' },
  { id: 'blog', label: 'Blog' },
  { id: 'audio', label: 'Audio' },
  { id: 'ai', label: 'AI' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'security', label: 'Security' },
  { id: 'tools', label: 'Tools' },
];

const tagChipClasses = (active: boolean) =>
  active
    ? 'bg-primary text-primary-foreground border-primary'
    : 'bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground';

function AppIcon({ tile }: { tile: Tile }) {
  if (tile.logo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={tile.logo}
        alt=""
        width={72}
        height={72}
        className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl shadow-sm transition-transform duration-300 group-hover:scale-105"
      />
    );
  }
  return (
    <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl shadow-sm flex items-center justify-center bg-gradient-to-br from-primary/80 to-primary text-primary-foreground transition-transform duration-300 group-hover:scale-105">
      {tile.icon}
    </div>
  );
}

function AppTile({ tile, index }: { tile: Tile; index: number }) {
  const body = (
    <>
      <AppIcon tile={tile} />
      <span className="mt-3 flex items-center justify-center gap-1 font-semibold text-sm text-foreground">
        {tile.name}
        {tile.external && <ExternalLink className="w-3 h-3 text-muted-foreground" aria-hidden />}
      </span>
      <span className="mt-1 text-xs leading-snug text-muted-foreground line-clamp-2">{tile.tagline}</span>
      {tile.status !== 'live' && (
        <span className="mt-2 scale-90">
          <StatusBadge status={tile.status} />
        </span>
      )}
    </>
  );
  const className =
    'rise group flex flex-col items-center text-center rounded-2xl p-4 h-full transition-colors hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50';
  const style = { '--rise-delay': `${(index % 12) * 0.03}s` } as React.CSSProperties;

  return tile.external ? (
    <a id={tile.id} href={tile.href} target="_blank" rel="noopener noreferrer" className={className} style={style}>
      {body}
    </a>
  ) : (
    <Link id={tile.id} href={tile.href} scroll={false} className={className} style={style}>
      {body}
    </Link>
  );
}

export default function AppsPage() {
  const tPortfolio = useTranslations('portfolio');
  const tApps = useTranslations('apps');
  const locale = useLocale();
  const [activeTags, setActiveTags] = useState<string[]>([]);

  const toggleTag = (id: string) => {
    setActiveTags((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));
  };

  const tiles = useMemo<Tile[]>(() => {
    const desktop: Tile[] = desktopToolsConfig.map((app) => ({
      id: app.id,
      name: app.name,
      tagline: tApps(`${appI18nKey[app.id]}_tagline`),
      status: app.status,
      tags: app.tags,
      logo: toolLogo[app.id],
      href: getLocalizedPath(locale, `/apps/${app.id}`),
      external: false,
    }));

    const web: Tile[] = [
      {
        id: 'cvenom',
        name: 'CVENOM',
        tagline: tPortfolio('cvenom_description'),
        status: 'live',
        tags: ['ai'],
        icon: <Shield className="w-8 h-8" />,
        href: 'https://cvenom.com',
        external: true,
      },
      {
        id: 'solanize',
        name: 'SOLANIZE',
        tagline: tPortfolio('solanize_description'),
        status: 'mvp',
        tags: ['crypto'],
        icon: <Zap className="w-8 h-8" />,
        href: 'https://ribh.io',
        external: true,
      },
    ];

    const all = [...desktop, ...web];
    return ORDER.map((id) => all.find((t) => t.id === id)).filter((t): t is Tile => t !== undefined);
  }, [tApps, tPortfolio, locale]);

  const visible = useMemo(
    () =>
      activeTags.length === 0
        ? tiles
        : tiles.filter((tile) => tile.tags.some((t) => activeTags.includes(t))),
    [tiles, activeTags],
  );

  return (
    <LayoutTemplate>
      <section className="pt-16 pb-6 bg-gradient-to-b from-secondary to-background">
        <div className="container max-w-3xl text-center">
          <h1 className="text-4xl font-bold mb-4 rise">{tApps('page_title')}</h1>
          <p
            className="text-lg text-muted-foreground rise"
            style={{ '--rise-delay': '0.1s' } as React.CSSProperties}
          >
            {tApps('page_subtitle')}
          </p>
        </div>
      </section>

      <section className="pb-16 bg-background">
        <div className="container max-w-6xl">
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            <button
              onClick={() => setActiveTags([])}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${tagChipClasses(activeTags.length === 0)}`}
            >
              {tApps('filter_all')}
            </button>
            {FILTER_TAGS.map((tag) => (
              <button
                key={tag.id}
                onClick={() => toggleTag(tag.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${tagChipClasses(activeTags.includes(tag.id))}`}
              >
                {tag.label}
              </button>
            ))}
          </div>

          {visible.length === 0 ? (
            <p className="py-12 text-center text-muted-foreground">{tApps('no_matching_tools')}</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-2 gap-y-4">
              {visible.map((tile, i) => (
                <AppTile key={tile.id} tile={tile} index={i} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Using the tools at work */}
      <section className="py-16 bg-secondary">
        <div className="container text-center">
          <h2 className="text-2xl font-bold mb-4">{tApps('licence_heading')}</h2>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">{tApps('licence_body')}</p>
          <Link
            href={`${getLocalizedPath(locale, '/contact')}?service=licence`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
          >
            {tApps('licence_cta')}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </LayoutTemplate>
  );
}

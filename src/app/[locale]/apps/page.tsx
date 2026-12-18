'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import LayoutTemplate from '@/components/layout/LayoutTemplate';
import { Shield, Zap, ArrowRight, Cloud } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import { getLocalizedPath } from '@/lib/i18n-utils';
import { aisTools, appI18nKey, desktopToolsConfig, toolLogo } from '@/data/tools';
import { AppTile, type Tile } from '@/components/apps/AppTile';

// Display order of the main grid, by app id. Every id from desktopToolsConfig
// and the web apps below must appear here, or it won't render, except the
// Azure Integration Suite (aisTools), which has its own group under the grid.
const ORDER = [
  'minicrm',
  'publishkit',
  'trackcut',
  'polishcast',
  'markmotion',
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
  { id: 'azure', label: 'Azure' },
];

const tagChipClasses = (active: boolean) =>
  active
    ? 'bg-primary text-primary-foreground border-primary'
    : 'bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground';

export default function AppsPage() {
  const tPortfolio = useTranslations('portfolio');
  const tApps = useTranslations('apps');
  const locale = useLocale();
  const [activeTags, setActiveTags] = useState<string[]>([]);

  const toggleTag = (id: string) => {
    setActiveTags((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));
  };

  const { tiles, azureTiles } = useMemo(() => {
    const desktop: Tile[] = desktopToolsConfig.map((app) => ({
      id: app.id,
      name: app.name,
      tagline: tApps(`${appI18nKey[app.id]}_tagline`),
      status: app.status,
      tags: app.tags,
      logo: toolLogo[app.id],
      href: getLocalizedPath(locale, `/apps/${app.id}`),
      external: false,
      panel: true,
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
    const azure = aisTools
      .map((tool) => all.find((t) => t.id === tool.id))
      .filter((t): t is Tile => t !== undefined)
      .map((t) => ({ ...t, tags: [...t.tags, 'azure'] }));
    return {
      tiles: ORDER.map((id) => all.find((t) => t.id === id)).filter((t): t is Tile => t !== undefined),
      azureTiles: azure,
    };
  }, [tApps, tPortfolio, locale]);

  const match = (list: Tile[]) =>
    activeTags.length === 0 ? list : list.filter((tile) => tile.tags.some((t) => activeTags.includes(t)));
  const visible = match(tiles);
  const visibleAzure = match(azureTiles);
  const gridClass = 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-2 gap-y-4';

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

          {visible.length === 0 && visibleAzure.length === 0 && (
            <p className="py-12 text-center text-muted-foreground">{tApps('no_matching_tools')}</p>
          )}

          {visible.length > 0 && (
            <div className={gridClass}>
              {visible.map((tile, i) => (
                <AppTile key={tile.id} tile={tile} index={i} />
              ))}
            </div>
          )}

          {/* The Azure Integration Suite: the same tiles, set apart by a quiet label. */}
          {visibleAzure.length > 0 && (
            <div id="azure" className={`scroll-mt-24 ${visible.length > 0 ? 'mt-14' : ''}`}>
              <div className="flex items-center gap-4 mb-2">
                <span className="h-px flex-1 bg-border" />
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  <Cloud className="w-4 h-4 text-[#0078D4]" aria-hidden />
                  {tApps('azure_group')}
                </span>
                <span className="h-px flex-1 bg-border" />
              </div>
              <p className="mb-6 text-center text-xs text-muted-foreground max-w-xl mx-auto">
                {tApps('azure_group_body')}
              </p>
              <div className={gridClass}>
                {visibleAzure.map((tile, i) => (
                  <AppTile key={tile.id} tile={tile} index={i} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Using the apps at work */}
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

import React from 'react';
import Link from 'next/link';
import LayoutTemplate from '@/components/layout/LayoutTemplate';
import { ArrowRight, Check, ExternalLink, PlayCircle, Share2, Search, Scale, Sparkles } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { getLocalizedPath } from '@/lib/i18n-utils';
import { aisTools, appI18nKey, hasReleaseNotes, toolLogo } from '@/data/tools';
import { DataSourceBadge, DownloadButtons } from '@/components/ui/ToolVisuals';

// The three frictions, paired with the icon that stands for the fix. Order
// matches the loop a team actually walks: build it, understand it, debug it.
const FRICTIONS = [
  { key: '1', icon: PlayCircle },
  { key: '2', icon: Share2 },
  { key: '3', icon: Search },
] as const;

const API0_URL = 'https://api0.ai';

// "Which tool do I need?" rows — each need maps to one tool in the suite, in
// the same order as `aisTools`, so status badges stay in sync with the data.
const CHOOSER_ROWS = ['1', '2', '3', '4'] as const;

type Props = { params: Promise<{ locale: string }> };

// A server component: the copy is rendered at build time, and only the
// interactive pieces inside it (diagrams, download buttons) ship JS.
export default async function AzureSolutionsPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'solutions_azure' });
  const tApps = await getTranslations({ locale, namespace: 'apps' });

  return (
    <LayoutTemplate>
      {/* Hero — outcome first, mechanism second */}
      <section className="py-20 bg-gradient-to-b from-secondary to-background">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary mb-4 rise">
              {t('hero_eyebrow')}
            </p>
            <h1
              className="text-4xl md:text-5xl font-bold mb-6 rise"
              style={{ '--rise-delay': '0.1s' } as React.CSSProperties}
            >
              {t('hero_title')}
            </h1>
            <p
              className="text-xl text-muted-foreground mb-8 rise"
              style={{ '--rise-delay': '0.2s' } as React.CSSProperties}
            >
              {t('hero_subtitle')}
            </p>
            <div
              className="flex flex-wrap gap-4 justify-center rise"
              style={{ '--rise-delay': '0.3s' } as React.CSSProperties}
            >
              <a
                href="#tools"
                className="inline-flex items-center px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
              >
                {t('hero_cta_primary')} <ArrowRight className="ml-2 w-4 h-4" />
              </a>
              <a
                href="#licence"
                className="inline-flex items-center px-6 py-3 rounded-lg border border-border bg-background font-medium hover:bg-secondary transition-colors"
              >
                {t('hero_cta_secondary')}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* The problem, in the customer's words */}
      <section className="py-16 bg-background">
        <div className="container max-w-6xl">
          <div className="max-w-2xl mb-12">
            <h2 className="text-3xl font-bold mb-4">{t('friction_heading')}</h2>
            <p className="text-lg text-muted-foreground">{t('friction_subtitle')}</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {FRICTIONS.map(({ key, icon: Icon }) => (
              <div
                key={key}
                className="rounded-2xl border border-border bg-gradient-to-br from-secondary/50 to-secondary/20 p-6 flex flex-col rise-in-view"
              >
                <div className="mb-4 p-3 inline-flex self-start bg-primary/10 rounded-full text-primary">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold mb-3">{t(`friction_${key}_problem`)}</h3>
                <p className="text-sm text-muted-foreground mb-6">{t(`friction_${key}_body`)}</p>
                <p className="mt-auto flex items-start gap-2 text-sm font-medium text-primary">
                  <Check className="w-4 h-4 mt-0.5 shrink-0" />
                  {t(`friction_${key}_outcome`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The suite — four tools, downloads on the card */}
      <section id="tools" className="py-16 bg-secondary scroll-mt-20">
        <div className="container max-w-6xl">
          <div className="max-w-2xl mb-12">
            <h2 className="text-3xl font-bold mb-4">{t('tools_heading')}</h2>
            <p className="text-lg text-muted-foreground">{t('tools_subtitle')}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {aisTools.map((tool) => (
              <div
                key={tool.id}
                id={tool.id}
                className={`rise-in-view scroll-mt-24 rounded-2xl border border-border bg-background p-6 flex flex-col ${tool.dataSource?.borderClass ?? ''}`}
              >
                <div className="flex items-start justify-between mb-3 gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {toolLogo[tool.id] && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={toolLogo[tool.id]}
                        alt=""
                        width={40}
                        height={40}
                        className="shrink-0 w-10 h-10 rounded-xl"
                      />
                    )}
                    <h3 className="text-xl font-bold text-primary">
                      <Link
                        href={getLocalizedPath(locale, `/apps/${tool.id}`)}
                        className="hover:underline underline-offset-4"
                      >
                        {tool.name}
                      </Link>
                    </h3>
                  </div>
                  {tool.dataSource && <DataSourceBadge dataSource={tool.dataSource} />}
                </div>

                <p className="text-sm font-medium mb-2">
                  {tApps(`${appI18nKey[tool.id]}_tagline`)}
                </p>
                <p className="text-sm text-muted-foreground mb-3">
                  {tApps(`${appI18nKey[tool.id]}_description`)}
                </p>
                <p className="text-xs text-muted-foreground/70 font-mono mb-6">{tool.tech}</p>

                <div className="mt-auto space-y-3">
                  <DownloadButtons app={tool.id} appName={tool.name} downloads={tool.downloads} />
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                    <Link
                      href={getLocalizedPath(locale, `/apps/${tool.id}`)}
                      className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {tApps('promo_details')}
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                    {/* The page that proves the tool is alive, from the page
                        that has to argue it is. */}
                    {hasReleaseNotes(tool.id) && (
                      <Link
                        href={getLocalizedPath(locale, `/apps/${tool.id}/releases`)}
                        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {tApps('releases_link')}
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Which tool do I need? */}
      <section className="py-16 bg-background">
        <div className="container max-w-4xl">
          <h2 className="text-3xl font-bold mb-8">{t('chooser_heading')}</h2>

          <div className="overflow-x-auto rounded-2xl border border-border">
            <table className="w-full text-left border-collapse">
              <thead className="bg-secondary">
                <tr>
                  <th className="px-5 py-3 text-sm font-semibold">{t('chooser_col_need')}</th>
                  <th className="px-5 py-3 text-sm font-semibold">{t('chooser_col_tool')}</th>
                </tr>
              </thead>
              <tbody>
                {CHOOSER_ROWS.map((key, i) => {
                  const tool = aisTools[i];
                  return (
                    <tr key={key} className="border-t border-border">
                      <td className="px-5 py-4 text-sm text-muted-foreground">
                        {t(`chooser_${key}_need`)}
                      </td>
                      <td className="px-5 py-4 text-sm font-medium whitespace-nowrap">
                        <a href={`#${tool.id}`} className="text-primary hover:underline">
                          {tool.name}
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Proof — why these are trustworthy */}
      <section className="py-16 bg-secondary">
        <div className="container max-w-5xl">
          <div className="grid md:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="text-3xl font-bold mb-6">{t('stack_heading')}</h2>
              <p className="text-lg text-muted-foreground">{t('stack_body')}</p>
            </div>
            <ul className="space-y-4">
              {['1', '2', '3', '4'].map((n) => (
                <li key={n} className="flex items-start gap-3">
                  <Check className="w-5 h-5 mt-0.5 shrink-0 text-primary" />
                  <span>{t(`stack_point_${n}`)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Licence and Claude skill — what using the tools at work involves */}
      <section id="licence" className="py-16 bg-background scroll-mt-20">
        <div className="container max-w-5xl">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-border p-6 flex flex-col">
              <div className="mb-4 p-3 inline-flex self-start bg-primary/10 rounded-full text-primary">
                <Scale className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold mb-3">{t('licence_heading')}</h2>
              <p className="text-muted-foreground mb-6">{t('licence_body')}</p>
              <Link
                href={`${getLocalizedPath(locale, '/contact')}?service=licence`}
                className="mt-auto self-start inline-flex items-center text-primary font-medium hover:underline"
              >
                {t('licence_cta')} <ArrowRight className="ml-1.5 w-4 h-4" />
              </Link>
            </div>
            <div className="rounded-2xl border border-border p-6 flex flex-col">
              <div className="mb-4 p-3 inline-flex self-start bg-primary/10 rounded-full text-primary">
                <Sparkles className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold mb-3">{t('skill_heading')}</h2>
              <p className="text-muted-foreground">{t('skill_body')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* The same team's product, for when the question becomes agents */}
      <section className="py-16 bg-secondary/30 border-t border-border">
        <div className="container max-w-3xl text-center">
          <h2 className="text-2xl font-bold mb-4">{t('api0_heading')}</h2>
          <p className="text-muted-foreground mb-6">{t('api0_body')}</p>
          <a
            href={API0_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
          >
            {t('api0_cta')} <ExternalLink className="ml-2 w-4 h-4" />
          </a>
        </div>
      </section>
    </LayoutTemplate>
  );
}

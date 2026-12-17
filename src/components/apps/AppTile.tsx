import React from 'react';
import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import type { Status } from '@/data/tools';
import { StatusBadge } from '@/components/ui/ToolVisuals';

// One tile in a store-like grid of apps: icon, name, a two-line tagline, and a
// status badge when the app is not yet live. Shared by the Apps and Azure pages.
export interface Tile {
  id: string;
  name: string;
  tagline: string;
  status: Status;
  tags: string[];
  /** The app's own logo (an image path); otherwise `icon` on a plain square. */
  logo?: string;
  icon?: React.ReactNode;
  href: string;
  /** A web app on its own site: opens in a new tab. */
  external: boolean;
  /** Opens in the Apps page's side panel, so the grid keeps its scroll. */
  panel?: boolean;
}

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

export function AppTile({ tile, index }: { tile: Tile; index: number }) {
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
    <Link id={tile.id} href={tile.href} scroll={!tile.panel} className={className} style={style}>
      {body}
    </Link>
  );
}

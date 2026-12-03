'use client';

// Share links for a product page: X, LinkedIn and a copy-the-link button.
// Plain links, so they work without a share SDK.

import { useState } from 'react';
import { Check, Link2 } from 'lucide-react';

type Labels = { heading: string; x: string; linkedin: string; copy: string; copied: string };

const btn =
  'inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-medium transition-colors hover:bg-secondary';

export function ShareButtons({ url, title, labels }: { url: string; title: string; labels: Labels }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable: nothing to do */
    }
  };

  return (
    <div className="mt-6 flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted-foreground mr-1">{labels.heading}</span>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${u}`}
        target="_blank"
        rel="noopener noreferrer"
        className={btn}
      >
        {labels.x}
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`}
        target="_blank"
        rel="noopener noreferrer"
        className={btn}
      >
        {labels.linkedin}
      </a>
      <button type="button" onClick={copy} className={btn}>
        {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
        {copied ? labels.copied : labels.copy}
      </button>
    </div>
  );
}

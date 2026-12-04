"use client";

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export default function TermsModal({
  open,
  onClose,
  slug = 'terms-and-conditions',
  audience = 'client',
  title = 'Terms & Conditions',
}) {
  const [html, setHtml] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    const previousOverflow = document.body.style.overflow;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const ac = new AbortController();
    setLoading(true);
    setError(null);
    const endpoint = audience === 'owner'
      ? `/api/legal-documents/owner/${encodeURIComponent(slug)}`
      : `/api/legal-documents/${encodeURIComponent(slug)}`;

    fetch(endpoint, { signal: ac.signal, headers: { Accept: 'application/json' } })
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to load ${title}`);
        return r.json();
      })
      .then((data) => {
        setHtml(data.content || '');
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message || `Error loading ${title}`);
      })
      .finally(() => setLoading(false));

    return () => ac.abort();
  }, [open, audience, slug, title]);

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4"
      role="presentation"
    >
      <div
        className="absolute inset-0 bg-neutral-950/55 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-white/10 bg-white shadow-2xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-neutral-200 px-4 py-3">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-3 py-1.5 text-sm font-medium text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950"
          >
            Close
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
          {loading && <div className="text-center py-12">Loading {title}…</div>}
          {error && <div className="text-center py-12 text-red-600">{error}</div>}
          {!loading && !error && html && (
            <div className="policy-body prose max-w-none" dangerouslySetInnerHTML={{ __html: html }} />
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}

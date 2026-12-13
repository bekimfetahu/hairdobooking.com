'use client';

import Link from 'next/link';
import { createPortal } from 'react-dom';
import { ArrowRight, Check, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'hairdobooking_launch_offer_v3_view_count';
const MAX_VIEWS = 3;
const DISPLAY_DELAY_MS = 1400;

function formatPrice(value, currency) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return null;

  try {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: currency?.toUpperCase() || 'GBP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return null;
  }
}

export default function LaunchOfferModal() {
  const [offer, setOffer] = useState(null);
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);

  const close = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let timer;

    const canDisplay = () => {
      try {
        const viewCount = Number(localStorage.getItem(STORAGE_KEY)) || 0;
        return viewCount < MAX_VIEWS;
      } catch {
        return true;
      }
    };

    async function loadOffer() {
      if (!canDisplay()) return;

      try {
        const response = await fetch(
          '/api/pricing/quote?number_of_users=1&billing_frequency=month',
          { headers: { Accept: 'application/json' } },
        );
        if (!response.ok) return;

        const payload = await response.json();
        if (cancelled || !payload?.launch_offer?.active) return;

        const promotionalPrice = formatPrice(
          payload.launch_offer.promotional_price_per_professional,
          payload.launch_offer.currency,
        );
        const standardPrice = formatPrice(
          payload.launch_offer.standard_price_per_professional,
          payload.launch_offer.currency,
        );
        if (!promotionalPrice || !standardPrice) return;

        setOffer({
          ...payload.launch_offer,
          promotionalPrice,
          standardPrice,
        });
        timer = window.setTimeout(() => {
          try {
            const viewCount = Number(localStorage.getItem(STORAGE_KEY)) || 0;
            localStorage.setItem(STORAGE_KEY, String(viewCount + 1));
          } catch {
            // Display frequency degrades gracefully if storage is blocked.
          }
          setOpen(true);
        }, DISPLAY_DELAY_MS);
      } catch {
        // Missing pricing must not obstruct the homepage.
      }
    }

    loadOffer();

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = dialogRef.current?.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable?.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [close, open]);

  if (!open || !offer) return null;

  const duration = Number(offer.duration_months) || 3;
  const salonLimit = Number(offer.max_redemptions) || 100;

  return createPortal(
    <div className="fixed inset-0 z-[1200] flex items-center justify-center p-3 sm:p-6">
      <button
        type="button"
        className="absolute inset-0 bg-neutral-950/65 backdrop-blur-[3px]"
        onClick={close}
        aria-label="Close promotional offer"
        tabIndex={-1}
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="launch-offer-title"
        aria-describedby="launch-offer-description"
        className="launch-offer-modal relative z-10 max-h-[calc(100dvh-1.5rem)] w-full max-w-5xl overflow-y-auto rounded-2xl border border-white/20 bg-[#f7efe9] shadow-2xl sm:max-h-[calc(100dvh-3rem)]"
      >
        <div
          className="relative min-h-[600px] overflow-hidden bg-cover bg-[position:68%_center] sm:min-h-[560px] md:bg-center"
          style={{ backgroundImage: "url('/images/promotional-offer.png')" }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-white/95 via-[#f8f1eb]/95 to-[#f8f1eb]/90 md:bg-gradient-to-r md:from-[#fffaf6]/100 md:via-[#fbf4ed]/95 md:to-[#29170f]/20" />

          <button
            ref={closeButtonRef}
            type="button"
            onClick={close}
            className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-neutral-800 shadow-md transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:ring-offset-2 sm:right-5 sm:top-5"
            aria-label="Close promotional offer"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="launch-offer-copy relative z-10 flex min-h-[600px] items-center px-5 py-10 sm:min-h-[560px] sm:px-10 md:px-12 md:py-9 lg:px-14">
            <div className="w-full max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#9b3f2f]">
                Exclusive introductory offer · Limited availability
              </p>
              <h2
                id="launch-offer-title"
                className="mt-3 text-3xl font-semibold leading-[1.08] tracking-tight text-neutral-950 sm:text-4xl lg:text-5xl"
              >
                A special offer for{' '}
                <span style={{ color: '#d00000' }}>the next {salonLimit} salons.</span>
                <span
                  className="mt-4 block h-1 w-24 rounded-full"
                  style={{ backgroundColor: '#d00000' }}
                />
              </h2>
              <p id="launch-offer-description" className="mt-3 max-w-xl text-base leading-6 text-neutral-700">
                Join <span className="font-semibold text-neutral-950">Hairdo</span>
                <span className="font-semibold text-primary">Booking</span> and take advantage of our
                exclusive introductory subscription price.
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-[#d00000] p-5 text-white shadow-lg">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white">
                    1 month free
                  </p>
                  <p className="mt-1 text-sm text-white/90">
                    Free trial · No credit card required
                  </p>
                  <div className="my-4 h-px bg-white/30" />
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white">
                    Then, {duration} paid months at the promotional price
                  </p>
                  <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
                    <span className="text-3xl font-semibold text-white">{offer.promotionalPrice}</span>
                    <span className="text-sm text-white/90">per Professional / month</span>
                  </p>
                </div>

                <div className="rounded-xl border border-white/80 bg-white/85 p-5 text-neutral-950 shadow-lg backdrop-blur-sm">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-600">
                    Then standard price
                  </p>
                  <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
                    <span className="text-3xl font-semibold">{offer.standardPrice}</span>
                    <span className="text-sm text-neutral-600">per Professional / month</span>
                  </p>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-[0.15em] text-neutral-500">
                    Standard subscription
                  </p>
                </div>
              </div>

              <p className="mt-2 text-sm font-medium text-neutral-700">
                Your usual team-size discounts apply to both prices. All prices include VAT.
              </p>

              <div className="mt-4 border-l-2 border-[#b85c49] pl-4 text-sm leading-5 text-neutral-700">
                <p className="font-semibold text-neutral-950">Enjoy one month free first.</p>
                <p>
                  Subscribe during your trial to secure your promotional place. Your {duration}{' '}
                  promotional paid months begin only when your free trial expires.
                </p>
                <p className="mt-1">
                  Registering for a free trial alone does not reserve a promotional place.
                </p>
              </div>

              <div className="mt-5">
                <Link
                  href="/register"
                  onClick={close}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-neutral-950 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:ring-offset-2 sm:w-auto"
                >
                  Start your free trial
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <p className="mt-3 flex items-center gap-2 text-sm text-neutral-600">
                  <Check className="h-4 w-4 text-emerald-700" />
                  No credit card required · No obligation to subscribe
                </p>
              </div>

              <Link
                href="/partners"
                onClick={close}
                className="mt-5 inline-block text-sm font-semibold text-neutral-900 underline decoration-neutral-400 underline-offset-4 hover:decoration-neutral-900"
              >
                See all benefits and offer details
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

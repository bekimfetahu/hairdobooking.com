"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

function formatMoney(cents, currency) {
  const code = String(currency || 'GBP').toUpperCase();
  const factor = ['BHD', 'IQD', 'JOD', 'KWD', 'OMR', 'TND'].includes(code)
    ? 1000
    : (['BIF', 'CLP', 'DJF', 'GNF', 'JPY', 'KMF', 'KRW', 'MGA', 'PYG', 'RWF', 'UGX', 'VND', 'VUV', 'XAF', 'XOF', 'XPF'].includes(code) ? 1 : 100);

  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: (currency || 'GBP').toUpperCase(),
    }).format(Number(cents || 0) / factor);
  } catch {
    return `${currency || 'GBP'} ${(Number(cents || 0) / factor).toFixed(2)}`;
  }
}

export default function CheckoutSuccessPage() {
  const params = useParams();
  const appointmentUuid = params?.appointmentUuid;
  const [details, setDetails] = useState(null);

  useEffect(() => {
    if (!appointmentUuid) return;

    fetch(`/api/appointments/${appointmentUuid}/checkout`)
      .then((response) => response.ok ? response.json() : null)
      .then((data) => setDetails(data?.payment_intent?.appointment || null))
      .catch(() => {});
  }, [appointmentUuid]);

  const breakdown = details?.payment_breakdown;
  const currency = breakdown?.payment_currency || 'GBP';
  const remaining = Number(breakdown?.remaining_amount_cents || 0);

  return (
    <div className="max-w-lg mx-auto p-8 bg-white rounded shadow mt-12">
      <h1 className="text-3xl font-bold mb-3 text-green-700 text-center">Appointment Confirmed</h1>
      <p className="text-lg mb-6 text-center">Your appointment is confirmed and a confirmation email is on its way.</p>

      {breakdown && (
        <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-4 text-sm">
          <div className="flex justify-between gap-4"><span>Service total</span><strong>{formatMoney(breakdown.service_total_cents, currency)}</strong></div>
          <div className="mt-2 flex justify-between gap-4"><span>Paid online</span><strong>{formatMoney(breakdown.online_payment_amount_cents, currency)}</strong></div>
          <div className="mt-2 flex justify-between gap-4"><span>Remaining at venue</span><strong>{formatMoney(remaining, currency)}</strong></div>
          {remaining > 0 && (
            <p className="mt-4 text-emerald-900">
              Please pay the remaining {formatMoney(remaining, currency)} directly at the venue when you attend.
            </p>
          )}
        </div>
      )}

      <div className="mt-6 text-center">
        <Link href="/" className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition">Back to Home</Link>
      </div>
    </div>
  );
}

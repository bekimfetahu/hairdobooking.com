"use client";

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import Swal from 'sweetalert2';
import { MapPin, Calendar, User, Clock, Sparkles, Store, Banknote } from 'lucide-react';
import dynamic from 'next/dynamic';
const Pagination = dynamic(() => import('@/components/ui/Pagination'), { ssr: false });

function displayValue(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'string' || typeof v === 'number') return v;
  if (typeof v === 'object') return v.name || v.title || v.display_name || JSON.stringify(v);
  return String(v);
}

function escapeHtml(input) {
  if (input === null || input === undefined) return '';
  return String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSameDay(dateA, dateB) {
  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  );
}

function formatPayment(amount, currency) {
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount)) return '';

  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: (currency || 'GBP').toUpperCase(),
    }).format(numericAmount / 100);
  } catch {
    return `${(currency || 'GBP').toUpperCase()} ${(numericAmount / 100).toFixed(2)}`;
  }
}

export default function ScopeAppointmentsClient({ scope = 'upcoming' }) {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cancelingId, setCancelingId] = useState(null);

  const fetchPage = useCallback(async (p = 1) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/appointments?scope=${encodeURIComponent(scope)}&page=${p}`, {
        credentials: 'include',
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.message || `Failed to load ${scope}`);
      }
      const data = await res.json();
      setItems(data?.data || []);
      setMeta(data?.meta || null);
      setPage(data?.meta?.current_page || p);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    fetchPage(1);
  }, [fetchPage]);

  const gotoPage = (p) => {
    if (!meta) return;
    const last = meta.last_page || 1;
    const target = Math.max(1, Math.min(p, last));
    if (target === page) return;
    fetchPage(target);
  };

  const AppointmentCard = ({ appt }) => {
    const dtRaw = appt.from_time || appt.start_time || appt.datetime || null;
    const dateObj = dtRaw ? new Date(dtRaw) : null;
    const when = useMemo(() => {
      if (!dateObj) return 'TBD';
      try {
        return dateObj.toLocaleString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
      } catch (e) {
        return dateObj.toISOString();
      }
    }, [dateObj]);

    const service = appt?.service?.display_name || appt?.service?.name || 'Service';
    const venue = appt?.venue?.name || '';
    const professional = appt?.employee?.full_name || '';
    const status = appt?.status ||
      appt?.appointment_state?.name ||
      (Number(appt?.active) === 0 ? 'Cancelled' :
      (appt?.appointment_state_id === 6 ? 'Reserved' :
      appt?.appointment_state_id === 1 ? 'Booked' : 'Unknown'));
    const requiresPayment = !!(appt?.requires_payment || appt?.appointment_detail?.requires_payment);
    const isReserved = appt?.appointment_state_id === 6 || String(appt?.appointment_state?.name || '').toLowerCase() === 'reserved';
    const paymentPending = isReserved && requiresPayment &&
      (['pending', 'requires_payment_method', 'requires_action', 'processing'].includes(String(appt?.payment?.status || '').toLowerCase()));
    const paymentStatus = String(appt?.payment?.status || '').toLowerCase();
    const isPaid = ['paid', 'succeeded', 'completed', 'confirmed'].includes(paymentStatus);
    const paymentAmount = formatPayment(appt?.payment?.amount, appt?.payment?.currency);
    const remainingVenueAmount = Number(appt?.payment_breakdown?.remaining_amount_cents || 0);
    const paymentCurrency = appt?.payment_breakdown?.payment_currency || appt?.payment?.currency || 'GBP';
    const refundStatus = String(appt?.refund?.status || 'none').toLowerCase();
    const refundAmountCents = Number(appt?.refund?.amount_cents || 0);
    const refundCurrency = appt?.refund?.currency || paymentCurrency;
    const hasRefundInfo = refundAmountCents > 0 || ['pending', 'failed', 'cancelled', 'canceled'].includes(refundStatus);
    const refundLabel = refundStatus === 'pending'
      ? 'Refund pending'
      : refundStatus === 'failed'
        ? 'Refund failed'
        : refundStatus === 'cancelled' || refundStatus === 'canceled'
          ? 'Refund cancelled'
          : 'Refunded';
    const minorUnitFactor = ['BHD', 'IQD', 'JOD', 'KWD', 'OMR', 'TND'].includes(String(paymentCurrency).toUpperCase())
      ? 1000
      : ['BIF', 'CLP', 'DJF', 'GNF', 'JPY', 'KMF', 'KRW', 'MGA', 'PYG', 'RWF', 'UGX', 'VND', 'VUV', 'XAF', 'XOF', 'XPF'].includes(String(paymentCurrency).toUpperCase())
        ? 1
        : 100;
    const originalServicePriceCents = Number(appt?.payment_breakdown?.original_service_price_cents || 0);
    const voucherDiscountCents = Number(appt?.payment_breakdown?.voucher_discount_cents || 0);
    const discountedServiceTotalCents = Number(
      appt?.payment_breakdown?.discounted_service_total_cents
      ?? appt?.payment_breakdown?.service_total_cents
      ?? 0
    );
    const address = appt?.venue?.line_address || '';

    const apptDate = dateObj || null;
    const isPast = apptDate ? apptDate < new Date(new Date().setHours(0, 0, 0, 0)) : false; // before today
    const isToday = apptDate ? isSameDay(apptDate, new Date()) : false;
    const isCancelled = Number(appt?.active) === 0 ||
      String(appt?.status || '').toLowerCase() === 'cancelled' ||
      String(appt?.status || '').toLowerCase() === 'canceled' ||
      scope === 'cancelled';
    const canCancel = !isCancelled && appt?.can_cancel === true;
    const canAct = canCancel;
    const apptUuid = appt.uuid || appt.id;

    const cancelHandler = async () => {
      console.log('cancelHandler invoked for', apptUuid);
      if (!apptUuid) return;
      const confirmHtml = `<div style="text-center:left">` +
        `<strong>Service:</strong> ${escapeHtml(service)}<br/>` +
        `${venue ? `<strong>Venue:</strong> ${escapeHtml(venue)}<br/>` : ''}` +
        `${professional ? `<strong>Professional:</strong> ${escapeHtml(professional)}<br/>` : ''}` +
        `<strong>When:</strong> ${escapeHtml(when)}` +
        `</div>`;

      const confirmRes = await Swal.fire({
        title: 'Cancel appointment',
        html: confirmHtml,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, cancel',
        cancelButtonText: 'No, keep it',
        focusConfirm: false,
      });
      if (!confirmRes.isConfirmed) return;
      try {
        setCancelingId(apptUuid);
        const res = await fetch(`/api/appointments/${encodeURIComponent(apptUuid)}`, { method: 'DELETE', credentials: 'include' });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.message || 'Failed to cancel appointment');
        }
        // Keep cancelled appointments visible and update their status in place.
        setItems((prev) => prev.map((x) => (x.uuid || x.id) === apptUuid
          ? {
              ...x,
              active: 0,
              status: 'Cancelled',
              can_cancel: false,
              can_reschedule: false,
              appointment_state: {
                ...(x.appointment_state || {}),
                name: 'Cancelled',
              },
            }
          : x));
        // Refresh current page
        try { await fetchPage(page); } catch (e) { /* ignore */ }
      } catch (e) {
        console.error(e);
        await Swal.fire({ icon: 'error', title: 'Error', text: e.message || 'Failed to cancel appointment' });
      } finally {
        setCancelingId(null);
      }
    };

    return (
      <div className="w-full rounded-md border border-black/10 bg-white p-4 flex flex-col">
        <div className="min-w-0 flex-1">
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-neutral-700">

            {/* Venue */}
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full
      bg-gradient-to-br from-white to-blue-50
      text-blue-600 shadow-sm border border-blue-100">
                <Store size={16} strokeWidth={1.5} />
              </div>
              <div className="min-w-0 text-sm">{venue || "—"}</div>
            </div>

            {/* Address */}
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full
      bg-gradient-to-br from-white to-rose-50
      text-rose-600 shadow-sm border border-rose-100">
                <MapPin size={16} strokeWidth={1.5} />
              </div>
              <div className="min-w-0 text-sm">{address || "—"}</div>
            </div>

            {/* Service */}
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full
      bg-gradient-to-br from-white to-amber-50
      text-amber-600 shadow-sm border border-amber-100">
                <Sparkles size={16} strokeWidth={1.5} />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold">{service}</h3>
              </div>
            </div>

            {/* Date */}
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full
      bg-gradient-to-br from-white to-indigo-50
      text-indigo-600 shadow-sm border border-indigo-100">
                <Calendar size={16} strokeWidth={1.5} />
              </div>
              <div className="min-w-0 text-sm">{when}</div>
            </div>

            {/* Practitioner */}
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full
      bg-gradient-to-br from-white to-green-50
      text-green-600 shadow-sm border border-green-100">
                <User size={16} strokeWidth={1.5} />
              </div>
              <div className="min-w-0 text-sm">{professional || "—"}</div>
            </div>

            {/* Status */}
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full
      bg-gradient-to-br from-white to-gray-50
      text-gray-600 shadow-sm border border-gray-200">
                <Clock size={16} strokeWidth={1.5} />
              </div>
              <div className="min-w-0 text-sm">
                Status: <strong>{status}</strong>
              </div>
            </div>

            {isCancelled && hasRefundInfo && (
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-white to-red-50 text-red-600 shadow-sm border border-red-100">
                  <Banknote size={16} strokeWidth={1.5} />
                </div>
                <div className="min-w-0 text-sm">
                  <strong className={refundStatus === 'refunded' ? 'text-emerald-700' : 'text-red-700'}>
                    {refundLabel}
                  </strong>
                  {refundAmountCents > 0 && (
                    <span className="ml-1 text-neutral-600">
                      — {formatPayment(refundAmountCents, refundCurrency)}
                    </span>
                  )}
                </div>
              </div>
            )}

            {isPaid && (
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-white to-emerald-50 text-emerald-600 shadow-sm border border-emerald-100">
                  <Banknote size={16} strokeWidth={1.5} />
                </div>
                <div className="min-w-0 text-sm">
                  <strong className="text-emerald-700">
                    {isCancelled ? 'Original payment' : 'Paid'}
                  </strong>
                  {paymentAmount && <span className="ml-1 text-neutral-600">— {paymentAmount}</span>}
                  {!isCancelled && remainingVenueAmount > 0 && (
                    <span className="ml-1 block text-amber-700">
                      {formatPayment(remainingVenueAmount, appt?.payment_breakdown?.payment_currency || appt?.payment?.currency)} remaining at venue
                    </span>
                  )}
                </div>
              </div>
            )}

            {(originalServicePriceCents > 0 || voucherDiscountCents > 0) && (
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-white to-neutral-50 text-neutral-600 shadow-sm border border-neutral-200">
                  <Banknote size={16} strokeWidth={1.5} />
                </div>
                <div className="min-w-0 text-sm space-y-0.5">
                  {(originalServicePriceCents > 0 || discountedServiceTotalCents > 0) && (
                    <div className="text-neutral-600">
                      Service price: <strong className="text-neutral-900">
                        {formatPayment(
                          originalServicePriceCents > 0
                            ? originalServicePriceCents
                            : discountedServiceTotalCents,
                          paymentCurrency
                        )}
                      </strong>
                    </div>
                  )}
                  {voucherDiscountCents > 0 && (
                    <div className="text-emerald-700">
                      Voucher discount: <strong>
                        -{formatPayment(voucherDiscountCents, paymentCurrency)}
                      </strong>
                    </div>
                  )}
                  {voucherDiscountCents > 0 && discountedServiceTotalCents > 0 && (
                    <div className="text-neutral-600">
                      Final service price: <strong className="text-neutral-900">
                        {formatPayment(discountedServiceTotalCents, paymentCurrency)}
                      </strong>
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>

        </div>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-end gap-2">
          <div className="sm:mr-2">
            {!isCancelled && scope === 'upcoming' && paymentPending && (
              <Link href={`/checkout/${encodeURIComponent(apptUuid)}`} className="rounded bg-orange-600 px-3 py-1 text-xs text-white block sm:inline-block">
                Checkout to complete
              </Link>
            )}
            {!isCancelled && scope === 'upcoming' && requiresPayment && !paymentPending && (
              <Link href={`/checkout?appointment=${encodeURIComponent(apptUuid)}`} className="rounded bg-primary px-3 py-1 text-xs text-white block sm:inline-block">
                Pay now
              </Link>
            )}
          </div>

          {!isPast && !isCancelled && (
            <div className="w-full sm:w-auto flex flex-col sm:flex-row gap-2">
              <button
                onClick={() => {
                  console.log('Cancel clicked', apptUuid, 'canAct=', canAct, 'cancelingId=', cancelingId);
                  if (!canCancel) { Swal.fire({ icon: 'info', title: 'Cannot cancel', text: 'This appointment is inside the salon cancellation deadline.' }); return; }
                  if (cancelingId === apptUuid) return;
                  cancelHandler();
                }}
                aria-disabled={!canAct || cancelingId === apptUuid}
                aria-busy={cancelingId === apptUuid}
                className={`rounded px-3 py-2 text-sm inline-flex items-center justify-center gap-2 w-full sm:w-auto ${canAct ? 'bg-white text-red-600 border border-red-600 hover:bg-red-50' : 'text-neutral-400 border border-neutral-200'}`}>
                {cancelingId === apptUuid ? (
                  <>
                    <AiOutlineLoading3Quarters className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Cancelling...</span>
                  </>
                ) : (
                  'Cancel'
                )}
              </button>
              {appt?.can_reschedule && appt?.venue?.slug ? (
                <Link
                  href={`/salon/${encodeURIComponent(appt.venue.slug)}/reschedule/${encodeURIComponent(apptUuid)}`}
                  className="rounded px-3 py-2 text-sm w-full sm:w-auto bg-yellow-50 text-yellow-800 border border-yellow-300 hover:bg-yellow-100 text-center"
                >
                  Reschedule
                </Link>
              ) : (
                <button
                  disabled
                  className="rounded px-3 py-2 text-sm w-full sm:w-auto text-neutral-400 border border-neutral-200"
                  title="This appointment cannot currently be rescheduled"
                >
                  Reschedule
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  const handlePage = async (p) => {
    await fetchPage(p);
    setPage(p);
  };

  return (
    <div className="my-6">
      <h2 className="text-lg font-medium capitalize">{scope.replace('_', ' ')}</h2>
      {loading && <p className="text-sm text-neutral-500">Loading...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="mt-4 space-y-3">
        {items.length === 0 && !loading && <p className="text-sm text-neutral-600">No appointments.</p>}
        {items.map((a) => (
          <AppointmentCard key={a.uuid || a.id} appt={a} showCheckout={scope === 'upcoming'} />
        ))}
      </div>

      {meta && (
        <Pagination
          current={meta?.current_page || page}
          last={meta?.last_page || 1}
          onPage={handlePage}
          maxPages={5}
        />
      )}
    </div>
  );
}

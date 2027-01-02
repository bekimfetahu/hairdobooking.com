"use client";

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import dayjs from 'dayjs';
import { MapPin, Calendar, User, Sparkles, Banknote } from 'lucide-react';
import StripePaymentContainer from '../booking/StripePaymentContainer';

function formatMoney(amount, currency) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return '';

  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: (currency || 'GBP').toUpperCase(),
    }).format(numeric);
  } catch {
    return `${currency || 'GBP'} ${numeric.toFixed(2)}`;
  }
}

function minorUnitFactor(currency) {
  const code = String(currency || 'GBP').toUpperCase();
  if (['BIF', 'CLP', 'DJF', 'GNF', 'JPY', 'KMF', 'KRW', 'MGA', 'PYG', 'RWF', 'UGX', 'VND', 'VUV', 'XAF', 'XOF', 'XPF'].includes(code)) return 1;
  if (['BHD', 'IQD', 'JOD', 'KWD', 'OMR', 'TND'].includes(code)) return 1000;
  return 100;
}

function formatAppointmentDateTime(fromTime) {
  if (!fromTime) return '';

  const raw = String(fromTime).trim();
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::\d{2})?/);
  if (!match) {
    const start = dayjs(raw);
    return start.isValid() ? start.format('ddd, D MMM YYYY HH:mm') : raw;
  }

  const [, year, month, day, hours, minutes] = match;
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return `${weekdayNames[date.getDay()]}, ${Number(day)} ${monthNames[Number(month) - 1]} ${year} ${hours}:${minutes}`;
}

export default function CheckoutPage({ appointmentUuid: propAppointmentUuid }) {
  const params = useParams();
  const appointmentUuid = propAppointmentUuid || params?.appointmentUuid;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [appointment, setAppointment] = useState(null);
  const [paymentIntent, setPaymentIntent] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        if (!appointmentUuid) throw new Error('Missing appointment identifier');

        // Fetch appointment details and payment intent via proxy
        const res = await fetch(`/api/appointments/${appointmentUuid}/checkout`);
        if (!res.ok) throw new Error('Failed to load appointment');
        const data = await res.json();
        const pi = data.payment_intent || null;

        // appointment may be embedded under pi.appointment (Laravel service returns appointment resource)
        const appt = pi?.appointment || null;
        setAppointment(appt);

        // Normalize payment intent shape for frontend usage
        let normalized = null;
        if (pi) {
          normalized = {
            client_secret: pi.client_secret || pi.payment_intent?.client_secret || pi.payment_intent_client_secret || null,
            payment_intent_id: pi.payment_intent_id || pi.payment_intent?.payment_intent_id || pi.payment_intent_id || null,
            amount: pi.amount ?? (pi.payment_intent?.amount ?? null),
            currency: pi.currency || pi.currency_code || (pi.payment_intent?.currency) || null,
            payment_required: pi.payment_required ?? pi.payment_intent?.payment_required ?? false,
            payment_optional: pi.payment_optional ?? pi.payment_intent?.payment_optional ?? false,
            stripe_status: pi.stripe_status ?? pi.payment_intent?.stripe_status ?? null,
            payment_breakdown: pi.payment_breakdown || pi.payment_intent?.payment_breakdown || appt?.payment_breakdown || null,
            amount_cents: pi.amount_cents ?? pi.payment_intent?.amount_cents ?? null,
          };

          if (normalized.amount_cents != null) {
            normalized.amount = (Number(normalized.amount_cents) / minorUnitFactor(normalized.currency)).toFixed(2);
          } else if (typeof normalized.amount === 'number') {
            normalized.amount = Number(normalized.amount > 1000
              ? normalized.amount / 100
              : normalized.amount).toFixed(2);
          }
        }

        setPaymentIntent(normalized);
      } catch (e) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [appointmentUuid]);

  if (loading) return <div>Loading checkout...</div>;
  if (error) return <div className="text-red-600">{error}</div>;
  if (!appointment) return <div>Appointment not found.</div>;

  // Styled summary similar to SalonClient right column
  const venueName = appointment.venue?.name || '';
  const venueAddress = appointment.venue?.address?.formatted || '';
  const serviceName = appointment.service?.display_name || appointment.service?.name || '';
  const employeeName = appointment.employee?.full_name || appointment.employee?.user?.full_name || '';
  const appointmentDateTime = formatAppointmentDateTime(appointment.from_time);
  const breakdown = paymentIntent?.payment_breakdown || appointment.payment_breakdown;
  const currency = paymentIntent?.currency || breakdown?.payment_currency || 'GBP';
  const policy = breakdown?.payment_policy || 'full';
  const depositPercentage = breakdown?.deposit_percentage != null
    ? Number(breakdown.deposit_percentage)
    : null;
  const fixedDeposit = breakdown?.fixed_deposit_amount != null
    ? Number(breakdown.fixed_deposit_amount)
    : null;
  const serviceTotal = breakdown?.service_total_cents != null
    ? Number(breakdown.service_total_cents) / minorUnitFactor(currency)
    : Number(paymentIntent?.amount || 0);
  const onlineAmount = breakdown?.online_payment_amount_cents != null
    ? Number(breakdown.online_payment_amount_cents) / minorUnitFactor(currency)
    : Number(paymentIntent?.amount || 0);
  const remainingAmount = breakdown?.remaining_amount_cents != null
    ? Number(breakdown.remaining_amount_cents) / minorUnitFactor(currency)
    : Math.max(0, serviceTotal - onlineAmount);
  const originalServicePrice = breakdown?.original_service_price_cents != null
    ? Number(breakdown.original_service_price_cents) / minorUnitFactor(currency)
    : serviceTotal;
  const voucherDiscountAmount = breakdown?.voucher_discount_cents != null
    ? Number(breakdown.voucher_discount_cents) / minorUnitFactor(currency)
    : 0;

  // Determine whether the appointment has already been paid.
  // Accept common paid status labels returned by backend/Stripe.
  const paidStatuses = ['succeeded', 'confirmed', 'paid'];
  const intentStatus = paymentIntent?.stripe_status || paymentIntent?.status || null;
  const isPaid = (
    paidStatuses.includes(String(appointment?.payment?.status ?? '').toLowerCase()) ||
    (intentStatus && paidStatuses.includes(String(intentStatus).toLowerCase())) ||
    appointment?.is_paid === true
  );

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="rounded-md border border-black/10 bg-white p-4 shadow-sm">
        <div className="border-b border-black/8 bg-gradient-to-r from-neutral-50 to-white px-5 py-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
              <MapPin size={18} strokeWidth={1.5} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-neutral-950">{venueName}</p>
              {venueAddress && (
                <p className="mt-0 text-xs text-neutral-600 line-clamp-2">{venueAddress}</p>
              )}
            </div>
          </div>
        </div>

        <div className="divide-y divide-black/5 p-5">
          <div className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
            <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-rose-100 text-rose-600">
              <Sparkles size={18} strokeWidth={1.5} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-600">Service</p>
              <p className="mt-1 text-sm font-semibold text-neutral-950">{serviceName} <span className="text-neutral-500 font-normal">{appointment.service?.duration ? `— ${appointment.service.duration} min` : ''}</span></p>
            </div>
          </div>

          <div className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
            <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
              <Calendar size={18} strokeWidth={1.5} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-600">Date & Time</p>
              <p className="mt-1 text-sm font-semibold text-neutral-950">{appointmentDateTime || '—'}</p>
            </div>
          </div>

          <div className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
            <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-purple-100 text-purple-600">
              <User size={18} strokeWidth={1.5} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-600">Professional</p>
              <p className="mt-1 text-sm font-semibold text-neutral-950">{employeeName || '—'}</p>
            </div>
          </div>

          <div className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
            <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
              <Banknote size={18} strokeWidth={1.5} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-600">Payment</p>
              <div className="mt-2 flex items-end justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-3">
                <div>
                  <p className="text-sm font-semibold text-emerald-900">To pay now</p>
                  <p className="mt-0.5 text-xs text-emerald-700">
                    {remainingAmount > 0
                      ? 'Deposit due online. Remaining balance at venue.'
                      : 'Full service price due online.'}
                  </p>
                </div>
                <strong className="text-xl text-emerald-700">{formatMoney(onlineAmount, currency)}</strong>
              </div>
              <div className="mt-2 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50">
                <div className="flex items-center justify-between px-3 py-2.5">
                  <div>
                    <p className="text-xs text-neutral-500">Service price</p>
                    {policy === 'percentage' && depositPercentage != null && (
                      <p className="text-xs text-neutral-500">Deposit: {depositPercentage}% of service price</p>
                    )}
                    {policy === 'fixed' && (
                      <p className="text-xs text-neutral-500">
                        Deposit: {fixedDeposit != null ? formatMoney(fixedDeposit, currency) : 'Fixed amount'}
                        {fixedDeposit != null && serviceTotal < fixedDeposit ? ' (limited to service price)' : ''}
                      </p>
                    )}
                    {policy === 'full' && (
                      <p className="text-xs text-neutral-500">Full service price</p>
                    )}
                  </div>
                  <strong className="text-sm text-neutral-950">{formatMoney(originalServicePrice, currency)}</strong>
                </div>

                {voucherDiscountAmount > 0 && (
                  <>
                    <div className="flex items-center justify-between border-t border-neutral-200 px-3 py-2.5">
                      <p className="text-xs text-emerald-700">Voucher discount</p>
                      <strong className="text-sm text-emerald-700">
                        -{formatMoney(voucherDiscountAmount, currency)}
                      </strong>
                    </div>
                    <div className="flex items-center justify-between border-t border-neutral-200 px-3 py-2.5">
                      <p className="text-xs text-neutral-700">Final Service Price</p>
                      <span className="text-sm text-neutral-950">{formatMoney(serviceTotal, currency)}</span>
                    </div>
                  </>
                )}

                <div className="border-t border-neutral-200 bg-emerald-50 px-3 py-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-emerald-900">To pay now</p>
                      {policy === 'percentage' && depositPercentage != null && (
                        <p className="mt-0.5 text-xs text-emerald-700">
                          {depositPercentage}% × {formatMoney(serviceTotal, currency)}
                        </p>
                      )}
                      {policy === 'fixed' && (
                        <p className="mt-0.5 text-xs text-emerald-700">Fixed deposit</p>
                      )}
                      {policy === 'full' && (
                        <p className="mt-0.5 text-xs text-emerald-700">Full payment</p>
                      )}
                    </div>
                    <strong className="text-lg text-emerald-700">{formatMoney(onlineAmount, currency)}</strong>
                  </div>
                </div>

                {remainingAmount > 0 ? (
                  <div className="flex items-center justify-between border-t border-neutral-200 px-3 py-2.5">
                    <div>
                      <p className="text-sm font-medium text-neutral-700">To pay at the venue</p>
                      <p className="mt-0.5 text-xs text-neutral-500">Paid after your appointment</p>
                    </div>
                    <strong className="text-sm text-neutral-900">{formatMoney(remainingAmount, currency)}</strong>
                  </div>
                ) : (
                  <div className="border-t border-neutral-200 px-3 py-2.5 text-xs text-neutral-600">
                    No amount remains to pay at the venue.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Payment area */}
        <div className="p-5">
          {paymentIntent && (
            <div className="space-y-3">
              {!isPaid ? (
                <>
                  <p className="text-sm text-neutral-700">
                    Pay {formatMoney(onlineAmount, currency)} now to confirm your appointment.
                    {remainingAmount > 0
                      ? ` The remaining ${formatMoney(remainingAmount, currency)} must be paid directly at the venue when you attend.`
                      : ' This covers the full service price.'}
                  </p>

                  {/* Show Pay now when payment is required/optional, when a client_secret is present,
                      or when a payment intent ID / pending stripe status exists (server returned intent id only) */}
                  {(paymentIntent.payment_required || paymentIntent.payment_optional || paymentIntent.client_secret || paymentIntent.payment_intent_id || paymentIntent.stripe_status === 'pending') ? (
                    <div className="flex flex-col gap-2">
                      <button
                        className="w-full inline-flex items-center justify-center rounded-full bg-black px-4 py-3 text-sm font-semibold text-white hover:bg-neutral-800"
                        onClick={() => { if (!isPaid) setShowPaymentModal(true); }}
                        style={{ color: "#fff", WebkitTextFillColor: "#fff" }}
                      >
                        Pay {formatMoney(onlineAmount, currency)} & Confirm Booking
                      </button>
                    </div>
                  ) : null}
                </>
              ) : (
                <div className="rounded-md border border-emerald-100 bg-emerald-50 p-4">
                  <p className="text-sm font-semibold text-emerald-800">Payment received</p>
                  <p className="mt-1 text-sm text-emerald-700">Thank you — we’ve received your payment and your appointment is confirmed. A receipt has been sent to <span className="font-medium text-emerald-900">{appointment.client?.email || 'your email'}</span>.</p>
                  <p className="mt-2 text-xs text-emerald-700">Paid online: {formatMoney(onlineAmount, currency)}</p>
                  {remainingAmount > 0 && <p className="mt-1 text-xs text-emerald-700">Remaining at venue: {formatMoney(remainingAmount, currency)}</p>}
                </div>
              )}
            </div>
          )}

          {/* Modal reusing SalonClient pattern */}
          {showPaymentModal && paymentIntent && (
            <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-lg shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                  <h2 className="text-xl font-bold">Complete Payment</h2>
                  <button onClick={() => setShowPaymentModal(false)} className="text-gray-500 hover:text-gray-700 text-2xl leading-none">×</button>
                </div>
                <div className="p-6">
                  <StripePaymentContainer
                    appointmentId={appointment.uuid}
                    amount={paymentIntent.amount}
                    currency={paymentIntent.currency}
                    ownerName={venueName}
                    serviceName={serviceName}
                    clientEmail={appointment.client?.email || ''}
                    clientSecret={paymentIntent.client_secret}
                    paymentIntentId={paymentIntent.payment_intent_id}
                    paymentOptional={false}
                    stripeAccountId={paymentIntent.stripe_account_id}
                    onPaymentSuccess={() => window.location.href = `/checkout/${appointment.uuid}/success`}
                    onPaymentError={() => {}}
                    onSkipPayment={null}
                    onClose={() => setShowPaymentModal(false)}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

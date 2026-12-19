"use client";

import { useEffect, useState } from "react";

const Skeleton = ({ className = "" }) => (
    <span
        aria-hidden="true"
        className={`inline-block animate-pulse rounded bg-neutral-200 ${className}`}
    />
);

export default function PricingQuote({ numberOfUsers, billingFrequency, variant }) {
    const [quote, setQuote] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const isReady = !loading && !error && !!quote;

    useEffect(() => {
        let active = true;

        async function fetchQuote() {
            try {
                setLoading(true);
                setError(null);

                const params = new URLSearchParams({
                    number_of_users: String(numberOfUsers),
                    billing_frequency: billingFrequency,
                });

                const res = await fetch(`/api/pricing/quote?${params.toString()}`);
                if (!res.ok) {
                    const body = await res.json().catch(() => ({}));
                    throw new Error(body.message || "Failed to fetch pricing");
                }

                const data = await res.json();
                if (!active) return;
                setQuote(data.plan_price_option ?? null);
            } catch (e) {
                if (!active) return;
                setError(e.message);
                setQuote(null);
            } finally {
                if (!active) return;
                setLoading(false);
            }
        }

        fetchQuote();

        return () => {
            active = false;
        };
    }, [numberOfUsers, billingFrequency]);

    const frequencyLabel = billingFrequency === "month" ? "month" : "year";


    if (variant === "starter") {
        if (loading) {
            return (
                <div className="mt-5 flex h-12 items-end gap-2" aria-label="Calculating price">
                    <Skeleton className="h-10 w-28" />
                    <Skeleton className="mb-1 h-4 w-20" />
                </div>
            );
        }

        return (
            <div className="mt-5 flex items-end gap-2">
                <span className="text-4xl font-semibold text-neutral-950">
                    {isReady ? `£${quote.pay_price}` : "£—"}
                </span>
                <span className="pb-1 text-sm text-neutral-500">
                    {isReady
                        ? `per ${frequencyLabel}`
                        : error
                            ? "Price unavailable"
                            : "Fetching live price…"}
                </span>
            </div>
        );
    }

    return (
        <div className="space-y-4 rounded-md bg-neutral-50 p-4">
            <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-primary">
                Monthly subscription
            </p>

            <div className="flex h-[44px] items-end gap-3">
                {loading ? (
                    <>
                        <Skeleton className="h-11 w-36" />
                        <Skeleton className="mb-1 h-4 w-20" />
                    </>
                ) : (
                    <>
                        <span className="text-4xl font-semibold tracking-[-0.04em] text-neutral-950">
                            {isReady ? `£${quote.pay_price}` : error ? "£—" : "£—"}
                        </span>
                        <span className="pb-1 text-sm font-medium text-neutral-600">
                            {isReady
                                ? `per ${frequencyLabel}`
                                : error
                                    ? "Unable to calculate"
                                    : "Set active professionals"}
                        </span>
                    </>
                )}
            </div>

            <div className="h-[104px] space-y-2 rounded-md border border-black/10 bg-white p-3 text-sm text-neutral-700">
                <div className="flex h-6 items-center justify-between gap-3">
                    <span className="text-neutral-600">Base price</span>
                    {loading
                        ? <Skeleton className="h-4 w-16" />
                        : <span className="font-medium text-neutral-900">{isReady ? `£${quote.base_price}` : "£—"}</span>}
                </div>
                <div className="flex h-6 items-center justify-between gap-3 text-neutral-600">
                    <span>
                        Team discount
                    </span>
                    {loading
                        ? <Skeleton className="h-4 w-10" />
                        : <span className="font-semibold">{isReady ? `${quote.discount_percent}%` : "—"}</span>}
                </div>
                <div className="flex h-6 items-center justify-between gap-3 text-neutral-600">
                    <span>You save</span>
                    {loading
                        ? <Skeleton className="h-4 w-16" />
                        : <span className="font-semibold text-neutral-900">{isReady ? `£${quote.discount_amount}` : "£—"}</span>}
                </div>
            </div>
        </div>
    );
}

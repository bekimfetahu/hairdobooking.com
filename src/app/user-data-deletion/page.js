import Link from "next/link";
import { Clock3, Mail, ShieldCheck } from "lucide-react";
import PageShell from "@/components/layouts/PageShell";

export const metadata = {
    title: "User Data Deletion | HairdoBooking",
    description: "Request deletion of personal data associated with your HairdoBooking account and Facebook Login.",
};

export default function UserDataDeletionPage() {
    const deletionRequestHref =
        "mailto:support@hairdobooking.com?subject=Facebook%20Data%20Deletion%20Request";

    return (
        <PageShell
            variant="marketing"
            eyebrow="Privacy"
            title="User Data Deletion"
            description="At HairdoBooking, we respect your privacy and your right to control your personal information."
            containerClassName="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-16"
        >
            <article className="space-y-6">
                <section className="rounded-[24px] border border-black/10 bg-white p-6 shadow-[0_16px_40px_rgba(17,17,17,0.04)] sm:p-8">
                    <p className="text-base leading-8 text-neutral-600 sm:text-lg">
                        If you have used Facebook Login to access HairdoBooking and would like your personal data deleted, you can request deletion by following the steps below.
                    </p>
                </section>

                <section className="rounded-[24px] border border-black/10 bg-white p-6 shadow-[0_16px_40px_rgba(17,17,17,0.04)] sm:p-8">
                    <h2 className="text-2xl font-semibold tracking-tight text-neutral-950">
                        How to request deletion
                    </h2>
                    <ol className="mt-5 list-decimal space-y-4 pl-5 text-base leading-7 text-neutral-600 marker:font-semibold marker:text-primary">
                        <li>
                            Contact us at{" "}
                            <Link
                                href={deletionRequestHref}
                                className="font-semibold text-neutral-950 underline decoration-primary decoration-2 underline-offset-4 hover:text-primary"
                            >
                                support@hairdobooking.com
                            </Link>
                            .
                        </li>
                        <li>
                            Use the subject line{" "}
                            <strong className="font-semibold text-neutral-950">
                                Facebook Data Deletion Request
                            </strong>
                            .
                        </li>
                        <li>
                            Include the email address associated with your HairdoBooking account.
                        </li>
                        <li>
                            We will verify your identity and process your request.
                        </li>
                    </ol>

                    <Link
                        href={deletionRequestHref}
                        className="mt-7 inline-flex items-center gap-2 rounded-full bg-black px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
                    >
                        <Mail className="h-4 w-4" />
                        Send deletion request
                    </Link>
                </section>

                <div className="grid gap-6 md:grid-cols-2">
                    <section className="rounded-[24px] border border-black/10 bg-white p-6 shadow-[0_16px_40px_rgba(17,17,17,0.04)] sm:p-8">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-50">
                            <ShieldCheck className="h-5 w-5 text-primary" />
                        </div>
                        <h2 className="mt-5 text-2xl font-semibold tracking-tight text-neutral-950">
                            What happens next?
                        </h2>
                        <p className="mt-4 text-base leading-7 text-neutral-600">
                            Once your request has been verified, we will:
                        </p>
                        <ul className="mt-4 space-y-3 text-base leading-7 text-neutral-600">
                            <li className="flex gap-3">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                                Delete your Facebook authentication information and associated Facebook access tokens.
                            </li>
                            <li className="flex gap-3">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                                Delete or anonymise personal information where we are not legally required to retain it.
                            </li>
                            <li className="flex gap-3">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                                Review any other personal information associated with your HairdoBooking account in accordance with our privacy policy.
                            </li>
                        </ul>
                    </section>

                    <section className="rounded-[24px] border border-black/10 bg-white p-6 shadow-[0_16px_40px_rgba(17,17,17,0.04)] sm:p-8">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-neutral-50">
                            <Mail className="h-5 w-5 text-primary" />
                        </div>
                        <h2 className="mt-5 text-2xl font-semibold tracking-tight text-neutral-950">
                            Contact
                        </h2>
                        <p className="mt-4 text-base leading-7 text-neutral-600">
                            For questions about personal data or deletion requests:
                        </p>
                        <dl className="mt-5 space-y-4 text-base">
                            <div>
                                <dt className="font-semibold text-neutral-950">Email</dt>
                                <dd className="mt-1">
                                    <Link
                                        href={deletionRequestHref}
                                        className="text-neutral-600 underline decoration-black/20 underline-offset-4 hover:text-primary"
                                    >
                                        support@hairdobooking.com
                                    </Link>
                                </dd>
                            </div>
                            <div>
                                <dt className="font-semibold text-neutral-950">Website</dt>
                                <dd className="mt-1">
                                    <a
                                        href="https://hairdobooking.com"
                                        className="text-neutral-600 underline decoration-black/20 underline-offset-4 hover:text-primary"
                                    >
                                        https://hairdobooking.com
                                    </a>
                                </dd>
                            </div>
                        </dl>
                    </section>
                </div>

                <div className="flex items-start gap-3 rounded-[24px] border border-primary/15 bg-primary/[0.04] px-5 py-4 text-sm leading-6 text-neutral-700 sm:px-6">
                    <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                    <p>
                        We aim to complete deletion requests within 30 days, subject to applicable legal requirements.
                    </p>
                </div>
            </article>
        </PageShell>
    );
}

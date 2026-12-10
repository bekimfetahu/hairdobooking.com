import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";

export const metadata = {
    title: "About HairdoBooking",
    description: "Learn how HairdoBooking connects customers with salons and helps professionals manage appointments in one place.",
};

export default function AboutPage() {
    return (
        <main className="min-h-screen bg-[linear-gradient(180deg,#fffdfc_0%,#ffffff_45%,#fff7f5_100%)]">
            <section className="mx-auto max-w-5xl px-4 pb-10 pt-14 sm:px-6 sm:pt-20">
                <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primary">
                    About HairdoBooking
                </p>
                <h1 className="mt-5 max-w-4xl text-4xl font-semibold tracking-[-0.055em] text-neutral-950 sm:text-5xl lg:text-6xl">
                    Making salon management and booking <span className="text-primary">simpler.</span>
                </h1>
                <p className="mt-7 max-w-3xl text-lg leading-8 text-neutral-600 sm:text-xl">
                    HairdoBooking is a platform designed to bring hair and beauty businesses and their customers closer together.
                </p>
            </section>

            <article className="mx-auto max-w-5xl px-4 pb-20 sm:px-6">
                <div className="border-t border-black/10 py-10 sm:py-14">
                    <div className="grid gap-6 lg:grid-cols-[250px_1fr] lg:gap-16">
                        <h2 className="text-2xl font-semibold tracking-tight text-neutral-950">
                            A straightforward experience
                        </h2>
                        <div className="space-y-5 text-base leading-8 text-neutral-600 sm:text-lg">
                            <p>
                                We believe managing a salon and booking an appointment should be straightforward. Our aim is to make everyday salon management easier for professionals while giving customers a convenient way to discover salons and book the services they want.
                            </p>
                            <p>
                                HairdoBooking connects both sides of the appointment. Customers can explore participating salons, understand the services available and make a booking online. Salon teams can organise those appointments alongside the bookings they receive through other channels.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="border-t border-black/10 py-10 sm:py-14">
                    <div className="grid gap-8 lg:grid-cols-[250px_1fr] lg:gap-16">
                        <h2 className="text-2xl font-semibold tracking-tight text-neutral-950">
                            For customers
                        </h2>
                        <div className="space-y-5 text-base leading-8 text-neutral-600 sm:text-lg">
                            <p>
                                Finding the right salon can take time. HairdoBooking brings useful information together so customers can discover participating businesses, review their services and choose an appointment that suits them.
                            </p>
                            <p>
                                Our goal is to make that journey clear from the first search through to booking, with convenient access to salons and the services they provide.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="border-t border-black/10 py-10 sm:py-14">
                    <div className="grid gap-8 lg:grid-cols-[250px_1fr] lg:gap-16">
                        <h2 className="text-2xl font-semibold tracking-tight text-neutral-950">
                            For salon professionals
                        </h2>
                        <div className="space-y-5 text-base leading-8 text-neutral-600 sm:text-lg">
                            <p>
                                Running a salon involves much more than providing great services. Appointments can come from online booking platforms, social media, telephone calls and walk-in customers.
                            </p>
                            <p>
                                Keeping track of everything can become complicated when appointments are managed across multiple channels. HairdoBooking provides a central place to organise appointments, services, professionals and customer information, regardless of where a booking originates.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="border-y border-black/10 py-10 sm:py-14">
                    <div className="grid gap-8 lg:grid-cols-[250px_1fr] lg:gap-16">
                        <h2 className="text-2xl font-semibold tracking-tight text-neutral-950">
                            Our approach
                        </h2>
                        <div className="space-y-5 text-base leading-8 text-neutral-600 sm:text-lg">
                            <p>
                                We believe technology should make everyday work easier, not more complicated. That is why we focus on practical, accessible tools that give salon professionals flexibility and control over how they manage their businesses.
                            </p>
                            <p>
                                We also believe customers should have a simple booking experience, with clear information and convenient access to participating salons and their services.
                            </p>
                        </div>
                    </div>
                </div>

                <section className="pt-12 sm:pt-16">
                    <div className="max-w-3xl">
                        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
                            Get in touch
                        </p>
                        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-neutral-950">
                            We would be happy to hear from you.
                        </h2>
                        <p className="mt-5 text-base leading-8 text-neutral-600 sm:text-lg">
                            Whether you are a salon professional interested in HairdoBooking, a customer who needs assistance, or simply have a question, contact our team.
                        </p>
                        <Link
                            href="mailto:contact@hairdobooking.com"
                            className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-neutral-950 underline decoration-primary decoration-2 underline-offset-6 transition-colors hover:text-primary"
                        >
                            <Mail className="h-4 w-4" />
                            contact@hairdobooking.com
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                </section>
            </article>
        </main>
    );
}

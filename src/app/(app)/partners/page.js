import PageShell from "@/components/layouts/PageShell";
import BlackButton from '@/components/ui/BlackButton';
import Image from "next/image";
import Link from "next/link";
import {
    Calendar,
    CheckCircle2,
    ArrowRight,
    Sparkles,
    Zap,
    Layers,
    Clock,
    Heart,
    Search,
    Store,
    UserRoundCheck,
    Handshake,
    Scale,
    Repeat2,
    CalendarCheck2,
    UsersRound,
    Scissors,
    ArrowDownRight,
    Link2,
    TicketPercent,
    BellRing,
} from "lucide-react";

// ----- Content data (adapted from lovable.dev ListYourSalon) -----
const bullets = [
    'Manage bookings from any source',
    'Keep track of appointments and reservations',
    'Avoid double bookings and scheduling conflicts',
];

export default function PartnerPage() {
    const accent = 'hsl(0, 80%, 50%)';

    return (
        <PageShell containerClassName="">
            {/* ===== HERO ===== */}
            <section
                className="pt-4 pb-0 md:pt-8 md:pb-0"
                style={{
                    background:
                        'radial-gradient(circle at center, hsl(30, 30%, 99%) 0%, hsl(0, 30%, 97%) 40%, hsl(30, 25%, 98%) 70%, hsl(0, 20%, 96%) 100%)',
                }}
            >
                <div
                    className="
            relative max-w-6xl mx-auto px-3 pt-0 sm:pt-0 md:pt-0 lg:pt-0
            grid md:grid-cols-[1.4fr_1.1fr] gap-5 items-start
        "
                >
                    {/* LEFT COLUMN */}
                    <div className="relative z-20 max-w-3xl">
                        <h1 className="text-4xl md:text-6xl font-semibold tracking-tight leading-[1.1] mb-6 text-foreground">
                            All Your Bookings.
                            <br className="hidden md:block" />
                            <span style={{ color: accent }}>One Simple Calendar.</span>
                            <span className="block w-24 h-1 rounded-full mt-4" style={{ background: accent }} />
                        </h1>

                        <p className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-2xl">
                            Manage appointments from marketplaces, social media, and your own clients, all in one place, without the chaos.
                        </p>

                        <ul className="space-y-3 mb-10">
                            {bullets.map((b) => (
                                <li key={b} className="flex items-center gap-3 text-foreground">
                                    <CheckCircle2 className="w-5 h-5 flex-shrink-0" style={{ color: accent }} />
                                    <span className="text-base md:text-lg">{b}</span>
                                </li>
                            ))}
                        </ul>

                        <div className="flex flex-wrap gap-3">
                            <Link href="/partners/register">
                                <BlackButton className="rounded-full px-8 h-12 text-base">
                                    Take Trial
                                    <ArrowRight className="ml-2 w-4 h-4" />
                                </BlackButton>
                            </Link>

                            <Link
                                href="/pricing"
                                className="inline-flex items-center gap-2 rounded-full px-8 h-12 text-base bg-white/90 backdrop-blur border border-border text-muted-foreground hover:text-foreground transition-colors"
                            >
                                See Plans
                            </Link>
                        </div>
                    </div>

                    {/* RIGHT COLUMN */}
                    <div className="relative z-10 flex items-start justify-center md:justify-end pt-0 md:pt-0">
                        <Image
                            src="/images/stylist.png"
                            alt="HairdoBooking dashboard screenshot"
                            width={700}
                            height={900}
                            className="h-auto w-full max-w-[280px] sm:max-w-[330px] lg:max-w-[360px] translate-y-[-6px] drop-shadow-[0_30px_50px_rgba(0,0,0,0.12)]"
                            priority
                        />
                    </div>
                </div>
            </section>

            {/* SCHEDULER */}
            <section
                className="relative w-full py-14 md:py-16 overflow-hidden"
                style={{
                    background: `
    linear-gradient(
      to bottom,
      hsl(0, 0%, 100%) 0%,      /* pure white */
      hsl(0, 54%, 98%) 25%,     /* very light tint */
      hsl(0, 30%, 97%) 50%,     /* soft fade */
      hsl(30, 25%, 98%) 75%,    /* pastel fade */
      hsl(0, 20%, 96%) 100%     /* soft bottom */
    )
  `,
                }}


            >

                {/* TITLE SECTION */}
                <div className="relative z-10 max-w-4xl mx-auto px-4 text-center mb-14">

                    <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-foreground leading-tight">
                        Everything you need,
                        <span
                            className="block"
                            style={{ color: accent }}   // your red accent from Hero
                        >
                            nothing you don’t
                        </span>
                    </h2>

                    <p className="mt-4 text-lg md:text-xl text-muted-foreground">
                        Simple, flexible and powerful tools to run your salon — without the clutter.
                    </p>

                </div>





                {/* Image */}
                <div className="group relative mx-auto w-full max-w-[1164px] px-0 z-10">
                    <div className="absolute -inset-5 -z-10 rounded-[2rem] bg-gradient-to-br from-red-100/50 via-white to-rose-50/60 blur-2xl" />
                    <Image
                        src="/images/scheduler-app.png"
                        alt="Scheduler preview"
                        className="block h-auto w-full transition duration-700 group-hover:scale-[1.015]"
                        width={1164}
                        height={659}
                        sizes="(min-width: 1196px) 1164px, 100vw"
                    />
                </div>
            </section>

                        {/* MARKETPLACE */}
            <section
                id="marketplace"
                className="relative overflow-hidden bg-gradient-to-br from-white via-[#fff8f6] to-[#fbe7e4] py-20 text-[#191919] md:py-28"
            >
                <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-red-100/60 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-[#f5c7c2]/35 blur-3xl" />
                <div className="mx-auto max-w-6xl px-5 sm:px-6">
                    <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary">Marketplace discovery</p>
                        <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-5xl">
                            New clients discover you. <span className="text-primary">Great clients stay with you.</span>
                        </h2>
                        <p className="mt-6 max-w-xl text-lg leading-8 text-neutral-600">
                            Be discoverable when clients search the HairdoBooking marketplace, then make future return bookings simpler with the preferred-salon experience.
                        </p>
                    </div>

                    <div>
                        <div className="group relative">
                            <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-red-100/70 via-white to-rose-50/80 blur-xl" />
                            <Image
                                src="/images/search-salon-map.png"
                                alt="HairdoBooking marketplace search showing salon locations on a map and salon result cards"
                                width={751}
                                height={495}
                                sizes="(min-width: 1024px) 55vw, 100vw"
                                className="relative h-auto w-full rounded-xl shadow-[0_16px_42px_rgba(208,0,0,0.12)] transition duration-700 group-hover:scale-[1.015]"
                            />
                        </div>

                    </div>
                    </div>

                    <ol className="mt-12 grid gap-4 md:grid-cols-3">
                        {[
                            { number: '01', icon: Search, title: 'Discover salon', text: 'Clients search by service, place and salon.' },
                            { number: '02', icon: Heart, title: 'Choose a preferred salon', text: 'Signed-in clients can set the salon they want to return to.' },
                            { number: '03', icon: CalendarCheck2, title: 'Book again', text: 'Their preferred salon provides a direct path back to its services and availability.' },
                        ].map(({ number, icon: Icon, title, text }) => (
                            <li key={number} className="rounded-2xl border border-red-100 bg-white/90 p-6 shadow-sm backdrop-blur-sm">
                                <div className="flex items-center justify-between">
                                    <span className="text-2xl font-light text-primary/40">{number}</span>
                                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-primary">
                                        <Icon className="h-5 w-5" />
                                    </span>
                                </div>
                                <h3 className="mt-6 font-semibold">{title}</h3>
                                <p className="mt-2 text-sm leading-6 text-neutral-600">{text}</p>
                            </li>
                        ))}
                    </ol>
                    </div>
            </section>

            {/* WHY HAIRDOBOOKING */}
            <section id="why-hairdobooking" className="bg-[#FAF8F7] py-20 md:py-28">
                <div className="mx-auto max-w-6xl px-5 sm:px-6">
                    <div className="mb-10">
                        <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary">Why HairdoBooking</p>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-[7fr_5fr]">
                        <article className="group relative overflow-hidden rounded-3xl bg-[#191919] text-white">
                            <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-red-100/60 via-transparent to-rose-50/70 blur-xl" />
                            <Image
                                src="/images/services.png"
                                alt="Modern salon interior with professional styling stations"
                                fill
                                sizes="(min-width: 1024px) 58vw, 100vw"
                                className="object-cover object-right transition duration-700 group-hover:scale-[1.02]"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-black/0 to-transparent" />
                            <div className="relative min-h-[440px]" aria-hidden="true" />
                        </article>

                        <div className="grid content-start gap-2">
                            <h2 className="px-1 text-3xl font-semibold tracking-tight text-[#191919] md:text-4xl">
                                Salon software built for <span className="text-primary">your working day.</span>
                            </h2>

                            <article className="rounded-2xl bg-[#FFF5F3] p-4">
                                <div className="flex items-center gap-3">
                                    <Zap className="h-7 w-7 shrink-0 text-primary" />
                                    <h3 className="text-xl font-semibold text-[#191919]">Get started faster</h3>
                                </div>
                                <p className="mt-1 leading-5 text-neutral-600">
                                    Choose from common salon services, then tailor the details you need instead of starting from a blank page.
                                </p>
                            </article>

                            <article className="rounded-2xl bg-[#FFF5F3] p-4">
                                <div className="flex items-center gap-3">
                                    <Scissors className="h-7 w-7 shrink-0 text-primary" />
                                    <h3 className="text-xl font-semibold text-[#191919]">Built for salons</h3>
                                </div>
                                <p className="mt-1 leading-5 text-neutral-600">
                                    Services, appointments and team schedules sit in a system designed for hair and beauty professionals.
                                </p>
                            </article>

                            <article className="rounded-2xl bg-[#FFF5F3] p-4">
                                <div className="flex items-center gap-3">
                                    <Sparkles className="h-7 w-7 shrink-0 text-primary" />
                                    <h3 className="text-xl font-semibold text-[#191919]">Custom services</h3>
                                </div>
                                <p className="mt-1 leading-5 text-neutral-600">
                                    Create your own services when a preloaded option does not fit.
                                </p>
                            </article>

                            <article className="rounded-2xl bg-[#FFF5F3] p-4">
                                <div className="flex items-center gap-3">
                                    <BellRing className="h-7 w-7 shrink-0 text-primary" />
                                    <h3 className="text-xl font-semibold text-[#191919]">Fewer no-shows</h3>
                                </div>
                                <p className="mt-1 leading-5 text-neutral-600">
                                    Keep clients informed with email notifications and optional SMS reminders.
                                </p>
                            </article>
                        </div>

                    </div>
                </div>
            </section>

            {/* BENEFITS */}
            <section
                id="benefits"
                className="relative overflow-hidden bg-[#FAF8F7] py-20 md:py-28"
            >
                <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                    <div className="absolute -left-28 top-10 h-72 w-72 rounded-full bg-[#f4b4b8]/35 blur-3xl" />
                    <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-[#d00000]/10 blur-3xl" />
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red-200 to-transparent" />
                </div>
                <div className="mx-auto max-w-6xl px-5 sm:px-6">
                    <div className="relative mb-12 max-w-3xl">
                        <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary">Tools for daily momentum</p>
                        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#191919] md:text-5xl">
                            Your entire salon. <span className="block text-primary">Beautifully organised.</span>
                        </h2>
                    </div>

                    <div className="grid items-center gap-14 lg:grid-cols-[0.8fr_1.2fr]">
                        <div className="group relative">
                        <p className="mt-6 text-lg leading-8 text-neutral-600">
                            See the day clearly, coordinate your team and keep every appointment in context.
                        </p>
                        <div className="mt-8 space-y-5">
                            {[
                                { icon: Store, title: 'Unlimited salons', text: 'Manage multiple salon venues from one HairdoBooking system without a venue limit.' },
                                { icon: UsersRound, title: 'Team organisation', text: 'Services and professionals stay connected to the schedule.' },
                                { icon: CalendarCheck2, title: 'Booking visibility', text: 'A focused calendar view for appointments, blocks and availability.' },
                                { icon: Clock, title: 'Easier daily planning', text: 'Find the next booking, free slot or client detail without switching tools.' },
                            ].map(({ icon: Icon, title, text }) => (
                                <div key={title} className="flex gap-4">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-primary shadow-sm">
                                        <Icon className="h-5 w-5" />
                                    </span>
                                    <div>
                                        <h3 className="font-semibold text-[#191919]">{title}</h3>
                                        <p className="mt-1 text-sm leading-6 text-neutral-600">{text}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        </div>

                        <div className="group relative">
                            <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-red-100/70 via-white to-rose-50/80 blur-xl" />
                            <Image
                                src="/images/team.png"
                                alt="HairdoBooking team and salon management view"
                                width={762}
                                height={573}
                                sizes="(min-width: 1024px) 55vw, 100vw"
                                className="relative h-auto w-full shadow-[0_16px_42px_rgba(208,0,0,0.12)] transition duration-700 group-hover:scale-[1.015]"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* OFFLINE APPOINTMENT EXPORTS */}
            <section className="bg-white py-20 md:py-28">
                <div className="mx-auto max-w-6xl px-5 sm:px-6">
                    <div className="mb-10 max-w-3xl">
                        <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary">Offline appointment exports</p>
                        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#191919] md:text-5xl">
                            Take the day&apos;s plan <span className="text-primary">with you.</span>
                        </h2>
                    </div>

                    <div className="grid items-center gap-10 lg:grid-cols-[2fr_1fr]">
                        <div className="group relative">
                            <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-red-100/70 via-white to-rose-50/80 blur-xl" />
                            <Image
                                src="/images/app-exports.png"
                                alt="HairdoBooking appointment export shown in an Excel workbook with daily worksheets"
                                width={824}
                                height={484}
                                sizes="(min-width: 1024px) 50vw, 100vw"
                                className="relative h-auto w-full shadow-[0_16px_42px_rgba(208,0,0,0.12)] transition duration-700 group-hover:scale-[1.015]"
                            />
                        </div>

                        <div>
                            <p className="text-lg leading-8 text-neutral-600">
                                Export upcoming appointments to an Excel workbook, with a separate sheet for each day. Keep the next week organised and accessible even when you are away from the app.
                            </p>
                            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                                <div className="rounded-2xl bg-[#FFF5F3] p-5">
                                    <Calendar className="h-6 w-6 text-primary" />
                                    <h3 className="mt-4 font-semibold text-[#191919]">One sheet per day</h3>
                                    <p className="mt-2 text-sm leading-6 text-neutral-600">
                                        Review each day separately in a clean Excel workbook.
                                    </p>
                                </div>
                                <div className="rounded-2xl bg-[#F8F4F1] p-5">
                                    <ArrowDownRight className="h-6 w-6 text-primary" />
                                    <h3 className="mt-4 font-semibold text-[#191919]">Ready for planning ahead</h3>
                                    <p className="mt-2 text-sm leading-6 text-neutral-600">
                                        Export a date range for preparation, printing or offline reference.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>



            {/* MARKETPLACE & 24/7 BOOKINGS */}
            <section className="bg-white py-20 md:py-28">
                <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-6 lg:grid-cols-[1.05fr_0.95fr]">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary">Marketplace &amp; 24/7 bookings</p>
                        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#191919] md:text-5xl">
                            More Visibility. <span className="block text-primary">More Bookings. 24/7.</span>
                        </h2>
                        <p className="mt-6 text-lg leading-8 text-neutral-600">
                            Let customers discover your salon and book appointments 24/7 through your dedicated page on the HairdoBooking marketplace.
                        </p>

                        <div className="mt-8 space-y-5">
                            {[
                                {
                                    icon: Store,
                                    title: 'Your Own Salon Page',
                                    text: 'Showcase your salon, services and professionals on the HairdoBooking marketplace.',
                                },
                                {
                                    icon: Link2,
                                    title: 'Shareable Booking Links',
                                    text: 'Share direct booking links to your salon, services or professionals via Facebook, WhatsApp, email or SMS.',
                                },
                                {
                                    icon: TicketPercent,
                                    title: 'Promotional Vouchers',
                                    text: 'Create and share vouchers to attract customers and encourage bookings.',
                                },
                            ].map(({ icon: Icon, title, text }) => (
                                <div key={title} className="flex gap-4">
                                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-primary">
                                        <Icon className="h-5 w-5" />
                                    </span>
                                    <div>
                                        <h3 className="font-semibold text-[#191919]">{title}</h3>
                                        <p className="mt-1 text-sm leading-6 text-neutral-600">{text}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="group relative mx-auto w-full max-w-sm">
                        <div className="absolute -inset-5 -z-10 rounded-[2rem] bg-gradient-to-br from-red-100/70 via-white to-rose-50/80 blur-xl" />
                        <Image
                            src="/images/book-now.png"
                            alt="HairdoBooking salon booking page with service details and Book now action"
                            width={414}
                            height={610}
                            sizes="(min-width: 1024px) 40vw, 90vw"
                            className="relative h-auto w-full shadow-[0_16px_42px_rgba(208,0,0,0.12)] transition duration-700 group-hover:scale-[1.015]"
                        />
                    </div>
                </div>
            </section>

            {/* FAIRNESS */}
            <section id="fairness" className="border-t-8 border-[#fff0eb] bg-[#fffaf5] py-20 md:py-28">
                <div className="mx-auto grid max-w-6xl items-stretch gap-10 px-5 sm:px-6 lg:grid-cols-2">
                    <div className="group relative min-h-[420px] overflow-hidden rounded-[2rem]">
                        <div className="absolute -inset-4 -z-10 bg-gradient-to-br from-red-100/60 via-transparent to-rose-50/70 blur-2xl" />
                        <Image
                            src="/images/promotional-offer.png"
                            alt="Salon professional caring for a client during a styling appointment"
                            fill
                            sizes="(min-width: 1024px) 50vw, 100vw"
                            className="object-cover object-right transition duration-700 group-hover:scale-[1.02]"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                        <p className="absolute bottom-6 left-6 right-6 text-lg font-medium text-white">
                            The experience you create in the chair remains at the centre.
                        </p>
                    </div>

                    <div className="flex flex-col justify-center py-4 lg:pl-8">
                        <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary">A different approach</p>
                        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#191919] md:text-5xl">
                            Your reputation is more than <span className="text-primary">a star rating.</span>
                        </h2>
                        <p className="mt-6 text-lg leading-8 text-neutral-600">
                            HairdoBooking keeps the practical booking experience connected to the real relationships salons build with clients.
                        </p>
                        <div className="mt-8 space-y-6">
                            {[
                                { icon: Handshake, title: 'Real client relationships', text: 'Keep attention on service, care and the experience clients return for.' },
                                { icon: Scale, title: 'A fairer experience', text: 'Present clear services and availability without overloading clients with noise.' },
                                { icon: Repeat2, title: 'Growth through loyalty', text: 'Help preferred salons become easier to revisit after the first discovery.' },
                            ].map(({ icon: Icon, title, text }) => (
                                <div key={title} className="flex gap-4 border-t border-black/10 pt-5">
                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-primary">
                                        <Icon className="h-5 w-5" />
                                    </span>
                                    <div>
                                        <h3 className="font-semibold text-[#191919]">{title}</h3>
                                        <p className="mt-2 text-sm leading-6 text-neutral-600">{text}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* HOW IT WORKS */}
            <section id="how" className="bg-white py-20 md:py-28">
                <div className="mx-auto max-w-6xl px-5 sm:px-6">
                    <div className="max-w-2xl">
                        <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary">How it works</p>
                        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#191919] md:text-5xl">
                            From setup to your <span className="text-primary">next booking.</span>
                        </h2>
                    </div>

                    <ol className="mt-12 grid gap-8 md:mt-16 md:grid-cols-4 md:gap-5">
                        {[
                            { number: '1', title: 'Create your salon', text: 'Add your business details and the services clients can book.' },
                            { number: '2', title: 'Get ready for bookings', text: 'Configure your team, calendar and availability.' },
                            { number: '3', title: 'Welcome your clients', text: 'Receive and organise appointments through HairdoBooking.' },
                            { number: '4', title: 'Grow with the marketplace', text: 'Make your salon discoverable to clients searching for services.' },
                        ].map((step, index) => (
                            <li key={step.number} className="relative pl-16 md:pl-0 md:text-center">
                                {index < 3 && (
                                    <span className="absolute left-[23px] top-12 bottom-[-2rem] w-px bg-red-200 md:left-[calc(50%+1.75rem)] md:top-6 md:bottom-auto md:h-px md:w-[calc(100%-1.75rem)]" />
                                )}
                                <div className="absolute left-0 top-0 z-10 flex h-12 w-12 items-center justify-center rounded-full border-4 border-white bg-[#d00000] text-base font-extrabold text-white shadow-md md:relative md:mx-auto">
                                    <span className="text-white" style={{ WebkitTextFillColor: '#ffffff', color: '#ffffff' }}>
                                    {step.number}
                                    </span>
                                </div>
                                <h3 className="pt-1 text-xl font-semibold text-[#191919] md:mt-5 md:pt-0">{step.title}</h3>
                                <p className="mt-2 text-sm leading-6 text-neutral-600 md:mx-auto md:max-w-[220px]">{step.text}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            <section className="px-4 pb-4 sm:px-6 sm:pb-6">
                <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#d00000] via-[#e33443] to-[#9c1220] px-6 py-16 text-center text-white sm:px-10 md:py-20">
                    <p className="text-xs font-bold uppercase tracking-[0.24em] text-white/70">Start with HairdoBooking</p>
                    <h2 className="mx-auto mt-4 max-w-3xl text-3xl font-semibold tracking-tight md:text-5xl">
                        Ready to make your salon life easier?
                    </h2>
                    <p className="mx-auto mt-5 max-w-2xl text-lg text-white/80">
                        Less time managing appointments. More time doing what you love.
                    </p>
                    <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                        <Link
                            href="/partners/register"
                            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-[#191919] transition hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-[#d00000]"
                        >
                            Start Your Free Trial
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                            href="/pricing"
                            className="inline-flex items-center justify-center rounded-full border border-white/50 px-7 py-3.5 font-semibold text-white transition hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-[#d00000]"
                        >
                            Explore our pricing
                        </Link>
                    </div>
                </div>
            </section>

        </PageShell>
    );
}

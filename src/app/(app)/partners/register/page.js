 'use client';

 import { useEffect, useState } from "react";
 import Select from 'react-select';
import PageShell from '@/components/layouts/PageShell';
import TermsModal from '@/components/modals/TermsModal';


export default function RegisterPage() {
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [successMsg, setSuccessMsg] = useState("");
    const [showTerms, setShowTerms] = useState(false);
    const [showPrivacy, setShowPrivacy] = useState(false);
    const [termsAccepted, setTermsAccepted] = useState(false);
    const [countryOptions, setCountryOptions] = useState([]);
    const [selectedCountry, setSelectedCountry] = useState(null);

    useEffect(() => {
        const controller = new AbortController();

        fetch('/api/countries/stripe', {
            signal: controller.signal,
            headers: { Accept: 'application/json' },
        })
            .then((response) => {
                if (!response.ok) throw new Error('Unable to load countries');
                return response.json();
            })
            .then((countries) => setCountryOptions(Array.isArray(countries) ? countries : []))
            .catch((error) => {
                if (error.name !== 'AbortError') {
                    console.error('Unable to load Stripe countries:', error);
                }
            });

        return () => controller.abort();
    }, []);

    const handleRegister = async (event) => {
        event.preventDefault();
        setLoading(true);
        setErrorMsg("");
        setSuccessMsg("");

        if (!selectedCountry) {
            setErrorMsg("Please select your country.");
            setLoading(false);
            return;
        }

        const data = {
            company_name: event.target.company_name.value,
            first_name: event.target.first_name.value,
            last_name: event.target.last_name.value,
            email: event.target.email.value,
            phone: event.target.phone.value,
            country_iso: selectedCountry.value,
            termsAccepted,
        };


    /* await fetch('/laravelApi/dynamic', {
            *   method: 'POST',
            *   headers: { 'Content-Type': 'application/json' },
            *   body: JSON.stringify({
                *     method: 'post',
                *     access_type: 'laravelApi',
                *     url: '/login',
                *     data: {
                        *       email: 'user@example.com',
                        *       password: 'secret'
                        *     }
                    *   }),
            * });
            *
     */
        const body = { data };

        try {
            const response = await fetch('/api/partners/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw { status: response.status, data: errorData };
            }

            const result = await response.json();
            setSuccessMsg("🎉 Registration successful! Please check your email.");
        } catch (error) {
            const data = error?.data;

            if (error.status === 422 && data?.errors) {
                const firstError = Object.values(data.errors)[0];
                if (firstError) {
                    setErrorMsg(`⚠️ ${firstError}`);
                    return;
                }
            }

            console.error("Registration failed:", error);
            setErrorMsg("⚠️ Registration failed. Please try again.");
        } finally {
            setLoading(false);
        }

    };

    return (
        <PageShell variant="business">
            <section
                className="relative min-h-[70vh] overflow-hidden flex items-center justify-center px-4 py-10"
            
            >
                <div className="absolute top-12 left-8 h-72 w-72 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />
                <div className="absolute bottom-8 right-0 h-[20rem] w-[20rem] rounded-full bg-black/5 blur-3xl" aria-hidden="true" />

                <div className="relative z-10">
                <div className="grid gap-10 lg:grid-cols-2 items-stretch">
                    {/* Left: form card */}
                    <div className="bg-white/95 backdrop-blur-sm rounded-md border border-black/10 shadow-xl p-8 md:p-10 h-full flex flex-col">
                        {/* <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 mb-6">
                            <span className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
                                Free trial for salons owners
                            </span>
                        </div> */}

                        <h1 className="text-3xl md:text-4xl font-semibold text-neutral-950">
                            <span className="text-primary">Start</span> your free salon trial
                        </h1>
                        <p className="mt-3 text-sm md:text-base text-neutral-600">
                            Share a few details about your salon and we&apos;ll set up your account.
                            No credit card required.
                        </p>
                        <p className="mt-2 text-sm md:text-base text-neutral-600">
                            Once you sign up, you&apos;ll receive an email with clear next steps on how to set up
                            your salon, invite your team and get your booking calendar ready.
                        </p>

                        {/* Alerts */}
                        {errorMsg && (
                            <div className="mt-4 mb-2 text-red-700 bg-red-50 border border-red-200 px-4 py-2 rounded-md text-sm">
                                {errorMsg}
                            </div>
                        )}
                        {successMsg && (
                            <div className="mt-4 mb-2 text-green-700 bg-green-50 border border-green-200 px-4 py-2 rounded-md text-sm">
                                {successMsg}
                            </div>
                        )}

                        {/* Form */}
                        <form onSubmit={handleRegister} className="mt-6 space-y-6 flex-1 flex flex-col justify-between">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Business or trading name */}
                                <div className="md:col-span-2">
                                    <label
                                        htmlFor="company_name"
                                        className="mb-1.5 block text-sm font-medium text-neutral-800"
                                    >
                                        Business or Trading Name *
                                    </label>
                                    <input
                                        id="company_name"
                                        type="text"
                                        name="company_name"
                                        placeholder="Enter your business or trading name"
                                        required
                                        className="w-full px-4 py-3 border border-black/20 rounded-lg focus:ring-2 focus:ring-black focus:outline-none text-sm"
                                    />
                                    <p className="mt-1.5 text-xs leading-5 text-neutral-500">
                                        If you operate as an individual, enter your own name.
                                    </p>
                                </div>

        

                                {/* First & Last Name */}
                                <input
                                    type="text"
                                    name="first_name"
                                    placeholder="First name *"
                                    required
                                    className="w-full px-4 py-3 border border-black/20 rounded-lg focus:ring-2 focus:ring-black focus:outline-none text-sm"
                                />
                                <input
                                    type="text"
                                    name="last_name"
                                    placeholder="Last name"
                                    className="w-full px-4 py-3 border border-black/20 rounded-lg focus:ring-2 focus:ring-black focus:outline-none text-sm"
                                />

                                {/* Email & Phone */}
                                <input
                                    type="email"
                                    name="email"
                                    placeholder="Work email *"
                                    required
                                    className="w-full px-4 py-3 border border-black/20 rounded-lg focus:ring-2 focus:ring-black focus:outline-none text-sm"
                                />
                                <input
                                    type="tel"
                                    name="phone"
                                    placeholder="Phone (optional)"
                                    className="w-full px-4 py-3 border border-black/20 rounded-lg focus:ring-2 focus:ring-black focus:outline-none text-sm"
                                />
                                                     {/* Country */}
                                <div className="md:col-span-2">
                
                                    <Select
                                        inputId="country_iso"
                                        instanceId="partner-country"
                                        options={countryOptions}
                                        value={selectedCountry}
                                        onChange={setSelectedCountry}
                                        isSearchable
                                        menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                                        menuPosition="fixed"
                                        placeholder="Select your country"
                                        noOptionsMessage={() => "No Stripe-supported countries available"}
                                        classNamePrefix="react-select"
                                        styles={{
                                            control: (base, state) => ({
                                                ...base,
                                                minHeight: '48px',
                                                borderRadius: '0.5rem',
                                                borderColor: state.isFocused ? '#111111' : 'rgba(0, 0, 0, 0.2)',
                                                boxShadow: state.isFocused ? '0 0 0 2px rgba(0, 0, 0, 0.08)' : 'none',
                                                '&:hover': {
                                                    borderColor: '#111111',
                                                },
                                            }),
                                            valueContainer: (base) => ({
                                                ...base,
                                                padding: '0 12px',
                                            }),
                                            placeholder: (base) => ({
                                                ...base,
                                                color: '#737373',
                                                fontSize: '0.875rem',
                                            }),
                                            singleValue: (base) => ({
                                                ...base,
                                                color: '#171717',
                                                fontSize: '0.875rem',
                                            }),
                                            option: (base, state) => ({
                                                ...base,
                                                backgroundColor: state.isSelected
                                                    ? '#171717'
                                                    : state.isFocused
                                                        ? '#f5f5f5'
                                                        : '#ffffff',
                                                color: state.isSelected ? '#ffffff' : '#171717',
                                                fontSize: '0.875rem',
                                                cursor: 'pointer',
                                            }),
                                            menu: (base) => ({
                                                ...base,
                                                zIndex: 1200,
                                                borderRadius: '0.5rem',
                                                overflow: 'hidden',
                                            }),
                                            menuPortal: (base) => ({
                                                ...base,
                                                zIndex: 1200,
                                            }),
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Terms */}
                            <div className="flex items-start gap-2 text-sm text-neutral-600">
                                <input
                                    id="termsAccepted"
                                    name="termsAccepted"
                                    type="checkbox"
                                    required
                                    checked={termsAccepted}
                                    onChange={(event) => setTermsAccepted(event.target.checked)}
                                    className="mt-1 h-4 w-4 text-black border-black/30 rounded"
                                />
                                <span>
                                    I agree to the{' '}
                                    <button
                                        type="button"
                                        onClick={() => setShowTerms(true)}
                                        className="font-medium text-primary hover:underline"
                                    >
                                        Terms &amp; Conditions
                                    </button>{' '}
                                    and acknowledge the{' '}
                                    <button
                                        type="button"
                                        onClick={() => setShowPrivacy(true)}
                                        className="font-medium text-primary hover:underline"
                                    >
                                        Privacy Policy
                                    </button>
                                    .
                                </span>
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3.5 px-6 rounded-full bg-black text-white font-medium text-sm md:text-base shadow-lg shadow-black/10 hover:bg-neutral-800 transition disabled:opacity-60 mt-4"
                            >
                                {loading ? "Registering..." : "Start free trial"}
                            </button>
                        </form>

                        <TermsModal
                            open={showTerms}
                            onClose={() => setShowTerms(false)}
                            audience="owner"
                            slug="terms-and-conditions"
                            title="Terms & Conditions"
                        />
                        <TermsModal
                            open={showPrivacy}
                            onClose={() => setShowPrivacy(false)}
                            audience="owner"
                            slug="privacy-policy"
                            title="Privacy Policy"
                        />
                    </div>

                    {/* Right: hero-style image */}
                    <div className="relative hidden lg:flex h-full items-stretch">
                        <div className="absolute inset-0 rounded-md" aria-hidden="true" />
                        <div className="relative rounded-md border border-white/70 bg-white/70 shadow-2xl shadow-black/20 overflow-hidden flex-1">
                            <img
                                src="/images/reservations.png"
                                alt="Hairdresser using tablet to book an appointment"
                                className="w-full h-full object-cover"
                            />
                        </div>
                    </div>
                </div>
                </div>
            </section>
        </PageShell>
    );
}

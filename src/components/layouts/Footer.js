"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

export default function Footer() {
    const pathname = usePathname();
    const hideFooter = pathname === "/search/service" || pathname === "/salon/search";

    const [legalDocuments, setLegalDocuments] = useState([]);

    useEffect(() => {
        if (hideFooter) return;

        const ac = new AbortController();
        fetch("/api/legal-documents", { signal: ac.signal, headers: { Accept: "application/json" } })
            .then((r) => (r.ok ? r.json() : { data: [] }))
            .then((payload) => setLegalDocuments(payload?.data || []))
            .catch((err) => {
                if (err.name !== "AbortError") console.error("Failed to load legal documents:", err);
            });

        return () => ac.abort();
    }, [hideFooter]);

    if (hideFooter) {
        return null;
    }

    return (
        <footer className="border-t border-black/10 bg-white text-neutral-900">

            {legalDocuments.length > 0 && (
                <div className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">Legal</p>
                    <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-neutral-700">
                        {legalDocuments.map((doc) => (
                            <li key={doc.slug}>
                                <Link href={`/legal/${doc.slug}`} className="hover:text-neutral-950 hover:underline">
                                    {doc.title}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Bottom Section */}
            <div className="mt-3 pt-4 pb-4 text-center text-sm text-neutral-700">
                © {new Date().getFullYear()} Hairdo Booking. All rights reserved.
            </div>
        </footer>
    );
}

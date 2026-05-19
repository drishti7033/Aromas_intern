import Link from 'next/link';
import {
    Mail,
    Phone,
    MapPin,
    UtensilsCrossed
} from 'lucide-react';

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="w-full border-t border-zinc-200 bg-white text-zinc-600">
            <div className="max-w-7xl mx-auto px-6 lg:px-8 py-10">

                {/* Top Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">

                    {/* Brand */}
                    <div className="space-y-5">
                        <Link
                            href="/"
                            className="flex items-center gap-2 text-zinc-900"
                        >
                            <UtensilsCrossed size={22} strokeWidth={2.2} />
                            <span className="text-xl font-semibold tracking-tight">
                                Aromas Dhaba
                            </span>
                        </Link>

                        <p className="text-sm leading-7 text-zinc-500 max-w-sm">
                            Fresh, hygienic and comforting meals delivered across
                            the IIT Bombay campus.
                        </p>

                        
                    </div>

                    {/* Links */}
                    <div>
                        <h3 className="text-sm font-semibold text-zinc-900 mb-5">
                            Quick Links
                        </h3>

                        <ul className="space-y-3 text-sm">
                            <li>
                                <Link
                                    href="/"
                                    className="hover:text-zinc-900 transition-colors"
                                >
                                    Home
                                </Link>
                            </li>

                            <li>
                                <Link
                                    href="/about"
                                    className="hover:text-zinc-900 transition-colors"
                                >
                                    About
                                </Link>
                            </li>

                            <li>
                                <Link
                                    href="/contact"
                                    className="hover:text-zinc-900 transition-colors"
                                >
                                    Contact
                                </Link>
                            </li>

                            <li>
                                <Link
                                    href="/blog"
                                    className="hover:text-zinc-900 transition-colors"
                                >
                                    Blog
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <h3 className="text-sm font-semibold text-zinc-900 mb-5">
                            Legal
                        </h3>

                        <ul className="space-y-3 text-sm">
                            <li>
                                <Link
                                    href="/legal/privacy-policy"
                                    className="hover:text-zinc-900 transition-colors"
                                >
                                    Privacy Policy
                                </Link>
                            </li>

                            <li>
                                <Link
                                    href="/legal/refund-policy"
                                    className="hover:text-zinc-900 transition-colors"
                                >
                                    Refund Policy
                                </Link>
                            </li>

                            <li>
                                <Link
                                    href="/legal/terms-and-conditions"
                                    className="hover:text-zinc-900 transition-colors"
                                >
                                    Terms & Conditions
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="text-sm font-semibold text-zinc-900 mb-5">
                            Contact
                        </h3>

                        <div className="space-y-5 text-sm">

                            <a
                                href="tel:+919892820940"
                                className="flex items-start gap-3 hover:text-zinc-900 transition-colors"
                            >
                                <Phone
                                    size={16}
                                    className="mt-1 shrink-0"
                                />

                                <span>
                                    +91 98928 20940
                                </span>
                            </a>

                            <a
                                href="mailto:aromasdhaba@gmail.com"
                                className="flex items-start gap-3 hover:text-zinc-900 transition-colors"
                            >
                                <Mail
                                    size={16}
                                    className="mt-1 shrink-0"
                                />

                                <span>
                                    aromasdhaba@gmail.com
                                </span>
                            </a>

                            <div className="flex items-start gap-3">
                                <MapPin
                                    size={16}
                                    className="mt-1 shrink-0"
                                />

                                <span className="leading-6">
                                    IIT Bombay Campus,
                                    <br />
                                    Powai, Mumbai 400087
                                </span>
                            </div>

                        </div>
                    </div>
                </div>

                {/* Bottom */}
                <div className="mt-16 pt-6 border-t border-zinc-200 flex items-center justify-center">

    <p className="text-xs text-zinc-400 text-center">
        © {currentYear} Aromas Dhaba. All rights reserved.
    </p>

</div>
            </div>
        </footer>
    );
}
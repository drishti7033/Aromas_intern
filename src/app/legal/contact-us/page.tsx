import React from 'react';

export default function ContactUs() {
    return (
        <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
            <h1 className="text-4xl font-black text-gray-900 tracking-tight mb-8">
                Contact Us
            </h1>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 space-y-8">

                <div>
                    <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">
                        Business Name
                    </h2>

                    <p className="font-semibold text-gray-900 text-lg">
                        SANDHYA RAMESH TANGADE
                    </p>
                </div>

                <div>
                    <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">
                        Location
                    </h2>

                    <p className="text-gray-900 leading-relaxed">
                        IIT Bombay Campus, Powai<br />
                        Mumbai, Maharashtra - 400076
                    </p>
                </div>

                <div>
                    <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">
                        Phone Number
                    </h2>

                    <a
                        href="tel:+919892820940"
                        className="font-semibold text-gray-900 text-lg hover:text-green-700 transition-colors"
                    >
                        +91 9892820940
                    </a>
                </div>

                <div>
                    <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">
                        Email
                    </h2>

                    <a
                        href="mailto:a62966325@gmail.com"
                        className="font-semibold text-green-700 hover:underline text-lg"
                    >
                        a62966325@gmail.com
                    </a>
                </div>

            </div>
        </div>
    );
}
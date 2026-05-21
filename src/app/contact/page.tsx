import Header from '@/components/layout/Header';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact Us | H2canteen IIT Bombay',
  description:
    'Get in touch with H2canteen at IIT Bombay campus.',
};

export default function ContactPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-grow">

        {/* Banner */}
        <div className="bg-green-700 py-20 text-white">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-5xl font-black mb-4">
              Contact Us
            </h1>

            <p className="text-xl text-green-100 max-w-2xl mx-auto font-medium">
              We’re always here to help with your cravings.
            </p>
          </div>
        </div>

        {/* Contact Info Section */}
        <section className="py-16 bg-gray-50 border-t border-gray-100">
          <div className="container mx-auto px-4 max-w-3xl">

            <h2 className="text-2xl font-black text-gray-900 mb-8 tracking-tight">
              Contact Information
            </h2>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-8">

              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Business Name
                </p>

                <p className="text-lg font-bold text-gray-900">
                  H2canteen 
                </p>
              </div>

              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Location
                </p>

                <p className="text-gray-700 leading-relaxed">
                  IIT Bombay Campus, Powai
                  <br />
                  Mumbai, Maharashtra - 400076
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">

                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Phone Number
                  </p>

                  <a
                    href="tel:+919892820940"
                    className="text-lg font-bold text-gray-900 hover:text-green-700 transition-colors"
                  >
                    +91 9892820940
                  </a>
                </div>

                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                    E-Mail
                  </p>

                  <a
                    href="mailto:a62966325@gmail.com"
                    className="text-lg font-bold text-green-700 hover:text-green-800 transition-colors"
                  >
                    a62966325@gmail.com
                  </a>
                </div>

              </div>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}
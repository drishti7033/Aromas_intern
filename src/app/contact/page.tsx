import Header from '@/components/layout/Header';
import { Mail, Phone, MapPin } from 'lucide-react';
import type { Metadata } from 'next';
import { brand } from '@/config';

export const metadata: Metadata = {
  title: `Contact Us | ${brand.name} ${brand.campus}`,
  description: `Get in touch with ${brand.name} at ${brand.campus} campus. Order via phone, email us, or visit us.`,
};

export default function ContactPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-grow">
        {/* Banner */}
        <div className="bg-red-600 py-20 text-white">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-6xl font-black mb-4 tracking-tight">Contact Us</h1>
            <p className="text-xl text-red-100 max-w-2xl mx-auto font-medium">
              We&apos;re always here to help with your cravings.
            </p>
          </div>
        </div>

        {/* Legal / Business Info Section */}
        <section className="py-16 bg-gray-50 border-t border-gray-100">
          <div className="container mx-auto px-4 max-w-3xl">
            <h2 className="text-2xl font-black text-gray-900 mb-8 tracking-tight">Business Information</h2>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-6">
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Merchant Legal Entity Name</p>
                <p className="text-lg font-bold text-gray-900">{brand.legalName}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Registered Address</p>
                  <p className="text-gray-700 leading-relaxed">{brand.address.full}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Operational Address</p>
                  <p className="text-gray-700 leading-relaxed">{brand.address.full}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Telephone No</p>
                  <a href={`tel:${brand.phone}`} className="text-lg font-bold text-gray-900 hover:text-red-600 transition-colors">
                    {brand.phoneDisplay}
                  </a>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">E-Mail ID</p>
                  <a href={`mailto:${brand.email}`} className="text-lg font-bold text-red-600 hover:text-red-700 transition-colors">
                    {brand.email}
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

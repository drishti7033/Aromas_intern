import Link from 'next/link';
import Header from '@/components/layout/Header';
import Banner from '@/components/layout/Banner';
import CategoryCard from '@/components/products/CategoryCard';
import { getCategories } from '@/lib/firestore-server';
import { Flame, Clock, ShoppingBag } from 'lucide-react';
import type { Metadata } from 'next';
import { SEO_CONFIG } from '@/lib/seo-config';
import { brand } from '@/config';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: SEO_CONFIG.defaultTitle,
  description: SEO_CONFIG.defaultDescription,
  alternates: {
    canonical: SEO_CONFIG.siteUrl,
  },
};

export default async function HomePage() {
  const categories = await getCategories();

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Banner />
      <Header />

      <main className="flex-grow">
        {/* Simplified Homepage - No Hero Section */}
        <section id="categories" className="pt-6 pb-12 md:pt-8 md:pb-16 container mx-auto px-4 overflow-x-hidden">
          <div className="mb-8 text-center md:text-left">
            <h1 className="text-3xl md:text-5xl font-black text-gray-900 tracking-tighter mb-3 leading-tight">
              {brand.name} - {brand.campus}
            </h1>
            <h2 className="sr-only">
              {SEO_CONFIG.categories.join(' · ')}
            </h2>
            <p className="text-sm md:text-lg text-gray-600 font-bold max-w-2xl mx-auto md:mx-0 mb-8">
              From North Indian to Chinese and Fast Food—aromas sorts your midnight cravings fast.
            </p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
              <Link href="/categories" className="w-full sm:w-auto bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-8 rounded-xl transition-all text-sm shadow-lg shadow-red-500/20 text-center">
                Explore Categories
              </Link>
              <Link href="/about" className="w-full sm:w-auto bg-white border border-gray-200 hover:border-red-200 text-gray-700 font-bold py-3 px-8 rounded-xl transition-all text-sm shadow-sm text-center">
                About Us
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
            {categories.map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>
        </section>
            {/* Why Choose Us */}
<section className="bg-white border-t border-zinc-100">
  <div className="max-w-7xl mx-auto px-4 py-10">

    {/* Heading */}
    <div className="mb-6">
      <h2 className="text-2xl font-semibold tracking-tight text-zinc-900">
        Why Choose Us
      </h2>

      <p className="mt-1 text-sm text-zinc-500">
        Fast, affordable and student-friendly food delivery inside {brand.campus}.
      </p>
    </div>

    {/* Features */}
    <div className="grid grid-cols-1 md:grid-cols-3 overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-50">

      {/* Feature */}
      <div className="flex items-center gap-4 bg-white px-6 py-5 md:border-r border-zinc-200">

        <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center text-2xl shrink-0">
          🛵
        </div>

        <div>
          <h3 className="text-[15px] font-semibold text-zinc-900">
            Free Delivery
          </h3>

          <p className="mt-1 text-sm text-zinc-500 leading-5">
            No extra charges inside {brand.campus} campus.
          </p>
        </div>
      </div>

      {/* Feature */}
      <div className="flex items-center gap-4 bg-white px-6 py-5 md:border-r border-zinc-200">

        <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center text-2xl shrink-0">
          ⚡
        </div>

        <div>
          <h3 className="text-[15px] font-semibold text-zinc-900">
            30 Min Delivery
          </h3>

          <p className="mt-1 text-sm text-zinc-500 leading-5">
            Hot food delivered quickly across campus.
          </p>
        </div>
      </div>

      {/* Feature */}
      <div className="flex items-center gap-4 bg-white px-6 py-5">

        <div className="w-14 h-14 rounded-2xl bg-red-50 flex items-center justify-center text-2xl shrink-0">
          💰
        </div>

        <div>
          <h3 className="text-[15px] font-semibold text-zinc-900">
            Hygienic & Affordable
          </h3>

          <p className="mt-1 text-sm text-zinc-500 leading-5">
            Clean and budget-friendly meals for students.
          </p>
        </div>
      </div>

    </div>
  </div>
</section>
      </main>
    </div>
  );
}

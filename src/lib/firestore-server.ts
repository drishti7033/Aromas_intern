/**
 * Server-side Firestore helpers — use Firebase Admin SDK.
 * Import these only in server components / API routes (no "use client").
 * Never import firebase/firestore (client SDK) here.
 */

import { adminDb } from './firebaseAdmin';
import { Category } from '@/types';

const LOCAL_CATEGORY_IMAGES: Record<string, string> = {
    'biryani': '/categories/biryani.jpeg',
    'chaat': '/categories/chaat.jpeg',
    'chinese-dry': '/categories/chinese-dry.jpeg',
    'chinese-rice': '/categories/chinese-rice.jpeg',
    'cold-drinks': '/categories/cold-drinks.jpeg',
    'frankie': '/categories/frankie.jpeg',
    'indian-rice': '/categories/indian-rice.jpg',
    'non-veg-gravy': '/categories/non-veg-gravy.jpeg',
    'noodles': '/categories/noodles.jpeg',
    'paratha-roti': '/categories/paratha-roti.jpeg',
    'sandwich': '/categories/sandwich.jpeg',
    'shawrma': '/categories/shawrma.jpeg',
    'veg-gravy': '/categories/veg-gravy.jpeg',
};

// Mirrors the same aliases used on the client-side menu page.
const CATEGORY_ALIASES: Record<string, string> = {
    'paratha-roti': 'paratha',
    'paratha-/-roti': 'paratha',
};

export async function getCategories(): Promise<Category[]> {
    try {
        // Fetch categories and products in parallel; compute counts from live data
        // so productCount is always accurate regardless of what's stored in the doc.
        const [catsSnap, prodsSnap] = await Promise.all([
            adminDb.collection('categories').get(),
            adminDb.collection('products').get(),
        ]);

        const counts: Record<string, number> = {};
        for (const d of prodsSnap.docs) {
            const raw = (d.data().categoryId ?? '') as string;
            const catId = CATEGORY_ALIASES[raw.toLowerCase()] ?? raw;
            if (catId) counts[catId] = (counts[catId] ?? 0) + 1;
        }

        const results = catsSnap.docs.map((d) => {
            const data = d.data();
            const imageURL = LOCAL_CATEGORY_IMAGES[d.id] ||
                (typeof data.imageURL === 'string' && data.imageURL.startsWith('http') ? data.imageURL : '');
            // Explicitly pick only serializable fields — avoids passing Firestore
            // Timestamp objects (e.g. createdAt) to Client Components.
            const category: Category = {
                id: d.id,
                name: typeof data.name === 'string' ? data.name : '',
                imageURL,
                productCount: counts[d.id] ?? 0,
            };
            return category;
        });
        return results.length > 0 ? results : [];
    } catch (err) {
        console.error('[getCategories server]', err);
        return [];
    }
}

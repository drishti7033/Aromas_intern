/**
 * seed-pos-products.ts
 *
 * Auto-generated from H2 menu Excel.
 */

import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

if (!getApps().length) {
    const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n');

    if (!projectId || !clientEmail || !privateKey) {
        console.error('Missing Firebase Admin env vars in .env.local');
        process.exit(1);
    }

    initializeApp({
        credential: cert({
            projectId,
            clientEmail,
            privateKey,
        }),
    });
}

const db = getFirestore();

const COMMON_CATEGORY = 'aromas-menu';

function genCode(name: string): string {
    return name.trim().split(/\s+/)
        .map(w => w.replace(/[^a-zA-Z]/g, '')[0] ?? '')
        .filter(c => c !== '')
        .join('')
        .toLowerCase();
}

const MENU: { sn: number; name: string; price: number }[] = [
    { sn: 1, name: 'TEA', price: 10 },
    { sn: 2, name: 'COFFE', price: 10 },
    { sn: 3, name: 'MILK', price: 18 },
    { sn: 4, name: 'BOURNVITA', price: 21 },
    { sn: 5, name: 'HOT CHOCOLATE', price: 21 },
    { sn: 6, name: 'HOT BOOST', price: 21 },
    { sn: 7, name: 'HOT HORLICKS', price: 21 },
    { sn: 11, name: 'ROSE MILKSHAKE', price: 22 },
    { sn: 12, name: 'STRAWBERRY MILKSHAKE', price: 25 },
    { sn: 13, name: 'CHOCOLATE MILKSHAKE', price: 22 },
    { sn: 14, name: 'BOURNVITA MILKSHAKE', price: 22 },
    { sn: 15, name: 'COLD COFFEE', price: 25 },
    { sn: 16, name: 'BANANA MILKSHAKE', price: 22 },
    { sn: 17, name: 'BTRSCOTCH MILKSHAKE', price: 22 },
    { sn: 18, name: 'MANGO MILKSHAKE', price: 25 },
    { sn: 19, name: 'BADAM LASSI', price: 0 },
    { sn: 20, name: 'MANGO LASSI', price: 0 },
    { sn: 31, name: 'LEMON JUICE', price: 8 },
    { sn: 32, name: 'MOSAMBI JUICE', price: 24 },
    { sn: 33, name: 'PINEAPPLE JUICE', price: 24 },
    { sn: 34, name: 'WATER MELON JUICE', price: 24 },
    { sn: 35, name: 'ORANGE  JUICE', price: 24 },
    { sn: 36, name: 'MANGO JUICE', price: 28 },
    { sn: 41, name: 'ALOO PARATHA', price: 17 },
    { sn: 42, name: 'ALOO CHEESE PARATHA', price: 27 },
    { sn: 43, name: 'ONION PARATHA', price: 17 },
    { sn: 44, name: 'ONION CHEESE PARATHA', price: 27 },
    { sn: 45, name: 'GOBI PARATHA', price: 17 },
    { sn: 46, name: 'GOBI CHEESE PARATHA', price: 27 },
    { sn: 47, name: 'MIX VEG PARATHA', price: 17 },
    { sn: 48, name: 'MIX VEG CHEESE PARATHA', price: 27 },
    { sn: 49, name: 'PNR PARATHA', price: 24 },
    { sn: 50, name: 'PLAIN PARATHA', price: 8 },
    { sn: 51, name: 'BTR PARTHA', price: 10 },
    { sn: 52, name: 'PNR CHEESE PARATHA', price: 34 },
    { sn: 61, name: 'VEG FRANKY', price: 20 },
    { sn: 62, name: 'VEG SEZWAN FRANKY', price: 22 },
    { sn: 63, name: 'VEG CHEESE FRANKY', price: 33 },
    { sn: 64, name: 'VEG SEZWAN CHEESE FRANKY', price: 32 },
    { sn: 65, name: 'VEG THAGADA FRANKY', price: 35 },
    { sn: 66, name: 'MODI FRANKY', price: 45 },
    { sn: 67, name: 'EGG FRANKY', price: 24 },
    { sn: 68, name: 'EGG SEZWAN FRANKY', price: 26 },
    { sn: 69, name: 'EGG CHEESE FRANKY', price: 34 },
    { sn: 70, name: 'EGG SEZWAN CHEESE FRANKY', price: 36 },
    { sn: 71, name: 'EGG THAGADA GRANKY', price: 39 },
    { sn: 72, name: 'PNR FRANKY', price: 26 },
    { sn: 73, name: 'PNR SEZWAN FRANKY', price: 28 },
    { sn: 74, name: 'PNR CHEESE FRANKY', price: 42 },
    { sn: 75, name: 'PNR SEZWAN CHEESE FRANKY', price: 38 },
    { sn: 76, name: 'PNR THAGADA FRANKY', price: 41 },
    { sn: 77, name: 'CHI FRANKY', price: 33 },
    { sn: 78, name: 'CHI SEZWAN FRANKY', price: 33 },
    { sn: 79, name: 'CHI CHEESE FRANKY', price: 44 },
    { sn: 80, name: 'CHI SEZWAN CHEESE FRANKY', price: 39 },
    { sn: 81, name: 'CHI THAGADA FRANKY', price: 42 },
    { sn: 101, name: 'BOILED EGG (1EGG)', price: 8 },
    { sn: 102, name: 'DOUBLE OMELET', price: 24 },
    { sn: 103, name: 'EGG BHURJI (2EGG)', price: 26 },
    { sn: 104, name: 'DOUBLE HALF', price: 18 },
    { sn: 105, name: 'DOUBLE FULL FRY', price: 20 },
    { sn: 106, name: 'BOILED EGG BHURJI (2EGG)', price: 30 },
    { sn: 111, name: 'VEG MANCHOW SOUP', price: 27 },
    { sn: 112, name: 'CHI MANCHOW SOUP', price: 37 },
    { sn: 121, name: 'SPL EGG MSL', price: 40 },
    { sn: 122, name: 'CHI MSL', price: 50 },
    { sn: 123, name: 'CHI KADAI', price: 50 },
    { sn: 124, name: 'CHI SUKKHA', price: 50 },
    { sn: 125, name: 'BTR CHI', price: 50 },
    { sn: 126, name: 'CHI KOLHAPUR', price: 60 },
    { sn: 131, name: 'VEG HAKKA NOODLES', price: 33 },
    { sn: 132, name: 'VEG SEZWAN NOODLES', price: 38 },
    { sn: 133, name: 'VEG FRIED RICE', price: 33 },
    { sn: 134, name: 'VEG SEZWAN RICE', price: 38 },
    { sn: 135, name: 'VEG TRIPLE RICE', price: 50 },
    { sn: 136, name: 'VEG MANCHURIAN RICE', price: 48 },
    { sn: 137, name: 'VEG COMBINATION', price: 45 },
    { sn: 138, name: 'PNR MANCHURIAN RICE', price: 55 },
    { sn: 139, name: 'PNR TRIPLE RICE', price: 60 },
    { sn: 140, name: 'PNR SEZWAN RICE', price: 42 },
    { sn: 141, name: 'PNR SEZWAN FRIED RICE', price: 46 },
    { sn: 142, name: 'PNR HAKKA NOODLE', price: 42 },
    { sn: 143, name: 'PNR SEZWAN HAKKA NOODLE', price: 46 },
    { sn: 144, name: 'EGG HAKKA NOODLE', price: 37 },
    { sn: 145, name: 'EGG FRIED RICE', price: 37 },
    { sn: 146, name: 'EGG SEZWAN NOODLE', price: 42 },
    { sn: 147, name: 'EGG SEZWAN RICE', price: 42 },
    { sn: 148, name: 'EGG MANCHURIAN RICE', price: 45 },
    { sn: 149, name: 'EGG TRIPLE RICE', price: 50 },
    { sn: 150, name: 'CHI NOODLE', price: 42 },
    { sn: 151, name: 'CHI SEZWAN NOODLE', price: 46 },
    { sn: 152, name: 'CHI FRIED RICE', price: 42 },
    { sn: 153, name: 'CHI SEZWAN FRIED RICE', price: 46 },
    { sn: 154, name: 'CHI MANCHURIAN RICE', price: 55 },
    { sn: 155, name: 'CHI TRIPLE RICE', price: 60 },
    { sn: 171, name: 'JEERA RICE', price: 30 },
    { sn: 172, name: 'DAL KHICHDI', price: 35 },
    { sn: 173, name: 'DAL KHICHDI TADAKA', price: 40 },
    { sn: 174, name: 'VEG PULAV', price: 40 },
    { sn: 175, name: 'EGG PULAV', price: 42 },
    { sn: 176, name: 'PNR PULAV', price: 50 },
    { sn: 177, name: 'VEG BIRYANI', price: 50 },
    { sn: 178, name: 'PNR BIRYANI', price: 60 },
    { sn: 179, name: 'EGG BIRYANI', price: 55 },
    { sn: 180, name: 'ALU BHENDI RICE', price: 38 },
    { sn: 181, name: 'BHENDI RICE', price: 40 },
    { sn: 182, name: 'TOMATO RICE', price: 40 },
    { sn: 183, name: 'MSL RICE', price: 38 },
    { sn: 184, name: 'ALU JEERA RICE', price: 38 },
    { sn: 185, name: 'EGG BHURJI RICE', price: 42 },
    { sn: 186, name: 'BOILED EGG BHURJI RICE', price: 45 },
    { sn: 187, name: 'CHI BHURJI RICE', price: 48 },
    { sn: 188, name: 'RICE', price: 20 },
    { sn: 189, name: 'CHI PULAV', price: 50 },
    { sn: 190, name: 'CHI BIRYANI', price: 60 },
    { sn: 201, name: 'VEG S/W', price: 16 },
    { sn: 202, name: 'ALOO S/W', price: 16 },
    { sn: 203, name: 'VEG CHEESE S/W', price: 26 },
    { sn: 204, name: 'EGG S/W', price: 19 },
    { sn: 205, name: 'EGG CHEESE S/W', price: 29 },
    { sn: 206, name: 'CHI S/W', price: 24 },
    { sn: 207, name: 'CHI CHEESE S/W', price: 34 },
    { sn: 208, name: 'BREAD BTR', price: 9 },
    { sn: 209, name: 'FRENCH TOAST', price: 20 },
    { sn: 221, name: 'ALOO BHINDI', price: 34 },
    { sn: 222, name: 'ALOO TOMATO', price: 34 },
    { sn: 223, name: 'ALOO GOBI', price: 34 },
    { sn: 224, name: 'BHINDI FRY', price: 34 },
    { sn: 225, name: 'ALOO JEERA', price: 34 },
    { sn: 226, name: 'PNR SEZWAN', price: 42 },
    { sn: 227, name: 'PNR CHILLY DRY', price: 42 },
    { sn: 228, name: 'PNR MANCHURIAN DRY', price: 42 },
    { sn: 229, name: 'VEG MANCHURIAN DRY', price: 37 },
    { sn: 230, name: 'VEG 65 DRY', price: 37 },
    { sn: 231, name: 'GOBI MANCHURIAN', price: 37 },
    { sn: 232, name: 'CHI GARLIC', price: 45 },
    { sn: 233, name: 'CHI SEZWAN', price: 45 },
    { sn: 234, name: 'CHI CHILLY DRY', price: 45 },
    { sn: 235, name: 'CHI MANCHURIAN DRY', price: 45 },
    { sn: 236, name: 'CHI 65 DRY', price: 45 },
    { sn: 251, name: 'ALOO MTR', price: 35 },
    { sn: 252, name: 'ALOO MSL', price: 35 },
    { sn: 253, name: 'PNR MTR', price: 42 },
    { sn: 254, name: 'PNR KADAI', price: 40 },
    { sn: 255, name: 'PNR MSL', price: 40 },
    { sn: 256, name: 'PNR CHIILY', price: 40 },
    { sn: 257, name: 'PNR BHURJI', price: 45 },
    { sn: 258, name: 'VEG KADAI', price: 38 },
    { sn: 259, name: 'PNR BTR MSL', price: 42 },
    { sn: 271, name: 'PLAIN MAGGI', price: 22 },
    { sn: 272, name: 'PLAIN CHEESE MAGGI', price: 30 },
    { sn: 273, name: 'VEG MAGGI', price: 26 },
    { sn: 274, name: 'VEG CHEESE MAGGI', price: 35 },
    { sn: 275, name: 'SPL FRY MAGGI', price: 30 },
    { sn: 276, name: 'TADKA MAGGI', price: 25 },
    { sn: 277, name: 'SPICY MAGGI', price: 23 },
    { sn: 278, name: 'TOP RAMEN CURRY MAGGI', price: 25 },
    { sn: 279, name: 'TOP RAMEN CURRY SEZWAN MAGGI', price: 30 },
    { sn: 280, name: 'TOPPA  MAGGI', price: 28 },
    { sn: 281, name: 'EGG MAGGI', price: 28 },
    { sn: 282, name: 'EGG CHEESE MAGGI', price: 37 },
    { sn: 283, name: 'OMLET MAGGI', price: 29 },
    { sn: 284, name: 'OMLET CHEESE MAGGI', price: 38 },
    { sn: 301, name: 'SADA DOSA', price: 17 },
    { sn: 302, name: 'ONION DOSA', price: 20 },
    { sn: 303, name: 'MSL DOSA', price: 22 },
    { sn: 304, name: 'SEZWAN DOSA', price: 20 },
    { sn: 305, name: 'SADA CHEESE DOSA', price: 27 },
    { sn: 306, name: 'ONION CHEESE DOSA', price: 30 },
    { sn: 307, name: 'MSL CHEESE DOSA', price: 32 },
    { sn: 308, name: 'SEZWAN CHEESE DOSA', price: 30 },
    { sn: 309, name: 'BTR SADA DOSA', price: 21 },
    { sn: 310, name: 'BTR ONION DOSA', price: 24 },
    { sn: 311, name: 'BTR MSL DOSA', price: 26 },
    { sn: 312, name: 'BTR SEZWAN DOSA', price: 24 },
    { sn: 313, name: 'SEZWAN ONION DOSA', price: 23 },
    { sn: 314, name: 'SEZWAN MSL DOSA', price: 25 },
    { sn: 315, name: 'BTR SEZWAN ONION DOSA', price: 27 },
    { sn: 316, name: 'BTR SEZWAN MSL DOSA', price: 29 },
    { sn: 317, name: 'PNR DOSA', price: 28 },
    { sn: 318, name: 'PNR SEZWAN DOSA', price: 31 },
    { sn: 319, name: 'PNR MSL DOSA', price: 34 },
    { sn: 320, name: 'EGG DOSA', price: 25 },
    { sn: 321, name: 'EGG ONION DOSA', price: 28 },
    { sn: 322, name: 'EGG MSL DOSA', price: 29 },
    { sn: 323, name: 'EGG SEZWAN DOSA', price: 28 },
    { sn: 324, name: 'THAGADA DOSA', price: 35 },
    { sn: 325, name: 'PAPER DOSA', price: 27 },
    { sn: 326, name: 'PLAIN UTTAPAM', price: 20 },
    { sn: 327, name: 'ONION UTTAPAM', price: 24 },
    { sn: 328, name: 'EGG UTTAPAM', price: 27 },
    { sn: 329, name: 'MSL UTTAPAM', price: 25 },
    { sn: 330, name: 'SEZWAN UTTAPAM', price: 24 },
];

async function main() {
    const existing = await db.collection('posProducts').limit(1).get();

    if (!existing.empty) {
        console.log('posProducts collection already has data. Skipping seed.');
        process.exit(0);
    }

    // Ensure the poscategories/aromas-menu document exists
    const catRef = db.collection('poscategories').doc(COMMON_CATEGORY);
    const catSnap = await catRef.get();
    if (!catSnap.exists) {
        await catRef.set({
            id: COMMON_CATEGORY,
            name: 'Aromas Menu',
            imageURL: '',
            createdAt: FieldValue.serverTimestamp(),
        });
        console.log(`✓ Created poscategories/${COMMON_CATEGORY}`);
    }

    const colRef = db.collection('posProducts');
    const batch = db.batch();

    for (const item of MENU) {
        const code = genCode(item.name);

        const doc = {
            name: item.name,
            price: item.price,
            categoryId: COMMON_CATEGORY,
            code,
            serialNumber: item.sn,
            isAvailable: true,
            imageURL: '',
            createdAt: FieldValue.serverTimestamp(),
        };

        batch.set(colRef.doc(), doc);
    }

    await batch.commit();

    console.log(`✓ Seeded ${MENU.length} items into posProducts`);
}

main().catch(err => {
    console.error('Seed failed:', err);
    process.exit(1);
});

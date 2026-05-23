/**
 * migrate-pos-categories.ts
 *
 * One-time migration: reads all unique categoryId values from posProducts,
 * then creates the corresponding document in poscategories.
 * If a matching document exists in categories, it is copied over.
 * Otherwise a minimal document is created from the categoryId string.
 *
 * Run once:
 *   npm run migrate:pos-categories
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

    initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
}

const db = getFirestore();

function slugToName(slug: string): string {
    return slug
        .split(/[-_]/)
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
}

async function main() {
    // 1. Collect all unique categoryIds used by posProducts
    console.log('Reading posProducts…');
    const posSnap = await db.collection('posProducts').get();
    const categoryIds = new Set<string>();
    for (const doc of posSnap.docs) {
        const cid = doc.data().categoryId;
        if (cid && typeof cid === 'string') categoryIds.add(cid);
    }
    console.log(`Found ${categoryIds.size} unique categoryId(s):`, [...categoryIds]);

    if (categoryIds.size === 0) {
        console.log('Nothing to migrate.');
        process.exit(0);
    }

    // 2. For each categoryId, check poscategories — skip if already there
    let created = 0;
    let skipped = 0;

    for (const cid of categoryIds) {
        const posRef = db.collection('poscategories').doc(cid);
        const posDoc = await posRef.get();

        if (posDoc.exists) {
            console.log(`  ✓ poscategories/${cid} already exists — skipping`);
            skipped++;
            continue;
        }

        // Try to copy from the online categories collection
        const onlineDoc = await db.collection('categories').doc(cid).get();
        if (onlineDoc.exists) {
            const data = onlineDoc.data()!;
            await posRef.set({
                id: cid,
                name: data.name ?? slugToName(cid),
                imageURL: data.imageURL ?? '',
                createdAt: FieldValue.serverTimestamp(),
            });
            console.log(`  ✓ Copied categories/${cid} → poscategories/${cid} ("${data.name ?? slugToName(cid)}")`);
        } else {
            // No online counterpart — create from the slug
            const name = slugToName(cid);
            await posRef.set({
                id: cid,
                name,
                imageURL: '',
                createdAt: FieldValue.serverTimestamp(),
            });
            console.log(`  ✓ Created poscategories/${cid} from slug ("${name}")`);
        }
        created++;
    }

    console.log(`\nDone. Created: ${created}, Already existed: ${skipped}`);
}

main().catch(err => {
    console.error('Migration failed:', err);
    process.exit(1);
});

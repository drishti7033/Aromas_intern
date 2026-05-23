import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const serviceAccount = {
    projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
    clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
};

if (!getApps().length) {
    initializeApp({
        credential: cert(serviceAccount),
    });
}

const db = getFirestore();

async function addVendorEmail(email: string) {
    try {
        console.log(`\nAdding vendor email: ${email}`);

        // Check if vendor already exists
        const existingVendor = await db
            .collection('vendors')
            .where('email', '==', email)
            .where('isVendor', '==', true)
            .limit(1)
            .get();

        if (!existingVendor.empty) {
            console.log('❌ Vendor email already exists!');
            return;
        }

        // Add new vendor
        await db.collection('vendors').add({
            email: email,
            isVendor: true,
            isActive: true,
            createdAt: new Date(),
            role: 'vendor',
        });

        console.log('✅ Vendor email added successfully!');
    } catch (error: unknown) {
        const e = error as { code?: number; message?: string };

        console.error('Error:', e.message ?? error);

        if (e.code === 5) {
            console.error('\n>>> Firestore database has not been created yet.');
            console.error('>>> Go to: https://console.firebase.google.com/project/aromas-official/firestore');
            console.error('>>> Click "Create database", then re-run this script.');
        }
    }
}

// Add all vendor emails here
const vendorEmails = [
    'aromasdhaba@gmail.com',
    'dararahull17@gmail.com',
    'vshltheng@gmail.com',
     'vendor3@gmail.com',
     'frreyahbhhangale@gmail.com',
];

async function main() {
    for (const email of vendorEmails) {
        await addVendorEmail(email.toLowerCase().trim());
    }

    console.log('\n🎉 All vendor emails processed!');
}

main();
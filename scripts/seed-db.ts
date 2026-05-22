import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

// Setup Firebase Admin
const serviceAccount = {
    projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
    clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n'),
};

const app = getApps().length
    ? getApps()[0]
    : initializeApp({ credential: cert(serviceAccount) });

const db = getFirestore(app);

// ==========================================
// DATA DEFINITIONS - aromas
// ==========================================
// ==========================================
// UPDATED CATEGORIES
// ==========================================

const CATEGORIES = [
    {
        id: 'sandwich',
        name: 'Sandwich',
        imageURL: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400',
        productCount: 6
    },
    {
        id: 'chaat',
        name: 'Chaat',
        imageURL: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400',
        productCount: 2
    },
    {
        id: 'shawrma',
        name: 'Shawrma',
        imageURL: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=400',
        productCount: 4
    },
    {
        id: 'non-veg-gravy',
        name: 'Non Veg Gravy',
        imageURL: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400',
        productCount: 11
    },
    {
        id: 'veg-gravy',
        name: 'Veg Gravy',
        imageURL: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400',
        productCount: 29
    },
    {
        id: 'biryani',
        name: 'Biryani',
        imageURL: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400',
        productCount: 4
    },
    {
        id: 'chinese-rice',
        name: 'Chinese Rice',
        imageURL: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=400',
        productCount: 20
    },
    {
        id: 'noodles',
        name: 'Noodles',
        imageURL: 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=400',
        productCount: 7
    },
    {
        id: 'paratha-roti',
        name: 'Paratha / Roti',
        imageURL: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=400',
        productCount: 8
    },
    {
        id: 'franky',
        name: 'Franky',
        imageURL: 'https://images.unsplash.com/photo-1601050690117-94f5f6fae8ec?w=400',
        productCount: 12
    }
];

// ==========================================
// UPDATED PRODUCTS
// ==========================================

const PRODUCTS = [

    // Sandwich
    { categoryId: 'sandwich', name: 'Veg Sandwich', price: 47 },
    { categoryId: 'sandwich', name: 'Veg Cheese Sandwich', price: 58 },
    { categoryId: 'sandwich', name: 'Paneer Sandwich', price: 58 },
    { categoryId: 'sandwich', name: 'Paneer Cheese Sandwich', price: 69 },
    { categoryId: 'sandwich', name: 'Chicken Sandwich', price: 58 },
    { categoryId: 'sandwich', name: 'Chicken Cheese Sandwich', price: 69 },

    // Chaat
    { categoryId: 'chaat', name: 'Lays Chat', price: 37 },
    { categoryId: 'chaat', name: 'Kurkure Chat', price: 37 },

    // Shawrma
    { categoryId: 'shawrma', name: 'Paneer Shawarma', price: 58 },
    { categoryId: 'shawrma', name: 'Chicken Shawarma', price: 58 },
    { categoryId: 'shawrma', name: 'Brown Bread Shawarma', price: 63 },
    { categoryId: 'shawrma', name: 'Open Shawrama', price: 121 },

    // Non Veg Gravy
    { categoryId: 'non-veg-gravy', name: 'Chicken Manchurian', price: 84 },
    { categoryId: 'non-veg-gravy', name: 'Butter Chicken', price: 109 },
    { categoryId: 'non-veg-gravy', name: 'Chicken Kolhapuri', price: 101 },
    { categoryId: 'non-veg-gravy', name: 'Chicken Masala', price: 70 },
    { categoryId: 'non-veg-gravy', name: 'Chicken Handi', price: 75 },
    { categoryId: 'non-veg-gravy', name: 'Chicken Tikka Masala', price: 70 },
    { categoryId: 'non-veg-gravy', name: 'Chicken Sukha', price: 75 },
    { categoryId: 'non-veg-gravy', name: 'Chicken Kadai', price: 75 },
    { categoryId: 'non-veg-gravy', name: 'Chicken Chilly', price: 75 },
    { categoryId: 'non-veg-gravy', name: 'Chicken 65', price: 75 },
    { categoryId: 'non-veg-gravy', name: 'Chicken Crispy', price: 100 },

    // Veg Gravy
    { categoryId: 'veg-gravy', name: 'Egg Bhurji', price: 44 },
    { categoryId: 'veg-gravy', name: 'Egg Curry', price: 53 },
    { categoryId: 'veg-gravy', name: 'Aloo Jeera', price: 47 },
    { categoryId: 'veg-gravy', name: 'Aloo Bhindi', price: 53 },
    { categoryId: 'veg-gravy', name: 'Bhindi Masala', price: 53 },
    { categoryId: 'veg-gravy', name: 'Bhindi Fry', price: 47 },
    { categoryId: 'veg-gravy', name: 'Sev Tamatar', price: 53 },
    { categoryId: 'veg-gravy', name: 'Sev Masala', price: 53 },
    { categoryId: 'veg-gravy', name: 'Dal Khichdi', price: 58 },
    { categoryId: 'veg-gravy', name: 'Paneer Kolhapuri', price: 75 },
    { categoryId: 'veg-gravy', name: 'Paneer Butter Masala', price: 75 },
    { categoryId: 'veg-gravy', name: 'Dal Khichdi Tadka', price: 58 },
    { categoryId: 'veg-gravy', name: 'Paneer Mutter', price: 66 },
    { categoryId: 'veg-gravy', name: 'Paneer Kadai', price: 66 },
    { categoryId: 'veg-gravy', name: 'Aloo Gobi', price: 47 },
    { categoryId: 'veg-gravy', name: 'Aloo Mutter', price: 47 },
    { categoryId: 'veg-gravy', name: 'Veg Kolhapuri', price: 47 },
    { categoryId: 'veg-gravy', name: 'Veg Kadai', price: 47 },
    { categoryId: 'veg-gravy', name: 'Dal Fry', price: 42 },
    { categoryId: 'veg-gravy', name: 'Dal Tadka', price: 53 },
    { categoryId: 'veg-gravy', name: 'Paneer Tikka Masala', price: 84 },
    { categoryId: 'veg-gravy', name: 'Paneer Chilly', price: 79 },
    { categoryId: 'veg-gravy', name: 'Veg Manchurian Dry', price: 66 },
    { categoryId: 'veg-gravy', name: 'Omelette', price: 26 },
    { categoryId: 'veg-gravy', name: 'Half Fry', price: 32 },
    { categoryId: 'veg-gravy', name: 'Full Fry', price: 32 },
    { categoryId: 'veg-gravy', name: 'Paneer Bhurji', price: 84 },

    // Biryani
    { categoryId: 'biryani', name: 'Veg Biryani', price: 68 },
    { categoryId: 'biryani', name: 'Paneer Biryani', price: 84 },
    { categoryId: 'biryani', name: 'Egg Biryani', price: 74 },
    { categoryId: 'biryani', name: 'Chicken Biryani', price: 92 },

    // Chinese Rice
    { categoryId: 'chinese-rice', name: 'Jeera Rice', price: 49 },
    { categoryId: 'chinese-rice', name: 'Plain Rice', price: 38 },
    { categoryId: 'chinese-rice', name: 'Paneer Pulav', price: 61 },
    { categoryId: 'chinese-rice', name: 'Veg Pulav', price: 58 },
    { categoryId: 'chinese-rice', name: 'Bhindi Rice', price: 51 },
    { categoryId: 'chinese-rice', name: 'Chicken Bhurji Rice', price: 63 },
    { categoryId: 'chinese-rice', name: 'Egg Bhurji Rice', price: 58 },
    { categoryId: 'chinese-rice', name: 'Veg Manchurian Rice', price: 86 },
    { categoryId: 'chinese-rice', name: 'Egg Schezwan Rice', price: 61 },
    { categoryId: 'chinese-rice', name: 'Egg Fried Rice', price: 58 },
    { categoryId: 'chinese-rice', name: 'Veg Triple Rice', price: 80 },
    { categoryId: 'chinese-rice', name: 'Veg Schezwan Rice', price: 66 },
    { categoryId: 'chinese-rice', name: 'Veg Fried Rice', price: 58 },
    { categoryId: 'chinese-rice', name: 'Paneer Manchurian Rice', price: 86 },
    { categoryId: 'chinese-rice', name: 'Paneer Triple Rice', price: 86 },
    { categoryId: 'chinese-rice', name: 'Paneer Schezwan Rice', price: 66 },
    { categoryId: 'chinese-rice', name: 'Paneer Fried Rice', price: 63 },
    { categoryId: 'chinese-rice', name: 'Chicken Triple Rice', price: 91 },
    { categoryId: 'chinese-rice', name: 'Chicken Manchurian Rice', price: 91 },
    { categoryId: 'chinese-rice', name: 'Chicken Schezwan Rice', price: 74 },
    { categoryId: 'chinese-rice', name: 'Chicken Fried Rice', price: 68 },

    // Noodles
    { categoryId: 'noodles', name: 'Paneer Schezwan Noodles', price: 68 },
    { categoryId: 'noodles', name: 'Paneer Hakka Noodles', price: 61 },
    { categoryId: 'noodles', name: 'Egg Sezwan Noodles', price: 61 },
    { categoryId: 'noodles', name: 'Chicken Noodles', price: 60 },
    { categoryId: 'noodles', name: 'Veg Noodles', price: 53 },
    { categoryId: 'noodles', name: 'Veg Sezwan Noodles', price: 58 },
    { categoryId: 'noodles', name: 'Chicken Schezwan Noodle', price: 68 },

    // Paratha / Roti
    { categoryId: 'paratha-roti', name: 'Aloo Paratha', price: 26 },
    { categoryId: 'paratha-roti', name: 'Aloo Cheese Paratha', price: 37 },
    { categoryId: 'paratha-roti', name: 'Onion Paratha', price: 26 },
    { categoryId: 'paratha-roti', name: 'Onion Cheese Paratha', price: 37 },
    { categoryId: 'paratha-roti', name: 'Paneer Paratha', price: 37 },
    { categoryId: 'paratha-roti', name: 'Paneer Cheese Paratha', price: 47 },
    { categoryId: 'paratha-roti', name: 'Plain Paratha', price: 11 },
    { categoryId: 'paratha-roti', name: 'Butter Paratha', price: 14 },

    // Franky
    { categoryId: 'franky', name: 'Paneer Franky', price: 32 },
    { categoryId: 'franky', name: 'Paneer Cheese Franky', price: 42 },
    { categoryId: 'franky', name: 'Paneer Tagada Franky', price: 47 },
    { categoryId: 'franky', name: 'Veg Franky', price: 26 },
    { categoryId: 'franky', name: 'Veg Cheese Franky', price: 37 },
    { categoryId: 'franky', name: 'Veg Tagada Franky', price: 42 },
    { categoryId: 'franky', name: 'Egg Franky', price: 32 },
    { categoryId: 'franky', name: 'Egg Cheese Franky', price: 42 },
    { categoryId: 'franky', name: 'Egg Tagada Franky', price: 47 },
    { categoryId: 'franky', name: 'Chicken Franky', price: 37 },
    { categoryId: 'franky', name: 'Chicken Cheese Franky', price: 47 },
    { categoryId: 'franky', name: 'Chicken Tagada Franky', price: 53 },
];

async function clearCollection(collectionName: string) {
    const collRef = db.collection(collectionName);
    let snapshot;
    try {
        snapshot = await collRef.get();
    } catch (err: unknown) {
        // Collection doesn't exist yet in a fresh database — nothing to clear
        if ((err as { code?: number }).code === 5) return;
        throw err;
    }

    if (snapshot.size === 0) return;

    console.log(`Clearing ${snapshot.size} documents from collection: ${collectionName}`);
    const batchList = [];
    let batch = db.batch();
    let count = 0;

    snapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
        count++;
        if (count === 400) {
            batchList.push(batch.commit());
            batch = db.batch();
            count = 0;
        }
    });

    if (count > 0) batchList.push(batch.commit());
    await Promise.all(batchList);
}

async function seedDatabase() {
    try {
        console.log('🌱 Starting aromas database seeding...');
        console.log(`   Project: ${process.env.FIREBASE_ADMIN_PROJECT_ID}`);

        // 1. Clear existing data
        console.log('Cleaning existing products and categories...');
        await clearCollection('products');
        await clearCollection('categories');

        // 2. Upload Categories
        console.log(`Uploading ${CATEGORIES.length} categories...`);
        let batch = db.batch();

        CATEGORIES.forEach((cat) => {
            const catRef = db.collection('categories').doc(cat.id);
            batch.set(catRef, {
                name: cat.name,
                imageURL: cat.imageURL,
                productCount: cat.productCount,
                order: CATEGORIES.indexOf(cat), // Keep original order
                createdAt: new Date().toISOString()
            });
        });
        await batch.commit();
        console.log(`✅ Categories uploaded successfully`);

        // 3. Upload Products
        console.log(`Uploading ${PRODUCTS.length} products...`);
        let productBatch = db.batch();
        let pCount = 0;
        let batchPromises = [];

        PRODUCTS.forEach((prod) => {
            // Find category image for product
            const matchedCategory = CATEGORIES.find(c => c.id === prod.categoryId);

            const prodId = `${prod.categoryId}_${prod.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
            const prodRef = db.collection('products').doc(prodId);
            productBatch.set(prodRef, {
                name: prod.name,
                price: prod.price,
                categoryId: prod.categoryId,
                category: matchedCategory ? matchedCategory.name : 'Unknown',
                imageURL: matchedCategory ? matchedCategory.imageURL : '',
                isAvailable: true,
                createdAt: new Date().toISOString(),
                description: `Delicious ${prod.name}` // Default description
            });

            pCount++;
            if (pCount === 400) {
                batchPromises.push(productBatch.commit());
                productBatch = db.batch();
                pCount = 0;
            }
        });

        if (pCount > 0) {
            batchPromises.push(productBatch.commit());
        }

        await Promise.all(batchPromises);
        console.log(`✅ Products uploaded successfully`);

        console.log('\n' + '='.repeat(60));
        console.log('✅ DATABASE SEEDED SUCCESSFULLY!');
        console.log('='.repeat(60));
        console.log(`📊 Summary:`);
        console.log(`   • Categories: ${CATEGORIES.length}`);
        console.log(`   • Products: ${PRODUCTS.length}`);
        console.log(`   • Vendor: aromas`);
        console.log(`   • Firebase Project: ${process.env.FIREBASE_ADMIN_PROJECT_ID}`);
        console.log('='.repeat(60) + '\n');

        process.exit(0);

    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
}

seedDatabase();

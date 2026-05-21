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
// DATA DEFINITIONS - H2 CANTEEN
// ==========================================

const CATEGORIES = [
  {
    id: 'soft-drinks',
    name: 'Soft Drinks',
    imageURL: 'https://images.unsplash.com/photo-1554866585-c4db3bfbc1e4?w=500&h=500&fit=crop',
    productCount: 24
  },
  {
    id: 'chocolate',
    name: 'Chocolate',
    imageURL: 'https://images.unsplash.com/photo-1599599810694-b5ac4dd33feq?w=500&h=500&fit=crop',
    productCount: 2
  },
  {
    id: 'chutney',
    name: 'Chutney',
    imageURL: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=500&h=500&fit=crop',
    productCount: 2
  },
  {
    id: 'chaat',
    name: 'Chaat',
    imageURL: 'https://images.unsplash.com/photo-1599599810694-b5ac4dd33feq?w=500&h=500&fit=crop',
    productCount: 2
  },
  {
    id: 'veg-and-paneer',
    name: 'Veg And Paneer',
    imageURL: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=500&h=500&fit=crop',
    productCount: 7
  },
  {
    id: 'dry-bhaji',
    name: 'Dry Bhaji',
    imageURL: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop',
    productCount: 5
  },
  {
    id: 'rice-and-noodles',
    name: 'Rice and Noodles',
    imageURL: 'https://images.unsplash.com/photo-1609501676725-7186f017a4b1?w=500&h=500&fit=crop',
    productCount: 28
  },
  {
    id: 'sandwich',
    name: 'Sandwich',
    imageURL: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=500&h=500&fit=crop',
    productCount: 5
  },
  {
    id: 'rice-and-biryani',
    name: 'Rice And Biryani',
    imageURL: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500&h=500&fit=crop',
    productCount: 14
  },
  {
    id: 'dry-chicken-and-paneer',
    name: 'Dry Chicken And Paneer',
    imageURL: 'https://images.unsplash.com/photo-1599103442097-8d3d72e06e65?w=500&h=500&fit=crop',
    productCount: 20
  },
  {
    id: 'non-veg',
    name: 'Non Veg',
    imageURL: 'https://images.unsplash.com/photo-1598103442097-8d3d72e06e65?w=500&h=500&fit=crop',
    productCount: 6
  },
  {
    id: 'egg-items',
    name: 'Egg Items',
    imageURL: 'https://images.unsplash.com/photo-1585238341710-4913b86b343d?w=500&h=500&fit=crop',
    productCount: 5
  },
  {
    id: 'paratha',
    name: 'Paratha',
    imageURL: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=500&h=500&fit=crop',
    productCount: 12
  },
  {
    id: 'franky',
    name: 'Franky',
    imageURL: 'https://images.unsplash.com/photo-1585238341710-4913b86b343d?w=500&h=500&fit=crop',
    productCount: 17
  }
];

const PRODUCTS = [
  // Soft Drinks (24 items)
  { categoryId: 'soft-drinks', name: 'LASSI 🧋', price: 27 },
  { categoryId: 'soft-drinks', name: 'MAAZA', price: 37 },
  { categoryId: 'soft-drinks', name: 'BUTTERSCOTCH MilkShake', price: 40 },
  { categoryId: 'soft-drinks', name: 'MIRINDA', price: 40 },
  { categoryId: 'soft-drinks', name: 'PEPSI', price: 40 },
  { categoryId: 'soft-drinks', name: 'Chocolate Milkshake', price: 40 },
  { categoryId: 'soft-drinks', name: '7 UP', price: 40 },
  { categoryId: 'soft-drinks', name: 'Storia Banana Shake', price: 40 },
  { categoryId: 'soft-drinks', name: 'MOUNTAIN DEW', price: 40 },
  { categoryId: 'soft-drinks', name: 'Chocolate shake', price: 42 },
  { categoryId: 'soft-drinks', name: 'THUMPS UP CAN', price: 42 },
  { categoryId: 'soft-drinks', name: 'COCA COLA', price: 42 },
  { categoryId: 'soft-drinks', name: 'FANTA', price: 42 },
  { categoryId: 'soft-drinks', name: 'SPRITE', price: 42 },
  { categoryId: 'soft-drinks', name: 'THUMPSUP', price: 42 },
  { categoryId: 'soft-drinks', name: 'SPRITE CAN', price: 42 },
  { categoryId: 'soft-drinks', name: 'Storia Kesar Shake', price: 42 },
  { categoryId: 'soft-drinks', name: 'COCA-COLA CAN', price: 42 },
  { categoryId: 'soft-drinks', name: 'Vanila shake', price: 44 },
  { categoryId: 'soft-drinks', name: 'LIMCA', price: 45 },
  { categoryId: 'soft-drinks', name: 'NesCafe CHILLED LATTE', price: 45 },
  { categoryId: 'soft-drinks', name: 'PREDATOR ENERGY', price: 65 },
  { categoryId: 'soft-drinks', name: 'MIRINDA 2.25 L', price: 100 },
  { categoryId: 'soft-drinks', name: 'SPRITE 2.25 L', price: 100 },

  // Chocolate (2 items)
  { categoryId: 'chocolate', name: 'MULTIGRAIN ENERY BAR NUTS & SEEDS', price: 45 },
  { categoryId: 'chocolate', name: 'MULTIGRAIN ENERY BAR VANILLA ALMD', price: 45 },

  // Chutney (2 items)
  { categoryId: 'chutney', name: 'EXTRA SCHEZWAN', price: 10 },
  { categoryId: 'chutney', name: 'Raita', price: 12 },

  // Chaat (2 items)
  { categoryId: 'chaat', name: 'Lays Chat', price: 35 },
  { categoryId: 'chaat', name: 'Kurkure Chat', price: 35 },

  // Veg And Paneer (8 items)
  { categoryId: 'veg-and-paneer', name: 'Kaju Panner Masal', price: 70 },
  { categoryId: 'veg-and-paneer', name: 'Kaju Kari Masala', price: 70 },
  { categoryId: 'veg-and-paneer', name: 'Potato Kung Pao Dry', price: 60 },
  { categoryId: 'veg-and-paneer', name: 'Potato Hot Garlic Dry', price: 60 },
  { categoryId: 'veg-and-paneer', name: 'Paneer Kung Pao Dry', price: 65 },
  { categoryId: 'veg-and-paneer', name: 'Btr Garlic Paneer Dry', price: 65 },
  { categoryId: 'veg-and-paneer', name: 'Paneer Tikka Masala', price: 62 },
  { categoryId: 'veg-and-paneer', name: 'Sev Bhaji', price: 53 },

  // Dry Bhaji (5 items)
  { categoryId: 'dry-bhaji', name: 'Aloo Bhendi', price: 45 },
  { categoryId: 'dry-bhaji', name: 'Mix Veg sabji', price: 49 },
  { categoryId: 'dry-bhaji', name: 'Bhendi Fry', price: 45 },
  { categoryId: 'dry-bhaji', name: 'Aloo Jeera', price: 46 },
  { categoryId: 'dry-bhaji', name: 'Aloo Gobi', price: 50 },

  // Rice and Noodles (28 items)
  { categoryId: 'rice-and-noodles', name: 'Vej. fried rice', price: 46 },
  { categoryId: 'rice-and-noodles', name: 'Veg Hakka Noodle', price: 46 },
  { categoryId: 'rice-and-noodles', name: 'Dal Khichadi', price: 47 },
  { categoryId: 'rice-and-noodles', name: 'Veg Schezwan Rice', price: 51 },
  { categoryId: 'rice-and-noodles', name: 'Paneer Hakka Noodle', price: 51 },
  { categoryId: 'rice-and-noodles', name: 'Egg Hakka Noodle', price: 51 },
  { categoryId: 'rice-and-noodles', name: 'Veg Schezwan Noodle', price: 51 },
  { categoryId: 'rice-and-noodles', name: 'Egg Fried Rice', price: 51 },
  { categoryId: 'rice-and-noodles', name: 'Dal Khichadi Tadka', price: 52 },
  { categoryId: 'rice-and-noodles', name: 'Egg Schezwan Rice', price: 56 },
  { categoryId: 'rice-and-noodles', name: 'Paneer Schezwan Fried Rice', price: 56 },
  { categoryId: 'rice-and-noodles', name: 'Paneer Fried Rice', price: 56 },
  { categoryId: 'rice-and-noodles', name: 'Chicken Noodle', price: 56 },
  { categoryId: 'rice-and-noodles', name: 'Egg Schezwan Noodle', price: 56 },
  { categoryId: 'rice-and-noodles', name: 'Paneer Schezwan Hakka Noodle', price: 56 },
  { categoryId: 'rice-and-noodles', name: 'Chicken Fried Rice', price: 56 },
  { categoryId: 'rice-and-noodles', name: 'Chicken Schezwan Fried Rice', price: 57 },
  { categoryId: 'rice-and-noodles', name: 'Veg Combination', price: 58 },
  { categoryId: 'rice-and-noodles', name: 'Chicken Schezwan Noodle', price: 61 },
  { categoryId: 'rice-and-noodles', name: 'chi Bhurji rice', price: 62 },
  { categoryId: 'rice-and-noodles', name: 'Egg Manchurian Rice', price: 66 },
  { categoryId: 'rice-and-noodles', name: 'Veg Manchurian Rice', price: 66 },
  { categoryId: 'rice-and-noodles', name: 'Veg Triple Rice', price: 69 },
  { categoryId: 'rice-and-noodles', name: 'Egg Triple Rice', price: 69 },
  { categoryId: 'rice-and-noodles', name: 'Paneer Manchurian Rice', price: 76 },
  { categoryId: 'rice-and-noodles', name: 'Chicken Manchurian Rice', price: 76 },
  { categoryId: 'rice-and-noodles', name: 'Paneer Triple Rice', price: 79 },
  { categoryId: 'rice-and-noodles', name: 'Chicken Triple Rice', price: 81 },

  // Sandwich (5 items)
  { categoryId: 'sandwich', name: 'Cheese Tost', price: 40 },
  { categoryId: 'sandwich', name: 'Veg Cheese Sandwich', price: 59 },
  { categoryId: 'sandwich', name: 'Egg Cheese Sandwich', price: 65 },
  { categoryId: 'sandwich', name: 'Chicken Cheese Sandwich', price: 71 },
  { categoryId: 'sandwich', name: 'Paneer Cheese Sandwich', price: 71 },

  // Rice And Biryani (14 items)
  { categoryId: 'rice-and-biryani', name: 'Plain Rice', price: 29 },
  { categoryId: 'rice-and-biryani', name: 'Jeera Rice', price: 40 },
  { categoryId: 'rice-and-biryani', name: 'Masala Rice', price: 49 },
  { categoryId: 'rice-and-biryani', name: 'Bhendi Rice', price: 51 },
  { categoryId: 'rice-and-biryani', name: 'Egg Bhurji Rice', price: 54 },
  { categoryId: 'rice-and-biryani', name: 'Egg Pulav', price: 54 },
  { categoryId: 'rice-and-biryani', name: 'Veg Pulav', price: 55 },
  { categoryId: 'rice-and-biryani', name: 'Boiled Egg Bhurji Rice', price: 58 },
  { categoryId: 'rice-and-biryani', name: 'Chicken Pulav', price: 60 },
  { categoryId: 'rice-and-biryani', name: 'Paneer Pulav', price: 65 },
  { categoryId: 'rice-and-biryani', name: 'Veg Biryani + Raita', price: 65 },
  { categoryId: 'rice-and-biryani', name: 'Egg Biryani + Raita', price: 69 },
  { categoryId: 'rice-and-biryani', name: 'Chicken Biryani + Raita', price: 71 },
  { categoryId: 'rice-and-biryani', name: 'Paneer Biryani + Raita', price: 76 },

  // Dry Chicken And Paneer (20 items)
  { categoryId: 'dry-chicken-and-paneer', name: 'Veg 65 Dry', price: 50 },
  { categoryId: 'dry-chicken-and-paneer', name: 'Veg Manchurian Dry', price: 50 },
  { categoryId: 'dry-chicken-and-paneer', name: 'Paneer Manchurian Dry', price: 55 },
  { categoryId: 'dry-chicken-and-paneer', name: 'Panner Kolapuri', price: 57 },
  { categoryId: 'dry-chicken-and-paneer', name: 'Chicken Schezwan Dry', price: 57 },
  { categoryId: 'dry-chicken-and-paneer', name: 'Chicken Manchurian Dry', price: 57 },
  { categoryId: 'dry-chicken-and-paneer', name: 'Chicken Chilly Dry', price: 58 },
  { categoryId: 'dry-chicken-and-paneer', name: 'Chicken Garlic', price: 63 },
  { categoryId: 'dry-chicken-and-paneer', name: 'Paneer Kung Pao Dry', price: 65 },
  { categoryId: 'dry-chicken-and-paneer', name: 'Chicken Hot Garlic Dry', price: 65 },
  { categoryId: 'dry-chicken-and-paneer', name: 'Btr Garlic Chicken Dry', price: 65 },
  { categoryId: 'dry-chicken-and-paneer', name: 'Chicken Kung Pao Dry', price: 65 },
  { categoryId: 'dry-chicken-and-paneer', name: 'Paneer Hot Garlic Dry', price: 65 },
  { categoryId: 'dry-chicken-and-paneer', name: 'Chicken 65 Dry', price: 65 },
  { categoryId: 'dry-chicken-and-paneer', name: 'Mushroom Garlic Dry', price: 68 },
  { categoryId: 'dry-chicken-and-paneer', name: 'Mushroom Hot Garlic Dry', price: 68 },
  { categoryId: 'dry-chicken-and-paneer', name: 'Mushroom Kung Pao Dry', price: 68 },
  { categoryId: 'dry-chicken-and-paneer', name: 'Mushroom Chilli Dry', price: 68 },
  { categoryId: 'dry-chicken-and-paneer', name: 'Paneer Crispy', price: 80 },
  { categoryId: 'dry-chicken-and-paneer', name: 'Chicken Crispy', price: 88 },

  // Non Veg (6 items)
  { categoryId: 'non-veg', name: 'Chicken Kolhapuri', price: 76 },
  { categoryId: 'non-veg', name: 'Butter Chicken', price: 63 },
  { categoryId: 'non-veg', name: 'Chicken Sukkha', price: 65 },
  { categoryId: 'non-veg', name: 'Chicken Kadai', price: 64 },
  { categoryId: 'non-veg', name: 'Chicken Masala', price: 63 },
  { categoryId: 'non-veg', name: 'Special Egg Masala', price: 49 },

  // Egg Items (5 items)
  { categoryId: 'egg-items', name: 'Double Full Fry', price: 26 },
  { categoryId: 'egg-items', name: 'Double Half Fry', price: 28 },
  { categoryId: 'egg-items', name: 'Double Omelet', price: 32 },
  { categoryId: 'egg-items', name: 'Egg Bhurji( 2egg)', price: 36 },
  { categoryId: 'egg-items', name: 'Boil Egg Bhurji', price: 45 },

  // Paratha (12 items)
  { categoryId: 'paratha', name: 'Plain paratha', price: 11 },
  { categoryId: 'paratha', name: 'Roti', price: 11 },
  { categoryId: 'paratha', name: 'Butter Plain Paratha', price: 12 },
  { categoryId: 'paratha', name: 'Lacha paratha', price: 20 },
  { categoryId: 'paratha', name: 'Aloo Paratha', price: 22 },
  { categoryId: 'paratha', name: 'Onion Paratha', price: 22 },
  { categoryId: 'paratha', name: 'Paneer Paratha', price: 29 },
  { categoryId: 'paratha', name: 'Mix Veg Cheese Paratha', price: 32 },
  { categoryId: 'paratha', name: 'Onion Cheese Paratha', price: 32 },
  { categoryId: 'paratha', name: 'Aloo Cheese Paratha', price: 32 },
  { categoryId: 'paratha', name: 'Paneer Cheese Paratha', price: 39 },
  { categoryId: 'paratha', name: 'Guddu paratha', price: 57 },

  // Franky (17 items)
  { categoryId: 'franky', name: 'Veg Bhujiya Franky', price: 29 },
  { categoryId: 'franky', name: 'Egg Schezwan Franky', price: 30 },
  { categoryId: 'franky', name: 'Chicken Schezwan Franky', price: 32 },
  { categoryId: 'franky', name: 'Veg Cheese Franky', price: 34 },
  { categoryId: 'franky', name: 'Paneer Schezwan Franky', price: 35 },
  { categoryId: 'franky', name: 'Veg Schezwan Cheese Franky', price: 36 },
  { categoryId: 'franky', name: 'Egg Cheese Franky', price: 38 },
  { categoryId: 'franky', name: 'Veg Thgada Franky', price: 40 },
  { categoryId: 'franky', name: 'Paneer Cheese Franky', price: 41 },
  { categoryId: 'franky', name: 'Chicken Cheese Franky', price: 41 },
  { categoryId: 'franky', name: 'Egg Schezwan Cheese Franky', price: 43 },
  { categoryId: 'franky', name: 'Paneer Schezwan Cheese Franky', price: 43 },
  { categoryId: 'franky', name: 'Egg Thgada Franky', price: 44 },
  { categoryId: 'franky', name: 'Chicken Schezwan Cheese Franky', price: 44 },
  { categoryId: 'franky', name: 'Paneer Thgada Franky', price: 46 },
  { categoryId: 'franky', name: 'Chicken Thgada franky', price: 47 },
  { categoryId: 'franky', name: 'Modi Franky', price: 51 }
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
        console.log('🌱 Starting H2 Canteen database seeding...');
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
        console.log(`   • Vendor: H2 Canteen`);
        console.log(`   • Firebase Project: ${process.env.FIREBASE_ADMIN_PROJECT_ID}`);
        console.log('='.repeat(60) + '\n');

        process.exit(0);

    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
}

seedDatabase();

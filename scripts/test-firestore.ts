/**
 * Minimal standalone Firestore connectivity test.
 * Run with:  npx tsx scripts/test-firestore.ts
 *
 * This deliberately avoids all app code so it isolates whether the issue
 * is in the credential / database provisioning vs. the app's init logic.
 */

import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const projectId   = process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey  = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n');

// ── Diagnostics ──────────────────────────────────────────────────────────────
console.log('\n=== Firestore Connectivity Test ===\n');
console.log(`projectId   : ${projectId ?? '(MISSING)'}`);
console.log(`clientEmail : ${clientEmail ?? '(MISSING)'}`);
console.log(`privateKey  : ${privateKey ? `OK — starts with "${privateKey.slice(0, 40)}..."` : '(MISSING)'}`);
console.log(`databasePath: projects/${projectId}/databases/(default)`);
console.log('');

if (!projectId || !clientEmail || !privateKey) {
  console.error('ERROR: One or more required env vars are missing. Check .env.local.');
  process.exit(1);
}

// Verify PEM structure
if (!privateKey.includes('-----BEGIN PRIVATE KEY-----')) {
  console.error('ERROR: privateKey does not look like a valid PEM. The \\n replacement may have failed.');
  console.error('Raw value starts with:', process.env.FIREBASE_ADMIN_PRIVATE_KEY?.slice(0, 60));
  process.exit(1);
}

// ── Init ─────────────────────────────────────────────────────────────────────
const app = getApps().length
  ? getApps()[0]
  : initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });

const db = getFirestore(app);

// ── Test write ───────────────────────────────────────────────────────────────
async function run() {
  console.log('Writing test document to collection "test" / doc "ping"…');
  try {
    await db.collection('test').doc('ping').set({ ok: true, ts: new Date() });
    console.log('SUCCESS: Write succeeded. Firestore is reachable.');
    console.log('\nNext step: delete the test doc from the Firebase Console if you want.');
  } catch (err: unknown) {
    const e = err as { code?: number; message?: string; details?: string };
    console.error('\nFAILED:', e.message ?? err);
    console.error(`  gRPC code : ${e.code}`);
    console.error(`  details   : ${e.details ?? '—'}`);

    if (e.code === 5) {
      console.error('\n>>> NOT_FOUND (code 5) almost always means the Firestore database');
      console.error('>>> has NOT been created in the Firebase Console.');
      console.error('>>> Fix:');
      console.error('>>>   1. Open https://console.firebase.google.com/project/H2-Canteen-official/firestore');
      console.error('>>>   2. Click "Create database"');
      console.error('>>>   3. Choose "Production mode" or "Test mode"');
      console.error('>>>   4. Choose a region and confirm');
      console.error('>>>   5. Re-run this script — the write should succeed.');
    }

    if (e.code === 7) {
      console.error('\n>>> PERMISSION_DENIED (code 7): The service account lacks Firestore write permission.');
      console.error('>>> Fix: In IAM, grant the service account "Cloud Datastore User" or "Firebase Admin SDK Administrator Service Agent".');
    }
  }

  process.exit(0);
}

run();

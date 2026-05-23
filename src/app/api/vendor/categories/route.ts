import { NextRequest, NextResponse } from 'next/server';
import { adminDb, adminAuth } from '@/lib/firebaseAdmin';
import { FieldValue } from 'firebase-admin/firestore';

async function verifyVendor(req: NextRequest): Promise<{ uid: string; phone: string } | NextResponse> {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
        return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }
    const idToken = authHeader.slice(7);
    let uid: string;
    let tokenPhone: string | undefined;
    let tokenEmail: string | undefined;
    try {
        const decoded = await adminAuth.verifyIdToken(idToken);
        uid = decoded.uid;
        tokenPhone = decoded.phone_number;
        tokenEmail = decoded.email ?? (decoded['vendorEmail'] as string | undefined);
    } catch {
        return NextResponse.json({ error: 'Invalid token.' }, { status: 401 });
    }
    const clientPhone = req.headers.get('x-vendor-phone') ?? undefined;
    const phone = tokenPhone ?? clientPhone;

    function isVendorDoc(data: FirebaseFirestore.DocumentData | undefined) {
        if (!data) return false;
        return data.isVendor === true || data.role === 'vendor' || data.isActive === true;
    }

    const keysToTry: string[] = [uid];
    if (phone) {
        const raw = phone.trim();
        keysToTry.push(raw);
        if (raw.startsWith('+91') && raw.length === 13) keysToTry.push(raw.slice(3));
        else if (/^\d{10}$/.test(raw)) keysToTry.push(`+91${raw}`);
    }
    if (tokenEmail) {
        keysToTry.push(tokenEmail.toLowerCase().trim());
        keysToTry.push(`email_${tokenEmail.toLowerCase().trim()}`);
    }

    for (const key of keysToTry) {
        const snap = await adminDb.collection('vendors').doc(key).get();
        if (snap.exists && isVendorDoc(snap.data())) return { uid, phone: phone ?? uid };
    }

    if (tokenEmail) {
        const snap = await adminDb.collection('vendors')
            .where('email', '==', tokenEmail.toLowerCase().trim())
            .where('isVendor', '==', true).limit(1).get();
        if (!snap.empty) return { uid, phone: phone ?? uid };
    }

    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
}

// POST /api/vendor/categories — create a new category
// Pass ?type=pos to write into poscategories instead of categories
export async function POST(req: NextRequest) {
    const auth = await verifyVendor(req);
    if (auth instanceof NextResponse) return auth;

    const type = req.nextUrl.searchParams.get('type');
    const collection = type === 'pos' ? 'poscategories' : 'categories';

    let body: Record<string, unknown>;
    try { body = await req.json(); } catch {
        return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
    }

    const { name, imageURL } = body;
    if (!name || typeof name !== 'string' || !name.trim()) {
        return NextResponse.json({ error: 'name is required.' }, { status: 422 });
    }

    const slug = name.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    if (!slug) return NextResponse.json({ error: 'Invalid category name.' }, { status: 422 });

    try {
        const existing = await adminDb.collection(collection).doc(slug).get();
        if (existing.exists) {
            return NextResponse.json({ id: slug, existed: true }, { status: 200 });
        }
        await adminDb.collection(collection).doc(slug).set({
            id: slug,
            name: name.trim(),
            imageURL: imageURL ?? '',
            createdAt: FieldValue.serverTimestamp(),
        });
        return NextResponse.json({ id: slug }, { status: 201 });
    } catch (err) {
        console.error('[API/vendor/categories POST]', err);
        return NextResponse.json({ error: 'Failed to create category.' }, { status: 500 });
    }
}

// GET /api/vendor/categories — list all categories
// Pass ?type=pos to fetch from poscategories instead of categories
export async function GET(req: NextRequest) {
    const auth = await verifyVendor(req);
    if (auth instanceof NextResponse) return auth;

    const type = req.nextUrl.searchParams.get('type');
    const collection = type === 'pos' ? 'poscategories' : 'categories';

    try {
        const snap = await adminDb.collection(collection).orderBy('name').get();
        const categories = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        return NextResponse.json({ categories });
    } catch (err) {
        console.error('[API/vendor/categories GET]', err);
        return NextResponse.json({ error: 'Failed to fetch categories.' }, { status: 500 });
    }
}

'use client';

import { useVendor } from '@/contexts/VendorContext';
import { useTheme } from 'next-themes';
import { useEffect, useState, useMemo } from 'react';
import { useThermalPrinter } from '@/hooks/useThermalPrinter';
import PrinterSetupGuide from '@/components/vendor/PrinterSetupGuide';
import { useAuth } from '@/contexts/AuthContext';
import {
    listenToGSTSettings, updateGSTSettings,
    updateBusinessHours, updateStoreDetails,
    type StoreDetails, DEFAULT_STORE_DETAILS,
    toggleProductAvailability, togglePosProductAvailability,
    addProduct, updateProduct, deleteProduct,
    addPosProduct, updatePosProduct, deletePosProduct,
} from '@/lib/vendor';
import { GSTSettings, Product } from '@/types';
import {
    Store, Printer, Bell, Palette,
    ChevronDown, Download, ExternalLink, ShieldCheck, Zap, Activity, Clock, Timer, Receipt, Archive,
    Search, Image as ImageIcon, X, Plus, Edit2, Trash2, FolderPlus, AlertTriangle,
} from 'lucide-react';
import { cldUrl, isCloudinaryUrl } from '@/lib/cloudinary';
import toast from 'react-hot-toast';

type Section = 'General' | 'Hardware' | 'Notifications' | 'Appearance' | 'Pricing' | 'Inventory';

// ─── Category data ────────────────────────────────────────────────────────────

const ONLINE_CATEGORY_ORDER = [
    'Biryani', 'Chaat', 'Chinese Dry Item', 'Chinese Rice', 'Cold Drinks',
    'Frankie', 'Indian Rice', 'Non Veg Gravy', 'Noodles', 'Paratha',
    'Sandwich', 'Shawrma', 'Veg Gravy',
];

const POS_CATEGORY_ORDER = [
    'Biryani', 'Chaat', 'Chinese Dry Item', 'Chinese Rice', 'Cold Drinks',
    'Frankie', 'Indian Rice', 'Non Veg Gravy', 'Noodles', 'Paratha',
    'Sandwich', 'Shawrma', 'Veg Gravy',
];

const ONLINE_CATEGORY_MAP: Record<string, string> = {
    'biryani': 'Biryani', 'chaat': 'Chaat', 'chinese-dry': 'Chinese Dry Item',
    'chinese-rice': 'Chinese Rice', 'cold-drinks': 'Cold Drinks', 'frankie': 'Frankie',
    'indian-rice': 'Indian Rice', 'non-veg-gravy': 'Non Veg Gravy', 'noodles': 'Noodles',
    'paratha': 'Paratha', 'paratha-roti': 'Paratha', 'sandwich': 'Sandwich',
    'shawrma': 'Shawrma', 'veg-gravy': 'Veg Gravy',
};

const POS_CATEGORY_SLUG_MAP: Record<string, string> = {
    'biryani': 'Biryani', 'chaat': 'Chaat', 'chinese-dry-item': 'Chinese Dry Item',
    'chinese-rice': 'Chinese Rice', 'cold-drinks': 'Cold Drinks', 'frankie': 'Frankie',
    'indian-rice': 'Indian Rice', 'non-veg-gravy': 'Non Veg Gravy', 'noodles': 'Noodles',
    'paratha-/-roti': 'Paratha', 'paratha': 'Paratha', 'sandwich': 'Sandwich',
    'shawrma': 'Shawrma', 'veg-gravy': 'Veg Gravy',
};

function getOnlineCategory(p: Product): string {
    if (p.categoryId) {
        const mapped = ONLINE_CATEGORY_MAP[p.categoryId.toLowerCase()];
        if (mapped) return mapped;
    }
    return p.categoryId ?? 'Other';
}

function getPOSDisplayCategory(p: Product): string {
    if (p.categoryId) {
        const fromSlug = POS_CATEGORY_SLUG_MAP[p.categoryId.toLowerCase()];
        if (fromSlug) return fromSlug;
    }
    return p.categoryId ?? 'Other';
}

function genCode(name: string): string {
    return name.trim().split(/\s+/)
        .map(w => w.replace(/[^a-zA-Z]/g, '')[0] ?? '')
        .filter(c => c !== '')
        .join('').toLowerCase();
}

// ─── Modal state ──────────────────────────────────────────────────────────────

interface InventoryModal {
    open: boolean;
    editing: Product | null;
    name: string;
    price: string;
    category: string;
    newCategoryInput: string;
    showNewCategoryInput: boolean;
    imageURL: string;
    imageFile: File | null;
    imagePreview: string;
    code: string;
    serialNumber: string;
    submitting: boolean;
}

const EMPTY_MODAL: InventoryModal = {
    open: false, editing: null, name: '', price: '', category: '',
    newCategoryInput: '', showNewCategoryInput: false,
    imageURL: '', imageFile: null, imagePreview: '', code: '', serialNumber: '', submitting: false,
};

// ─── Shared UI helpers ────────────────────────────────────────────────────────

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
    return (
        <button
            onClick={onChange}
            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none
                ${checked ? 'bg-indigo-600' : 'bg-gray-200'}`}
        >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200
                ${checked ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
        </button>
    );
}

function SettingRow({ label, description, children }: {
    label: string; description?: string; children: React.ReactNode;
}) {
    return (
        <div className="flex items-center justify-between py-4 border-b border-gray-100 last:border-0">
            <div className="flex-1 mr-6">
                <p className="text-[14px] font-semibold text-gray-900">{label}</p>
                {description && <p className="text-[12px] text-gray-400 mt-0.5">{description}</p>}
            </div>
            <div className="shrink-0">{children}</div>
        </div>
    );
}

// ─── Main component ────────────────────────────────────────────────────────────

export default function VendorSettings() {
    const { isStoreOpen, toggleStore, products, posProducts, businessHours } = useVendor();
    const { user, phoneNumber } = useAuth();
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const { isConnected } = useThermalPrinter();
    const [showGuide, setShowGuide] = useState(false);
    const [activeSection, setActiveSection] = useState<Section>('General');

    const [gst, setGst] = useState<GSTSettings>({ gstEnabled: false, gstType: 'included', gstPercentage: 5 });
    const [gstSaving, setGstSaving] = useState(false);

    // Business hours — seeded from VendorContext (real-time from Firestore)
    const [openingTime, setOpeningTime] = useState(businessHours.openingTime);
    const [closingTime, setClosingTime] = useState(businessHours.closingTime);
    const [hoursSaving, setHoursSaving] = useState(false);

    // Keep local state in sync when Firestore value changes
    useEffect(() => { setOpeningTime(businessHours.openingTime); }, [businessHours.openingTime]);
    useEffect(() => { setClosingTime(businessHours.closingTime); }, [businessHours.closingTime]);

    // Store details
    const [storeDetails, setStoreDetails] = useState<StoreDetails>(DEFAULT_STORE_DETAILS);
    const [detailsSaving, setDetailsSaving] = useState(false);

    // Inventory state
    const [inventoryTab, setInventoryTab] = useState<'online' | 'pos'>('online');
    const [inventorySearch, setInventorySearch] = useState('');
    const [toggling, setToggling] = useState<string | null>(null);
    const [invModal, setInvModal] = useState<InventoryModal>(EMPTY_MODAL);
    const [customCategories, setCustomCategories] = useState<string[]>([]);
    const [firestoreCategories, setFirestoreCategories] = useState<string[]>([]);
    const [posFirestoreCategories, setPosFirestoreCategories] = useState<string[]>([]);
    const [newCatModal, setNewCatModal] = useState<{
        open: boolean; name: string; saving: boolean;
        imageFile: File | null; imagePreview: string;
    }>({ open: false, name: '', saving: false, imageFile: null, imagePreview: '' });

    useEffect(() => setMounted(true), []);
    useEffect(() => {
        const unsub = listenToGSTSettings(setGst);
        return () => unsub();
    }, []);

    // Load store details from Firestore on mount
    useEffect(() => {
        if (!user) return;
        user.getIdToken().then(tok => {
            fetch('/api/settings', {
                headers: { 'Authorization': `Bearer ${tok}`, 'x-vendor-phone': phoneNumber ?? '' },
            })
                .then(r => r.ok ? r.json() : null)
                .then(data => {
                    if (!data?.settings) return;
                    const s = data.settings;
                    setStoreDetails({
                        storeName: s.storeName ?? '',
                        vendorPhone: s.vendorPhone ?? '',
                        streetArea: s.streetArea ?? '',
                        city: s.city ?? 'Mumbai',
                        state: s.state ?? 'Maharashtra',
                        pinCode: s.pinCode ?? '400076',
                        gstin: s.gstin ?? '',
                        currency: s.currency ?? 'INR',
                    });
                })
                .catch(() => { });
        });
    }, [user, phoneNumber]);

    // Load online categories from `categories` collection
    useEffect(() => {
        if (!user) return;
        user.getIdToken().then(tok => {
            fetch('/api/vendor/categories', {
                headers: { 'Authorization': `Bearer ${tok}`, 'x-vendor-phone': phoneNumber ?? '' },
            })
                .then(r => r.ok ? r.json() : null)
                .then(data => {
                    if (!data?.categories) return;
                    const names: string[] = data.categories.map((c: { name: string }) => c.name);
                    setFirestoreCategories(names);
                })
                .catch(() => { });
        });
    }, [user, phoneNumber]);

    // Load POS categories from `poscategories` collection (separate from online)
    useEffect(() => {
        if (!user) return;
        user.getIdToken().then(tok => {
            fetch('/api/vendor/categories?type=pos', {
                headers: { 'Authorization': `Bearer ${tok}`, 'x-vendor-phone': phoneNumber ?? '' },
            })
                .then(r => r.ok ? r.json() : null)
                .then(data => {
                    if (!data?.categories) return;
                    const names: string[] = data.categories.map((c: { name: string }) => c.name);
                    setPosFirestoreCategories(names);
                })
                .catch(() => { });
        });
    }, [user, phoneNumber]);

    const isPOS = inventoryTab === 'pos';
    const allProducts = isPOS ? posProducts : products;
    const q = inventorySearch.toLowerCase();

    const filtered = useMemo(() => {
        if (!q) return allProducts;
        return allProducts.filter(p =>
            p.name.toLowerCase().includes(q) ||
            (p.code ?? '').toLowerCase().includes(q) ||
            (isPOS ? getPOSDisplayCategory(p) : getOnlineCategory(p)).toLowerCase().includes(q)
        );
    }, [allProducts, q, isPOS]);

    const outOfStock = useMemo(() => filtered.filter(p => p.isAvailable === false), [filtered]);
    const inStock = useMemo(() => filtered.filter(p => p.isAvailable !== false), [filtered]);

    const grouped = useMemo(() => {
        const map: Record<string, Product[]> = {};
        for (const p of inStock) {
            const cat = isPOS ? getPOSDisplayCategory(p) : getOnlineCategory(p);
            if (!map[cat]) map[cat] = [];
            map[cat].push(p);
        }
        return map;
    }, [inStock, isPOS]);

    const categoryOrder = isPOS ? POS_CATEGORY_ORDER : ONLINE_CATEGORY_ORDER;
    const presentCategories = useMemo(() => [
        ...categoryOrder.filter(c => (grouped[c]?.length ?? 0) > 0),
        ...Object.keys(grouped).filter(c => !categoryOrder.includes(c)),
        ...customCategories.filter(c => !grouped[c]),
    ], [categoryOrder, grouped, customCategories]);

    const dropdownCategories = useMemo(() => {
        const base = isPOS ? POS_CATEGORY_ORDER : ONLINE_CATEGORY_ORDER;
        const fsCategories = isPOS ? posFirestoreCategories : firestoreCategories;
        const extras = [...fsCategories, ...customCategories].filter(c => !base.includes(c));
        return [...base, ...extras.filter((c, i, arr) => arr.indexOf(c) === i)];
    }, [isPOS, firestoreCategories, posFirestoreCategories, customCategories]);

    if (!mounted) return null;

    // ─── Handlers ────────────────────────────────────────────────────────────

    const saveStoreDetails = async () => {
        if (!user) return;
        setDetailsSaving(true);
        try {
            const idToken = await user.getIdToken();
            await updateStoreDetails(storeDetails, idToken, phoneNumber ?? '');
            toast.success('Store details saved');
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : 'Failed to save store details');
        } finally { setDetailsSaving(false); }
    };

    const saveGST = async () => {
        if (!user) return;
        setGstSaving(true);
        try {
            const idToken = await user.getIdToken();
            await updateGSTSettings(gst, idToken, phoneNumber ?? '');
            toast.success('GST settings saved', { style: { borderRadius: '14px', fontWeight: 600 } });
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : 'Failed to save GST settings');
        } finally { setGstSaving(false); }
    };

    const saveBusinessHours = async () => {
        if (!user) return;
        setHoursSaving(true);
        try {
            const idToken = await user.getIdToken();
            await updateBusinessHours({ openingTime, closingTime }, idToken, phoneNumber ?? '');
            toast.success('Business hours saved');
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : 'Failed to save business hours');
        } finally { setHoursSaving(false); }
    };

    const handleToggle = async (productId: string, currentlyAvailable: boolean) => {
        if (!user || toggling) return;
        setToggling(productId);
        try {
            const idToken = await user.getIdToken();
            const phone = phoneNumber ?? '';
            if (isPOS) await togglePosProductAvailability(productId, !currentlyAvailable, idToken, phone);
            else await toggleProductAvailability(productId, !currentlyAvailable, idToken, phone);
        } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : 'Failed to update availability');
        } finally { setToggling(null); }
    };

    const openAdd = () => setInvModal({ ...EMPTY_MODAL, open: true });

    const openEdit = (product: Product) => {
        const cat = isPOS ? getPOSDisplayCategory(product) : getOnlineCategory(product);
        setInvModal({
            open: true, editing: product,
            name: product.name,
            price: (isPOS ? product.price : (product.onlinePrice ?? product.price)).toString(),
            category: cat,
            newCategoryInput: '', showNewCategoryInput: false,
            imageURL: product.imageURL || '',
            imageFile: null,
            imagePreview: product.imageURL || '',
            code: product.code || '',
            serialNumber: product.serialNumber?.toString() || '',
            submitting: false,
        });
    };

    const closeModal = () => setInvModal(EMPTY_MODAL);

    const handleDelete = async (product: Product) => {
        if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
        try {
            const tok = await user!.getIdToken();
            const phone = phoneNumber ?? '';
            if (isPOS) await deletePosProduct(product.id, tok, phone);
            else await deleteProduct(product.id, tok, phone);
            toast.success(`${product.name} deleted`);
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'Failed to delete');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const finalCategory = invModal.showNewCategoryInput
            ? invModal.newCategoryInput.trim()
            : invModal.category;

        if (!invModal.name || !invModal.price || !finalCategory) {
            toast.error('Please fill all required fields');
            return;
        }
        setInvModal(m => ({ ...m, submitting: true }));

        try {
            // Upload image to Cloudinary (online only)
            let finalImageUrl = invModal.imageURL || '';
            if (!isPOS && invModal.imageFile) {
                const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
                const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
                if (!cloudName || !uploadPreset) throw new Error('Cloudinary config missing');
                const fd = new FormData();
                fd.append('file', invModal.imageFile);
                fd.append('upload_preset', uploadPreset);
                const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: 'POST', body: fd });
                if (!res.ok) throw new Error('Image upload failed');
                finalImageUrl = (await res.json()).secure_url;
            }

            // Create new category in Firestore if typed (use poscategories for POS tab)
            if (invModal.showNewCategoryInput && invModal.newCategoryInput.trim()) {
                const tok = await user!.getIdToken();
                const catUrl = isPOS ? '/api/vendor/categories?type=pos' : '/api/vendor/categories';
                await fetch(catUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${tok}`,
                        'x-vendor-phone': phoneNumber ?? '',
                    },
                    body: JSON.stringify({ name: invModal.newCategoryInput.trim() }),
                });
                // Add to local custom categories so it persists in the dropdown this session
                if (!customCategories.includes(finalCategory)) {
                    setCustomCategories(prev => [...prev, finalCategory]);
                }
            }

            const tok = await user!.getIdToken();
            const phone = phoneNumber ?? '';
            const categoryId = finalCategory.toLowerCase().replace(/[\s/&]+/g, '-').replace(/[^a-z0-9-]/g, '');

            if (isPOS) {
                const data: Partial<Omit<Product, 'id'>> = {
                    name: invModal.name,
                    price: parseFloat(invModal.price),
                    categoryId,
                    code: invModal.code.trim() || genCode(invModal.name),
                    imageURL: '',
                };
                if (invModal.serialNumber) data.serialNumber = parseInt(invModal.serialNumber, 10);
                if (invModal.editing) {
                    await updatePosProduct(invModal.editing.id, data, tok, phone);
                    toast.success('POS item updated');
                } else {
                    await addPosProduct({
                        ...data,
                        isAvailable: true,
                        serialNumber: invModal.serialNumber ? parseInt(invModal.serialNumber, 10) : posProducts.length + 1,
                    } as Omit<Product, 'id'>, tok, phone);
                    toast.success('POS item added');
                }
            } else {
                const data = {
                    name: invModal.name,
                    onlinePrice: parseFloat(invModal.price),
                    price: parseFloat(invModal.price),
                    categoryId,
                    category: finalCategory,
                    imageURL: finalImageUrl,
                };
                if (invModal.editing) {
                    await updateProduct(invModal.editing.id, data, tok, phone);
                    toast.success('Online item updated');
                } else {
                    await addProduct({
                        ...data,
                        isAvailable: true,
                        isOnlineItem: true,
                        isPOSItem: false,
                        onlineSerialNumber: products.length + 1,
                    }, tok, phone);
                    toast.success('Online item added');
                }
            }
            closeModal();
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'Failed to save');
            setInvModal(m => ({ ...m, submitting: false }));
        }
    };

    const handleCreateCategory = async () => {
        if (!newCatModal.name.trim()) { toast.error('Enter a category name'); return; }
        setNewCatModal(m => ({ ...m, saving: true }));
        try {
            // Upload category image to Cloudinary if provided
            let imageURL = '';
            if (newCatModal.imageFile) {
                const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
                const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
                if (!cloudName || !uploadPreset) throw new Error('Cloudinary config missing');
                const fd = new FormData();
                fd.append('file', newCatModal.imageFile);
                fd.append('upload_preset', uploadPreset);
                const r = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, { method: 'POST', body: fd });
                if (!r.ok) throw new Error('Image upload failed');
                imageURL = (await r.json()).secure_url;
            }

            const tok = await user!.getIdToken();
            const catUrl = isPOS ? '/api/vendor/categories?type=pos' : '/api/vendor/categories';
            const res = await fetch(catUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${tok}`,
                    'x-vendor-phone': phoneNumber ?? '',
                },
                body: JSON.stringify({ name: newCatModal.name.trim(), imageURL }),
            });
            if (!res.ok) throw new Error('Failed to create category');
            const name = newCatModal.name.trim();
            if (!customCategories.includes(name)) setCustomCategories(prev => [...prev, name]);
            if (isPOS) {
                if (!posFirestoreCategories.includes(name)) setPosFirestoreCategories(prev => [...prev, name]);
            } else {
                if (!firestoreCategories.includes(name)) setFirestoreCategories(prev => [...prev, name]);
            }
            toast.success(`Category "${name}" created`);
            setNewCatModal({ open: false, name: '', saving: false, imageFile: null, imagePreview: '' });
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'Failed');
            setNewCatModal(m => ({ ...m, saving: false }));
        }
    };

    // ─── Product row renderer ─────────────────────────────────────────────────

    const renderProductRow = (product: Product, isOOS = false) => {
        const isAvailable = product.isAvailable !== false;
        const isLoading = toggling === product.id;
        const imgSrc = product.imageURL
            ? (isCloudinaryUrl(product.imageURL) ? cldUrl(product.imageURL, 56) : product.imageURL)
            : null;
        const category = isPOS ? getPOSDisplayCategory(product) : getOnlineCategory(product);

        return (
            <div
                key={product.id}
                className={`grid grid-cols-[1fr_72px_80px_28px_28px_44px] gap-2 px-5 py-3 items-center hover:bg-gray-50/70 transition-colors group
                    ${isOOS ? 'opacity-70' : ''}`}
            >
                {/* Product info */}
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-gray-100 overflow-hidden shrink-0 border border-gray-100">
                        {imgSrc ? (
                            <img src={imgSrc} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center">
                                <ImageIcon size={13} className="text-gray-300" />
                            </div>
                        )}
                    </div>
                    <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-gray-900 truncate">{product.name}</p>
                        <p className="text-[11px] text-gray-400 truncate">
                            {category}
                            {product.code && <span className="ml-1.5 font-mono text-indigo-400">{product.code}</span>}
                        </p>
                    </div>
                </div>

                {/* Price */}
                <div>
                    <p className="text-[13px] font-semibold text-gray-900">
                        ₹{(isPOS ? product.price : (product.onlinePrice ?? product.price)).toLocaleString()}
                    </p>
                </div>

                {/* Inventory badge */}
                <div>
                    {isOOS ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-50 rounded-lg text-[11px] font-medium text-rose-500">
                            Out of Stock
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-gray-100 rounded-lg text-[11px] font-medium text-gray-500">
                            In Stock
                        </span>
                    )}
                </div>

                {/* Edit */}
                <button
                    onClick={() => openEdit(product)}
                    className="p-1 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                >
                    <Edit2 size={12} />
                </button>

                {/* Delete */}
                <button
                    onClick={() => handleDelete(product)}
                    className="p-1 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                >
                    <Trash2 size={12} />
                </button>

                {/* Toggle */}
                <div className="flex justify-end">
                    <button
                        onClick={() => handleToggle(product.id, isAvailable)}
                        disabled={isLoading}
                        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none disabled:opacity-50
                            ${isAvailable ? 'bg-indigo-600' : 'bg-gray-200'}`}
                    >
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200
                            ${isAvailable ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
                    </button>
                </div>
            </div>
        );
    };

    const sections: { id: Section; label: string; icon: React.ReactNode }[] = [
        { id: 'General', label: 'General', icon: <Store size={14} /> },
        { id: 'Inventory', label: 'Inventory', icon: <Archive size={14} /> },
        { id: 'Pricing', label: 'Pricing & GST', icon: <Receipt size={14} /> },
        { id: 'Hardware', label: 'Hardware', icon: <Printer size={14} /> },
        { id: 'Notifications', label: 'Notifications', icon: <Bell size={14} /> },
        { id: 'Appearance', label: 'Appearance', icon: <Palette size={14} /> },
    ];

    return (
        <div className="vendor-workspace h-full overflow-y-auto p-5 pb-10">

            <div className="mb-6">
                <h1 className="text-[22px] font-bold text-gray-900 tracking-tight">Settings</h1>
                <p className="text-[13px] text-gray-500 mt-0.5">Operational preferences & system configuration</p>
            </div>

            <div className="flex gap-8">
                {/* Left sidebar */}
                <div className="w-44 shrink-0">
                    <nav className="space-y-0.5">
                        {sections.map(s => (
                            <button
                                key={s.id}
                                onClick={() => setActiveSection(s.id)}
                                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] transition-colors text-left
                                    ${activeSection === s.id
                                        ? 'bg-indigo-50 text-indigo-700 font-semibold'
                                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                                    }`}
                            >
                                <span className={activeSection === s.id ? 'text-indigo-500' : 'text-gray-400'}>{s.icon}</span>
                                {s.label}
                            </button>
                        ))}
                    </nav>
                    <div className="mt-8 pt-6 border-t border-gray-100">
                        <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
                            <Activity size={11} className="text-emerald-500" />
                            <span>v2.4.0</span>
                        </div>
                        <p className="text-[10px] text-gray-300 mt-1">IIT Bombay Campus</p>
                    </div>
                </div>

                {/* Right content */}
                <div className="flex-1 min-w-0">
                    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">

                        {/* ── GENERAL ── */}
                        {activeSection === 'General' && (
                            <div className="px-6 py-2">
                                <div className="py-4 border-b border-gray-100">
                                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4">Store operations</p>
                                    <SettingRow label="Accept orders" description="Toggle global store visibility and incoming order acceptance">
                                        <Toggle checked={isStoreOpen} onChange={toggleStore} />
                                    </SettingRow>
                                </div>
                                {/* ── Store Details ── */}
                                <div className="py-4 border-t border-gray-100">
                                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4">Store Details</p>
                                    <div className="space-y-3 mb-4">
                                        <div>
                                            <label className="block text-[12px] font-medium text-gray-700 mb-1">Store / Business Name</label>
                                            <input
                                                type="text"
                                                value={storeDetails.storeName}
                                                onChange={e => setStoreDetails(d => ({ ...d, storeName: e.target.value }))}
                                                placeholder="e.g. Aromas IIMM"
                                                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-indigo-400 transition-colors"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[12px] font-medium text-gray-700 mb-1">Vendor Phone Number</label>
                                            <input
                                                type="tel"
                                                value={storeDetails.vendorPhone}
                                                onChange={e => setStoreDetails(d => ({ ...d, vendorPhone: e.target.value }))}
                                                placeholder="+91 9000000000"
                                                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-indigo-400 transition-colors"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[12px] font-medium text-gray-700 mb-1">Street / Area</label>
                                            <input
                                                type="text"
                                                value={storeDetails.streetArea}
                                                onChange={e => setStoreDetails(d => ({ ...d, streetArea: e.target.value }))}
                                                placeholder="e.g. IIM Mumbai Campus, Powai"
                                                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-indigo-400 transition-colors"
                                            />
                                        </div>
                                        <div className="grid grid-cols-3 gap-3">
                                            <div>
                                                <label className="block text-[12px] font-medium text-gray-700 mb-1">City</label>
                                                <input
                                                    type="text"
                                                    value={storeDetails.city}
                                                    onChange={e => setStoreDetails(d => ({ ...d, city: e.target.value }))}
                                                    placeholder="Mumbai"
                                                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-indigo-400 transition-colors"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-[12px] font-medium text-gray-700 mb-1">State</label>
                                                <input
                                                    type="text"
                                                    value={storeDetails.state}
                                                    onChange={e => setStoreDetails(d => ({ ...d, state: e.target.value }))}
                                                    placeholder="Maharashtra"
                                                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-indigo-400 transition-colors"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-[12px] font-medium text-gray-700 mb-1">PIN Code</label>
                                                <input
                                                    type="text"
                                                    value={storeDetails.pinCode}
                                                    onChange={e => setStoreDetails(d => ({ ...d, pinCode: e.target.value }))}
                                                    placeholder="400076"
                                                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-indigo-400 transition-colors"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-[12px] font-medium text-gray-700 mb-1">GSTIN</label>
                                            <input
                                                type="text"
                                                value={storeDetails.gstin}
                                                onChange={e => setStoreDetails(d => ({ ...d, gstin: e.target.value.toUpperCase() }))}
                                                placeholder="e.g. 27AAOCA6957F1Z8"
                                                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-[13px] text-gray-900 font-mono placeholder:text-gray-400 focus:outline-none focus:border-indigo-400 transition-colors"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[12px] font-medium text-gray-700 mb-1">Currency</label>
                                            <input
                                                type="text"
                                                value={storeDetails.currency}
                                                onChange={e => setStoreDetails(d => ({ ...d, currency: e.target.value.toUpperCase() }))}
                                                placeholder="INR"
                                                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-indigo-400 transition-colors"
                                            />
                                        </div>
                                    </div>
                                    <button
                                        onClick={saveStoreDetails}
                                        disabled={detailsSaving}
                                        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold py-2.5 rounded-xl text-[14px] transition-colors"
                                    >
                                        {detailsSaving ? 'Saving…' : 'Save Store Details'}
                                    </button>
                                </div>

                                {/* ── Business Hours ── */}
                                <div className="py-4 border-t border-gray-100">
                                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Business Hours</p>
                                    <p className="text-[11px] text-gray-400 mb-4">
                                        Defines your sales day window. Analytics, reports and POS print will use these times.
                                        Set closing after midnight for night shifts (e.g. 17:00 → 04:00).
                                    </p>
                                    <div className="grid grid-cols-2 gap-4 mb-4">
                                        <div>
                                            <label className="block text-[12px] font-medium text-gray-700 mb-1.5">
                                                <Clock size={11} className="inline mr-1 text-gray-400" />
                                                Opening Time
                                            </label>
                                            <input
                                                type="time"
                                                value={openingTime}
                                                onChange={e => setOpeningTime(e.target.value)}
                                                className="w-full px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-[13px] text-gray-900 focus:outline-none focus:border-indigo-400 transition-colors"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[12px] font-medium text-gray-700 mb-1.5">
                                                <Timer size={11} className="inline mr-1 text-gray-400" />
                                                Closing Time
                                            </label>
                                            <input
                                                type="time"
                                                value={closingTime}
                                                onChange={e => setClosingTime(e.target.value)}
                                                className="w-full px-3 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-[13px] text-gray-900 focus:outline-none focus:border-indigo-400 transition-colors"
                                            />
                                            {closingTime < openingTime && (
                                                <p className="text-[10px] text-indigo-500 mt-1">
                                                    ✓ Closes next day (crosses midnight)
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="bg-indigo-50 rounded-xl p-3 mb-4 text-[11px] text-indigo-700">
                                        Business day: <span className="font-semibold">{openingTime}</span> today →{' '}
                                        <span className="font-semibold">{closingTime}</span>{' '}
                                        {closingTime < openingTime ? 'next day' : 'same day'}
                                    </div>
                                    <button
                                        onClick={saveBusinessHours}
                                        disabled={hoursSaving}
                                        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold py-2.5 rounded-xl text-[14px] transition-colors"
                                    >
                                        {hoursSaving ? 'Saving…' : 'Save Business Hours'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* ── PRICING & GST ── */}
                        {activeSection === 'Pricing' && (
                            <div className="px-6 py-2">
                                <div className="py-4 border-b border-gray-100">
                                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4">GST Configuration</p>
                                    <SettingRow label="Enable GST" description="Show GST as part of the price breakdown on checkout">
                                        <Toggle checked={gst.gstEnabled} onChange={() => setGst(g => ({ ...g, gstEnabled: !g.gstEnabled }))} />
                                    </SettingRow>
                                    {gst.gstEnabled && (
                                        <>
                                            <div className="py-4 border-b border-gray-100">
                                                <p className="text-[14px] font-semibold text-gray-900 mb-1">GST Type</p>
                                                <p className="text-[12px] text-gray-400 mb-3">How GST is applied to product prices</p>
                                                <div className="flex gap-3">
                                                    {(['included', 'excluded'] as const).map(type => (
                                                        <button key={type} onClick={() => setGst(g => ({ ...g, gstType: type }))}
                                                            className={`flex-1 py-3 px-4 rounded-xl border text-[13px] font-semibold transition-colors text-left
                                                                ${gst.gstType === type ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'}`}>
                                                            <p className="capitalize">{type}</p>
                                                            <p className={`text-[11px] mt-0.5 font-normal ${gst.gstType === type ? 'text-indigo-500' : 'text-gray-400'}`}>
                                                                {type === 'included' ? 'GST already in price' : 'GST added on top'}
                                                            </p>
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="py-4">
                                                <p className="text-[14px] font-semibold text-gray-900 mb-1">GST Rate</p>
                                                <p className="text-[12px] text-gray-400 mb-3">Enter the applicable GST percentage</p>
                                                <div className="flex items-center gap-3">
                                                    <div className="relative flex-1 max-w-[140px]">
                                                        <input type="number" min={0} max={100} step={0.5} value={gst.gstPercentage}
                                                            onChange={e => setGst(g => ({ ...g, gstPercentage: Math.max(0, Math.min(100, Number(e.target.value))) }))}
                                                            className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-[14px] font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition pr-8" />
                                                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-gray-400 font-medium">%</span>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        {[5, 12, 18, 28].map(rate => (
                                                            <button key={rate} onClick={() => setGst(g => ({ ...g, gstPercentage: rate }))}
                                                                className={`px-3 py-2 rounded-lg text-[12px] font-medium border transition-colors
                                                                    ${gst.gstPercentage === rate ? 'bg-indigo-600 text-white border-indigo-600' : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'}`}>
                                                                {rate}%
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                                {gst.gstEnabled && (
                                    <div className="py-4 border-b border-gray-100">
                                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">Preview</p>
                                        <div className="bg-gray-50 rounded-xl border border-gray-100 p-4 text-[13px]">
                                            <div className="flex justify-between text-gray-600 mb-1.5"><span>Item total</span><span>₹100.00</span></div>
                                            {gst.gstType === 'included' ? (
                                                <>
                                                    <div className="flex justify-between text-gray-400 text-[12px] mb-1.5 pl-3"><span>↳ Base price</span><span>₹{(100 / (1 + gst.gstPercentage / 100)).toFixed(2)}</span></div>
                                                    <div className="flex justify-between text-gray-400 text-[12px] mb-1.5 pl-3"><span>↳ GST ({gst.gstPercentage}%)</span><span>₹{(100 - 100 / (1 + gst.gstPercentage / 100)).toFixed(2)}</span></div>
                                                </>
                                            ) : (
                                                <div className="flex justify-between text-gray-400 text-[12px] mb-1.5"><span>GST ({gst.gstPercentage}%)</span><span>+₹{(100 * gst.gstPercentage / 100).toFixed(2)}</span></div>
                                            )}
                                            <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-200 mt-1">
                                                <span>To Pay</span>
                                                <span>₹{gst.gstType === 'included' ? '100.00' : (100 + 100 * gst.gstPercentage / 100).toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                <div className="py-4">
                                    <button onClick={saveGST} disabled={gstSaving}
                                        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-semibold py-2.5 rounded-xl text-[14px] transition-colors">
                                        {gstSaving ? 'Saving…' : 'Save GST Settings'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* ── INVENTORY ── */}
                        {activeSection === 'Inventory' && (
                            <div className="flex flex-col">
                                {/* Top bar */}
                                <div className="px-5 pt-4 pb-3 border-b border-gray-100 flex items-center gap-2.5 flex-wrap">
                                    {/* Tabs */}
                                    <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                                        {(['online', 'pos'] as const).map(tab => (
                                            <button key={tab} onClick={() => { setInventoryTab(tab); setInventorySearch(''); }}
                                                className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-all
                                                    ${inventoryTab === tab ? 'bg-white text-indigo-700 shadow border border-indigo-100' : 'text-gray-500 hover:text-gray-800'}`}>
                                                {tab === 'online' ? 'Online Menu' : 'POS Menu'}
                                                <span className="ml-1.5 text-[10px] font-normal text-gray-400">
                                                    {tab === 'online' ? products.length : posProducts.length}
                                                </span>
                                            </button>
                                        ))}
                                    </div>

                                    {/* Search */}
                                    <div className="flex items-center gap-2 flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2">
                                        <Search size={13} className="text-gray-400 shrink-0" />
                                        <input type="text" placeholder="Search products…" value={inventorySearch}
                                            onChange={e => setInventorySearch(e.target.value)}
                                            className="flex-1 bg-transparent text-[13px] text-gray-700 placeholder-gray-400 outline-none" />
                                        {inventorySearch && (
                                            <button onClick={() => setInventorySearch('')} className="text-gray-300 hover:text-gray-500 transition-colors">
                                                <X size={12} />
                                            </button>
                                        )}
                                    </div>

                                    <span className="text-[12px] text-gray-400 shrink-0">{filtered.length} items</span>

                                    {/* New Category */}
                                    <button onClick={() => setNewCatModal({ open: true, name: '', saving: false, imageFile: null, imagePreview: '' })}
                                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 text-[12px] font-medium text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-colors shrink-0">
                                        <FolderPlus size={13} />
                                        New Category
                                    </button>

                                    {/* Add Product */}
                                    <button onClick={openAdd}
                                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[12px] font-medium transition-colors shrink-0">
                                        <Plus size={13} />
                                        Add {isPOS ? 'POS' : 'Online'} Item
                                    </button>
                                </div>

                                {/* Column headers */}
                                <div className="grid grid-cols-[1fr_72px_80px_28px_28px_44px] gap-2 px-5 py-2.5 border-b border-gray-100">
                                    {['Product', 'Price', 'Status', '', '', ''].map((h, i) => (
                                        <span key={i} className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{h}</span>
                                    ))}
                                </div>

                                <div className="overflow-y-auto max-h-[calc(100vh-340px)]">
                                    {filtered.length === 0 ? (
                                        <div className="py-12 text-center text-[13px] text-gray-400">No products found</div>
                                    ) : (
                                        <>
                                            {/* Out of Stock — pinned at top */}
                                            {outOfStock.length > 0 && (
                                                <div>
                                                    <div className="px-5 py-2.5 bg-rose-50 border-b border-rose-100 flex items-center gap-2">
                                                        <AlertTriangle size={12} className="text-rose-500" />
                                                        <span className="text-[12px] font-semibold text-rose-600">Out of Stock</span>
                                                        <span className="text-[11px] text-rose-400">{outOfStock.length} item{outOfStock.length !== 1 ? 's' : ''}</span>
                                                    </div>
                                                    <div className="divide-y divide-gray-50">
                                                        {outOfStock.map(p => renderProductRow(p, true))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Category sections */}
                                            {presentCategories.map(cat => {
                                                const items = grouped[cat];
                                                if (!items?.length) return null;
                                                return (
                                                    <div key={cat}>
                                                        <div className="px-5 py-2.5 bg-gray-50 border-y border-gray-100 flex items-center gap-2">
                                                            <span className="text-[12px] font-semibold text-gray-700">{cat}</span>
                                                            <span className="text-[11px] text-gray-400">{items.length} item{items.length !== 1 ? 's' : ''}</span>
                                                        </div>
                                                        <div className="divide-y divide-gray-50">
                                                            {items.map(p => renderProductRow(p))}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* ── HARDWARE ── */}
                        {activeSection === 'Hardware' && (
                            <div className="px-6 py-2">
                                <div className="py-4">
                                    <div className="flex items-center justify-between mb-4">
                                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Thermal printer</p>
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium ${isConnected ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-emerald-500' : 'bg-gray-400'}`} />
                                            {isConnected ? 'Connected' : 'Offline'}
                                        </span>
                                    </div>
                                    <div className="bg-gray-50 rounded-xl border border-gray-100 p-4">
                                        <div className="flex items-center gap-2 mb-1.5">
                                            <Zap size={13} className="text-amber-500" />
                                            <p className="text-[13px] font-semibold text-gray-900">Auto-print</p>
                                        </div>
                                        <p className="text-[12px] text-gray-400 mb-4">Automatically print kitchen tickets when new orders arrive.</p>
                                        {!isConnected ? (
                                            <button onClick={() => setShowGuide(true)}
                                                className="flex items-center justify-center gap-2 w-full bg-indigo-600 text-white py-2.5 rounded-xl text-[13px] font-medium hover:bg-indigo-700 transition-colors">
                                                <Download size={14} />Set up printer
                                            </button>
                                        ) : (
                                            <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                                                <div className="flex items-center gap-2">
                                                    <ShieldCheck size={14} className="text-emerald-600" />
                                                    <span className="text-[12px] font-medium text-emerald-700">Active connection</span>
                                                </div>
                                                <button onClick={() => window.location.reload()} className="text-[12px] text-emerald-600 hover:text-emerald-800 transition-colors">Refresh</button>
                                            </div>
                                        )}
                                    </div>
                                    <button onClick={() => setShowGuide(true)} className="flex items-center gap-1.5 mt-4 text-[12px] text-gray-400 hover:text-gray-700 transition-colors">
                                        <ExternalLink size={12} />View setup guide
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* ── NOTIFICATIONS ── */}
                        {activeSection === 'Notifications' && (
                            <div className="px-6 py-2">
                                <div className="py-4">
                                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4">Alert channels</p>
                                    <SettingRow label="Sound alerts" description="Play an alert sound when new orders come in">
                                        <Toggle checked={true} onChange={() => {}} />
                                    </SettingRow>
                                    <div className="py-4 border-b border-gray-100">
                                        <div className="flex items-center justify-between mb-3">
                                            <div>
                                                <p className="text-[14px] font-semibold text-gray-900">Volume</p>
                                                <p className="text-[12px] text-gray-400 mt-0.5">Alert volume level</p>
                                            </div>
                                            <span className="text-[12px] font-medium text-gray-600">80%</span>
                                        </div>
                                        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-indigo-500 rounded-full" style={{ width: '80%' }} />
                                        </div>
                                    </div>
                                    <SettingRow label="Email alerts" description="Receive a daily summary at your registered email">
                                        <div className="flex items-center gap-3">
                                            <div className="flex items-center gap-2 bg-gray-50 border border-gray-100 rounded-lg px-3 py-1.5 text-[12px] text-gray-600 cursor-pointer hover:bg-gray-100 transition-colors">
                                                Daily @ 22:00 <ChevronDown size={12} className="text-gray-400 ml-1" />
                                            </div>
                                            <Toggle checked={false} onChange={() => {}} />
                                        </div>
                                    </SettingRow>
                                    <SettingRow label="SMS alerts" description="Emergency fallback notifications via SMS">
                                        <div className="flex items-center gap-3">
                                            <span className="text-[12px] text-gray-400">+91 ••• ••• 0892</span>
                                            <Toggle checked={true} onChange={() => {}} />
                                        </div>
                                    </SettingRow>
                                </div>
                            </div>
                        )}

                        {/* ── APPEARANCE ── */}
                        {activeSection === 'Appearance' && (
                            <div className="px-6 py-2">
                                <div className="py-4">
                                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4">Theme</p>
                                    <SettingRow label="Night mode" description="Switch to a dark-themed interface">
                                        <Toggle checked={theme === 'dark'} onChange={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />
                                    </SettingRow>
                                    <div className="py-4">
                                        <p className="text-[14px] font-semibold text-gray-900 mb-1">Accent color</p>
                                        <p className="text-[12px] text-gray-400 mb-4">Choose a highlight color for the interface</p>
                                        <div className="flex items-center gap-2.5">
                                            {[
                                                { color: '#6366F1', label: 'Indigo', ring: 'ring-indigo-300', active: true },
                                                { color: '#06B6D4', label: 'Cyan', ring: 'ring-cyan-200', active: false },
                                                { color: '#111827', label: 'Slate', ring: 'ring-gray-300', active: false },
                                                { color: '#EF4444', label: 'Red', ring: 'ring-rose-200', active: false },
                                            ].map(accent => (
                                                <button key={accent.color} title={accent.label}
                                                    className={`w-7 h-7 rounded-full border-2 border-white ring-2 ${accent.ring} transition-transform hover:scale-110 ${accent.active ? 'scale-110' : ''}`}
                                                    style={{ background: accent.color }} />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="pb-4 pt-2">
                                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-4">About</p>
                                    <div className="space-y-2">
                                        {['Privacy', 'Terms of Service', 'Hardware API'].map(link => (
                                            <button key={link} className="flex w-full items-center justify-between py-2 text-[13px] text-gray-700 hover:text-gray-900 transition-colors group">
                                                {link}
                                                <span className="text-gray-300 group-hover:text-gray-500 transition-colors">→</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <PrinterSetupGuide isOpen={showGuide} onClose={() => setShowGuide(false)} />

            {/* ── ADD / EDIT PRODUCT MODAL ── */}
            {invModal.open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-gray-100 overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <h3 className="text-[15px] font-semibold text-gray-900">
                                {invModal.editing
                                    ? `Edit ${isPOS ? 'POS' : 'Online'} Item`
                                    : `Add ${isPOS ? 'POS' : 'Online'} Item`}
                            </h3>
                            <button onClick={closeModal} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
                                <X size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                            {/* POS-only fields: serial + code */}
                            {isPOS && (
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Serial No.</label>
                                        <input type="number" min="1" value={invModal.serialNumber}
                                            onChange={e => setInvModal(m => ({ ...m, serialNumber: e.target.value }))}
                                            placeholder="e.g. 98"
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-400 transition-colors" />
                                    </div>
                                    <div>
                                        <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Short Code</label>
                                        <input type="text" value={invModal.code}
                                            onChange={e => setInvModal(m => ({ ...m, code: e.target.value.toLowerCase() }))}
                                            placeholder="e.g. ctf"
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-[13px] font-mono text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-400 transition-colors" />
                                        <p className="text-[10px] text-gray-400 mt-1">Auto from initials if blank</p>
                                    </div>
                                </div>
                            )}

                            {/* Item name */}
                            <div>
                                <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Item name *</label>
                                <input type="text" required value={invModal.name}
                                    onChange={e => {
                                        const name = e.target.value;
                                        setInvModal(m => ({ ...m, name, code: isPOS && !m.editing ? (m.code || genCode(name)) : m.code }));
                                    }}
                                    placeholder="e.g. Paneer Tikka"
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-400 transition-colors" />
                            </div>

                            {/* Price + Category */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[12px] font-medium text-gray-700 mb-1.5">
                                        {isPOS ? 'POS Price (₹) *' : 'Online Price (₹) *'}
                                    </label>
                                    <input type="number" required min="0" step="1" value={invModal.price}
                                        onChange={e => setInvModal(m => ({ ...m, price: e.target.value }))}
                                        placeholder="0"
                                        className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-400 transition-colors" />
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Category *</label>
                                    {invModal.showNewCategoryInput ? (
                                        <div className="flex gap-1.5">
                                            <input type="text" value={invModal.newCategoryInput} autoFocus
                                                onChange={e => setInvModal(m => ({ ...m, newCategoryInput: e.target.value }))}
                                                placeholder="e.g. Desserts"
                                                className="flex-1 px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-400 transition-colors" />
                                            <button type="button" onClick={() => setInvModal(m => ({ ...m, showNewCategoryInput: false, newCategoryInput: '' }))}
                                                className="p-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 transition-colors">
                                                <X size={13} />
                                            </button>
                                        </div>
                                    ) : (
                                        <select required value={invModal.category}
                                            onChange={e => {
                                                if (e.target.value === '__new__') {
                                                    setInvModal(m => ({ ...m, showNewCategoryInput: true, category: '' }));
                                                } else {
                                                    setInvModal(m => ({ ...m, category: e.target.value }));
                                                }
                                            }}
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-[13px] text-gray-900 focus:outline-none focus:border-gray-400 transition-colors">
                                            <option value="">Select category</option>
                                            {dropdownCategories.map(c => (
                                                <option key={c} value={c}>{c}</option>
                                            ))}
                                            <option value="__new__">＋ Create new category…</option>
                                        </select>
                                    )}
                                </div>
                            </div>

                            {/* Image upload — online only */}
                            {!isPOS && (
                                <div>
                                    <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Image</label>
                                    {invModal.imagePreview ? (
                                        <div className="relative w-full h-36 rounded-xl overflow-hidden bg-gray-100 group">
                                            <img src={invModal.imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <button type="button"
                                                    onClick={() => setInvModal(m => ({ ...m, imageFile: null, imagePreview: '', imageURL: '' }))}
                                                    className="bg-white text-gray-900 px-3 py-1.5 rounded-lg text-[12px] font-medium hover:bg-gray-100 transition-colors">
                                                    Remove image
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50 hover:bg-gray-100 cursor-pointer transition-colors">
                                            <ImageIcon size={18} className="text-gray-400 mb-1.5" />
                                            <p className="text-[12px] text-gray-400">Upload image</p>
                                            <p className="text-[10px] text-gray-300 mt-0.5">Uploads directly to Cloudinary</p>
                                            <input type="file" accept="image/*" onChange={e => {
                                                const file = e.target.files?.[0];
                                                if (file) setInvModal(m => ({ ...m, imageFile: file, imagePreview: URL.createObjectURL(file), imageURL: '' }));
                                            }} className="hidden" />
                                        </label>
                                    )}
                                </div>
                            )}

                            <div className="flex gap-3 pt-1">
                                <button type="button" onClick={closeModal}
                                    className="flex-1 px-4 py-2.5 rounded-xl text-[13px] font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" disabled={invModal.submitting}
                                    className="flex-1 px-4 py-2.5 rounded-xl text-[13px] font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-colors">
                                    {invModal.submitting ? 'Saving…' : invModal.editing ? 'Save changes' : 'Add item'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ── NEW CATEGORY MODAL ── */}
            {newCatModal.open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl border border-gray-100 overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                            <h3 className="text-[15px] font-semibold text-gray-900">Create New Category</h3>
                            <button onClick={() => setNewCatModal({ open: false, name: '', saving: false, imageFile: null, imagePreview: '' })}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
                                <X size={16} />
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Category name *</label>
                                <input type="text" autoFocus value={newCatModal.name}
                                    onChange={e => setNewCatModal(m => ({ ...m, name: e.target.value }))}
                                    onKeyDown={e => { if (e.key === 'Enter' && !newCatModal.saving) { e.preventDefault(); handleCreateCategory(); } }}
                                    placeholder="e.g. Desserts"
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-[13px] text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-400 transition-colors" />
                            </div>

                            {/* Category image upload */}
                            <div>
                                <label className="block text-[12px] font-medium text-gray-700 mb-1.5">Category image</label>
                                {newCatModal.imagePreview ? (
                                    <div className="relative w-full h-32 rounded-xl overflow-hidden bg-gray-100 group">
                                        <img src={newCatModal.imagePreview} alt="Preview" className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <button type="button"
                                                onClick={() => setNewCatModal(m => ({ ...m, imageFile: null, imagePreview: '' }))}
                                                className="bg-white text-gray-900 px-3 py-1.5 rounded-lg text-[12px] font-medium hover:bg-gray-100 transition-colors">
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50 hover:bg-gray-100 cursor-pointer transition-colors">
                                        <ImageIcon size={16} className="text-gray-400 mb-1" />
                                        <p className="text-[12px] text-gray-400">Upload category image</p>
                                        <input type="file" accept="image/*" onChange={e => {
                                            const file = e.target.files?.[0];
                                            if (file) setNewCatModal(m => ({ ...m, imageFile: file, imagePreview: URL.createObjectURL(file) }));
                                        }} className="hidden" />
                                    </label>
                                )}
                            </div>

                            <div className="flex gap-3 pt-1">
                                <button type="button" onClick={() => setNewCatModal({ open: false, name: '', saving: false, imageFile: null, imagePreview: '' })}
                                    className="flex-1 px-4 py-2.5 rounded-xl text-[13px] font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors">
                                    Cancel
                                </button>
                                <button type="button" onClick={handleCreateCategory} disabled={newCatModal.saving}
                                    className="flex-1 px-4 py-2.5 rounded-xl text-[13px] font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-colors">
                                    {newCatModal.saving ? (newCatModal.imageFile ? 'Uploading…' : 'Creating…') : 'Create Category'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

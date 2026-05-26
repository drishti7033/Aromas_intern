import type { Metadata } from 'next';
import VendorShell from './VendorShell';
import { brand } from '@/config';

export const metadata: Metadata = {
    manifest: '/vendor-manifest.json',
    title: brand.vendor.name,
    appleWebApp: {
        capable: true,
        statusBarStyle: 'default',
        title: brand.vendor.name,
    },
};

export default function VendorLayout({ children }: { children: React.ReactNode }) {
    return <VendorShell>{children}</VendorShell>;
}

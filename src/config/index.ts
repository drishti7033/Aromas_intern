/**
 * Brand config loader.
 *
 * To add a new brand:
 *   1. Create src/config/brands/<brand>.ts (copy aromas.ts as template)
 *   2. Import it here and add it to the `configs` map
 *   3. Set NEXT_PUBLIC_BRAND=<brand> in that project's .env
 *
 * Works on both server (API routes, server components) and client
 * because it is a plain static object — no runtime env dependency at import time.
 */

import { aromasBrand } from './brands/aromas';

const configs = {
  aromas: aromasBrand,
} as const;

type BrandKey = keyof typeof configs;

const brandKey = (process.env.NEXT_PUBLIC_BRAND ?? 'aromas') as BrandKey;

export const brand = configs[brandKey] ?? aromasBrand;

// Re-export the type so consumers can type-check against it
export type Brand = typeof aromasBrand;

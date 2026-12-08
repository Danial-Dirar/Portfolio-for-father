import path from 'node:path';
import type { NextConfig } from 'next';

const API_URL = process.env.API_URL ?? 'http://localhost:4000/api';

/**
 * STATIC_EXPORT=1 builds plain files for GitHub Pages (see
 * .github/workflows/pages.yml): no server, so no admin, no image resizing
 * and no API proxy. The workflow removes the admin routes before building.
 * Static exports do not support Cache Components yet, so the build turns
 * them off and reads content through data-static.ts, which has no 'use cache'.
 */
const STATIC = process.env.STATIC_EXPORT === '1';

const nextConfig: NextConfig = {
  output: STATIC ? 'export' : undefined,
  cacheComponents: !STATIC,
  partialPrefetching: !STATIC,
  experimental: {
    // Photo uploads in the admin go through a Server Action; the API caps files at 25 MB.
    serverActions: { bodySizeLimit: '26mb' },
  },
  images: {
    unoptimized: STATIC,
    qualities: [75, 85],
    formats: ['image/avif', 'image/webp'],
  },
  // The browser talks to the NestJS API through this same-origin path.
  ...(STATIC
    ? {}
    : {
        async rewrites() {
          return [{ source: '/api/:path*', destination: `${API_URL}/:path*` }];
        },
      }),
  turbopack: {
    // Monorepo: resolve packages from the workspace root (where pnpm-lock.yaml lives)
    root: path.join(import.meta.dirname, '../..'),
    ...(STATIC ? { resolveAlias: { '@/lib/data': './src/lib/data-static.ts' } } : {}),
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;

import path from 'node:path';
import type { NextConfig } from 'next';

const API_URL = process.env.API_URL ?? 'http://localhost:4000/api';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Photo uploads in the admin go through a Server Action; the API caps files at 25 MB.
    serverActions: { bodySizeLimit: '26mb' },
  },
  images: {
    qualities: [75, 85],
    formats: ['image/avif', 'image/webp'],
  },
  // The browser talks to the NestJS API through this same-origin path.
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${API_URL}/:path*` }];
  },
  turbopack: {
    // Monorepo: resolve packages from the workspace root (where pnpm-lock.yaml lives)
    root: path.join(import.meta.dirname, '../..'),
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;

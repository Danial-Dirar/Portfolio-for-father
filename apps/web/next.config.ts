import path from 'node:path';
import type { NextConfig } from 'next';

/**
 * The site is plain files on GitHub Pages (.github/workflows/pages.yml), so
 * every build is a static export: no server, no image resizing. Content comes
 * from packages/content/src/content.json, which the admin edits by committing
 * to the repository.
 */
const nextConfig: NextConfig = {
  output: 'export',
  // Each page is folder/index.html, so GitHub Pages serves both /admin and /admin/.
  trailingSlash: true,
  images: {
    unoptimized: true,
    qualities: [75, 85],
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

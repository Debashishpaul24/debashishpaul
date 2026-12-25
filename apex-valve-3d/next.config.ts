import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  basePath: '/apex-forge',
  trailingSlash: true,
  env: {
    NEXT_PUBLIC_BASE_PATH: '/apex-forge',
  },
  outputFileTracingRoot: path.join(__dirname),
  images: {
    unoptimized: true,
  },
};

export default nextConfig;

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@bijjam/core'],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
    ],
  },
};

export default nextConfig;

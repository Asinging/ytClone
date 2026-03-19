import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Allow <img> tags with external src (picsum etc.)
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'picsum.photos' },
    ],
  },
};

export default nextConfig;

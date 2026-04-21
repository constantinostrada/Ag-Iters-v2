import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Enforce strict React mode
  reactStrictMode: true,

  // Custom webpack aliases mirror tsconfig paths
  webpack(config) {
    return config;
  },
};

export default nextConfig;

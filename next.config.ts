import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
    ],
    // Add some options to handle SSL issues in development
    unoptimized: process.env.NODE_ENV === 'development',
  },
};

export default nextConfig;

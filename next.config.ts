import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Performance optimizations */

  // Improve page transition speed
  experimental: {
    optimizePackageImports: ['lucide-react', '@prisma/client'],
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'awocdgekzwlbtdwnficu.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
};

export default nextConfig;

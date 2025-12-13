import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Performance optimizations */
  
  // Improve page transition speed
  experimental: {
    optimizePackageImports: ['lucide-react', '@prisma/client'],
  },
};

export default nextConfig;

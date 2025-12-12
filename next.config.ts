import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Performance optimizations */
  swcMinify: true, // Use faster SWC compiler
  optimizeFonts: true, // Optimize font loading

  // Improve page transition speed
  experimental: {
    optimizePackageImports: ['lucide-react', '@prisma/client'],
  },
};

export default nextConfig;

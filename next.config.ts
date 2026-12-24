import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Optimize compilation
  experimental: {
    optimizePackageImports: ['motion', 'lucide-react', 'gsap'],
    serverActions: {
      bodySizeLimit: '100mb',
    },
  },
  // Optimize images with remote patterns (updated from deprecated domains)
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev',
        pathname: '/**',
      },
      {
        // Product images uploaded through the CMS land in Supabase Storage. This
        // host was in active use but never allowlisted, which is why ProductImage
        // had to pass `unoptimized` — every asset shipped at source size (one
        // product PNG measured 906 KB).
        protocol: 'https',
        hostname: 'agyuvnvyssyhjpupvslp.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
    formats: ['image/webp'],
    minimumCacheTTL: 2592000,
  },
  // UAT is public, so keep it out of search results. Matched by host so the
  // live domain can never send this header.
  async headers() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'uat.steermaster.my' }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
  // Transpile lenis for Next.js compatibility
  transpilePackages: ['lenis'],
  // TypeScript configuration
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;

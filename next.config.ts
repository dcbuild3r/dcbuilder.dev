import type { NextConfig } from 'next';

const securityHeaders = [
  { key: 'Content-Security-Policy', value: "base-uri 'self'; object-src 'none'; frame-ancestors 'none'" },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
];

const nextConfig: NextConfig = {
  allowedDevOrigins: ['127.0.0.1'],
  poweredByHeader: false,
  async headers() {
    const publicPageHeaders = [
      ...securityHeaders,
      {
        key: 'Cache-Control',
        value: 'public, max-age=0, s-maxage=60, stale-while-revalidate=300',
      },
      {
        key: 'Vercel-CDN-Cache-Control',
        value: 'public, s-maxage=60, stale-while-revalidate=300',
      },
    ];
    const uncachedPageHeaders = [
      ...securityHeaders,
      { key: 'Cache-Control', value: 'private, no-store' },
      { key: 'Vercel-CDN-Cache-Control', value: 'no-store' },
    ];

    return [
      { source: '/:path*', headers: securityHeaders },
      { source: '/', headers: uncachedPageHeaders },
      // RSS handlers set their own cache policy for success and failure responses.
      { source: '/news/:path((?!rss\\.xml/?$).*)', headers: publicPageHeaders },
      { source: '/news', headers: uncachedPageHeaders },
      { source: '/jobs', headers: uncachedPageHeaders },
      { source: '/jobs/:path((?!rss\\.xml/?$).*)', headers: uncachedPageHeaders },
      { source: '/portfolio', headers: uncachedPageHeaders },
      { source: '/portfolio/:path((?!rss\\.xml/?$).*)', headers: uncachedPageHeaders },
      { source: '/candidates', headers: publicPageHeaders },
      { source: '/candidates/:path((?!rss\\.xml/?$).*)', headers: publicPageHeaders },
      { source: '/blog', headers: uncachedPageHeaders },
      { source: '/blog/:path((?!rss\\.xml/?$).*)', headers: uncachedPageHeaders },
      { source: '/about', headers: publicPageHeaders },
      { source: '/about/:path((?!rss\\.xml/?$).*)', headers: publicPageHeaders },
      { source: '/newsletters/:path*', headers: publicPageHeaders },
    ];
  },
  images: {
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'pub-a22f31a467534add843b6cf22cf4f443.r2.dev',
      },
      {
        protocol: 'https',
        hostname: 'substackcdn.com',
      },
      {
        protocol: 'https',
        hostname: 'pbs.twimg.com',
      },
      {
        protocol: 'https',
        hostname: 'unavatar.io',
      },
      {
        protocol: 'https',
        hostname: '**.githubusercontent.com',
      },
    ],
  },
};

export default nextConfig;

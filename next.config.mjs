/** @type {import('next').NextConfig} */
const config = {
  // The current WordPress site uses trailing slashes, so existing links keep working.
  trailingSlash: true,
  experimental: { serverActions: { bodySizeLimit: '6mb' } },
  poweredByHeader: false,
  async redirects() {
    // Old WordPress theme-demo addresses that the current home page links to.
    const map = {
      'car-towing': '/auto-services/air-conditioning/',
      'flood-insurance': '/auto-services/check-engine-light/',
      'fire-insurance': '/auto-services/factory-scheduled-maintenance/',
      'hail-damage': '/auto-services/brakes/',
      'accident-insurance': '/auto-services/shocks-and-struts/',
      'motorcycle-towing': '/auto-services/fluid-leaks/',
    };
    return [
      ...Object.entries(map).map(([from, destination]) => ({ source: `/service/${from}/`, destination, permanent: true })),
      { source: '/contact/', destination: '/contacts/', permanent: true },
      { source: '/coupons/', destination: '/coupon/', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ];
  },
};
export default config;

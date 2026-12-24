/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: '/blogs', destination: '/writing', permanent: true },
      { source: '/blogs/:slug', destination: '/writing/:slug', permanent: true },
      { source: '/reads', destination: '/reading', permanent: true },
    ];
  },
};

export default nextConfig;

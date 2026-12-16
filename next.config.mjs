/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 828, 1080, 1440, 1920],
  },
  async redirects() {
    return [{ source: "/contact", destination: "/branches", permanent: true }];
  },
};

export default nextConfig;

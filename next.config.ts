/** @type {import('next').NextConfig} */
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb', // Increases allowed payload limit for Base64 attachments
    },
  },
};

export default nextConfig;


// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   async rewrites() {
//     return [
//       {
//         // When you call /api/backend/auth/me...
//         source: '/api/:path*',
//         // ...it actually fetches from Render
//         destination: process.env.NEXT_PUBLIC_API_URL
//         ? `https://newbkd-wcc-api.onrender.com/:path*`
//         : 'http://localhost:3000/:path*', // Fallback to local if env is missing
//       },
//     ];
//   },
// };

// export default nextConfig;



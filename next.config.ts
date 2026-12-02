import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      { source: "/rooms", destination: "/#suites", permanent: false },
      { source: "/rooms/:slug*", destination: "/#suites", permanent: false },
      { source: "/darshan", destination: "/#darshan", permanent: false },
      { source: "/checkout", destination: "/#suites", permanent: false },
      { source: "/booking/:path*", destination: "/", permanent: false },
      { source: "/admin", destination: "/", permanent: false },
      { source: "/admin/:path*", destination: "/", permanent: false },
    ];
  },
};

export default nextConfig;

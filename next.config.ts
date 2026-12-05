import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Docker uses the standalone server; Netlify packages the app itself.
  output: process.env.NETLIFY ? undefined : "standalone",
  poweredByHeader: false,
  serverExternalPackages: ["sharp", "@prisma/client", "bcryptjs"],
  experimental: {
    serverActions: { bodySizeLimit: "30mb" },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;

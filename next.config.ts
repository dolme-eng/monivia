import type { NextConfig } from "next";

// NOTE: CSP is now set dynamically in src/middleware.ts with per-request nonces.
// Other security headers that do NOT need per-request values stay here.

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // All assets are served locally (public/assets). Add remote patterns here if external images are ever needed.
    remotePatterns: [],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-XSS-Protection",
            value: "0",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=(), payment=(), usb=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

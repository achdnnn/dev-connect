import type { NextConfig } from "next";

/**
 * `NEXT_PUBLIC_SUPABASE_URL` dibaca saat build karena Next.js mengganti
 * variabel NEXT_PUBLIC_* pada tahap build. Jika belum diisi, CSP memakai
 * wildcard domain Supabase agar development tidak langsung gagal.
 */
function supabaseConnectSources(): string[] {
  const configured = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!configured) {
    return ["'self'", "https://*.supabase.co"];
  }

  try {
    return ["'self'", new URL(configured).origin];
  } catch {
    return ["'self'", "https://*.supabase.co"];
  }
}

const connectSources = supabaseConnectSources();
const isDevelopment = process.env.NODE_ENV === "development";

const contentSecurityPolicy = [
  "default-src 'self'",
  // React dev tooling membutuhkan eval; produksi tetap tanpa unsafe-eval.
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.supabase.co",
  "font-src 'self' data:",
  `connect-src ${connectSources.join(" ")}`,
  "media-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: contentSecurityPolicy,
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
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

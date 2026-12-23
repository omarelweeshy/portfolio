import type { NextConfig } from "next";

const dev = process.env.NODE_ENV === "development";

/** Content-Security-Policy header: this site only, plus the extra sources a part of the site needs. */
function csp({ script = "", style = "", font = "", connect = "" }) {
  const policy = [
    "default-src 'self'",
    `script-src 'self' ${script}`,
    `style-src 'self' 'unsafe-inline' ${style}`,
    "img-src 'self' data: blob:",
    "media-src 'self' data: blob:",
    `font-src 'self' data: ${font}`,
    `connect-src 'self' ${connect}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ];
  return [{ key: "Content-Security-Policy", value: policy.map((rule) => rule.trim()).join("; ") }];
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  // Sirab, SYNC, BOUNTY and Hourmark are separate static sites (D:/Projects/sirab-expeditions, sync-escape,
  // bounty-garage and "Ai Factory/sites/hourmark", `npm run build:portfolio` in each) served from public/<name>.
  // /sirab/<name> and /sync/<name> are per-prospect links to the same page, so Web Analytics shows which
  // prospect's link was opened. Real files under public/ are served first, so these never shadow assets.
  async rewrites() {
    return [
      { source: "/sirab", destination: "/sirab/index.html" },
      { source: "/sirab/:ref", destination: "/sirab/index.html" },
      { source: "/sync", destination: "/sync/index.html" },
      { source: "/sync/:ref", destination: "/sync/index.html" },
      { source: "/bounty", destination: "/bounty/index.html" },
      { source: "/hourmark", destination: "/hourmark/index.html" },
    ];
  },
  // Every page says which scripts, styles and files it may load, so the browser stops anything from another site.
  // No other site may show these pages in a frame (Sirab goes to prospects, for one). The embedded sites have
  // their own rules: the policies must not overlap, because a page gets only one.
  async headers() {
    const embedded = "sirab|sync|bounty|hourmark|demos";
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      // Next.js puts small inline scripts in every static page, and React needs eval in development.
      { source: `/((?!(?:${embedded})(?:/|$)).*)`, headers: csp({ script: dev ? "'unsafe-inline' 'unsafe-eval'" : "'unsafe-inline'", connect: dev ? "ws:" : "" }) },
      { source: "/:site(sirab|hourmark)/:path*", headers: csp({ style: "https://fonts.googleapis.com", font: "https://fonts.gstatic.com" }) },
      // 3D models are unpacked with WebAssembly, in workers made from blobs.
      { source: "/:site(sync|bounty)/:path*", headers: csp({ script: "'wasm-unsafe-eval'", connect: "blob: data:" }) },
      // Concept demos for prospects are unlisted: keep them out of search. Their inline script stops
      // them from opening a WhatsApp chat with the real business, so it has to run.
      {
        source: "/demos/:path*",
        headers: [...csp({ script: "'unsafe-inline'" }), { key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;

/** @type {import('next').NextConfig} */
const bonusKonuRedirects = [
  ["deneme-bonusu-veren", "/blog/deneme-bonusu-veren-siteler-2026"],
  ["ozel-oran", "/blog/ozel-oran-seo-turkey-2026"],
  ["kayip-bonusu", "/blog/kayip-bonusu-veren-siteler-2026"],
  ["haftalik-kayip", "/blog/kayip-bonusu-veren-siteler-2026"],
  ["dogum-gunu", "/blog/dogum-gunu-bonusu-seo-turkey-2026"],
  ["yatirim-bonusu", "/blog/yatirim-bonusu-veren-siteler-2026"],
  ["jest-bonusu", "/blog/jest-bonusu-veren-siteler-2026"],
  ["yatirimsiz", "/blog/yatirimsiz-bonus-seo-turkey-2026"],
  ["kredi-karti", "/blog/kredi-karti-yatirim-siteler-2026"],
];

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://jelibon.app"
).replace(/\/$/, "");

function canonicalHost() {
  try {
    return new URL(siteUrl).host.toLowerCase();
  } catch {
    return "jelibon.app";
  }
}

/** Old domains and the www host permanently redirect to the canonical origin. */
function hostRedirects() {
  const canonical = canonicalHost();
  const hosts = new Set(["jelibon.app", "www.jelibon.app", `www.${canonical}`]);
  hosts.delete(canonical);

  return [...hosts].map((host) => ({
    source: "/:path*",
    has: [{ type: "host", value: host }],
    destination: `${siteUrl}/:path*`,
    permanent: true,
  }));
}

const nextConfig = {
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  async redirects() {
    return [
      ...bonusKonuRedirects.map(([topicId, destination]) => ({
        source: `/giris-bonuslari/konu/${topicId}`,
        destination,
        permanent: true,
      })),
      {
        source: "/giris-bonuslari",
        destination: "/guvenilir-siteler",
        permanent: true,
      },
      {
        source: "/giris-bonuslari/:slug",
        destination: "/guvenilir-siteler/:slug",
        permanent: true,
      },
      {
        source: "/blog/rehber",
        destination: "/guvenilir-siteler",
        permanent: true,
      },
      {
        source: "/blog/rehber/:slug",
        destination: "/guvenilir-siteler/:slug",
        permanent: true,
      },
      ...hostRedirects(),
      {
        source: "/favicon.ico",
        destination: "/icon.png",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Link",
            value:
              '</llms.txt>; rel="alternate"; type="text/plain"; title="llms.txt", </llms-full.txt>; rel="alternate"; type="text/plain"; title="llms-full.txt"',
          },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.pinimg.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;

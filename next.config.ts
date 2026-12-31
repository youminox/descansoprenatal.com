import type { NextConfig } from "next";
import oldSlugRedirects from "./data/wp-old-slug-redirects.json";

const ACTIVE_CATEGORIES = [
  "descanso-prenatal",
  "resenas",
  "embarazo",
  "tipos-de-almohadas",
  "consejos",
  "parto",
  "postparto",
  "lactancia",
  "bebe",
  "curiosidades",
  "cuidado",
  "beneficios",
];

const nextConfig: NextConfig = {
  trailingSlash: true,
  experimental: {
    inlineCss: true,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "m.media-amazon.com" },
      { protocol: "https", hostname: "images-na.ssl-images-amazon.com" },
    ],
  },
  async redirects() {
    const categoryRedirects = ACTIVE_CATEGORIES.flatMap((cat) => [
      {
        source: `/${cat}`,
        destination: `/category/${cat}/`,
        permanent: true,
      },
      {
        source: `/${cat}/`,
        destination: `/category/${cat}/`,
        permanent: true,
      },
    ]);

    const dynamicOldSlugs = (oldSlugRedirects as { oldPath: string; currentPath: string }[]).map(
      (r) => ({
        source: r.oldPath,
        destination: r.currentPath,
        permanent: true,
      })
    );

    return [
      // WordPress Admin & Login
      { source: "/wp-admin", destination: "/", permanent: true },
      { source: "/wp-admin/:path*", destination: "/", permanent: true },
      { source: "/wp-login.php", destination: "/", permanent: true },
      { source: "/wp-login.php/", destination: "/", permanent: true },

      // Legacy RSS Feeds (single-hop)
      { source: "/feed", destination: "/", permanent: true },
      { source: "/feed/", destination: "/", permanent: true },
      { source: "/comments/feed", destination: "/", permanent: true },
      { source: "/comments/feed/", destination: "/", permanent: true },
      { source: "/category/:c/feed", destination: "/category/:c/", permanent: true },
      { source: "/category/:c/feed/", destination: "/category/:c/", permanent: true },
      { source: "/:cat/:slug/feed", destination: "/:cat/:slug/", permanent: true },
      { source: "/:cat/:slug/feed/", destination: "/:cat/:slug/", permanent: true },

      // Legacy WordPress Sitemaps -> sitemap-index.xml
      { source: "/wp-sitemap.xml", destination: "/sitemap-index.xml", permanent: true },
      { source: "/wp-sitemap.xml/", destination: "/sitemap-index.xml", permanent: true },
      { source: "/wp-sitemap-:slug.xml", destination: "/sitemap-index.xml", permanent: true },
      { source: "/wp-sitemap-:slug.xml/", destination: "/sitemap-index.xml", permanent: true },
      { source: "/sitemap_index.xml", destination: "/sitemap-index.xml", permanent: true },
      { source: "/sitemap_index.xml/", destination: "/sitemap-index.xml", permanent: true },
      { source: "/sitemap.xml", destination: "/sitemap-index.xml", permanent: true },
      { source: "/sitemap.xml/", destination: "/sitemap-index.xml", permanent: true },

      // Legacy Author Archive Paginations
      {
        source: "/author/charlie-lingan/page/:n",
        destination: "/author/charlie-lingan/",
        permanent: true,
      },
      {
        source: "/author/charlie-lingan/page/:n/",
        destination: "/author/charlie-lingan/",
        permanent: true,
      },
      {
        source: "/author/descansoprenatal-com",
        destination: "/author/charlie-lingan/",
        permanent: true,
      },
      {
        source: "/author/descansoprenatal-com/",
        destination: "/author/charlie-lingan/",
        permanent: true,
      },
      {
        source: "/author/descansoprenatal-com/:path*",
        destination: "/author/charlie-lingan/",
        permanent: true,
      },

      // Empty legacy WP categories
      { source: "/category/blog", destination: "/", permanent: true },
      { source: "/category/blog/", destination: "/", permanent: true },
      { source: "/category/mejores-marcas", destination: "/", permanent: true },
      { source: "/category/mejores-marcas/", destination: "/", permanent: true },

      // Bare category paths -> /category/{cat}/
      ...categoryRedirects,
      ...dynamicOldSlugs,
    ];
  },
};

export default nextConfig;

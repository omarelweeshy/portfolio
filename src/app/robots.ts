import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/content";

// /demos is not listed here on purpose: robots.txt is public, and those pages already send a noindex header.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteUrl}/sitemap.xml` };
}

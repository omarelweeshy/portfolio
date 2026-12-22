import type { MetadataRoute } from "next";
import { projects, siteUrl } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/work", ...projects.map((p) => `/work/${p.slug}`)].map((path) => ({ url: siteUrl + path }));
}

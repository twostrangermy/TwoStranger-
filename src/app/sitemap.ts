import { posts } from "@/lib/posts";
import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/how-it-works", "/about", "/help", "/contact", "/safety", "/privacy", "/terms", "/bn", "/ms", "/blog", ...posts.map((p) => `/blog/${p.slug}`)].map((path) => ({ url: `${siteUrl}${path}` }));
}

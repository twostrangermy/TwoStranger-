import { allPosts } from "@/lib/blog";
import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await allPosts();
  return ["", "/how-it-works", "/about", "/help", "/contact", "/safety", "/privacy", "/terms", "/bn", "/ms", "/blog", ...posts.map((p) => `/blog/${p.slug}`)].map((path) => ({ url: `${siteUrl}${path}` }));
}

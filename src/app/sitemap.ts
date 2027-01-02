import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/how-it-works", "/about", "/help", "/contact", "/safety", "/privacy", "/terms", "/bn", "/ms"].map((path) => ({ url: `${siteUrl}${path}` }));
}

import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/chat", "/profile", "/friends", "/messages", "/notifications", "/saved", "/settings", "/edit-profile", "/security"] }, sitemap: `${siteUrl}/sitemap.xml` };
}

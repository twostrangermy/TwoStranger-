import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return { name: "TwoStranger.my", short_name: "TwoStranger", start_url: "/", display: "standalone", background_color: "#111318", theme_color: "#111318", icons: [{ src: "/icon.png", sizes: "192x192", type: "image/png" }, { src: "/logo.png", sizes: "512x512", type: "image/png" }] };
}
